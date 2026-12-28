import * as Sentry from '@sentry/nextjs'
import React from 'react'

import { hasDbConfig } from '@/lib/db/client'
import {
  claimEmailDispatch,
  finishEmailDispatch,
  hasEmailSuppression,
  persistEmailSuppression,
} from '@/lib/db/repositories/emailDispatchRepository'

import { getEmailReplyTo, getEmailSender, getResendClient, isEmailConfigured } from './client'
import { getEmailTranslator } from './i18n'
import {
  canSendReengagement,
  getLastEventTimestamp,
  hasEventBeenSent,
  isSuppressed,
  recordEventSent,
  recordSuppression,
} from './ledger'
import { AppDisconnectedEmail } from './templates/AppDisconnectedEmail'
import { CheckoutAbandonedEmail } from './templates/CheckoutAbandonedEmail'
import { DailyDigestEmail } from './templates/DailyDigestEmail'
import { FirstExportEmail } from './templates/FirstExportEmail'
import { OnboardingNudgeEmail } from './templates/OnboardingNudgeEmail'
import { PaymentFailedEmail } from './templates/PaymentFailedEmail'
import { ProUpsellEmail } from './templates/ProUpsellEmail'
import { ProWelcomeEmail } from './templates/ProWelcomeEmail'
import { ReengagementEmail } from './templates/ReengagementEmail'
import { RequestStarEmail } from './templates/RequestStarEmail'
import { StarThankYouEmail } from './templates/StarThankYouEmail'
import { SubscriptionCancelledEmail } from './templates/SubscriptionCancelledEmail'
import { WelcomeEmail } from './templates/WelcomeEmail'
import { WidgetErrorAlertEmail } from './templates/WidgetErrorAlertEmail'
import { getUnsubscribeUrl } from './tokens'
import type {
  AppDisconnectedEmailPayload,
  CheckoutAbandonedEmailPayload,
  DailyDigestEmailPayload,
  FirstExportEmailPayload,
  OnboardingNudgeEmailPayload,
  PaymentFailedEmailPayload,
  ProUpsellEmailPayload,
  ProWelcomeEmailPayload,
  ReengagementEmailPayload,
  RequestStarEmailPayload,
  SendEmailResult,
  StarThankYouEmailPayload,
  SubscriptionCancelledEmailPayload,
  WelcomeEmailPayload,
  WidgetErrorAlertEmailPayload,
} from './types'

function safeLog(_val: unknown): string {
  return '[redacted]'
}

function providerRejected(status: number | null): boolean {
  return status !== null && status >= 400 && status < 500 && status !== 408 && status !== 409
}

export class EmailService {
  private async claimPersistentEvent(
    username: string,
    eventKey: string,
    cooldownSeconds: number | null
  ): Promise<{ claimed: boolean; attemptId: string | null }> {
    if (!hasDbConfig()) return { claimed: true, attemptId: null }
    try {
      const attemptId = await claimEmailDispatch(username, eventKey, cooldownSeconds)
      return { claimed: Boolean(attemptId), attemptId }
    } catch {
      return { claimed: false, attemptId: null }
    }
  }

  private async finalizePersistentEvent(
    attemptId: string | null,
    result: { messageId?: string; release?: boolean }
  ): Promise<void> {
    if (!attemptId) return
    try {
      await finishEmailDispatch(attemptId, result)
    } catch {
      // Non-blocking finalization
    }
  }

