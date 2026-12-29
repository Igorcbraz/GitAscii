import * as Sentry from '@sentry/nextjs'
import { after, NextResponse } from 'next/server'

import { renderSvg } from '@/engine/core/SVGEngine'
import { createConfiguration, TEMPLATE_PRESETS } from '@/engine/core/TemplateRenderer'
import { processExternalAssets as embedExternalImages } from '@/engine/inliner/externalAssetInliner'
import { WIDGET_CATALOG } from '@/features/editor/config/widgets'
import { fetchGitHubProfile, GitHubUserNotFoundError } from '@/features/github/api/fetchProfile'
import { loadProfileConfig } from '@/lib/profileStorage'

import { getCachedProfileSvg } from './profileSvgCache'

export { invalidateSvgCache } from './profileSvgCache'

export interface ProfileSvgRequestOptions {
  username: string
  profileSlug?: string
  theme?: 'dark' | 'light'
  template?: string | null
  widgets?: string[] | null
  isExplicitSlug?: boolean
}

const RAW_GITHUB_CONTENT_BASE_URL = 'https://raw.githubusercontent.com'
const RAW_SVG_CHECK_TIMEOUT_MS = 1_500
const RAW_SVG_EXISTS_CACHE_TTL_MS = 10 * 60 * 1_000
const RAW_SVG_MISSING_CACHE_TTL_MS = 60 * 1_000

function getRawProfileSvgUrl(username: string, slug: string, theme: string): string {
  return `${RAW_GITHUB_CONTENT_BASE_URL}/${username}/${username}/gitascii/profiles/${slug}/${theme}.svg`
}

function computeEtag(content: string): string {
  let hash = 0
  for (let i = 0; i < content.length; i++) {
    const char = content.charCodeAt(i)
    hash = (hash << 5) - hash + char
    hash |= 0
  }
  return `W/"gitascii-${Math.abs(hash).toString(36)}"`
}

function escapeErrorXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

type CloudflareCacheStorage = CacheStorage & { default?: Cache }

function getEdgeCacheRequest(request: Request, username: string): Request | null {
  if (request.method !== 'GET' || typeof caches === 'undefined') return null
  const url = new URL(request.url)
  if (
    url.searchParams.has('preview_date') ||
    url.searchParams.has('date') ||
    url.searchParams.has('timezone') ||
    url.searchParams.has('tz') ||
    url.searchParams.get('dynamic') === '1'
  ) {
    return null
  }

  const normalized = new URL(url.origin)
  normalized.pathname = url.pathname.toLowerCase()
  for (const key of ['theme', 'template', 'widgets', 'widget', 'preset']) {
    const value = url.searchParams.get(key)
    if (value) normalized.searchParams.set(key, value.toLowerCase())
  }
  normalized.searchParams.sort()
  normalized.searchParams.set('__gitascii_user', username)
  return new Request(normalized, { method: 'GET' })
}

function getDefaultEdgeCache(): Cache | null {
  if (typeof caches === 'undefined') return null
  return (caches as CloudflareCacheStorage).default ?? null
}

async function getCachedSvgPayload(
  username: string,
  profileSlug: string,
  theme: 'dark' | 'light',
  templateParam: string | null,
  widgetsParam: string[] | undefined,
  usePreset: boolean
) {
  return getCachedProfileSvg(
    username,
    [profileSlug, theme, templateParam, widgetsParam, ...(usePreset ? ['preset'] : [])],
    async () => {
      const data = await fetchGitHubProfile(username, { publicOnly: true })
      let config = usePreset
        ? null
        : await loadProfileConfig(username, profileSlug, {
            bypassMemory: false,
          })

      // Query widgets must not mutate the saved configuration held by another cache.
      if (config) config = structuredClone(config)

      if (!config) {
        const templateId = templateParam || 'terminal'
        config = createConfiguration(
          data.user.id,
          data.user.login,
          templateId,
          profileSlug,
          'Default',
          data
        )
      }

      if (widgetsParam && widgetsParam.length > 0) {
        for (const widgetId of widgetsParam) {
          const item = WIDGET_CATALOG.find((w) => w.id === widgetId)
          if (!item) continue
          const safeWidgetId = item.id
          const hasWidget = config.widgets.some((w: any) => w.widgetId === safeWidgetId)
          if (!hasWidget) {
            config.widgets.push({
              instanceId: `${safeWidgetId}-query`,
              widgetId: safeWidgetId,
              position: { x: 20, y: 20 },
              size: item.defaultSize || { width: 400, height: 200 },
              config: {},
              locked: false,
              visible: true,
              zIndex: 99,
            })
          }
        }
      }

      const renderedWidgetIds = config.widgets.map((w: any) => w.widgetId || 'widget')

      const rawSvgContent = renderSvg(config, data, { theme, widgets: widgetsParam || undefined })
      const embedResult = await embedExternalImages(rawSvgContent)
      // embedExternalImages already sanitizes the complete result.
      const svgContent = embedResult.svg
      const etag = computeEtag(svgContent)
      const hasIncompleteGitHubData =
        Boolean(data.isDemo) ||
        (Number(data.user.public_repos || 0) > 0 &&
          (data.repos.length === 0 || Object.keys(data.languages).length === 0))
      const hasErrors = embedResult.hasErrors || hasIncompleteGitHubData

      return { svgContent, etag, hasErrors, renderedWidgetIds }
    },
    { defer: (task) => after(task) }
  )
}

