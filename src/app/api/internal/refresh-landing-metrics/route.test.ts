import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  refreshLandingMetrics: vi.fn(),
}))

vi.mock('@/constants/metrics', () => ({
  refreshLandingMetrics: mocks.refreshLandingMetrics,
}))

describe('POST /api/internal/refresh-landing-metrics', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubEnv('CRON_SECRET', 'super-secret-token')
    vi.stubEnv('LANDING_METRICS_CRON_SECRET', '')
    mocks.refreshLandingMetrics.mockResolvedValue({
      metrics: {
        stars: 400,
        users: 459,
        readmes: 245,
        templates: 22,
        widgets: 113,
        profiles: 245,
        proCustomers: 8,
        proUsernames: ['qzh200'],
        loggedInUsers: 750,
      },
      updatedAt: '2026-12-28T06:00:00.000Z',
      persisted: true,
    })
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('returns 503 when no cron secret is configured', async () => {
    vi.stubEnv('CRON_SECRET', '')
    const { POST } = await import('./route')
    const res = await POST(
      new Request('https://gitascii.com/api/internal/refresh-landing-metrics', { method: 'POST' })
    )
    expect(res.status).toBe(503)
  })

  it('returns 401 when authorization header is missing or invalid', async () => {
    const { POST } = await import('./route')
    const res = await POST(
      new Request('https://gitascii.com/api/internal/refresh-landing-metrics', {
        method: 'POST',
        headers: { authorization: 'Bearer wrong-token' },
      })
    )
    expect(res.status).toBe(401)
    expect(mocks.refreshLandingMetrics).not.toHaveBeenCalled()
  })

  it('refreshes landing metrics with valid Bearer secret', async () => {
    const { POST } = await import('./route')
    const res = await POST(
      new Request('https://gitascii.com/api/internal/refresh-landing-metrics', {
        method: 'POST',
        headers: { authorization: 'Bearer super-secret-token' },
      })
    )
    expect(res.status).toBe(200)
    expect(res.headers.get('cache-control')).toBe('no-store')
    expect(mocks.refreshLandingMetrics).toHaveBeenCalledWith({ includeDirectoryScan: true })
    const body = await res.json()
    expect(body.ok).toBe(true)
    expect(body.metrics.proCustomers).toBe(8)
  })
})
