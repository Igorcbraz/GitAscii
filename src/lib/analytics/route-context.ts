import { isValidGitHubUsername } from '@/utils/githubUsername'

const PUBLIC_SECTIONS = new Set([
  'explore',
  'guides',
  'oauth',
  'privacy',
  'pro',
  'refund',
  'settings',
  'support',
  'templates',
  'terms',
  'unsubscribe',
  'vs',
  'watch',
  'widgets',
])

const PUBLIC_SUBPAGES = new Set([
  '/oauth/authorize',
  '/pro/analytics',
  '/pro/emails',
  '/pro/errors',
  '/pro/health',
  '/pro/profiles',
  '/pro/reports',
  '/settings/connections',
  '/watch/gitascii-overview',
  '/watch/gitascii-overview-mobile',
])

const CAMPAIGN_FIELDS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']

export function analyticsRoute(pathname: string) {
  const [section, ...rest] = pathname.split('/').filter(Boolean)
  if (!section) return { path: '/', editor: false }
  if (PUBLIC_SECTIONS.has(section)) {
    const basePath = `/${section}`
    const path = !rest.length || PUBLIC_SUBPAGES.has(pathname) ? pathname : `${basePath}/detail`
    return { path, editor: false }
  }
  if (isValidGitHubUsername(section) && rest.length < 2 && !rest[0]?.includes('.')) {
    return { path: '/editor', editor: true }
  }
  return { path: '/other', editor: false }
}

export function analyticsPagePath(pathname: string, params: URLSearchParams | null) {
  const { path } = analyticsRoute(pathname)
  const campaign = new URLSearchParams()
  for (const field of CAMPAIGN_FIELDS) {
    const value = params?.get(field)
    if (value && /^[a-z\d _.-]{1,100}$/i.test(value)) campaign.set(field, value)
  }
  return path + (campaign.size ? `?${campaign}` : '')
}

export function analyticsReferrer(referrer: string, origin: string) {
  try {
    const url = new URL(referrer)
    if (!['http:', 'https:'].includes(url.protocol)) return ''
    return url.origin === origin ? `${origin}${analyticsRoute(url.pathname).path}` : url.origin
  } catch {
    return ''
  }
}
