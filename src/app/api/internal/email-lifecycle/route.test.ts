import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  sql: vi.fn(),
  hasDbConfig: vi.fn(),
  isEmailConfigured: vi.fn(),
  sendOnboardingNudgeEmail: vi.fn(),
  sendRequestStarEmail: vi.fn(),
  sendProUpsellEmail: vi.fn(),
  sendReengagementEmail: vi.fn(),
  sendDailyDigestEmail: vi.fn(),
  claimEmailDispatch: vi.fn(),
  recordProEmailResult: vi.fn(),
  getAnalyticsSummary: vi.fn(),
}))

vi.mock('@/lib/db/client', () => ({
  hasDbConfig: mocks.hasDbConfig,
  sql: mocks.sql,
}))
vi.mock('@/lib/email/client', () => ({
  isEmailConfigured: mocks.isEmailConfigured,
}))
vi.mock('@/lib/email/service', () => ({
  emailService: {
    sendOnboardingNudgeEmail: mocks.sendOnboardingNudgeEmail,
    sendRequestStarEmail: mocks.sendRequestStarEmail,
    sendProUpsellEmail: mocks.sendProUpsellEmail,
    sendReengagementEmail: mocks.sendReengagementEmail,
    sendDailyDigestEmail: mocks.sendDailyDigestEmail,
  },
}))
vi.mock('@/lib/db/repositories/emailDispatchRepository', () => ({
  claimEmailDispatch: mocks.claimEmailDispatch,
}))
vi.mock('@/features/pro/server/emailDispatch', () => ({
  getEmailRecipient: (_custom: string | undefined, account: string | undefined) => account || null,
  recordProEmailResult: mocks.recordProEmailResult,
}))
vi.mock('@/features/pro/server/analyticsStore', () => ({
  getAnalyticsSummary: mocks.getAnalyticsSummary,
}))

describe('POST /api/internal/email-lifecycle', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubEnv('CRON_SECRET', 'cron-secret-value')
    vi.stubEnv('EMAIL_CRON_SECRET', '')
    vi.stubEnv('LANDING_METRICS_CRON_SECRET', '')
    mocks.hasDbConfig.mockReturnValue(true)
    mocks.isEmailConfigured.mockReturnValue(true)
    mocks.sql.mockResolvedValue([])
    mocks.sendOnboardingNudgeEmail.mockResolvedValue({ success: true, messageId: 'm1' })
    mocks.sendRequestStarEmail.mockResolvedValue({ success: true, messageId: 'm2' })
    mocks.sendProUpsellEmail.mockResolvedValue({ success: true, messageId: 'm3' })
    mocks.sendReengagementEmail.mockResolvedValue({ success: true, messageId: 'm4' })
    mocks.sendDailyDigestEmail.mockResolvedValue({ success: true, messageId: 'm5' })
    mocks.claimEmailDispatch.mockResolvedValue('attempt-1')
    mocks.getAnalyticsSummary.mockResolvedValue({ totalRequests: 42, uniqueSources: 12 })
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('rejects unauthorized requests', async () => {
    const { POST } = await import('./route')
    const res = await POST(
      new Request('https://gitascii.com/api/internal/email-lifecycle', {
        method: 'POST',
        headers: { authorization: 'Bearer wrong' },
      })
    )
    expect(res.status).toBe(401)
  })

  it('dispatches all 5 lifecycle campaigns when candidates exist', async () => {
    mocks.sql
      .mockResolvedValueOnce([{ username: 'newdev', email: 'new@dev.io', name: 'New Dev' }])
      .mockResolvedValueOnce([{ username: 'stardev', email: 'star@dev.io', name: 'Star Dev' }])
      .mockResolvedValueOnce([{ username: 'freedev', email: 'free@dev.io', name: 'Free Dev' }])
      .mockResolvedValueOnce([
        { username: 'olddev', email: 'old@dev.io', name: 'Old Dev', extra_days: 45 },
      ])
      .mockResolvedValueOnce([{ username: 'prodev', email: 'pro@dev.io', name: 'Pro Dev' }])

    const { POST } = await import('./route')
    const res = await POST(
      new Request('https://gitascii.com/api/internal/email-lifecycle', {
        method: 'POST',
        headers: { authorization: 'Bearer cron-secret-value' },
      })
    )

    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.ok).toBe(true)
    expect(body.report.onboardingNudge.sent).toBe(1)
    expect(body.report.requestStar.sent).toBe(1)
    expect(body.report.proUpsell.sent).toBe(1)
    expect(body.report.reengagement.sent).toBe(1)
    expect(body.report.weeklyDigest.sent).toBe(1)
    expect(mocks.recordProEmailResult).toHaveBeenCalledTimes(1)
  })

  it('supports dryRun=1 without sending any emails', async () => {
    mocks.sql.mockResolvedValue([{ username: 'newdev', email: 'new@dev.io', name: 'New Dev' }])
    const { POST } = await import('./route')
    const res = await POST(
      new Request('https://gitascii.com/api/internal/email-lifecycle?dryRun=1', {
        method: 'POST',
        headers: { authorization: 'Bearer cron-secret-value' },
      })
    )
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.report.dryRun).toBe(true)
    expect(body.report.onboardingNudge.candidates).toBe(1)
    expect(body.report.onboardingNudge.sent).toBe(0)
    expect(mocks.sendOnboardingNudgeEmail).not.toHaveBeenCalled()
  })
})
