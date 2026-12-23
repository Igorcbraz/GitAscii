import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { getGAIdentifiers } from './commerce'
import { GoogleAnalyticsProvider } from './google-analytics'
import { analyticsPagePath, analyticsReferrer, analyticsRoute } from './route-context'

describe('GoogleAnalyticsProvider', () => {
  beforeEach(() => {
    const storage: Record<string, string> = {}
    const localStorageMock = {
      getItem: (key: string) => storage[key] ?? null,
      setItem: (key: string, val: string) => {
        storage[key] = val
      },
      removeItem: (key: string) => {
        delete storage[key]
      },
      clear: () => {
        for (const k in storage) delete storage[k]
      },
    }
    vi.stubGlobal('localStorage', localStorageMock)
    vi.stubGlobal('window', {
      dataLayer: [],
      location: {
        hostname: 'gitascii.com',
        origin: 'https://gitascii.com',
        href: 'https://gitascii.com/PrivateHandle/work?code=secret&utm_source=github',
      },
      document: { referrer: 'https://example.net/private-path?email=hidden' },
      setTimeout: (fn: Function, ms: number) => setTimeout(fn, ms),
      clearTimeout: (id: any) => clearTimeout(id),
    })
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('NEXT_PUBLIC_GA_MEASUREMENT_ID', 'G-TEST123')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('initializes with analytics_storage granted by default', () => {
    const provider = new GoogleAnalyticsProvider()
    provider.init()

    expect(window.gtag).toBeDefined()
    const consentCall = (window.dataLayer as any[])?.find(
      (args) => args[0] === 'consent' && args[1] === 'default'
    )
    expect(consentCall).toBeDefined()
    expect(consentCall[2]).toEqual({
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    })
  })

  it('tracks events regardless of user consent', () => {
    const provider = new GoogleAnalyticsProvider()
    provider.init()

    const gtagSpy = vi.fn()
    window.gtag = gtagSpy

    provider.track('open_editor', { entryPoint: 'hero' })
    expect(gtagSpy).toHaveBeenCalledWith('event', 'open_editor', { entryPoint: 'hero' })
  })

  it('tracks page views regardless of user consent', () => {
    const provider = new GoogleAnalyticsProvider()
    provider.init()

    const gtagSpy = vi.fn()
    window.gtag = gtagSpy

    provider.trackPageView('/editor')
    expect(gtagSpy).toHaveBeenCalledWith('event', 'page_view', {
      page_path: '/editor',
      page_location: 'https://gitascii.com/editor',
      page_title: 'GitAscii Editor',
      page_referrer: 'https://example.net',
    })
  })

  it('sets a redacted initial context and configures the Google tag only once', () => {
    const provider = new GoogleAnalyticsProvider()
    provider.init()
    provider.init()

    const config = window.dataLayer?.filter((args: any) => args[0] === 'config')
    expect(config).toHaveLength(1)
    expect(JSON.stringify(window.dataLayer)).not.toMatch(/PrivateHandle|secret|private-path|hidden/)
    expect(JSON.stringify(window.dataLayer)).toContain('/editor?utm_source=github')
  })

  it('does not forward browser exception text, stacks, or arbitrary context', () => {
    const provider = new GoogleAnalyticsProvider()
    window.gtag = vi.fn()

    provider.trackError('render_error', new Error('private handle'), {
      context: 'window_onerror',
      filename: '/PrivateHandle/work',
    })

    expect(window.gtag).toHaveBeenCalledWith('event', 'render_error', { context: 'window_onerror' })
  })

  it('identifies users and sets properties regardless of consent', () => {
    const provider = new GoogleAnalyticsProvider()
    provider.init()

    const gtagSpy = vi.fn()
    window.gtag = gtagSpy

    provider.identify('user-123', { plan: 'pro' })
    expect(gtagSpy).toHaveBeenCalledWith('config', 'G-TEST123', {
      user_id: 'user-123',
      send_page_view: false,
    })
    expect(gtagSpy).toHaveBeenCalledWith('set', 'user_properties', { plan: 'pro' })
  })

  it('resolves GA identifiers from getGAIdentifiers without requiring consent', async () => {
    window.gtag = ((...args: any[]) => {
      const [_action, _id, field, cb] = args
      if (typeof cb === 'function') {
        cb(field === 'client_id' ? '123.456' : '789')
      }
    }) as any

    const ids = await getGAIdentifiers()
    expect(ids).toEqual({
      ga_client_id: '123.456',
      ga_session_id: '789',
    })
  })

  it('continues without GA identifiers when the analytics tag throws', async () => {
    window.gtag = () => {
      throw new Error('tag unavailable')
    }
    await expect(getGAIdentifiers()).resolves.toEqual({
      ga_client_id: undefined,
      ga_session_id: undefined,
    })
  })
})

describe('analytics route context', () => {
  it('groups both editor routes and masks unrecognized nested detail paths', () => {
    expect(analyticsRoute('/PrivateHandle')).toEqual({ path: '/editor', editor: true })
    expect(analyticsRoute('/PrivateHandle/demo')).toEqual({ path: '/editor', editor: true })
    expect(analyticsRoute('/pro/analytics')).toEqual({ path: '/pro/analytics', editor: false })
    expect(analyticsRoute('/widgets/private-detail')).toEqual({
      path: '/widgets/detail',
      editor: false,
    })
  })

  it('keeps bounded campaign codes and discards sensitive parameters and referrers', () => {
    const params = new URLSearchParams(
      'template=native&checkout=success&utm_source=github&utm_term=a%40b.test'
    )
    expect(analyticsPagePath('/PrivateHandle/demo', params)).toBe('/editor?utm_source=github')
    expect(
      analyticsReferrer(
        'https://gitascii.com/PrivateHandle/demo?token=secret',
        'https://gitascii.com'
      )
    ).toBe('https://gitascii.com/editor')
  })
})
