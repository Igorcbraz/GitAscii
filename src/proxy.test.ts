import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'

import { proxy } from './proxy'

describe('Public route handling', () => {
  it.each(['/.env', '/.env.local', '/.git/config', '/gcp-service-account.json', '/wp-login.php'])(
    'returns an empty 404 for %s',
    (path) => {
      const response = proxy(new NextRequest('https://gitascii.com' + path))
      expect(response.status).toBe(404)
      expect(response.body).toBeNull()
    }
  )

  it.each([
    '/',
    '/templates',
    '/.well-known/oauth-protected-resource/mcp',
    '/wp-login',
    '/octocat',
    '/sitemap.xml',
  ])('allows %s', (path) => {
    expect(
      proxy(new NextRequest('https://gitascii.com' + path)).headers.get('x-middleware-next')
    ).toBe('1')
  })

  it('sets gitascii_country cookie from valid cf-ipcountry header and ignores XX/T1', () => {
    const brRes = proxy(
      new NextRequest('https://gitascii.com/pro', { headers: { 'cf-ipcountry': 'BR' } })
    )
    expect(brRes.cookies.get('gitascii_country')?.value).toBe('BR')

    const unknownRes = proxy(
      new NextRequest('https://gitascii.com/pro', { headers: { 'cf-ipcountry': 'XX' } })
    )
    expect(unknownRes.cookies.get('gitascii_country')).toBeUndefined()
  })
})
