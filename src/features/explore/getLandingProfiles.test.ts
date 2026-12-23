import { afterEach, expect, it, vi } from 'vitest'

import { getLandingProfiles } from './getCommunityProfiles'

vi.mock('next/cache', () => ({ unstable_cache: (fn: unknown) => fn }))
vi.mock('@/lib/githubApp', () => ({
  getAppInstallations: async () => Array.from({ length: 700 }, (_, i) => 'user' + i),
}))

afterEach(() => vi.unstubAllGlobals())

it('bounds homepage network requests and only shows verified public configurations', async () => {
  const fetch = vi.fn(async (url: string) => {
    const username = new URL(url).pathname.split('/')[1]
    if (username === 'user699') throw new Error('timeout')
    return Response.json({
      username: username === 'user698' ? 'someoneelse' : username,
      widgets: [],
    })
  })
  vi.stubGlobal('fetch', fetch)
  const profiles = await getLandingProfiles()
  expect(fetch).toHaveBeenCalledTimes(12)
  expect(fetch.mock.calls.every(([url]) => url.endsWith('/gitascii/gitascii.json'))).toBe(true)
  expect(profiles).toHaveLength(6)
  expect(profiles[0].username).toBe('user697')
})
