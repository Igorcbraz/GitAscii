import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import Stripe from 'stripe'

import { getEmailRecipient } from '@/features/pro/server/emailDispatch'
import {
  getUserByStripeCustomer,
  getUserSettings,
  invalidateEntitlementsCache,
  updateUserSettings,
} from '@/features/pro/server/entitlements'
import { getProRedisClient } from '@/features/pro/server/redisClient'
import { refreshProSocialProof } from '@/features/pro/server/socialProofStore'
import { sendCheckoutEvent, sendCheckoutPaymentFailure } from '@/lib/analytics/measurement-protocol'
import {
  ensureUser,
  getUserBySubscriptionId,
  getUserByUsername,
  isStripeEventProcessed,
  revokeRefundedProEntitlement,
  tryRecordStripeEvent,
  updateEntitlement,
} from '@/lib/db/repositories/userRepository'
import { emailService } from '@/lib/email/service'

export const dynamic = 'force-dynamic'

function getStripeClient(): Stripe {
  const apiKey = process.env.STRIPE_SECRET_KEY
  if (!apiKey) {
    throw new Error('STRIPE_SECRET_KEY is missing from environment variables.')
  }
  return new Stripe(apiKey)
}

type EventLockStatus = 'new' | 'completed' | 'in_flight'

async function checkAndAcquireEventLock(eventId: string): Promise<EventLockStatus> {
  const redis = getProRedisClient()
  const key = `gitascii:stripe:event:${eventId}`

  try {
    const alreadyProcessed = await isStripeEventProcessed(eventId)
    if (alreadyProcessed) {
      void redis.set(key, 'completed', { ex: 30 * 24 * 60 * 60 }).catch((error) => {
        console.warn('[Stripe Webhook] Failed to cache completed event status:', error)
      })
      return 'completed'
    }
  } catch (e) {
    console.error('[Stripe Webhook] PostgreSQL event check failed:', e)
    throw e
  }

  try {
    const status = await redis.get<string>(key)
    if (status === 'in_flight') return 'in_flight'
  } catch (e) {
    console.warn('[Stripe Webhook] Redis lock read warning:', e)
  }

  try {
    const acquired = await redis.set(key, 'in_flight', { nx: true, ex: 120 })
    if (acquired) {
      return 'new'
    }
    return 'in_flight'
  } catch (e) {
    console.warn('[Stripe Webhook] Failed to acquire Redis lock:', e)
    return 'new'
  }
}

async function markEventCompleted(eventId: string): Promise<void> {
  try {
    const redis = getProRedisClient()
    await redis.set(`gitascii:stripe:event:${eventId}`, 'completed', {
      ex: 30 * 24 * 60 * 60,
    })
  } catch (e) {
    console.warn('[Stripe Webhook] Error marking event completed in Redis:', e)
  }
}

async function releaseRedisEventLock(eventId: string): Promise<void> {
  try {
    const redis = getProRedisClient()
    await redis.del(`gitascii:stripe:event:${eventId}`)
  } catch (error) {
    console.warn('[Stripe Webhook] Failed to release optional Redis event lock:', error)
  }
}

async function resolveUsername(
  stripe: Stripe,
  target: {
    clientReferenceId?: string | null
    metadata?: Stripe.Metadata | null
    customerId?: string | null
    subscriptionId?: string | null
  }
): Promise<string | null> {
  if (target.clientReferenceId && target.clientReferenceId.trim().length > 0) {
    return target.clientReferenceId.toLowerCase().trim()
  }

  const fromMeta = target.metadata?.username || target.metadata?.github_username
  if (fromMeta && fromMeta.trim().length > 0) {
    return fromMeta.toLowerCase().trim()
  }

  if (target.customerId) {
    const cachedUser = await getUserByStripeCustomer(target.customerId)
    if (cachedUser && cachedUser.trim().length > 0) {
      return cachedUser.toLowerCase().trim()
    }
  }

  if (target.subscriptionId) {
    try {
      const userFromSub = await getUserBySubscriptionId(target.subscriptionId)
      if (userFromSub?.user.username) {
        return userFromSub.user.username.toLowerCase().trim()
      }
    } catch (error) {
      console.warn('[Stripe Webhook] Failed to resolve user by subscription in PostgreSQL:', error)
    }
  }

  if (target.customerId) {
    try {
      const customer = await stripe.customers.retrieve(target.customerId)
      if (customer && !customer.deleted) {
        const custMetaUser = customer.metadata?.username || customer.metadata?.github_username
        if (custMetaUser && custMetaUser.trim().length > 0) {
          const u = custMetaUser.toLowerCase().trim()
          const redis = getProRedisClient()
          await redis.set(`gitascii:stripe:customer:${target.customerId}`, u)
          return u
        }
      }
    } catch (err) {
      console.warn(
        `[Stripe Webhook] Failed to fetch customer ${target.customerId} from Stripe API:`,
        err
      )
    }
  }

  return null
}