  private buildHeaders(email: string, username: string) {
    const unsubUrl = getUnsubscribeUrl(email, username)
    return {
      'List-Unsubscribe': `<${unsubUrl}>, <mailto:support@gitascii.com?subject=unsubscribe>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    }
  }

  async sendWelcomeEmail(payload: WelcomeEmailPayload): Promise<SendEmailResult> {
    const { email, username, githubId, locale = 'en' } = payload
    const t = getEmailTranslator(locale)

    if (!email || !username) {
      return { success: false, skipped: true, reason: 'Missing email or username' }
    }

    if (!hasDbConfig() && hasEventBeenSent(username, 'welcome')) {
      return { success: false, skipped: true, reason: 'Welcome email already sent to user' }
    }

    const subject = t('email.welcome.subject', 'Welcome to GitAscii, @{username} 🚀', { username })

    const resend = getResendClient()
    if (!resend || !isEmailConfigured()) {
      if (process.env.NODE_ENV === 'development') {
        console.log('\n[EmailService:DEV] ✉️ Simulated Welcome Email:')
        console.log(`  To: ${safeLog(email)}`)
        console.log(`  User: @${safeLog(username)}`)
        console.log(`  Subject: ${safeLog(subject)}`)
      }
      if (process.env.NODE_ENV !== 'test') {
        console.warn(
          `[EmailService] RESEND_API_KEY is not configured. Skipped sending welcome email to @${safeLog(username)}.`
        )
      }
      return { success: false, skipped: true, reason: 'Resend API key not configured' }
    }

    try {
      if (await this.isDeliverySuppressed(email)) {
        return { success: false, skipped: true, reason: 'Email is suppressed/unsubscribed' }
      }
      if (process.env.NODE_ENV === 'production' && (!hasDbConfig() || !githubId)) {
        throw new Error('Welcome email requires a persisted GitHub account')
      }
      const headers = this.buildHeaders(email, username)
      const attemptId = hasDbConfig()
        ? await claimEmailDispatch(username, 'welcome', null, githubId)
        : null
      if (hasDbConfig() && !attemptId) {
        return { success: false, skipped: true, reason: 'Welcome email already reserved or sent' }
      }
      const idempotencyKey = `welcome-email/${githubId ?? username.toLowerCase().trim()}`

      const { data, error } = await resend.emails.send(
        {
          from: getEmailSender(),
          replyTo: getEmailReplyTo(),
          to: [email],
          subject,
          react: React.createElement(WelcomeEmail, payload),
          headers,
        },
        { idempotencyKey }
      )

      if (error) {
        if (attemptId && providerRejected(error.statusCode)) {
          await finishEmailDispatch(attemptId, { release: true })
        }
        console.error(
          `[EmailService] Failed to send welcome email to @${safeLog(username)}:`,
          safeLog(error.message)
        )
        Sentry.captureException(new Error(`Resend Welcome Email Error: ${error.message}`))
        return { success: false, error: error.message }
      }

      if (!data?.id) throw new Error('Resend did not return a welcome email ID')
      if (attemptId) await finishEmailDispatch(attemptId, { messageId: data.id })
      recordEventSent(username, 'welcome')
      return { success: true, messageId: data.id }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error sending welcome email'
      console.error(
        `[EmailService] Exception sending welcome email to @${safeLog(username)}:`,
        safeLog(message)
      )
      Sentry.captureException(err)
      return { success: false, error: message }
    }
  }

  async sendFirstExportEmail(payload: FirstExportEmailPayload): Promise<SendEmailResult> {
    const { email, username, locale = 'en' } = payload
    const t = getEmailTranslator(locale)

    if (!email || !username) {
      return { success: false, skipped: true, reason: 'Missing email or username' }
    }

    if (await this.isDeliverySuppressed(email)) {
      return { success: false, skipped: true, reason: 'Email is suppressed/unsubscribed' }
    }

    if (!hasDbConfig() && hasEventBeenSent(username, 'first_export')) {
      return { success: false, skipped: true, reason: 'First export email already sent to user' }
    }

    const subject = t('email.first_export.subject', '🚀 Your GitAscii README is Live on GitHub!')

    const resend = getResendClient()
    if (!resend || !isEmailConfigured()) {
      if (process.env.NODE_ENV === 'development') {
        console.log('\n[EmailService:DEV] ✉️ Simulated First Export Email:')
        console.log(`  To: ${safeLog(email)}`)
        console.log(`  User: @${safeLog(username)}`)
        console.log(`  Subject: ${safeLog(subject)}`)
        recordEventSent(username, 'first_export')
        return { success: true, messageId: `dev-simulated-export-${Date.now()}` }
      }
      if (process.env.NODE_ENV !== 'test') {
        console.warn(
          `[EmailService] RESEND_API_KEY is not configured. Skipped sending first export email to @${safeLog(username)}.`
        )
      }
      return { success: false, skipped: true, reason: 'Resend API key not configured' }
    }

    let attemptId: string | null = null
    try {
      const claim = await this.claimPersistentEvent(username, 'first_export', null)
      if (!claim.claimed) {
        return { success: false, skipped: true, reason: 'First export email already sent to user' }
      }
      attemptId = claim.attemptId
      const idempotencyKey = `first-export/${attemptId ?? `${username.toLowerCase().trim()}-${Date.now()}`}`
      const headers = this.buildHeaders(email, username)

      const { data, error } = await resend.emails.send(
        {
          from: getEmailSender(),
          replyTo: getEmailReplyTo(),
          to: [email],
          subject,
          react: React.createElement(FirstExportEmail, payload),
          headers,
        },
        { idempotencyKey }
      )

      if (error) {
        if (providerRejected(error.statusCode)) {
          await this.finalizePersistentEvent(attemptId, { release: true })
        }
        console.error(
          `[EmailService] Failed to send first export email to @${safeLog(username)}:`,
          safeLog(error.message)
        )
        Sentry.captureException(new Error(`Resend First Export Error: ${error.message}`))
        return { success: false, error: error.message }
      }

      await this.finalizePersistentEvent(attemptId, { messageId: data?.id })
      recordEventSent(username, 'first_export')
      return { success: true, messageId: data?.id }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unknown error sending first export email'
      console.error(
        `[EmailService] Exception sending first export email to @${safeLog(username)}:`,
        safeLog(message)
      )
      Sentry.captureException(err)
      return { success: false, error: message }
    }
  }

  async sendAppDisconnectedEmail(payload: AppDisconnectedEmailPayload): Promise<SendEmailResult> {
    const { email, username, locale = 'en' } = payload
    const t = getEmailTranslator(locale)

    if (!email || !username) {
      return { success: false, skipped: true, reason: 'Missing email or username' }
    }

    try {
      const { getProEntitlements } = await import('@/features/pro/server/entitlements')
      const entitlements = await getProEntitlements(username).catch(() => null)
      if (
        entitlements &&
        (entitlements.tier === 'free' || !entitlements.widgetErrorAlertsEnabled)
      ) {
        return {
          success: false,
          skipped: true,
          reason: 'App disconnected alert is exclusive to Pro plan users',
        }
      }
    } catch {}

    if (!hasDbConfig()) {
      const lastSent = getLastEventTimestamp(username, 'app_disconnected')
      if (lastSent && Date.now() - lastSent < 7 * 24 * 60 * 60 * 1000) {
        return {
          success: false,
          skipped: true,
          reason: 'App disconnected alert in cooldown period',
        }
      }
    }

    const subject = t(
      'email.app_disconnected.subject',
      '⚠️ [Action Required] GitAscii needs write permission for @{username}',
      { username }
    )

    const resend = getResendClient()
    if (!resend || !isEmailConfigured()) {
      if (process.env.NODE_ENV === 'development') {
        console.log('\n[EmailService:DEV] ✉️ Simulated App Disconnected Email:')
        console.log(`  To: ${safeLog(email)}`)
        console.log(`  User: @${safeLog(username)}`)
        console.log(`  Subject: ${safeLog(subject)}`)
        recordEventSent(username, 'app_disconnected')
        return { success: true, messageId: `dev-simulated-app-disc-${Date.now()}` }
      }
      return { success: false, skipped: true, reason: 'Resend API key not configured' }
    }

    try {
      const claim = await this.claimPersistentEvent(username, 'app_disconnected', 7 * 24 * 3600)
      if (!claim.claimed) {
        return {
          success: false,
          skipped: true,
          reason: 'App disconnected alert in cooldown period',
        }
      }
      const idempotencyKey = `app-disconnected/${claim.attemptId ?? `${username.toLowerCase().trim()}-${Date.now()}`}`
      const headers = this.buildHeaders(email, username)

      const { data, error } = await resend.emails.send(
        {
          from: getEmailSender(),
          replyTo: getEmailReplyTo(),
          to: [email],
          subject,
          react: React.createElement(AppDisconnectedEmail, payload),
          headers,
        },
        { idempotencyKey }
      )

      if (error) {
        if (providerRejected(error.statusCode)) {
          await this.finalizePersistentEvent(claim.attemptId, { release: true })
        }
        console.error(
          `[EmailService] Failed to send app disconnected alert to @${safeLog(username)}:`,
          safeLog(error.message)
        )
        Sentry.captureException(new Error(`Resend App Disconnected Error: ${error.message}`))
        return { success: false, error: error.message }
      }

      await this.finalizePersistentEvent(claim.attemptId, { messageId: data?.id })
      recordEventSent(username, 'app_disconnected')
      return { success: true, messageId: data?.id }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      console.error(
        `[EmailService] Exception sending app disconnected email to @${safeLog(username)}:`,
        safeLog(message)
      )
      Sentry.captureException(err)
      return { success: false, error: message }
    }
  }

  async sendStarThankYouEmail(payload: StarThankYouEmailPayload): Promise<SendEmailResult> {
    const { email, username, locale = 'en' } = payload
    const t = getEmailTranslator(locale)

    if (!email || !username) {
      return { success: false, skipped: true, reason: 'Missing email or username' }
    }

    if (!hasDbConfig() && hasEventBeenSent(username, 'star_thank_you')) {
      return { success: false, skipped: true, reason: 'Star thank-you email already sent' }
    }

    const subject = t(
      'email.star_thank_you.subject',
      '⭐ Thank you for supporting GitAscii on GitHub, @{username}!',
      { username }
    )

    const resend = getResendClient()
    if (!resend || !isEmailConfigured()) {
      if (process.env.NODE_ENV === 'development') {
        console.log('\n[EmailService:DEV] ✉️ Simulated Star Thank You Email:')
        console.log(`  To: ${safeLog(email)}`)
        console.log(`  User: @${safeLog(username)}`)
        console.log(`  Subject: ${safeLog(subject)}`)
        recordEventSent(username, 'star_thank_you')
        return { success: true, messageId: `dev-simulated-star-thanks-${Date.now()}` }
      }
      return { success: false, skipped: true, reason: 'Resend API key not configured' }
    }

    try {
      const claim = await this.claimPersistentEvent(username, 'star_thank_you', null)
      if (!claim.claimed) {
        return { success: false, skipped: true, reason: 'Star thank-you email already sent' }
      }
      const idempotencyKey = `star-thank-you/${claim.attemptId ?? `${username.toLowerCase().trim()}-${Date.now()}`}`
      const headers = this.buildHeaders(email, username)

      const { data, error } = await resend.emails.send(
        {
          from: getEmailSender(),
          replyTo: getEmailReplyTo(),
          to: [email],
          subject,
          react: React.createElement(StarThankYouEmail, payload),
          headers,
        },
        { idempotencyKey }
      )

      if (error) {
        if (providerRejected(error.statusCode)) {
          await this.finalizePersistentEvent(claim.attemptId, { release: true })
        }
        console.error(
          `[EmailService] Failed to send star thank-you email to @${safeLog(username)}:`,
          safeLog(error.message)
        )
        Sentry.captureException(new Error(`Resend Star Thank You Error: ${error.message}`))
        return { success: false, error: error.message }
      }

      await this.finalizePersistentEvent(claim.attemptId, { messageId: data?.id })
      recordEventSent(username, 'star_thank_you')
      return { success: true, messageId: data?.id }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      console.error(
        `[EmailService] Exception sending star thank-you email to @${safeLog(username)}:`,
        safeLog(message)
      )
      Sentry.captureException(err)
      return { success: false, error: message }
    }
  }

  async sendRequestStarEmail(payload: RequestStarEmailPayload): Promise<SendEmailResult> {
    const { email, username, locale = 'en' } = payload
    const t = getEmailTranslator(locale)

    if (!email || !username) {
      return { success: false, skipped: true, reason: 'Missing email or username' }
    }

    if (await this.isDeliverySuppressed(email)) {
      return { success: false, skipped: true, reason: 'Email is suppressed/unsubscribed' }
    }

    if (
      !hasDbConfig() &&
      (hasEventBeenSent(username, 'request_star') || hasEventBeenSent(username, 'star_thank_you'))
    ) {
      return {
        success: false,
        skipped: true,
        reason: 'Request star email already sent or user already starred',
      }
    }

    const subject = t(
      'email.request_star.subject',
      'Enjoying your dynamic GitHub README? Leave a ⭐ on GitAscii!'
    )

    const resend = getResendClient()
    if (!resend || !isEmailConfigured()) {
      if (process.env.NODE_ENV === 'development') {
        console.log('\n[EmailService:DEV] ✉️ Simulated Request Star Email:')
        console.log(`  To: ${safeLog(email)}`)
        console.log('  User: [redacted]')
        console.log(`  Subject: ${safeLog(subject)}`)
        recordEventSent(username, 'request_star')
        return { success: true, messageId: `dev-simulated-request-star-${Date.now()}` }
      }
      return { success: false, skipped: true, reason: 'Resend API key not configured' }
    }

    try {
      const claim = await this.claimPersistentEvent(username, 'request_star', null)
      if (!claim.claimed) {
        return {
          success: false,
          skipped: true,
          reason: 'Request star email already sent or user already starred',
        }
      }
      const idempotencyKey = `request-star/${claim.attemptId ?? `${username.toLowerCase().trim()}-${Date.now()}`}`
      const headers = this.buildHeaders(email, username)

      const { data, error } = await resend.emails.send(
        {
          from: getEmailSender(),
          replyTo: getEmailReplyTo(),
          to: [email],
          subject,
          react: React.createElement(RequestStarEmail, payload),
          headers,
        },
        { idempotencyKey }
      )

      if (error) {
        if (providerRejected(error.statusCode)) {
          await this.finalizePersistentEvent(claim.attemptId, { release: true })
        }
        console.error(
          '[EmailService] Failed to send request star email to @%s:',
          safeLog(username),
          safeLog(error.message)
        )
        Sentry.captureException(new Error(`Resend Request Star Error: ${error.message}`))
        return { success: false, error: error.message }
      }

      await this.finalizePersistentEvent(claim.attemptId, { messageId: data?.id })
      recordEventSent(username, 'request_star')
      return { success: true, messageId: data?.id }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      console.error(
        '[EmailService] Exception sending request star email to @%s: %s',
        safeLog(username),
        safeLog(message)
      )
      Sentry.captureException(err)
      return { success: false, error: message }
    }
  }

  async sendReengagementEmail(payload: ReengagementEmailPayload): Promise<SendEmailResult> {
    const { email, username, inactiveDays = 15, locale = 'en' } = payload
    const t = getEmailTranslator(locale)

    if (!email || !username) {
      return { success: false, skipped: true, reason: 'Missing email or username' }
    }

    if (await this.isDeliverySuppressed(email)) {
      return { success: false, skipped: true, reason: 'Email is suppressed/unsubscribed' }
    }

    if (!hasDbConfig() && !canSendReengagement(username, inactiveDays)) {
      return { success: false, skipped: true, reason: 'Reengagement email in cooldown period' }
    }

    const subject = t(
      'email.reengagement.subject',
      'Level up your GitHub README with new GitAscii features'
    )

    const resend = getResendClient()
    if (!resend || !isEmailConfigured()) {
      if (process.env.NODE_ENV === 'development') {
        console.log('\n[EmailService:DEV] ✉️ Simulated Re-engagement Email:')
        console.log(`  To: ${safeLog(email)}`)
        console.log('  User:', `@${safeLog(username)}`)
        console.log(`  Subject: ${safeLog(subject)}`)
        recordEventSent(username, 'reengagement')
        return { success: true, messageId: `dev-simulated-reengagement-${Date.now()}` }
      }
      if (process.env.NODE_ENV !== 'test') {
        console.warn(
          '[EmailService] RESEND_API_KEY is not configured. Skipped sending re-engagement email.'
        )
      }
      return { success: false, skipped: true, reason: 'Resend API key not configured' }
    }

    try {
      const claim = await this.claimPersistentEvent(username, 'reengagement', 30 * 24 * 3600)
      if (!claim.claimed) {
        return { success: false, skipped: true, reason: 'Reengagement email in cooldown period' }
      }
      const currentMonth = new Date().toISOString().slice(0, 7)
      const idempotencyKey = `reengagement/${claim.attemptId ?? `${username.toLowerCase().trim()}/${currentMonth}`}`
      const headers = this.buildHeaders(email, username)

      const { data, error } = await resend.emails.send(
        {
          from: getEmailSender(),
          replyTo: getEmailReplyTo(),
          to: [email],
          subject,
          react: React.createElement(ReengagementEmail, payload),
          headers,
        },
        { idempotencyKey }
      )

      if (error) {
        if (providerRejected(error.statusCode)) {
          await this.finalizePersistentEvent(claim.attemptId, { release: true })
        }
        console.error(
          '[EmailService] Failed to send re-engagement email',
          { username: safeLog(username) },
          safeLog(error.message)
        )
        Sentry.captureException(new Error(`Resend Reengagement Error: ${error.message}`))
        return { success: false, error: error.message }
      }

      await this.finalizePersistentEvent(claim.attemptId, { messageId: data?.id })
      recordEventSent(username, 'reengagement')
      return { success: true, messageId: data?.id }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unknown error sending re-engagement email'
      console.error(
        '[EmailService] Exception sending re-engagement email',
        { username: safeLog(username) },
        safeLog(message)
      )
      Sentry.captureException(err)
      return { success: false, error: message }
    }
  }

  async sendProWelcomeEmail(payload: ProWelcomeEmailPayload): Promise<SendEmailResult> {
    const { email, username, locale = 'en' } = payload
    const t = getEmailTranslator(locale)

    if (!email || !username)
      return { success: false, skipped: true, reason: 'Missing email or username' }
    if (await this.isDeliverySuppressed(email))
      return { success: false, skipped: true, reason: 'Email is suppressed/unsubscribed' }

    if (!hasDbConfig() && hasEventBeenSent(username, 'pro_welcome')) {
      return { success: false, skipped: true, reason: 'Pro welcome email already sent' }
    }

    const subject = t('email.pro_welcome.subject', 'Welcome to GitAscii Pro, @{username} 🚀', {
      username,
    })
    const resend = getResendClient()
    if (!resend || !isEmailConfigured()) {
      if (process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test') {
        recordEventSent(username, 'pro_welcome')
        return { success: true, messageId: `dev-simulated-pro-welcome-${Date.now()}` }
      }
      return { success: false, skipped: true, reason: 'Resend API key not configured' }
    }

    try {
      const claim = await this.claimPersistentEvent(username, 'pro_welcome', null)
      if (!claim.claimed) {
        return { success: false, skipped: true, reason: 'Pro welcome email already sent' }
      }
      const idempotencyKey = `pro-welcome/${claim.attemptId ?? `${username.toLowerCase().trim()}-${Date.now()}`}`
      const { data, error } = await resend.emails.send(
        {
          from: getEmailSender(),
          replyTo: getEmailReplyTo(),
          to: [email],
          subject,
          react: React.createElement(ProWelcomeEmail, payload),
          headers: this.buildHeaders(email, username),
        },
        { idempotencyKey }
      )
      if (error) {
        if (providerRejected(error.statusCode)) {
          await this.finalizePersistentEvent(claim.attemptId, { release: true })
        }
        throw new Error(error.message)
      }
      await this.finalizePersistentEvent(claim.attemptId, { messageId: data?.id })
      recordEventSent(username, 'pro_welcome')
      return { success: true, messageId: data?.id }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      Sentry.captureException(err)
      return { success: false, error: message }
    }
  }

  async sendPaymentFailedEmail(payload: PaymentFailedEmailPayload): Promise<SendEmailResult> {
    const { email, username, locale = 'en' } = payload
    const t = getEmailTranslator(locale)

    if (!email || !username) return { success: false, skipped: true, reason: 'Missing email' }

    const subject = t(
      'email.payment_failed.subject',
      'Action Required: Payment failed for GitAscii Pro'
    )
    const resend = getResendClient()
    if (!resend || !isEmailConfigured()) {
      recordEventSent(username, 'payment_failed')
      return { success: true, messageId: `dev-simulated-payment-failed-${Date.now()}` }
    }

    try {
      const idempotencyKey = `payment-failed/${username.toLowerCase().trim()}/${Date.now()}`
      const { data, error } = await resend.emails.send(
        {
          from: getEmailSender(),
          replyTo: getEmailReplyTo(),
          to: [email],
          subject,
          react: React.createElement(PaymentFailedEmail, payload),
          headers: this.buildHeaders(email, username),
        },
        { idempotencyKey }
      )
      if (error) throw new Error(error.message)
      recordEventSent(username, 'payment_failed')
      return { success: true, messageId: data?.id }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      Sentry.captureException(err)
      return { success: false, error: message }
    }
  }

  async sendSubscriptionCancelledEmail(
    payload: SubscriptionCancelledEmailPayload
  ): Promise<SendEmailResult> {
    const { email, username, locale = 'en' } = payload
    const t = getEmailTranslator(locale)

    if (!email || !username) return { success: false, skipped: true }

    const subject = t(
      'email.subscription_cancelled.subject',
      'Your GitAscii Pro subscription has been cancelled'
    )
    const resend = getResendClient()
    if (!resend || !isEmailConfigured()) return { success: true }

    try {
      const idempotencyKey = `sub-cancelled/${username.toLowerCase().trim()}/${Date.now()}`
      const { data, error } = await resend.emails.send(
        {
          from: getEmailSender(),
          replyTo: getEmailReplyTo(),
          to: [email],
          subject,
          react: React.createElement(SubscriptionCancelledEmail, payload),
          headers: this.buildHeaders(email, username),
        },
        { idempotencyKey }
      )
      if (error) throw new Error(error.message)
      recordEventSent(username, 'subscription_cancelled')
      return { success: true, messageId: data?.id }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      Sentry.captureException(err)
      return { success: false, error: message }
    }
  }

  async sendCheckoutAbandonedEmail(
    payload: CheckoutAbandonedEmailPayload
  ): Promise<SendEmailResult> {
    const { email, username, locale = 'en' } = payload
    const t = getEmailTranslator(locale)

    if (!email || !username) {
      return { success: false, skipped: true, reason: 'Missing email or username' }
    }
    if (await this.isDeliverySuppressed(email)) {
      return { success: false, skipped: true, reason: 'Email is suppressed/unsubscribed' }
    }

    const subject = t(
      'email.checkout_abandoned.subject',
      'Still thinking about GitAscii Pro, @{username}?',
      { username }
    )
    const resend = getResendClient()
    if (!resend || !isEmailConfigured()) {
      return { success: false, skipped: true, reason: 'Resend API key not configured' }
    }

    try {
      const claim = await this.claimPersistentEvent(username, 'checkout_abandoned', 7 * 24 * 3600)
      if (!claim.claimed) {
        return { success: false, skipped: true, reason: 'Checkout reminder already sent recently' }
      }
      const idempotencyKey = `checkout-abandoned/${claim.attemptId ?? `${username.toLowerCase().trim()}-${Date.now()}`}`
      const { data, error } = await resend.emails.send(
        {
          from: getEmailSender(),
          replyTo: getEmailReplyTo(),
          to: [email],
          subject,
          react: React.createElement(CheckoutAbandonedEmail, payload),
          headers: this.buildHeaders(email, username),
        },
        { idempotencyKey }
      )
      if (error) {
        if (providerRejected(error.statusCode)) {
          await this.finalizePersistentEvent(claim.attemptId, { release: true })
        }
        Sentry.captureException(new Error(`Resend Checkout Abandoned Error: ${error.message}`))
        return { success: false, error: error.message }
      }
      await this.finalizePersistentEvent(claim.attemptId, { messageId: data?.id })
      return { success: true, messageId: data?.id }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      Sentry.captureException(err)
      return { success: false, error: message }
    }
  }

  async sendOnboardingNudgeEmail(payload: OnboardingNudgeEmailPayload): Promise<SendEmailResult> {
    const { email, username, locale = 'en' } = payload
    const t = getEmailTranslator(locale)

    if (!email || !username) {
      return { success: false, skipped: true, reason: 'Missing email or username' }
    }
    if (await this.isDeliverySuppressed(email)) {
      return { success: false, skipped: true, reason: 'Email is suppressed/unsubscribed' }
    }

    const subject = t(
      'email.onboarding_nudge.subject',
      'Your GitHub profile README for @{username} is 1 click away',
      { username }
    )
    const resend = getResendClient()
    if (!resend || !isEmailConfigured()) {
      return { success: false, skipped: true, reason: 'Resend API key not configured' }
    }

    try {
      const claim = await this.claimPersistentEvent(username, 'onboarding_nudge', null)
      if (!claim.claimed) {
        return { success: false, skipped: true, reason: 'Onboarding nudge already sent' }
      }
      const idempotencyKey = `onboarding-nudge/${claim.attemptId ?? `${username.toLowerCase().trim()}-${Date.now()}`}`
      const { data, error } = await resend.emails.send(
        {
          from: getEmailSender(),
          replyTo: getEmailReplyTo(),
          to: [email],
          subject,
          react: React.createElement(OnboardingNudgeEmail, payload),
          headers: this.buildHeaders(email, username),
        },
        { idempotencyKey }
      )
      if (error) {
        if (providerRejected(error.statusCode)) {
          await this.finalizePersistentEvent(claim.attemptId, { release: true })
        }
        Sentry.captureException(new Error(`Resend Onboarding Nudge Error: ${error.message}`))
        return { success: false, error: error.message }
      }
      await this.finalizePersistentEvent(claim.attemptId, { messageId: data?.id })
      return { success: true, messageId: data?.id }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      Sentry.captureException(err)
      return { success: false, error: message }
    }
  }

  async sendProUpsellEmail(payload: ProUpsellEmailPayload): Promise<SendEmailResult> {
    const { email, username, locale = 'en' } = payload
    const t = getEmailTranslator(locale)

    if (!email || !username) {
      return { success: false, skipped: true, reason: 'Missing email or username' }
    }
    if (await this.isDeliverySuppressed(email)) {
      return { success: false, skipped: true, reason: 'Email is suppressed/unsubscribed' }
    }

    const subject = t(
      'email.pro_upsell.subject',
      'See who is viewing your GitHub README with GitAscii Pro'
    )
    const resend = getResendClient()
    if (!resend || !isEmailConfigured()) {
      return { success: false, skipped: true, reason: 'Resend API key not configured' }
    }

    try {
      const claim = await this.claimPersistentEvent(username, 'pro_upsell', null)
      if (!claim.claimed) {
        return { success: false, skipped: true, reason: 'Pro upsell already sent' }
      }
      const idempotencyKey = `pro-upsell/${claim.attemptId ?? `${username.toLowerCase().trim()}-${Date.now()}`}`
      const { data, error } = await resend.emails.send(
        {
          from: getEmailSender(),
          replyTo: getEmailReplyTo(),
          to: [email],
          subject,
          react: React.createElement(ProUpsellEmail, payload),
          headers: this.buildHeaders(email, username),
        },
        { idempotencyKey }
      )
      if (error) {
        if (providerRejected(error.statusCode)) {
          await this.finalizePersistentEvent(claim.attemptId, { release: true })
        }
        Sentry.captureException(new Error(`Resend Pro Upsell Error: ${error.message}`))
        return { success: false, error: error.message }
      }
      await this.finalizePersistentEvent(claim.attemptId, { messageId: data?.id })
      return { success: true, messageId: data?.id }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      Sentry.captureException(err)
      return { success: false, error: message }
    }
  }

  async sendWidgetErrorAlertEmail(
    payload: WidgetErrorAlertEmailPayload,
    attemptId: string
  ): Promise<SendEmailResult> {
    const { email, username, widgetName, locale = 'en' } = payload
    const t = getEmailTranslator(locale)
    const subject = t('email.widget_error.subject', 'Alert: Widget {widgetName} failed to render', {
      widgetName,
    })
    return this.sendProEmail(
      email,
      username,
      subject,
      React.createElement(WidgetErrorAlertEmail, payload),
      `widget-error/${attemptId}`
    )
  }

  async sendDailyDigestEmail(
    payload: DailyDigestEmailPayload,
    attemptId: string
  ): Promise<SendEmailResult> {
    const { email, username, locale = 'en' } = payload
    const t = getEmailTranslator(locale)
    const subject = payload.test
      ? t('email.test_digest.subject', 'Test GitAscii profile digest')
      : t('email.daily_digest.subject', 'Your GitAscii Daily Profile Digest')
    return this.sendProEmail(
      email,
      username,
      subject,
      React.createElement(DailyDigestEmail, payload),
      `digest/${attemptId}`
    )
  }

  private async sendProEmail(
    email: string,
    username: string,
    subject: string,
    react: React.ReactElement,
    idempotencyKey: string
  ): Promise<SendEmailResult> {
    if (!email || !username || (await this.isDeliverySuppressed(email))) {
      return { success: false, skipped: true, reason: 'No eligible recipient', subject }
    }
    const resend = getResendClient()
    if (!resend || !isEmailConfigured()) {
      return { success: false, skipped: true, reason: 'Email provider is unavailable', subject }
    }

    try {
      const { data, error } = await resend.emails.send(
        {
          from: getEmailSender(),
          replyTo: getEmailReplyTo(),
          to: [email],
          subject,
          react,
          headers: this.buildHeaders(email, username),
        },
        { idempotencyKey }
      )
      if (error || !data?.id) {
        const status = error?.statusCode ?? null
        Sentry.captureMessage(`Pro email provider response: ${status ?? 'unknown'}`, 'warning')
        return {
          success: false,
          rejected: providerRejected(status),
          error: 'Email provider did not confirm sending',
          subject,
        }
      }
      return { success: true, messageId: data.id, subject }
    } catch (err: unknown) {
      Sentry.captureException(err)
      return { success: false, error: 'Email provider response could not be confirmed', subject }
    }
  }

  unsubscribe(email: string, username: string = ''): void {
    recordSuppression(email, username, true, true)
  }

  isUnsubscribed(email: string): boolean {
    return isSuppressed(email)
  }

  async isDeliverySuppressed(email: string): Promise<boolean> {
    return isSuppressed(email) || (await hasEmailSuppression(email))
  }

  async unsubscribeFromDelivery(email: string, username: string): Promise<void> {
    await persistEmailSuppression(email)
    this.unsubscribe(email, username)
  }
}

export const emailService = new EmailService()
