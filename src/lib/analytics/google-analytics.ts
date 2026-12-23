import { AnalyticsProvider } from './interface'
import { analyticsPagePath, analyticsReferrer } from './route-context'
import { AnalyticsEvents, ConsentState, UserProperties } from './types'

declare global {
  interface Window {
    gtag?: (...args: any[]) => void
    dataLayer?: Object[]
  }
}

function cleanPayload(obj: any): any {
  if (!obj || typeof obj !== 'object') return obj
  return Object.entries(obj).reduce((acc, [key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      acc[key] = typeof val === 'object' && !Array.isArray(val) ? cleanPayload(val) : val
    }
    return acc
  }, {} as any)
}

export class GoogleAnalyticsProvider implements AnalyticsProvider {
  private isProd: boolean
  private initialized = false
  private previousPage: string | undefined

  constructor() {
    this.isProd =
      process.env.NODE_ENV === 'production' &&
      typeof window !== 'undefined' &&
      !window.location.hostname.includes('localhost') &&
      !window.location.hostname.includes('127.0.0.1')
  }

  init() {
    if (typeof window === 'undefined' || this.initialized) return
    this.initialized = true

    if (!window.gtag) {
      window.dataLayer = window.dataLayer || []
      window.gtag = function (..._args: any[]) {
        window.dataLayer?.push(arguments)
      }
    }

    window.gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    })
    const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID
    if (gaId && this.isProd) {
      const url = new URL(window.location.href || '/', window.location.origin)
      const path = analyticsPagePath(url.pathname, url.searchParams)
      window.gtag('set', {
        ...this.pageContext(path),
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      })
      window.gtag('js', new Date())
      window.gtag('config', gaId, { send_page_view: false })
    }
  }

  identify(userId: string, properties?: UserProperties) {
    if (typeof window === 'undefined') return

    const cleanedProperties = properties ? cleanPayload(properties) : undefined

    if (!this.isProd) {
      console.log(`[Analytics Dev] Identify User: ${userId}`, cleanedProperties)
      return
    }

    if (window.gtag) {
      const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID
      if (gaId) {
        window.gtag('config', gaId, {
          user_id: userId,
          send_page_view: false,
        })
      }
      if (cleanedProperties) {
        this.setUserProperties(cleanedProperties)
      }
    }
  }

  setUserProperties(properties: UserProperties) {
    if (typeof window === 'undefined') return

    const cleanedProperties = cleanPayload(properties)

    if (!this.isProd) {
      console.log('[Analytics Dev] Set User Properties:', cleanedProperties)
      return
    }

    if (window.gtag) {
      window.gtag('set', 'user_properties', cleanedProperties)
    }
  }

  track<E extends keyof AnalyticsEvents>(event: E, params?: AnalyticsEvents[E]) {
    if (typeof window === 'undefined') return
    if (!process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID) return

    const cleanedParams = params ? cleanPayload(params) : undefined

    if (!this.isProd) {
      console.log(`[Analytics Dev] Event [${event}]:`, cleanedParams)
      return
    }

    try {
      window.gtag?.('event', event, cleanedParams || {})
    } catch (err) {
      console.error('[GA Error Tracking Event]:', err)
    }
  }

  async trackBeforeNavigation<E extends keyof AnalyticsEvents>(
    event: E,
    params?: AnalyticsEvents[E]
  ): Promise<void> {
    if (!this.isProd || !process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || !window.gtag) {
      this.track(event, params)
      return
    }
    await new Promise<void>((resolve) => {
      let completed = false
      const finish = () => {
        if (completed) return
        completed = true
        window.clearTimeout(timer)
        resolve()
      }
      const timer = window.setTimeout(finish, 750)
      try {
        window.gtag?.('event', event, {
          ...(params ? cleanPayload(params) : {}),
          event_callback: finish,
          event_timeout: 750,
        })
      } catch {
        finish()
      }
    })
  }

  private pageContext(path: string) {
    const origin = window.location.origin
    return {
      page_path: path,
      page_location: new URL(path, origin).href,
      page_referrer:
        this.previousPage ?? analyticsReferrer(window.document?.referrer ?? '', origin),
      page_title: path.split('?')[0] === '/editor' ? 'GitAscii Editor' : 'GitAscii',
    }
  }

  trackPageView(path: string) {
    if (typeof window === 'undefined') return
    if (!process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID) return

    if (!this.isProd) {
      console.log(`[Analytics Dev] PageView: ${path}`)
      return
    }

    const page = this.pageContext(path)
    window.gtag?.('set', page)
    window.gtag?.('event', 'page_view', page)
    this.previousPage = page.page_location.split('?')[0]
  }

  trackError(
    type: 'api_error' | 'generate_failed' | 'widget_error' | 'markdown_error' | 'render_error',
    _error: unknown,
    context?: Record<string, any>
  ) {
    const source = context?.context
    this.track(type, {
      ...(source === 'window_onerror' || source === 'window_onunhandledrejection'
        ? { context: source }
        : {}),
    } as AnalyticsEvents[typeof type])
  }

  updateConsent(consent: ConsentState) {
    if (typeof window === 'undefined') return

    if (!this.isProd) {
      console.log('[Analytics Dev] Update Consent Mode v2:', consent)
    }

    if (window.gtag) {
      window.gtag('consent', 'update', {
        analytics_storage: consent.analytics_storage,
        ad_storage: consent.ad_storage,
        ad_user_data: consent.ad_user_data,
        ad_personalization: consent.ad_personalization,
      })
    }
  }
}

export const analytics: AnalyticsProvider = new GoogleAnalyticsProvider()
if (typeof window !== 'undefined') analytics.init()
