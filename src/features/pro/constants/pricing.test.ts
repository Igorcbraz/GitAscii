import { describe, expect, it } from 'vitest'

import { de } from '@/i18n/locales/de'
import { en } from '@/i18n/locales/en'
import { es } from '@/i18n/locales/es'
import { fr } from '@/i18n/locales/fr'
import { ja } from '@/i18n/locales/ja'
import { pt } from '@/i18n/locales/pt'
import { zh } from '@/i18n/locales/zh'

import { getProPricing } from './pricing'

describe('localized Pro lifetime pricing', () => {
  it.each([
    ['pt', 'BRL', 'R$ 29,90', 'R$ 69,90', 57],
    ['en', 'USD', '$3', '$19', 84],
    ['de', 'EUR', '3 €', '19 €', 84],
    ['fr', 'EUR', '3 €', '19 €', 84],
    ['es', 'EUR', '3 €', '19 €', 84],
    ['ja', 'JPY', '¥470', '¥3,000', 84],
    ['zh', 'USD', '$3', '$19', 84],
  ])(
    'returns the expected lifetime offer for %s',
    (language, currency, price, originalPrice, discount) => {
      const pricing = getProPricing(language)

      expect(pricing.billingModel).toBe('lifetime')
      expect(pricing.currency).toBe(currency)
      expect(pricing.priceFormatted).toBe(price)
      expect(pricing.originalPriceFormatted).toBe(originalPrice)
      expect(pricing.discountPercentage).toBe(discount)
      expect(pricing.guaranteeDays).toBe(14)
    }
  )

  it('normalizes language casing and safely falls back to USD', () => {
    expect(getProPricing('PT').currency).toBe('BRL')
    expect(getProPricing('unknown').currency).toBe('USD')
    expect(getProPricing().currency).toBe('USD')
  })

  it('prefers country over UI language so displayed currency matches Stripe Checkout', () => {
    expect(getProPricing('en', 'BR')).toMatchObject({ currency: 'BRL', priceFormatted: 'R$ 29,90' })
    expect(getProPricing('pt', 'US')).toMatchObject({ currency: 'USD', priceFormatted: '$3' })
    expect(getProPricing('es', 'MX')).toMatchObject({ currency: 'USD', priceFormatted: '$3' })
    expect(getProPricing('en', 'IN')).toMatchObject({ currency: 'INR', priceFormatted: '₹233' })
    expect(getProPricing('en', 'GB')).toMatchObject({ currency: 'GBP', priceFormatted: '£2.70' })
    expect(getProPricing('en', 'CA')).toMatchObject({ currency: 'CAD', priceFormatted: 'CA$4' })
    expect(getProPricing('en', 'AU')).toMatchObject({ currency: 'AUD', priceFormatted: 'A$4.70' })
    expect(getProPricing('en', 'DE')).toMatchObject({ currency: 'EUR', priceFormatted: '3 €' })
    expect(getProPricing('en', 'JP')).toMatchObject({ currency: 'JPY', priceFormatted: '¥470' })
  })

  it.each([
    ['pt', pt, '29,90'],
    ['en', en, '3'],
    ['de', de, '3'],
    ['es', es, '3'],
    ['fr', fr, '3'],
    ['ja', ja, '470'],
    ['zh', zh, '3'],
  ])('keeps the lifetime FAQ and comparison copy aligned for %s', (_, locale, expectedPrice) => {
    expect(locale['pro.pricing.faq.lifetime_a']).toContain(expectedPrice)
    expect(locale['pro.pricing.comp.pro_recurring_val']).toContain(expectedPrice)
  })
})