const v2RawSvgCache = new Map<string, { exists: boolean; expiresAt: number }>()
const MAX_V2_RAW_SVG_CACHE_ENTRIES = 500

export function clearV2RawSvgCache(username: string): void {
  const prefix = `${username.toLowerCase()}:`
  for (const key of v2RawSvgCache.keys()) {
    if (key.startsWith(prefix)) v2RawSvgCache.delete(key)
  }
}

async function checkV2RawSvgExists(
  username: string,
  slug: string,
  theme: string
): Promise<boolean> {
  const key = `${username}:${slug}:${theme}`
  const now = Date.now()
  const cached = v2RawSvgCache.get(key)
  if (cached && cached.expiresAt > now) {
    return cached.exists
  }

  try {
    const rawUrl = getRawProfileSvgUrl(username, slug, theme)
    const res = await fetch(rawUrl, {
      method: 'HEAD',
      signal: AbortSignal.timeout(RAW_SVG_CHECK_TIMEOUT_MS),
    })
    const exists = res.status === 200
    const cacheTtl = exists ? RAW_SVG_EXISTS_CACHE_TTL_MS : RAW_SVG_MISSING_CACHE_TTL_MS
    if (v2RawSvgCache.size >= MAX_V2_RAW_SVG_CACHE_ENTRIES) {
      const oldest = v2RawSvgCache.keys().next().value
      if (oldest !== undefined) v2RawSvgCache.delete(oldest)
    }
    v2RawSvgCache.set(key, { exists, expiresAt: now + cacheTtl })
    return exists
  } catch (error) {
    console.warn('[ProfileSvgService] Failed to check the published profile SVG:', error)
    return false
  }
}

