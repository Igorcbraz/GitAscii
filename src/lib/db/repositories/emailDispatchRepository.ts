import { randomUUID } from 'node:crypto'

import { hasDbConfig, sql } from '../client'

export const emailDispatchMigration = {
  version: '014_email_dispatches',
  name: 'Persist email reservations and unsubscribe preferences',
  up: async () => {
    await sql`CREATE TABLE IF NOT EXISTS email_dispatches (
      user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      event_key TEXT NOT NULL,
      attempt_id UUID NOT NULL,
      available_at TIMESTAMPTZ NOT NULL,
      message_id TEXT,
      legacy_account BOOLEAN NOT NULL DEFAULT FALSE,
      PRIMARY KEY (user_id, event_key)
    )`
    await sql`CREATE TABLE IF NOT EXISTS email_suppressions (
      email TEXT PRIMARY KEY,
      suppressed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`
    await sql`CREATE UNIQUE INDEX IF NOT EXISTS email_dispatch_attempt_id
      ON email_dispatches (attempt_id)`
    // The old process-local ledger cannot establish which existing accounts were welcomed.
    await sql`INSERT INTO email_dispatches (user_id, event_key, attempt_id, available_at, legacy_account)
      SELECT id, 'welcome', gen_random_uuid(), 'infinity'::timestamptz, TRUE
      FROM users WHERE github_id IS NOT NULL AND email IS NOT NULL
      ON CONFLICT (user_id, event_key) DO NOTHING`
  },
}

export async function claimEmailDispatch(
  username: string,
  eventKey: string,
  cooldownSeconds: number | null,
  githubId?: number
) {
  const attemptId = randomUUID()
  const rows = await sql`
    INSERT INTO email_dispatches (user_id, event_key, attempt_id, available_at)
    SELECT id, ${eventKey}, ${attemptId}::uuid,
      COALESCE(NOW() + ${cooldownSeconds}::integer * INTERVAL '1 second', 'infinity'::timestamptz)
    FROM users WHERE username = ${username.toLowerCase().trim()}
      AND (${githubId ?? null}::bigint IS NULL OR github_id = ${githubId ?? null}::bigint)
    ON CONFLICT (user_id, event_key) DO UPDATE SET
      attempt_id = EXCLUDED.attempt_id, available_at = EXCLUDED.available_at, message_id = NULL
    WHERE email_dispatches.available_at <= NOW()
    RETURNING attempt_id
  `
  return rows.length ? attemptId : null
}

export async function finishEmailDispatch(
  attemptId: string,
  result: { messageId?: string; release?: boolean }
) {
  if (result.messageId) {
    await sql`UPDATE email_dispatches SET message_id = ${result.messageId}
      WHERE attempt_id = ${attemptId}::uuid`
  } else if (result.release) {
    await sql`DELETE FROM email_dispatches WHERE attempt_id = ${attemptId}::uuid`
  }
}

export async function countTestDigestDispatches(username: string): Promise<number> {
  const rows = await sql`SELECT COUNT(*) AS count FROM email_dispatches d
    JOIN users u ON d.user_id = u.id
    WHERE u.username = ${username.toLowerCase().trim()}
      AND d.event_key LIKE 'test-digest:%' AND d.available_at > NOW()`
  return Number(rows[0].count)
}

export async function hasEmailSuppression(email: string): Promise<boolean> {
  if (!hasDbConfig()) return false
  const rows =
    await sql`SELECT 1 FROM email_suppressions WHERE email = ${email.toLowerCase().trim()}`
  return rows.length > 0
}

export async function persistEmailSuppression(email: string): Promise<void> {
  if (!hasDbConfig()) return
  await sql`INSERT INTO email_suppressions (email) VALUES (${email.toLowerCase().trim()})
    ON CONFLICT (email) DO NOTHING`
}
