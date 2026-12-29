'use client'

import { analytics } from './index'

export const PRO_ITEM = {
  item_id: 'gitascii-pro-lifetime',
  item_name: 'GitAscii Pro Lifetime',
  quantity: 1,
}

export interface ProOfferAnalyticsContext {
  currency?: string
  price?: number
}

export function trackProOffer(context?: ProOfferAnalyticsContext) {
  analytics.track('view_item', {
    ...(context?.currency ? { currency: context.currency } : {}),
    ...(typeof context?.price === 'number' ? { value: context.price } : {}),
    items: [
      {
        ...PRO_ITEM,
        ...(typeof context?.price === 'number' ? { price: context.price } : {}),
      },
    ],
  })
}

export function trackCheckoutIntent(context?: ProOfferAnalyticsContext) {
  analytics.track('begin_checkout', {
    ...(context?.currency ? { currency: context.currency } : {}),
    ...(typeof context?.price === 'number' ? { value: context.price } : {}),
    items: [
      {
        ...PRO_ITEM,
        ...(typeof context?.price === 'number' ? { price: context.price } : {}),
      },
    ],
  })
}

function readCookieValue(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${escaped}=([^;]+)`))
  return match?.[1] ? decodeURIComponent(match[1]) : undefined
}

function parseGaClientIdFromCookie(): string | undefined {
  const raw = readCookieValue('_ga')
  if (!raw) return undefined
  const match = /^GA\d+\.\d+\.(\d+\.\d+)$/.exec(raw.trim())
  return match?.[1]
}

function parseGaSessionIdFromCookie(measurementId: string): string | undefined {
  const suffix = measurementId.replace(/^G-/, '')
  if (!suffix) return undefined
  const raw = readCookieValue(`_ga_${suffix}`)
  if (!raw) return undefined
  // GS1.1.<sessionId>... or GS2.1.s<sessionId>$...
  const gs1 = /^GS1\.\d+\.(\d+)/.exec(raw.trim())
  if (gs1?.[1]) return gs1[1]
  const gs2 = /^GS2\.\d+\..*?\bs(\d+)/.exec(raw.trim())
  return gs2?.[1]
}

// Attach GA identifiers when GA is active. Falls back to GA4 first-party cookies so
// server-side Measurement Protocol purchase/abandonment events keep high attribution.
export async function getGAIdentifiers(): Promise<{
  ga_client_id?: string
  ga_session_id?: string
}> {
  const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID
  if (process.env.NODE_ENV !== 'production' || !measurementId) return {}

  const cookieClientId = parseGaClientIdFromCookie()
  const cookieSessionId = parseGaSessionIdFromCookie(measurementId)

  if (!window.gtag) {
    return { ga_client_id: cookieClientId, ga_session_id: cookieSessionId }
  }

  const read = (field: 'client_id' | 'session_id') =>
    new Promise<string | undefined>((resolve) => {
      const timer = window.setTimeout(() => resolve(undefined), 800)
      const finish = (value: unknown) => {
        window.clearTimeout(timer)
        resolve(typeof value === 'string' || typeof value === 'number' ? String(value) : undefined)
      }
      try {
        window.gtag?.('get', measurementId, field, finish)
      } catch {
        finish(undefined)
      }
    })

  const [gtagClientId, gtagSessionId] = await Promise.all([read('client_id'), read('session_id')])
  return {
    ga_client_id: gtagClientId || cookieClientId,
    ga_session_id: gtagSessionId || cookieSessionId,
  }
}