export async function generateProfileSvgResponse(
  request: Request,
  options: ProfileSvgRequestOptions
): Promise<NextResponse> {
  const rawUsername = options.username || ''
  const username = rawUsername.replace(/[^a-zA-Z0-9_-]/g, '').toLowerCase()

  if (!username) {
    return new NextResponse('Username is required', { status: 400 })
  }

  try {
    const edgeCache = getDefaultEdgeCache()
    const edgeCacheRequest = getEdgeCacheRequest(request, username)
    if (edgeCache && edgeCacheRequest) {
      const cachedResponse = await edgeCache.match(edgeCacheRequest)
      if (cachedResponse) {
        const response = new NextResponse(cachedResponse.body, cachedResponse)
        response.headers.set('X-GitAscii-Cache', 'HIT')
        return response
      }
    }

    const { searchParams } = new URL(request.url)
    const previewDateParam = searchParams.get('preview_date') || searchParams.get('date')
    const timezoneParam = searchParams.get('timezone') || searchParams.get('tz')
    const dynamicMode = searchParams.get('dynamic') === '1'

    let profileSlug =
      (options.profileSlug || 'default').replace(/[^a-zA-Z0-9_-]/g, '').toLowerCase() || 'default'
    let isDynamicResolved = false

    if (
      dynamicMode &&
      !options.isExplicitSlug &&
      (!options.profileSlug || options.profileSlug === 'default')
    ) {
      try {
        const { isProUser } = await import('@/features/pro/server/entitlements')
        if (await isProUser(username)) {
          const { evaluateDynamicProfile } = await import('@/features/pro/server/dynamicRulesStore')
          const dynamicResult = await evaluateDynamicProfile(username, {
            simulatedDate: previewDateParam || undefined,
            simulatedTimezone: timezoneParam || undefined,
            requestHeaders: request.headers,
          })
          if (dynamicResult?.selectedProfileSlug) {
            profileSlug = dynamicResult.selectedProfileSlug
            isDynamicResolved = !dynamicResult.isFallback
          }
        }
      } catch (dynErr) {
        console.warn(
          '[ProfileSvgService] Dynamic profile evaluation failed, using default:',
          dynErr
        )
      }
    }

    const queryTheme = searchParams.get('theme')
    const theme: 'dark' | 'light' =
      queryTheme === 'light' || queryTheme === 'dark' ? queryTheme : options.theme || 'dark'

    const rawTemplate = searchParams.get('template') || options.template || ''
    const templateParam = rawTemplate ? rawTemplate.toLowerCase().replace(/[^a-z0-9_-]/g, '') : null
    const usePreset = searchParams.get('preset') === '1'
    if (usePreset && (!templateParam || !Object.hasOwn(TEMPLATE_PRESETS, templateParam))) {
      return new NextResponse('Unknown template preset', { status: 400 })
    }

    const rawWidgets = searchParams.get('widgets') || searchParams.get('widget')
    const widgetsParam = rawWidgets
      ? rawWidgets
          .split(',')
          .map((w) => w.trim().replace(/[^a-zA-Z0-9_-]/g, ''))
          .filter(Boolean)
      : options.widgets?.map((w) => w.replace(/[^a-zA-Z0-9_-]/g, '')).filter(Boolean)

    const normalizedWidgets = widgetsParam
      ? [...new Set(widgetsParam)]
          .filter((widgetId) => WIDGET_CATALOG.some((widget) => widget.id === widgetId))
          .sort()
          .slice(0, 12)
      : undefined

    const hasOverrides = Boolean(
      templateParam || widgetsParam || previewDateParam || dynamicMode || isDynamicResolved
    )
    if (!hasOverrides) {
      const v2Exists = await checkV2RawSvgExists(username, profileSlug, theme)
      if (v2Exists) {
        const rawUrl = getRawProfileSvgUrl(username, profileSlug, theme)
        const offloadHeaders: Record<string, string> = {
          Location: rawUrl,
          'Cache-Control': 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400',
          'CDN-Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
          'Cloudflare-CDN-Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
          'X-GitAscii-V2-Offload': 'true',
        }
        if (edgeCache && edgeCacheRequest) {
          const cacheHeaders = new Headers(offloadHeaders)
          cacheHeaders.set('Cache-Control', 'public, max-age=3600')
          const cacheResponse = new Response(null, {
            status: 302,
            headers: cacheHeaders,
          })
          after(async () => {
            try {
              await edgeCache.put(edgeCacheRequest, cacheResponse)
            } catch (cacheError) {
              Sentry.captureException(cacheError)
            }
          })
        }
        return new NextResponse(null, {
          status: 302,
          headers: offloadHeaders,
        })
      }
    }

    const payload = await getCachedSvgPayload(
      username,
      profileSlug,
      theme,
      templateParam,
      normalizedWidgets,
      usePreset
    )

    const { svgContent, etag, hasErrors } = payload
    const ifNoneMatch = request.headers.get('if-none-match')

    const cacheControl = hasErrors
      ? 'public, max-age=60'
      : dynamicMode || isDynamicResolved
        ? 'public, max-age=30'
        : 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400'

    const cdnCacheControl = hasErrors
      ? 'public, max-age=120, stale-while-revalidate=300'
      : dynamicMode || isDynamicResolved
        ? 'public, max-age=60, stale-while-revalidate=180'
        : 'public, max-age=3600, stale-while-revalidate=86400'

    const headers: Record<string, string> = {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': cacheControl,
      'CDN-Cache-Control': cdnCacheControl,
      'Cloudflare-CDN-Cache-Control': cdnCacheControl,
      ETag: etag,
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy':
        "default-src 'none'; style-src 'unsafe-inline'; img-src data: https:;",
      'X-GitAscii-Cache': 'MISS',
    }

    const isCacheHit =
      ifNoneMatch
        ?.split(',')
        .some(
          (value) =>
            value.trim() === '*' || value.trim().replace(/^W\//, '') === etag.replace(/^W\//, '')
        ) ?? false
    if (isCacheHit) {
      return new NextResponse(null, {
        status: 304,
        headers,
      })
    }

    const response = new NextResponse(svgContent, {
      status: 200,
      headers,
    })
    if (edgeCache && edgeCacheRequest && !hasErrors) {
      // Vinext marks dynamic route responses as `no-store` before they leave the
      // Worker. Store an independent, cacheable Response so that framework
      // headers cannot make the Cache API silently reject this entry.
      const edgeCacheHeaders = new Headers(headers)
      edgeCacheHeaders.set('Cache-Control', cdnCacheControl)
      const cacheResponse = new Response(svgContent, {
        status: 200,
        headers: edgeCacheHeaders,
      })
      // Cache writes can involve a remote Cloudflare data center. Keeping this
      // write on the response path made cold renders slow enough for GitHub's
      // Camo proxy to return 504 even though the SVG was generated correctly.
      // `after` maps to the Worker execution context and keeps the write alive
      // without delaying delivery of the image.
      after(async () => {
        try {
          await edgeCache.put(edgeCacheRequest, cacheResponse)
        } catch (cacheError) {
          Sentry.captureException(cacheError)
        }
      })
    }
    return response
  } catch (error: unknown) {
    const isNotFound =
      error instanceof GitHubUserNotFoundError ||
      (error instanceof Error && error.message.toLowerCase().includes('not found'))

    if (!isNotFound) {
      Sentry.captureException(error)
    }

    const message = error instanceof Error ? error.message : 'Error rendering SVG'
    const escaped = escapeErrorXml(message.replace(/[\r\n]/g, ' '))
    return new NextResponse(
      `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="60"><text x="10" y="35" fill="red">${escaped}</text></svg>`,
      {
        status: isNotFound ? 404 : 500,
        headers: {
          'Content-Type': 'image/svg+xml; charset=utf-8',
          'X-Content-Type-Options': 'nosniff',
          'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline';",
        },
      }
    )
  }
}
