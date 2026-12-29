import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { CounterStore } from '@/features/pro/server/__tests__/counterStore'

const mocks = vi.hoisted(() => ({
  store: null as CounterStore | null,
  getRepoStars: vi.fn(),
  getAppInstallations: vi.fn(),
  getDirectoryCount: vi.fn(),
  getStoredProfiles: vi.fn(),
  getProSocialProof: vi.fn(),
  getLoggedInUsersCount: vi.fn(),
  refreshProSocialProof: vi.fn(),
  refreshLoggedInUsersCount: vi.fn(),
}))

vi.mock('next/cache', () => ({ unstable_cache: (fn: unknown) => fn }))
vi.mock('@/features/pro/server/publicCounterCache', () => ({
  getPublicCounterStore: () => mocks.store,
}))
vi.mock('@/services/repoStars', () => ({
  DEFAULT_REPO_STARS: 400,
  getRepoStars: mocks.getRepoStars,
}))
vi.mock('@/lib/githubApp', () => ({
  getAppInstallations: mocks.getAppInstallations,
}))
vi.mock('@/features/explore/getCommunityProfiles', () => ({
  getDirectoryCount: mocks.getDirectoryCount,
  getStoredProfiles: mocks.getStoredProfiles,
}))
vi.mock('@/features/pro/server/socialProofStore', () => ({
  getProSocialProof: mocks.getProSocialProof,
  getLoggedInUsersCount: mocks.getLoggedInUsersCount,
  refreshProSocialProof: mocks.refreshProSocialProof,
  refreshLoggedInUsersCount: mocks.refreshLoggedInUsersCount,
}))

describe('landing metrics snapshot and daily refresh', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-28T06:00:00Z'))
    vi.clearAllMocks()
    mocks.store = new CounterStore()
    mocks.getRepoStars.mockResolvedValue(412)
    mocks.getAppInstallations.mockResolvedValue(Array.from({ length: 500 }, (_, i) => `dev${i}`))
    mocks.getDirectoryCount.mockResolvedValue(260)
    mocks.getStoredProfiles.mockResolvedValue(
      Array.from({ length: 275 }, (_, i) => ({ username: `u${i}` }))
    )
    mocks.getProSocialProof.mockResolvedValue({ count: 9, usernames: ['qzh200', 'emilfunk'] })
    mocks.getLoggedInUsersCount.mockResolvedValue(780)
    mocks.refreshProSocialProof.mockResolvedValue({ count: 10, usernames: ['newpro', 'qzh200'] })
    mocks.refreshLoggedInUsersCount.mockResolvedValue(810)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('persists a 24h unified snapshot on daily refresh and serves it with zero upstream calls', async () => {
    const { refreshLandingMetrics, fetchLandingMetrics, TEMPLATES_COUNT, WIDGETS_COUNT } =
      await import('./metrics')

    const refreshed = await refreshLandingMetrics({ includeDirectoryScan: true })
    expect(refreshed.persisted).toBe(true)
    expect(refreshed.metrics).toEqual({
      stars: 412,
      users: 500,
      readmes: 275,
      profiles: 275,
      templates: TEMPLATES_COUNT,
      widgets: WIDGETS_COUNT,
      proCustomers: 10,
      proUsernames: ['newpro', 'qzh200'],
      loggedInUsers: 810,
    })

    vi.clearAllMocks()
    mocks.getRepoStars.mockResolvedValueOnce(415)
    const cached = await fetchLandingMetrics()
    expect(cached).toEqual({
      ...refreshed.metrics,
      stars: 415,
    })
    expect(mocks.getRepoStars).toHaveBeenCalledTimes(1)
    expect(mocks.getAppInstallations).not.toHaveBeenCalled()
    expect(mocks.getProSocialProof).not.toHaveBeenCalled()
    expect(mocks.getLoggedInUsersCount).not.toHaveBeenCalled()
  })

  it('retains previous good values when an upstream source fails during refresh', async () => {
    const { refreshLandingMetrics } = await import('./metrics')

    await refreshLandingMetrics({ includeDirectoryScan: true })

    mocks.getRepoStars.mockRejectedValueOnce(new Error('GitHub rate limit'))
    mocks.getAppInstallations.mockResolvedValueOnce([])
    mocks.getStoredProfiles.mockRejectedValueOnce(new Error('timeout'))
    mocks.refreshProSocialProof.mockResolvedValueOnce({ count: 11, usernames: ['latest'] })
    mocks.refreshLoggedInUsersCount.mockResolvedValueOnce(820)

    const next = await refreshLandingMetrics({ includeDirectoryScan: true })
    expect(next.metrics.stars).toBe(412)
    expect(next.metrics.users).toBe(500)
    expect(next.metrics.profiles).toBe(275)
    expect(next.metrics.proCustomers).toBe(11)
    expect(next.metrics.proUsernames).toEqual(['latest'])
    expect(next.metrics.loggedInUsers).toBe(820)
  })
})
