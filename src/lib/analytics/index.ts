'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import React, { Suspense, useCallback, useEffect, useRef } from 'react'

import { ConsentBanner } from '@/lib/consent/ConsentBanner'

import { analytics } from './google-analytics'
import { analyticsPagePath, analyticsRoute } from './route-context'
import { AnalyticsEvents, ConsentState, UserProperties } from './types'

export { analytics }

export function useAnalytics() {
  return {
    generateReadme: (params: AnalyticsEvents['generate_readme']) => {
      analytics.track('generate_readme', params)
    },

    previewTemplate: (params: AnalyticsEvents['preview_template']) => {
      analytics.track('preview_template', params)
    },

    templateSelected: (params: AnalyticsEvents['template_selected']) => {
      analytics.track('template_selected', params)
    },

    widgetAdded: (params: AnalyticsEvents['widget_added']) => {
      analytics.track('widget_added', params)
    },

    widgetRemoved: (params: AnalyticsEvents['widget_removed']) => {
      analytics.track('widget_removed', params)
    },

    copyMarkdown: (params: AnalyticsEvents['copy_markdown']) => {
      analytics.track('copy_markdown', params)
    },

    copySvg: (params: AnalyticsEvents['copy_svg']) => {
      analytics.track('copy_svg', params)
    },

    downloadSvg: (params: AnalyticsEvents['download_svg']) => {
      analytics.track('download_svg', params)
    },

    downloadPng: (params: AnalyticsEvents['download_png']) => {
      analytics.track('download_png', params)
    },

    publishProfile: (params: AnalyticsEvents['publish_profile']) => {
      analytics.track('publish_profile', params)
    },

    shareProfile: (params: AnalyticsEvents['share_profile']) => {
      analytics.track('share_profile', params)
    },

    openEditor: (params: AnalyticsEvents['open_editor']) => {
      analytics.track('open_editor', params)
    },

    usernameChecked: (params: AnalyticsEvents['username_checked']) => {
      analytics.track('username_checked', params)
    },

    apiRequest: (params: AnalyticsEvents['api_request']) => {
      analytics.track('api_request', params)
    },

    apiSuccess: (params: AnalyticsEvents['api_success']) => {
      analytics.track('api_success', params)
    },

    apiError: (params: AnalyticsEvents['api_error']) => {
      analytics.track('api_error', params)
    },

    login: (params: AnalyticsEvents['login']) => {
      if (params.userId) {
        analytics.identify(params.userId, { plan: 'free' })
      }
      analytics.track('login', params)
    },

    signup: (params: AnalyticsEvents['signup']) => {
      if (params.userId) {
        analytics.identify(params.userId, { plan: 'free' })
      }
      analytics.track('signup', params)
    },

    trackError: (
      type: 'api_error' | 'generate_failed' | 'widget_error' | 'markdown_error' | 'render_error',
      error: any,
      context?: Record<string, any>
    ) => {
      analytics.trackError(type, error, context)
    },

    identify: (userId: string, properties?: UserProperties) => {
      analytics.identify(userId, properties)
    },

    setUserProperties: (properties: UserProperties) => {
      analytics.setUserProperties(properties)
    },

    updateConsent: (consent: ConsentState) => {
      analytics.updateConsent(consent)
    },

    track: <E extends keyof AnalyticsEvents>(event: E, params?: AnalyticsEvents[E]) => {
      analytics.track(event, params)
    },
  }
}

function RouteTrackListener() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const lastTrackedPath = useRef<string>('')

  useEffect(() => {
    if (!pathname) return
    const url = analyticsPagePath(pathname, searchParams)
    const navigationKey = `${pathname}\n${url}`
    if (lastTrackedPath.current === navigationKey) return
    lastTrackedPath.current = navigationKey
    analytics.trackPageView(url)
  }, [pathname, searchParams])

  useEffect(() => {
    if (!pathname || !analyticsRoute(pathname).editor) return
    let startedAt: number | null = document.hidden ? null : performance.now()

    const flush = () => {
      if (startedAt === null) return
      const duration = Math.round((performance.now() - startedAt) / 1000)
      startedAt = null
      if (duration > 0) analytics.track('editor_time', { duration_seconds: duration })
    }
    const resume = () => {
      if (!document.hidden && startedAt === null) startedAt = performance.now()
    }
    const onVisibility = () => (document.hidden ? flush() : resume())

    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pagehide', flush)
    window.addEventListener('pageshow', resume)
    return () => {
      flush()
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pagehide', flush)
      window.removeEventListener('pageshow', resume)
    }
  }, [pathname])

  return null
}

export function AutoAnalyticsTracker({ children }: { children: React.ReactNode }) {
  const firstInteractionTracked = useRef(false)
  const handleConsentDecision = useCallback((choice: 'granted' | 'denied') => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('analytics-consent-decision', { detail: { choice } }))
    }
  }, [])

  useEffect(() => {
    const authMatch = document.cookie.match(/(?:^|;\s*)gitascii_auth_event=(signup|login)(?:;|$)/)
    if (authMatch?.[1]) {
      const eventName = authMatch[1] as 'signup' | 'login'
      document.cookie = 'gitascii_auth_event=; Path=/; Max-Age=0; SameSite=Lax'
      analytics.track(eventName, { method: 'github' })
    }

    const handleCtaClick = (event: MouseEvent) => {
      const target = event.target
      if (!(target instanceof Element)) return
      const element = target.closest<HTMLElement>('[data-analytics-cta]')
      if (!element) return
      const href = element.getAttribute('href')
      analytics.track('cta_clicked', {
        location: element.dataset.analyticsCta || 'unknown',
        destination: href?.startsWith('/') ? analyticsRoute(href.split(/[?#]/)[0]).path : '/editor',
      })
    }
    document.addEventListener('click', handleCtaClick)

    const handleFirstInteraction = (e: Event) => {
      if (firstInteractionTracked.current) return
      firstInteractionTracked.current = true
      analytics.track('first_interaction', { action: e.type })
      window.removeEventListener('click', handleFirstInteraction)
      window.removeEventListener('keydown', handleFirstInteraction)
    }
    window.addEventListener('click', handleFirstInteraction)
    window.addEventListener('keydown', handleFirstInteraction)

    const handleGlobalError = (event: ErrorEvent) => {
      if (!event.error && !event.message) return
      analytics.trackError('render_error', event.error || new Error(event.message), {
        context: 'window_onerror',
      })
    }

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      analytics.trackError(
        'render_error',
        event.reason || new Error('Unhandled promise rejection'),
        {
          context: 'window_onunhandledrejection',
        }
      )
    }

    window.addEventListener('error', handleGlobalError)
    window.addEventListener('unhandledrejection', handleUnhandledRejection)

    return () => {
      document.removeEventListener('click', handleCtaClick)
      window.removeEventListener('click', handleFirstInteraction)
      window.removeEventListener('keydown', handleFirstInteraction)
      window.removeEventListener('error', handleGlobalError)
      window.removeEventListener('unhandledrejection', handleUnhandledRejection)
    }
  }, [])

  return React.createElement(
    React.Fragment,
    null,
    React.createElement(Suspense, { fallback: null }, React.createElement(RouteTrackListener)),
    React.createElement(ConsentBanner, { onConsent: handleConsentDecision }),
    children
  )
}

export type { ConsentState }
