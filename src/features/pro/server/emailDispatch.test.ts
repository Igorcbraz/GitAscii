import { PGlite } from '@electric-sql/pglite'
import { afterAll, beforeAll, beforeEach, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  sql: vi.fn(),
  log: vi.fn(),
  send: vi.fn(),
  settings: vi.fn(),
}))

vi.mock('@/lib/db/client', () => ({ hasDbConfig: () => true, sql: mocks.sql }))
vi.mock('@/lib/auth', () => ({ getSession: async () => ({ username: 'alice', githubId: 2 }) }))
vi.mock('@/lib/db/repositories/userRepository', () => ({
  getUserByUsername: async () => ({ user: { email: 'alice@example.test' } }),
  ensureUser: async () => ({ id: 2 }),
}))
vi.mock('@/lib/email/client', async (load) => ({
  ...(await load<typeof import('@/lib/email/client')>()),
  isEmailConfigured: () => true,
  getResendClient: () => ({ emails: { send: mocks.send } }),
}))
vi.mock('./emailLogStore', () => ({
  MAX_TEST_DIGESTS: 3,
  logSentEmail: mocks.log,
  getProEmailLogs: async () => [],
}))
vi.mock('./entitlements', () => ({
  getProEntitlements: async () => ({ tier: 'pro', widgetErrorAlertsEnabled: true }),
  getUserSettings: mocks.settings,
}))
vi.mock('./analyticsStore', () => ({
  getAnalyticsSummary: async () => ({ totalRequests: 42, uniqueSources: 3 }),
}))

import { POST } from '@/app/api/pro/emails/route'
import {
  countTestDigestDispatches,
  emailDispatchMigration,
  hasEmailSuppression,
  persistEmailSuppression,
} from '@/lib/db/repositories/emailDispatchRepository'
import { resetLedgerForTesting } from '@/lib/email/ledger'
import { emailService } from '@/lib/email/service'

import { dispatchWidgetErrorAlert } from './emailDispatch'

let db: PGlite
beforeAll(async () => {
  db = new PGlite()
  mocks.sql.mockImplementation(async (strings: TemplateStringsArray, ...values: unknown[]) => {
    const query = strings.reduce((text, part, i) => text + (i ? `$${i}` : '') + part, '')
    return (await db.query(query, values)).rows
  })
  await db.exec(`
    CREATE TABLE users(id bigint PRIMARY KEY, username text UNIQUE, github_id bigint, email text);
    INSERT INTO users VALUES (1, 'legacy', 1, 'legacy@example.test');
  `)
  await emailDispatchMigration.up()
  await db.exec("INSERT INTO users VALUES (2, 'alice', 2, 'alice@example.test')")
}, 120_000)

beforeEach(async () => {
  await db.exec(
    'DELETE FROM email_dispatches WHERE NOT legacy_account; DELETE FROM email_suppressions'
  )
  resetLedgerForTesting()
  mocks.send.mockReset().mockResolvedValue({ data: { id: 'mock-resend-id' }, error: null })
  mocks.log.mockReset()
  mocks.settings.mockReset().mockResolvedValue({ emailAlertsEnabled: true })
})

afterAll(async () => {
  await db.close()
})

it('deduplicates welcome concurrently and across workers, leaving existing accounts ineligible', async () => {
  const payload = { username: 'alice', githubId: 2, email: 'alice@example.test' }
  const results = await Promise.all([
    emailService.sendWelcomeEmail(payload),
    emailService.sendWelcomeEmail(payload),
  ])
  resetLedgerForTesting()
  await emailService.sendWelcomeEmail(payload)
  await emailService.sendWelcomeEmail({
    username: 'legacy',
    githubId: 1,
    email: 'legacy@example.test',
  })
  expect(results.filter((result) => result.success)).toHaveLength(1)
  expect(mocks.send).toHaveBeenCalledExactlyOnceWith(expect.anything(), {
    idempotencyKey: 'welcome-email/2',
  })
})

it('allows a corrected welcome only after a definite rejection', async () => {
  const payload = { username: 'alice', githubId: 2, email: 'alice@example.test' }
  mocks.send.mockResolvedValueOnce({ data: null, error: { statusCode: 403, message: 'Rejected' } })
  expect((await emailService.sendWelcomeEmail(payload)).success).toBe(false)
  expect((await emailService.sendWelcomeEmail(payload)).success).toBe(true)
  expect(mocks.send).toHaveBeenCalledTimes(2)
})

it('honors persisted suppression and alert settings and deduplicates by profile and widget', async () => {
  await persistEmailSuppression('muted@example.test')
  expect(await hasEmailSuppression(' MUTED@example.test ')).toBe(true)
  mocks.settings
    .mockResolvedValueOnce({ emailAlertsEnabled: false })
    .mockResolvedValueOnce({ emailAlertsEnabled: true, alertEmailAddress: 'muted@example.test' })
  await dispatchWidgetErrorAlert('alice', 'default', 'stats', 'Stats')
  await dispatchWidgetErrorAlert('alice', 'default', 'stats', 'Stats')
  expect(mocks.send).not.toHaveBeenCalled()

  await Promise.all([
    dispatchWidgetErrorAlert('alice', 'default', 'stats', 'Stats'),
    dispatchWidgetErrorAlert('alice', 'default', 'stats', 'Stats'),
    dispatchWidgetErrorAlert('alice', 'work', 'stats', 'Stats'),
  ])
  expect(mocks.send).toHaveBeenCalledTimes(2)
  expect(mocks.log).toHaveBeenCalledWith(
    expect.objectContaining({
      recipientEmail: 'alice@example.test',
      status: 'sent',
      messageId: 'mock-resend-id',
    })
  )
})

it('records provider errors as failed and submits only three accepted test digests in a rolling window', async () => {
  const post = () =>
    POST(
      new Request('https://gitascii.test/api/pro/emails', {
        method: 'POST',
        headers: { Origin: 'https://gitascii.test' },
      })
    )
  mocks.send.mockResolvedValueOnce({ data: null, error: { statusCode: 403 } })
  expect((await post()).status).toBe(502)
  expect(await countTestDigestDispatches('alice')).toBe(0)
  expect(mocks.log).toHaveBeenCalledWith(expect.objectContaining({ status: 'failed' }))

  const responses = await Promise.all([post(), post(), post(), post()])
  expect(responses.map((response) => response.status).sort()).toEqual([200, 200, 200, 429])
  expect(await countTestDigestDispatches('alice')).toBe(3)
  expect(mocks.send.mock.calls[1][0].react.props.totalViews).toBe(42)
  expect(mocks.send.mock.calls[1][0].subject).toBe('Test GitAscii profile digest')
})
