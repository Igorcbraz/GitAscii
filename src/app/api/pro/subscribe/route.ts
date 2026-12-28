import { NextResponse } from 'next/server'
import Stripe from 'stripe'

import { isProUser } from '@/features/pro/server/entitlements'
import { checkoutPath } from '@/features/pro/utils/checkoutPath'
import { checkoutAnalyticsMetadata } from '@/lib/analytics/measurement-protocol'
import { getSession } from '@/lib/auth'

export const dynamic = 'force-dynamic'

function getStripeClient() {
  const apiKey = process.env.STRIPE_SECRET_KEY
  if (!apiKey) {
    throw new Error('STRIPE_SECRET_KEY is missing from environment variables.')
  }
  return new Stripe(apiKey, { timeout: 8000, maxNetworkRetries: 1 })
}

const EUROZONE_COUNTRIES = new Set([
  'AT',
  'BE',
  'CY',
  'EE',
  'FI',
  'FR',
  'DE',
  'GR',
  'HR',
  'IE',
  'IT',
  'LT',
  'LU',
  'LV',
  'MT',
  'NL',
  'PT',
  'SI',
  'SK',
  'ES',
])

function resolveCheckoutCurrency(
  headers: Headers | undefined,
  bodyLocale?: unknown
): 'brl' | 'usd' | 'eur' | 'gbp' | 'jpy' | 'inr' | 'cad' | 'aud' {
  const cfCountry = headers?.get('cf-ipcountry')?.trim().toUpperCase()
  if (cfCountry && cfCountry !== 'XX' && cfCountry !== 'T1') {
    if (cfCountry === 'BR') return 'brl'
    if (EUROZONE_COUNTRIES.has(cfCountry)) return 'eur'
    if (cfCountry === 'GB') return 'gbp'
    if (cfCountry === 'JP') return 'jpy'
    if (cfCountry === 'IN') return 'inr'
    if (cfCountry === 'CA') return 'cad'
    if (cfCountry === 'AU') return 'aud'
    return 'usd'
  }

  const localeHint =
    typeof bodyLocale === 'string' && bodyLocale.trim()
      ? bodyLocale.trim().toLowerCase()
      : (headers?.get('accept-language') ?? '').toLowerCase()

  if (/^pt(-br)?\b/.test(localeHint)) return 'brl'
  if (/^(de|fr|es|it)\b/.test(localeHint)) return 'eur'
  if (/^ja\b/.test(localeHint)) return 'jpy'
  return 'usd'
}

function resolvePriceId(acceptLanguage: string | null): string | undefined {
  const basePriceId = process.env.STRIPE_PRICE_ID
  if (basePriceId) {
    return basePriceId
  }

  const priceBrl = process.env.STRIPE_PRICE_ID_BRL
  const priceUsd = process.env.STRIPE_PRICE_ID_USD

  if (priceBrl && priceUsd) {
    const isPortuguese = acceptLanguage && /pt(-[A-Z]{2})?/i.test(acceptLanguage)
    return isPortuguese ? priceBrl : priceUsd
  }

  return priceBrl || priceUsd
}

export async function POST(request: Request) {
  const session = await getSession()
  if (!session || !session.username) {
    return NextResponse.json({ error: 'Unauthorized. Please login with GitHub.' }, { status: 401 })
  }

  const username = session.username.toLowerCase().trim()
  const rawEmail = session.email?.trim()
  const userEmail =
    rawEmail &&
    rawEmail.includes('@') &&
    !rawEmail.toLowerCase().endsWith('@users.noreply.github.com')
      ? rawEmail
      : undefined

  const isAlreadyPro = await isProUser(username)
  if (isAlreadyPro) {
    return NextResponse.json(
      { error: 'You already have Pro access.', code: 'already_pro' },
      { status: 409 }
    )
  }

  const headers = request?.headers
  const body = await request.json().catch(() => null)
  const analyticsMetadata = checkoutAnalyticsMetadata(body)
  const returnPath = checkoutPath(body?.return_path)
  const acceptLanguage = headers?.get('accept-language') ?? null
  const priceId = resolvePriceId(acceptLanguage)
  const priceLookupKey = process.env.STRIPE_PRICE_LOOKUP_KEY?.trim()
  const secretKey = process.env.STRIPE_SECRET_KEY
  const directCheckoutUrl = process.env.PRO_CHECKOUT_URL || process.env.STRIPE_CHECKOUT_URL

  const origin = new URL(process.env.NEXT_PUBLIC_APP_URL || request.url).origin

  if (secretKey && (priceId || priceLookupKey)) {
    try {
      const stripe = getStripeClient()
      let checkoutPriceId = priceId
      let checkoutCurrency: string | undefined

      if (priceLookupKey) {
        const priceList = await stripe.prices.list({
          lookup_keys: [priceLookupKey],
          active: true,
          limit: 1,
          expand: ['data.currency_options'],
        })
        const matchedPrice = priceList.data[0]
        checkoutPriceId = matchedPrice?.id
        const desiredCurrency = resolveCheckoutCurrency(headers, body?.locale)
        const options = matchedPrice?.currency_options
        if (options && desiredCurrency in options) {
          checkoutCurrency = desiredCurrency
        } else if (options && 'usd' in options) {
          checkoutCurrency = 'usd'
        }
      }

      if (!checkoutPriceId) throw new Error('The configured Pro price is unavailable.')
      const checkoutSession = await stripe.checkout.sessions.create({
        mode: 'payment',
        customer_creation: 'always',
        customer_email: userEmail,
        ...(checkoutCurrency ? { currency: checkoutCurrency } : {}),
        line_items: [
          {
            price: checkoutPriceId,
            quantity: 1,
          },
        ],
        allow_promotion_codes: true,
        client_reference_id: username,
        metadata: {
          username,
          githubId: String(session.githubId),
          ...analyticsMetadata,
        },
        payment_intent_data: {
          metadata: {
            username,
            githubId: String(session.githubId),
            ...analyticsMetadata,
          },
        },
        success_url: `${origin}${returnPath}?checkout=success`,
        cancel_url: `${origin}${returnPath}?checkout=cancelled`,
      })

      if (checkoutSession.url) {
        return NextResponse.json({
          checkoutUrl: checkoutSession.url,
          checkoutProvider: 'stripe',
          redirect: true,
        })
      }
      throw new Error('Checkout session is missing a URL')
    } catch (error) {
      console.error('[Stripe Checkout Session Error]:', error)
      return NextResponse.json(
        { error: 'Unable to create checkout session. Please try again.' },
        { status: 502 }
      )
    }
  }

  if (directCheckoutUrl) {
    try {
      const url = new URL(directCheckoutUrl)
      if (url.protocol !== 'https:' || url.username || url.password) {
        throw new Error('Invalid hosted checkout URL')
      }
      url.searchParams.set('client_reference_id', username)
      if (userEmail) {
        url.searchParams.set('prefilled_email', userEmail)
      }
      return NextResponse.json({
        checkoutUrl: url.toString(),
        checkoutProvider: 'external',
        redirect: true,
      })
    } catch {
      return NextResponse.json(
        {
          error: 'The checkout link is unavailable.',
        },
        { status: 503 }
      )
    }
  }

  return NextResponse.json(
    { error: 'Checkout is currently being configured. Please contact support.' },
    { status: 503 }
  )
}
