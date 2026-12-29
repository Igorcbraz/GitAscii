import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const trackMock = vi.fn()

vi.mock('./index', () => ({
  analytics: {
    track: (...args: unknown[]) => trackMock(...args),
  },
}))

describe('commerce analytics helpers', () => {
  const originalDocument = globalThis.document
  const originalWindow = globalThis.window

  beforeEach(() => {
    trackMock.mockReset()
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('NEXT_PUBLIC_GA_MEASUREMENT_ID', 'G-TEST12345')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    Object.defineProperty(globalThis, 'document', { value: originalDocument, configurable: true })
    Object.defineProperty(globalThis, 'window', { value: originalWindow, configurable: true })
  })

  it('attaches currency, value, and item price to view_item and begin_checkout', async () => {
    const { trackProOffer, trackCheckoutIntent } = await import('./commerce')

    trackProOffer({ currency: 'BRL', price: 29.9 })
    expect(trackMock).toHaveBeenCalledWith('view_item', {
      currency: 'BRL',
      value: 29.9,
      items: [
        {
          item_id: 'gitascii-pro-lifetime',
          item_name: 'GitAscii Pro Lifetime',
          price: 29.9,
          quantity: 1,
        },
      ],
    })

    trackCheckoutIntent({ currency: 'USD', price: 3 })
    expect(trackMock).toHaveBeenCalledWith('begin_checkout', {
      currency: 'USD',
      value: 3,
      items: [
        {
          item_id: 'gitascii-pro-lifetime',
          item_name: 'GitAscii Pro Lifetime',
          price: 3,
          quantity: 1,
        },
      ],
    })
  })

  it('falls back to _ga and _ga_<id> cookies when window.gtag is unavailable', async () => {
    Object.defineProperty(globalThis, 'document', {
      value: {
        cookie:
          '_ga=GA1.1.123456789.987654321; _ga_TEST12345=GS1.1.1735490000.1.1.1735490100.0.0.0',
      },
      configurable: true,
    })
    Object.defineProperty(globalThis, 'window', {
      value: {},
      configurable: true,
    })

    const { getGAIdentifiers } = await import('./commerce')
    const ids = await getGAIdentifiers()

    expect(ids).toEqual({
      ga_client_id: '123456789.987654321',
      ga_session_id: '1735490000',
    })
  })
})
