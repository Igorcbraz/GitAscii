export type ProCheckoutCurrency = 'brl' | 'usd' | 'eur' | 'gbp' | 'jpy' | 'inr' | 'cad' | 'aud'

export const PRO_COUNTRY_COOKIE_NAME = 'gitascii_country'

export const EUROZONE_COUNTRIES = new Set([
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

export function normalizeCountryCode(raw?: string | null): string | null {
  if (!raw) return null
  const upper = raw.trim().toUpperCase()
  if (!/^[A-Z]{2}$/.test(upper) || upper === 'XX' || upper === 'T1') return null
  return upper
}

export function resolveCurrencyFromCountry(country?: string | null): ProCheckoutCurrency | null {
  const code = normalizeCountryCode(country)
  if (!code) return null
  if (code === 'BR') return 'brl'
  if (EUROZONE_COUNTRIES.has(code)) return 'eur'
  if (code === 'GB') return 'gbp'
  if (code === 'JP') return 'jpy'
  if (code === 'IN') return 'inr'
  if (code === 'CA') return 'cad'
  if (code === 'AU') return 'aud'
  return 'usd'
}

export function resolveCurrencyFromLocale(localeHint?: string | null): ProCheckoutCurrency {
  const clean = (localeHint || '').trim().toLowerCase()
  if (/^pt(-br)?\b/.test(clean)) return 'brl'
  if (/^(de|fr|es|it)\b/.test(clean)) return 'eur'
  if (/^ja\b/.test(clean)) return 'jpy'
  return 'usd'
}

export function readClientCountryCookie(): string | null {
  if (typeof document === 'undefined') return null
  const match = document.cookie.match(/(?:^|;\s*)gitascii_country=([A-Za-z]{2})(?:;|$)/)
  return normalizeCountryCode(match?.[1] ?? null)
}
