import { z } from 'zod'

import { hasDbConfig } from '@/lib/db/client'
import {
  claimEmailDispatch,
  finishEmailDispatch,
} from '@/lib/db/repositories/emailDispatchRepository'
import { getUserByUsername } from '@/lib/db/repositories/userRepository'
import { isEmailConfigured } from '@/lib/email/client'
import { emailService } from '@/lib/email/service'
import type { SendEmailResult } from '@/lib/email/types'

import { type LogEmailParams, logSentEmail, MAX_TEST_DIGESTS } from './emailLogStore'
import { getProEntitlements, getUserSettings } from './entitlements'

const SECONDS_PER_HOUR = 3600
const TEST_DIGEST_COOLDOWN_SECONDS = 90 * 24 * SECONDS_PER_HOUR

export const recipientSchema = z
  .email()
  .max(255)
  .refine(
    (email) => !email.toLowerCase().endsWith('@users.noreply.github.com'),
    'Use an address that can receive email'
  )

export function getEmailRecipient(customAddress?: string, accountEmail?: string) {
  const email = (customAddress?.trim() || accountEmail?.trim() || '').toLowerCase()
  return recipientSchema.safeParse(email).success ? email : null
}

export function isProEmailAvailable(): boolean {
  return (
    hasDbConfig() &&
    isEmailConfigured() &&
    (process.env.NODE_ENV !== 'production' ||
      Boolean(process.env.EMAIL_TOKEN_SECRET?.trim() || process.env.SESSION_SECRET?.trim()))
  )
}

export async function recordProEmailResult(
  attemptId: string,
  result: SendEmailResult,
  log: Omit<LogEmailParams, 'subject' | 'status' | 'messageId' | 'errorMessage'>
) {
  const messageId = result.success ? result.messageId : undefined
  await finishEmailDispatch(attemptId, { messageId, release: result.skipped || result.rejected })
  if (result.skipped) return
  await logSentEmail({
    ...log,
    subject: result.subject || log.templateName,
    status: messageId ? 'sent' : 'failed',
    messageId,
    errorMessage: messageId ? null : result.error || 'Provider did not return a message ID',
  })
}

export async function claimTestDigest(username: string) {
  for (let slot = 1; slot <= MAX_TEST_DIGESTS; slot += 1) {
    const attemptId = await claimEmailDispatch(
      username,
      `test-digest:${slot}`,
      TEST_DIGEST_COOLDOWN_SECONDS
    )
    if (attemptId) return attemptId
  }
  return null
}

const MAX_WIDGET_ALERTS_PER_HOUR = 3

async function claimHourlyWidgetAlertSlot(username: string): Promise<boolean> {
  for (let slot = 0; slot < MAX_WIDGET_ALERTS_PER_HOUR; slot++) {
    const claimed = await claimEmailDispatch(
      username,
      `widget-alert-hourly-cap:${slot}`,
      SECONDS_PER_HOUR
    )
    if (claimed) return true
  }
  return false
}

export async function dispatchWidgetErrorAlert(
  username: string,
  profileSlug: string,
  widgetId: string,
  widgetName: string
) {
  if (!isProEmailAvailable()) return
  const entitlements = await getProEntitlements(username)
  if (entitlements.tier === 'free' || !entitlements.widgetErrorAlertsEnabled) return

  const [settings, account] = await Promise.all([
    getUserSettings(username),
    getUserByUsername(username),
  ])
  if (!settings.emailAlertsEnabled) return
  const recipientEmail = getEmailRecipient(
    settings.alertEmailAddress,
    account?.user.email || undefined
  )
  if (!recipientEmail || (await emailService.isDeliverySuppressed(recipientEmail))) return

  const eventKey = `widget-alert:${JSON.stringify([profileSlug, widgetId])}`
  const attemptId = await claimEmailDispatch(username, eventKey, SECONDS_PER_HOUR)
  if (!attemptId) return

  const withinHourlyCap = await claimHourlyWidgetAlertSlot(username)
  if (!withinHourlyCap) {
    await finishEmailDispatch(attemptId, { release: true }).catch(() => {})
    return
  }

  const displayWidgetName = widgetName.replace(/[\r\n]/g, ' ').slice(0, 100)
  const result = await emailService.sendWidgetErrorAlertEmail(
    {
      username,
      email: recipientEmail,
      profileSlug,
      widgetName: displayWidgetName,
      errorMessage:
        'A GitHub Actions publication reported a widget failure. Open GitAscii to review the incident.',
    },
    attemptId
  )
  await recordProEmailResult(attemptId, result, {
    username,
    recipientEmail,
    templateName: 'WidgetErrorAlertEmail',
    reason: 'Widget failure reported by publication telemetry',
    relatedWidget: displayWidgetName,
    relatedProfile: profileSlug,
  })
}
