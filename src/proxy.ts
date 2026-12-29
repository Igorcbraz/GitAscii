import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

import { normalizeCountryCode, PRO_COUNTRY_COOKIE_NAME } from '@/features/pro/constants/currency'

const STATIC_SVG_FILES = new Set(['/icon.svg', '/example.svg'])

function attachCountryCookie(request: NextRequest, response: NextResponse): NextResponse {
  const country = normalizeCountryCode(request.headers.get('cf-ipcountry'))
  if (country && request.cookies.get(PRO_COUNTRY_COOKIE_NAME)?.value !== country) {
    response.cookies.set({
      name: PRO_COUNTRY_COOKIE_NAME,
      value: country,
      path: '/',
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24,
    })
  }
  return response
}

export function proxy(request: NextRequest) {
  const host = request.headers.get('host')?.toLowerCase().trim()
  if (host === 'www.gitascii.com') {
    const url = request.nextUrl.clone()
    url.host = 'gitascii.com'
    return NextResponse.redirect(url, { status: 301 })
  }

  const pathname = request.nextUrl.pathname
  // These are not profile routes. Skip dynamic metadata and editor rendering
  // for common automated requests without intercepting valid usernames.
  if (
    /^\/(?:\.git(?:\/|$)|\.env(?:\.[\w.-]+)?$|(?:gcp-service-account|service-account|composer|package-lock)\.json$|(?:wp-login|xmlrpc|phpinfo)\.php$)/i.test(
      pathname
    )
  ) {
    return new NextResponse(null, {
      status: 404,
      headers: { 'Cache-Control': 'public, max-age=300', 'X-Robots-Tag': 'noindex' },
    })
  }
  const lang = request.nextUrl.searchParams.get('lang')

  const requestHeaders = new Headers(request.headers)
  if (lang) {
    requestHeaders.set('x-lang', lang)
  }

  if (
    pathname.endsWith('.svg') &&
    !pathname.startsWith('/api/') &&
    !STATIC_SVG_FILES.has(pathname.toLowerCase())
  ) {
    const url = request.nextUrl.clone()
    url.pathname = `/api/svg${pathname}`
    return NextResponse.rewrite(url, {
      request: {
        headers: requestHeaders,
      },
    })
  }

  return attachCountryCookie(
    request,
    NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    })
  )
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|icon.svg|icon.png|apple-icon.png|icon-16.png|icon-32.png|icon-192.png|icon-512.png|example.svg).*)',
  ],
}
