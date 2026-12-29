import Stripe from 'stripe'

import { getUserByUsername, updateEntitlement } from '@/lib/db/repositories/userRepository'

import {
  STRIPE_SEARCH_LIMIT,
  STRIPE_SUBSCRIPTION_LIMIT,
  STRIPE_SUBSCRIPTION_STATUS,
} from '../constants/subscription'
import { PRO_PLAN_TIERS } from '../types/subscription'
import { invalidateEntitlementsCache, updateUserSettings } from './entitlements'

function getStripeClient(): Stripe | null {
  const apiKey = process.env.STRIPE_SECRET_KEY
  if (!apiKey) return null
  return new Stripe(apiKey)
}

function matchesCheckoutUsername(session: Stripe.Checkout.Session, normalizedUsername: string) {
  const ref = session.client_reference_id?.toLowerCase().trim()
  const metaUser = (session.metadata?.username || session.metadata?.github_username)
    ?.toLowerCase()
    .trim()
  return ref === normalizedUsername || metaUser === normalizedUsername
}

function isSessionRefundedOrCanceled(session: Stripe.Checkout.Session): boolean {
  const pi = session.payment_intent
  if (!pi || typeof pi === 'string') return false
  if (pi.status === 'canceled') return true
  const charge = pi.latest_charge
  if (charge && typeof charge !== 'string') {
    if (charge.refunded) return true
    if (
      typeof charge.amount_refunded === 'number' &&
      charge.amount_refunded > 0 &&
      typeof charge.amount === 'number' &&
      charge.amount_refunded >= charge.amount
    ) {
      return true
    }
  }
  return false
}

export async function syncUserFromStripe(username: string): Promise<{
  isPro: boolean
  tier: typeof PRO_PLAN_TIERS.PRO | typeof PRO_PLAN_TIERS.FREE
} | null> {
  const stripe = getStripeClient()
  if (!stripe) return null

  const normalizedUsername = username.toLowerCase().trim()

  try {
    const existingAccount = await getUserByUsername(normalizedUsername).catch(() => null)
    const revokedStatus = existingAccount?.entitlement?.stripe_subscription_status
    const revokedAtMs =
      revokedStatus === 'refunded' && existingAccount?.entitlement?.updated_at
        ? new Date(existingAccount.entitlement.updated_at).getTime()
        : null

    const query = `metadata['username']:'${normalizedUsername}'`

    let customer: Stripe.Customer | null = null

    try {
      const searchRes = await stripe.customers.search({
        query,
        limit: STRIPE_SEARCH_LIMIT,
      })
      if (searchRes.data.length > 0 && !searchRes.data[0].deleted) {
        customer = searchRes.data[0]
      }
    } catch {}

    // 1. Check completed paid one-time Checkout Sessions (including 100% coupon redemptions
    // where customer or payment_intent may be null), excluding refunded/canceled payments.
    try {
      const sessionsParams: Stripe.Checkout.SessionListParams = {
        status: 'complete',
        limit: 100,
        expand: ['data.payment_intent.latest_charge'],
        ...(customer ? { customer: customer.id } : {}),
      }
      const sessions = await stripe.checkout.sessions.list(sessionsParams)
      const paidSession = sessions.data.find((s) => {
        if (s.payment_status !== 'paid' || !matchesCheckoutUsername(s, normalizedUsername)) {
          return false
        }
        if (isSessionRefundedOrCanceled(s)) {
          return false
        }
        // Never resurrect a revoked/refunded entitlement from an older checkout session.
        if (
          revokedAtMs !== null &&
          typeof s.created === 'number' &&
          s.created * 1000 <= revokedAtMs
        ) {
          return false
        }
        return true
      })

      if (paidSession) {
        const customerId =
          typeof paidSession.customer === 'string'
            ? paidSession.customer
            : paidSession.customer?.id || customer?.id || undefined
        const paymentIntentId =
          typeof paidSession.payment_intent === 'string'
            ? paidSession.payment_intent
            : paidSession.payment_intent?.id || undefined

        await updateEntitlement({
          username: normalizedUsername,
          planTier: PRO_PLAN_TIERS.PRO,
          stripeCustomerId: customerId,
          stripePaymentIntentId: paymentIntentId,
          stripeSubscriptionStatus: paidSession.mode === 'payment' ? 'paid' : 'active',
        }).catch(() => {})

        invalidateEntitlementsCache(normalizedUsername)
        await updateUserSettings(normalizedUsername, {
          planTier: PRO_PLAN_TIERS.PRO,
          stripeCustomerId: customerId,
          stripeSubscriptionStatus: paidSession.mode === 'payment' ? 'paid' : 'active',
        }).catch(() => {})

        return { isPro: true, tier: PRO_PLAN_TIERS.PRO }
      }
    } catch {}

    if (!customer) {
      return null
    }

    // 2. Fallback: check legacy active subscriptions.
    const subscriptions = await stripe.subscriptions.list({
      customer: customer.id,
      status: 'all',
      limit: STRIPE_SUBSCRIPTION_LIMIT,
    })

    const activeSubscription = subscriptions.data.find(
      (sub) =>
        sub.status === STRIPE_SUBSCRIPTION_STATUS.ACTIVE ||
        sub.status === STRIPE_SUBSCRIPTION_STATUS.TRIALING
    )

    if (activeSubscription) {
      const priceId = activeSubscription.items.data[0]?.price?.id
      const currentPeriodEnd = (activeSubscription as unknown as { current_period_end?: number })
        .current_period_end

      await updateUserSettings(normalizedUsername, {
        planTier: PRO_PLAN_TIERS.PRO,
        stripeCustomerId: customer.id,
        stripeSubscriptionId: activeSubscription.id,
        stripePriceId: priceId,
        stripeSubscriptionStatus: activeSubscription.status,
        stripeCurrentPeriodEnd: currentPeriodEnd,
      }).catch(() => {})

      return { isPro: true, tier: PRO_PLAN_TIERS.PRO }
    }
  } catch {}

  return null
}