export async function POST(req: Request) {
  const body = await req.text()
  const headerList = await headers()
  const signature = headerList.get('stripe-signature')
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  if (!signature || !webhookSecret) {
    console.error('[Stripe Webhook] Missing signature or webhook secret.')
    return NextResponse.json(
      { error: 'Missing stripe signature or STRIPE_WEBHOOK_SECRET.' },
      { status: 400 }
    )
  }

  let event: Stripe.Event
  let stripe: Stripe

  try {
    stripe = getStripeClient()
    event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret)
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error)
    console.error('[Stripe Webhook] Signature verification failed:', message)
    return NextResponse.json({ error: `Webhook Error: ${message}` }, { status: 400 })
  }

  const lockStatus = await checkAndAcquireEventLock(event.id)
  if (lockStatus === 'completed') {
    console.log(`[Stripe Webhook] Duplicate event already completed: ${event.id}`)
    return NextResponse.json({ received: true, duplicate: true }, { status: 200 })
  }
  if (lockStatus === 'in_flight') {
    console.warn(`[Stripe Webhook] Event currently in flight: ${event.id}`)
    return NextResponse.json({ error: 'Event currently in flight' }, { status: 429 })
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded': {
        const session = event.data.object as Stripe.Checkout.Session

        if (session.payment_status !== 'paid') {
          console.log(
            `[Stripe Webhook] Ignoring ${event.type} with unpaid status (${session.payment_status})`
          )
          break
        }

        const customerId =
          typeof session.customer === 'string' ? session.customer : session.customer?.id || null

        const subscriptionId =
          typeof session.subscription === 'string'
            ? session.subscription
            : session.subscription?.id || undefined

        const paymentIntentId =
          typeof session.payment_intent === 'string'
            ? session.payment_intent
            : session.payment_intent?.id || undefined

        const username = await resolveUsername(stripe, {
          clientReferenceId: session.client_reference_id,
          metadata: session.metadata,
          customerId,
          subscriptionId,
        })

        if (!username) {
          console.warn(`[Stripe Webhook] ${event.type} received without identifiable user.`)
          break
        }

        if (customerId) {
          try {
            await stripe.customers.update(customerId, {
              metadata: { username },
            })
          } catch (error) {
            console.warn('[Stripe Webhook] Failed to attach username to Stripe customer:', error)
          }
        }

        const stripeRealEmail = getEmailRecipient(session.customer_details?.email || undefined)
        if (stripeRealEmail) {
          try {
            const existingAccount = await getUserByUsername(username)
            const currentEmail = existingAccount?.user.email?.toLowerCase().trim() || ''
            if (!currentEmail || currentEmail.endsWith('@users.noreply.github.com')) {
              await ensureUser(username, {
                email: stripeRealEmail,
                name: existingAccount?.user.name || session.customer_details?.name || undefined,
              })
            }
          } catch (error) {
            console.warn('[Stripe Webhook] Non-blocking email sync from Stripe failed:', error)
          }
        }

        await updateEntitlement({
          eventId: event.id,
          eventType: event.type,
          username,
          planTier: 'pro',
          stripeCustomerId: customerId || undefined,
          stripeSubscriptionId: subscriptionId,
          stripePaymentIntentId: paymentIntentId,
          stripeSubscriptionStatus: session.mode === 'payment' ? 'paid' : 'active',
          eventCreatedAt: event.created,
        })

        invalidateEntitlementsCache(username)
        await updateUserSettings(username, {
          planTier: 'pro',
          stripeCustomerId: customerId || undefined,
          stripeSubscriptionId: subscriptionId,
          stripeSubscriptionStatus: session.mode === 'payment' ? 'paid' : 'active',
        })

        try {
          const redis = getProRedisClient()
          await redis.sadd('gitascii:pro:customers', username)
          await refreshProSocialProof()
        } catch (e) {
          console.warn('[Stripe Webhook] Failed to update social proof set:', e)
        }

        console.log(`[Stripe Webhook] Verified checkout completed for user: ${username}`)
        await sendCheckoutEvent(session, 'purchase').catch((error) => {
          console.warn('[Stripe Webhook] Purchase analytics delivery failed:', error)
        })
        try {
          const dbAccount = await getUserByUsername(username)
          const recipient = getEmailRecipient(
            session.customer_details?.email || undefined,
            dbAccount?.user.email || undefined
          )
          if (recipient) {
            await emailService.sendProWelcomeEmail({
              username,
              name: dbAccount?.user.name || session.customer_details?.name || username,
              email: recipient,
            })
          }
        } catch (error) {
          console.warn('[Stripe Webhook] Non-blocking Pro welcome email failed:', error)
        }
        break
      }

      case 'checkout.session.expired': {
        const session = event.data.object as Stripe.Checkout.Session
        await sendCheckoutEvent(session, 'checkout_expired').catch((error) => {
          console.warn('[Stripe Webhook] Checkout expiration analytics delivery failed:', error)
        })
        try {
          const customerId =
            typeof session.customer === 'string' ? session.customer : session.customer?.id || null
          const username = await resolveUsername(stripe, {
            clientReferenceId: session.client_reference_id,
            metadata: session.metadata,
            customerId,
          })
          if (username) {
            const dbAccount = await getUserByUsername(username)
            if (dbAccount?.entitlement.plan_tier !== 'pro') {
              const recipient = getEmailRecipient(
                session.customer_details?.email || undefined,
                dbAccount?.user.email || undefined
              )
              if (recipient) {
                await emailService.sendCheckoutAbandonedEmail({
                  username,
                  name: dbAccount?.user.name || session.customer_details?.name || username,
                  email: recipient,
                })
              }
            }
          }
        } catch (error) {
          console.warn('[Stripe Webhook] Non-blocking checkout abandoned email failed:', error)
        }
        break
      }

      case 'payment_intent.payment_failed': {
        const intent = event.data.object as Stripe.PaymentIntent
        await sendCheckoutPaymentFailure(intent).catch((error) => {
          console.warn('[Stripe Webhook] Payment failure analytics delivery failed:', error)
        })
        try {
          const customerId =
            typeof intent.customer === 'string' ? intent.customer : intent.customer?.id || null
          const username = await resolveUsername(stripe, {
            metadata: intent.metadata,
            customerId,
          })
          if (username) {
            const dbAccount = await getUserByUsername(username)
            const recipient = getEmailRecipient(
              intent.receipt_email || undefined,
              dbAccount?.user.email || undefined
            )
            if (recipient) {
              const amountDue =
                typeof intent.amount === 'number' && intent.currency
                  ? `${(intent.amount / 100).toFixed(2)} ${intent.currency.toUpperCase()}`
                  : undefined
              await emailService.sendPaymentFailedEmail({
                username,
                name: dbAccount?.user.name || username,
                email: recipient,
                amountDue,
              })
            }
          }
        } catch (error) {
          console.warn('[Stripe Webhook] Non-blocking payment failed email failed:', error)
        }
        break
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription
        const customerId =
          typeof subscription.customer === 'string'
            ? subscription.customer
            : subscription.customer?.id || null

        const username = await resolveUsername(stripe, {
          metadata: subscription.metadata,
          customerId,
          subscriptionId: subscription.id,
        })

        if (!username) {
          console.warn(
            `[Stripe Webhook] Subscription event without identified user: ${subscription.id}`
          )
          break
        }

        const status = subscription.status
        const priceId = subscription.items.data[0]?.price?.id
        const currentPeriodEnd = (subscription as any).current_period_end
        const isActive = status === 'active' || status === 'trialing'

        const current = await getUserByUsername(username)
        const isLifetimePro = Boolean(
          current?.entitlement.plan_tier === 'pro' &&
          (current.entitlement.stripe_payment_intent_id ||
            current.entitlement.stripe_subscription_status === 'paid')
        )

        const effectiveTier = isActive || isLifetimePro ? 'pro' : 'free'

        await updateEntitlement({
          eventId: event.id,
          eventType: event.type,
          username,
          planTier: effectiveTier,
          stripeCustomerId: customerId || undefined,
          stripeSubscriptionId: subscription.id,
          stripePriceId: priceId,
          stripeSubscriptionStatus: status,
          stripeCurrentPeriodEnd: currentPeriodEnd,
          eventCreatedAt: event.created,
        })

        await updateUserSettings(username, {
          planTier: effectiveTier,
          stripeCustomerId: customerId || undefined,
          stripeSubscriptionId: subscription.id,
          stripePriceId: priceId,
          stripeSubscriptionStatus: status,
          stripeCurrentPeriodEnd: currentPeriodEnd,
        })

        console.log(
          `[Stripe Webhook] Subscription status updated for ${username}: status=${status}, pro=${isActive}`
        )
        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        const customerId =
          typeof subscription.customer === 'string'
            ? subscription.customer
            : subscription.customer?.id || null

        const username = await resolveUsername(stripe, {
          metadata: subscription.metadata,
          customerId,
          subscriptionId: subscription.id,
        })

        if (username) {
          const current = await getUserByUsername(username)
          if (!current) break

          if (
            current.entitlement.stripe_subscription_id &&
            current.entitlement.stripe_subscription_id !== subscription.id
          ) {
            console.warn(
              `[Stripe Webhook] Ignored subscription.deleted for @${username}: event sub ${subscription.id} does not match current sub ${current.entitlement.stripe_subscription_id}`
            )
            await tryRecordStripeEvent(event.id, event.type, event.created, username)
            break
          }

          if (
            current.entitlement.plan_tier === 'pro' &&
            (current.entitlement.stripe_payment_intent_id ||
              current.entitlement.stripe_subscription_status === 'paid')
          ) {
            console.log(
              `[Stripe Webhook] Preserving Pro for @${username} due to lifetime one-time payment`
            )
            await tryRecordStripeEvent(event.id, event.type, event.created, username)
            break
          }

          await updateEntitlement({
            eventId: event.id,
            eventType: event.type,
            username,
            planTier: 'free',
            stripeSubscriptionId: subscription.id,
            stripeSubscriptionStatus: 'canceled',
            eventCreatedAt: event.created,
          })

          await updateUserSettings(username, {
            planTier: 'free',
            stripeSubscriptionId: subscription.id,
            stripeSubscriptionStatus: 'canceled',
          })

          try {
            const recipient = getEmailRecipient(undefined, current.user.email || undefined)
            if (recipient) {
              await emailService.sendSubscriptionCancelledEmail({
                username,
                name: current.user.name || username,
                email: recipient,
              })
            }
          } catch (error) {
            console.warn(
              '[Stripe Webhook] Non-blocking subscription cancelled email failed:',
              error
            )
          }

          console.log(`[Stripe Webhook] Subscription deleted. Revoked PRO access for: ${username}`)
        }
        break
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice
        const customerId =
          typeof invoice.customer === 'string' ? invoice.customer : invoice.customer?.id || null
        const subscriptionId =
          typeof (invoice as any).subscription === 'string'
            ? (invoice as any).subscription
            : (invoice as any).subscription?.id

        const username = await resolveUsername(stripe, {
          customerId,
          subscriptionId,
        })

        if (username) {
          console.warn(`[Stripe Webhook] Payment failed on invoice for user: ${username}`)

          const current = await getUserByUsername(username)
          if (!current) break

          if (
            current.entitlement.plan_tier === 'pro' &&
            (current.entitlement.stripe_payment_intent_id ||
              current.entitlement.stripe_subscription_status === 'paid')
          ) {
            console.log(
              `[Stripe Webhook] Preserving Pro for @${username} with lifetime payment despite failed invoice`
            )
            await tryRecordStripeEvent(event.id, event.type, event.created, username)
            break
          }

          if (
            subscriptionId &&
            current.entitlement.stripe_subscription_id &&
            current.entitlement.stripe_subscription_id !== subscriptionId
          ) {
            console.warn(
              `[Stripe Webhook] Payment failed for unrelated subscription ${subscriptionId} for user ${username}`
            )
            await tryRecordStripeEvent(event.id, event.type, event.created, username)
            break
          }

          let subscriptionStatus = 'past_due'
          let isStillPro = true

          if (subscriptionId) {
            try {
              const sub = await stripe.subscriptions.retrieve(subscriptionId)
              subscriptionStatus = sub.status
              isStillPro =
                sub.status === 'active' || sub.status === 'trialing' || sub.status === 'past_due'
            } catch (err) {
              console.warn(
                '[Stripe Webhook] Could not retrieve subscription during payment_failed:',
                err
              )
            }
          }

          const currentSettings = await getUserSettings(username)
          const newTier = isStillPro ? currentSettings.planTier : 'free'

          await updateEntitlement({
            eventId: event.id,
            eventType: event.type,
            username,
            planTier: newTier,
            stripeSubscriptionId: subscriptionId,
            stripeSubscriptionStatus: subscriptionStatus,
            eventCreatedAt: event.created,
          })

          await updateUserSettings(username, {
            planTier: newTier,
            stripeSubscriptionId: subscriptionId,
            stripeSubscriptionStatus: subscriptionStatus,
          })

          try {
            const recipient = getEmailRecipient(
              invoice.customer_email || undefined,
              current.user.email || undefined
            )
            if (recipient) {
              const amountDue =
                typeof invoice.amount_due === 'number' && invoice.currency
                  ? `${(invoice.amount_due / 100).toFixed(2)} ${invoice.currency.toUpperCase()}`
                  : undefined
              await emailService.sendPaymentFailedEmail({
                username,
                name: current.user.name || username,
                email: recipient,
                amountDue,
              })
            }
          } catch (error) {
            console.warn(
              '[Stripe Webhook] Non-blocking invoice payment failed email failed:',
              error
            )
          }
        }
        break
      }

      case 'charge.refunded': {
        const charge = event.data.object as Stripe.Charge
        const isFullRefund =
          Boolean(charge.refunded) ||
          (typeof charge.amount === 'number' &&
            charge.amount > 0 &&
            charge.amount_refunded >= charge.amount)

        if (!isFullRefund) {
          console.log('[Stripe Webhook] Partial refund received; preserving Pro access.')
          break
        }

        const customerId =
          typeof charge.customer === 'string' ? charge.customer : charge.customer?.id || null
        const username = await resolveUsername(stripe, {
          metadata: charge.metadata,
          customerId,
        })

        if (!username) {
          console.warn('[Stripe Webhook] charge.refunded received without identifiable user.')
          break
        }

        const revoked = await revokeRefundedProEntitlement({
          username,
          eventId: event.id,
          eventCreatedAt: event.created,
        })

        if (revoked) {
          invalidateEntitlementsCache(username)
          try {
            const redis = getProRedisClient()
            await redis.srem('gitascii:pro:customers', username)
            await refreshProSocialProof()
          } catch (e) {
            console.warn('[Stripe Webhook] Failed to update social proof after refund:', e)
          }
          try {
            const dbAccount = await getUserByUsername(username)
            const recipient = getEmailRecipient(
              charge.billing_details?.email || charge.receipt_email || undefined,
              dbAccount?.user.email || undefined
            )
            if (recipient) {
              await emailService.sendSubscriptionCancelledEmail({
                username,
                name: dbAccount?.user.name || username,
                email: recipient,
              })
            }
          } catch (error) {
            console.warn('[Stripe Webhook] Non-blocking refund email failed:', error)
          }
          console.log(`[Stripe Webhook] Full refund processed. Revoked Pro for: ${username}`)
        }
        break
      }

      default:
        break
    }

    await markEventCompleted(event.id)
    return NextResponse.json({ received: true }, { status: 200 })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error)
    if (message.includes('already processed')) {
      console.warn(`[Stripe Webhook] Duplicate event ${event.id} suppressed gracefully:`, message)
      await markEventCompleted(event.id)
      return NextResponse.json({ received: true, deduplicated: true }, { status: 200 })
    }
    console.error('[Stripe Webhook Handler Error]:', error)
    await releaseRedisEventLock(event.id)
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 })
  }
}
