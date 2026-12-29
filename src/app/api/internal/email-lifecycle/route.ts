import crypto from 'crypto'

import { getAnalyticsSummary } from '@/features/pro/server/analyticsStore'
import { getEmailRecipient, recordProEmailResult } from '@/features/pro/server/emailDispatch'
import { hasDbConfig, sql } from '@/lib/db/client'
import { claimEmailDispatch } from '@/lib/db/repositories/emailDispatchRepository'
import { isEmailConfigured } from '@/lib/email/client'
import { emailService } from '@/lib/email/service'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const DEFAULT_BATCH_LIMIT = 15
const MAX_BATCH_LIMIT = 25
const WEEKLY_DIGEST_COOLDOWN_SECONDS = 7 * 24 * 3600

function isAuthorized(authHeader: string | null, secret: string): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false
  const token = authHeader.slice('Bearer '.length)
  const expected = Buffer.from(secret)
  const actual = Buffer.from(token)
  if (expected.length !== actual.length) return false
  return crypto.timingSafeEqual(expected, actual)
}

interface CandidateRow {
  username: string
  email: string
  name: string | null
  extra_days?: number
}

interface CampaignSummary {
  candidates: number
  sent: number
  skipped: number
  failed: number
}

function emptySummary(): CampaignSummary {
  return { candidates: 0, sent: 0, skipped: 0, failed: 0 }
}

/**
 * Scheduled lifecycle email runner (runs 2x/week via GitHub Actions).
 * Sends bounded, deduplicated batches for:
 * 1. Onboarding nudge (D+2 to D+14, no published profile yet)
 * 2. Request GitHub star (D+3+ after publishing)
 * 3. Pro upsell (D+7+ after publishing, Free users)
 * 4. Re-engagement (D+30+ inactive, max once per 30 days)
 * 5. Weekly Pro digest (Pro users with digest enabled, max once per 7 days)
 */
export async function POST(request: Request) {
  const secret = (
    process.env.LANDING_METRICS_CRON_SECRET ||
    process.env.EMAIL_CRON_SECRET ||
    process.env.CRON_SECRET
  )?.trim()

  if (!secret) {
    return Response.json({ error: 'Not configured' }, { status: 503 })
  }
  if (!isAuthorized(request.headers.get('authorization'), secret)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (!hasDbConfig() || !isEmailConfigured()) {
    return Response.json(
      { error: 'Database or email provider is not configured' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    )
  }

  const url = new URL(request.url)
  const dryRun = url.searchParams.get('dryRun') === '1'
  const rawLimit = Number(url.searchParams.get('limit') || DEFAULT_BATCH_LIMIT)
  const batchLimit =
    Number.isInteger(rawLimit) && rawLimit > 0
      ? Math.min(rawLimit, MAX_BATCH_LIMIT)
      : DEFAULT_BATCH_LIMIT

  const report = {
    dryRun,
    batchLimit,
    onboardingNudge: emptySummary(),
    requestStar: emptySummary(),
    proUpsell: emptySummary(),
    reengagement: emptySummary(),
    weeklyDigest: emptySummary(),
  }

  try {
    // 1. Onboarding nudge: signed up 2-14 days ago, no published profiles yet
    const onboardingCandidates = (await sql`
      SELECT u.username, u.email, u.name
      FROM users u
      WHERE u.email IS NOT NULL
        AND TRIM(u.email) <> ''
        AND LOWER(u.email) NOT LIKE '%@users.noreply.github.com'
        AND u.created_at <= NOW() - INTERVAL '2 days'
        AND u.created_at >= NOW() - INTERVAL '14 days'
        AND NOT EXISTS (SELECT 1 FROM profiles p WHERE p.user_id = u.id)
        AND NOT EXISTS (
          SELECT 1 FROM email_dispatches d
          WHERE d.user_id = u.id AND d.event_key = 'onboarding_nudge'
        )
        AND NOT EXISTS (
          SELECT 1 FROM email_suppressions s
          WHERE s.email = LOWER(TRIM(u.email))
        )
      ORDER BY u.created_at DESC
      LIMIT ${batchLimit}
    `) as unknown as CandidateRow[]

    report.onboardingNudge.candidates = onboardingCandidates.length
    if (!dryRun) {
      for (const user of onboardingCandidates) {
        const email = getEmailRecipient(undefined, user.email)
        if (!email) {
          report.onboardingNudge.skipped += 1
          continue
        }
        const res = await emailService.sendOnboardingNudgeEmail({
          username: user.username,
          name: user.name || user.username,
          email,
        })
        if (res.success) report.onboardingNudge.sent += 1
        else if (res.skipped) report.onboardingNudge.skipped += 1
        else report.onboardingNudge.failed += 1
      }
    }

    // 2. Request Star: published at least 3 days ago, never asked or thanked
    const requestStarCandidates = (await sql`
      SELECT u.username, u.email, u.name
      FROM users u
      WHERE u.email IS NOT NULL
        AND TRIM(u.email) <> ''
        AND LOWER(u.email) NOT LIKE '%@users.noreply.github.com'
        AND EXISTS (
          SELECT 1 FROM profiles p
          WHERE p.user_id = u.id AND p.created_at <= NOW() - INTERVAL '3 days'
        )
        AND NOT EXISTS (
          SELECT 1 FROM email_dispatches d
          WHERE d.user_id = u.id AND d.event_key IN ('request_star', 'star_thank_you')
        )
        AND NOT EXISTS (
          SELECT 1 FROM email_suppressions s
          WHERE s.email = LOWER(TRIM(u.email))
        )
      ORDER BY u.created_at DESC
      LIMIT ${batchLimit}
    `) as unknown as CandidateRow[]

    report.requestStar.candidates = requestStarCandidates.length
    if (!dryRun) {
      for (const user of requestStarCandidates) {
        const email = getEmailRecipient(undefined, user.email)
        if (!email) {
          report.requestStar.skipped += 1
          continue
        }
        const res = await emailService.sendRequestStarEmail({
          username: user.username,
          name: user.name || user.username,
          email,
        })
        if (res.success) report.requestStar.sent += 1
        else if (res.skipped) report.requestStar.skipped += 1
        else report.requestStar.failed += 1
      }
    }

    // 3. Pro Upsell: Free users who published a profile 7+ days ago
    const proUpsellCandidates = (await sql`
      SELECT u.username, u.email, u.name
      FROM users u
      LEFT JOIN user_entitlements e ON e.user_id = u.id
      WHERE COALESCE(e.plan_tier, 'free') = 'free'
        AND u.email IS NOT NULL
        AND TRIM(u.email) <> ''
        AND LOWER(u.email) NOT LIKE '%@users.noreply.github.com'
        AND EXISTS (
          SELECT 1 FROM profiles p
          WHERE p.user_id = u.id AND p.created_at <= NOW() - INTERVAL '7 days'
        )
        AND NOT EXISTS (
          SELECT 1 FROM email_dispatches d
          WHERE d.user_id = u.id AND d.event_key = 'pro_upsell'
        )
        AND NOT EXISTS (
          SELECT 1 FROM email_suppressions s
          WHERE s.email = LOWER(TRIM(u.email))
        )
      ORDER BY u.created_at DESC
      LIMIT ${batchLimit}
    `) as unknown as CandidateRow[]

    report.proUpsell.candidates = proUpsellCandidates.length
    if (!dryRun) {
      for (const user of proUpsellCandidates) {
        const email = getEmailRecipient(undefined, user.email)
        if (!email) {
          report.proUpsell.skipped += 1
          continue
        }
        const res = await emailService.sendProUpsellEmail({
          username: user.username,
          name: user.name || user.username,
          email,
        })
        if (res.success) report.proUpsell.sent += 1
        else if (res.skipped) report.proUpsell.skipped += 1
        else report.proUpsell.failed += 1
      }
    }

    // 4. Re-engagement: inactive for 30+ days, cooldown 30 days
    const reengagementCandidates = (await sql`
      SELECT
        u.username,
        u.email,
        u.name,
        EXTRACT(DAY FROM (NOW() - u.updated_at))::int AS extra_days
      FROM users u
      WHERE u.email IS NOT NULL
        AND TRIM(u.email) <> ''
        AND LOWER(u.email) NOT LIKE '%@users.noreply.github.com'
        AND u.updated_at <= NOW() - INTERVAL '30 days'
        AND NOT EXISTS (
          SELECT 1 FROM email_dispatches d
          WHERE d.user_id = u.id AND d.event_key = 'reengagement' AND d.available_at > NOW()
        )
        AND NOT EXISTS (
          SELECT 1 FROM email_suppressions s
          WHERE s.email = LOWER(TRIM(u.email))
        )
      ORDER BY u.updated_at DESC
      LIMIT ${batchLimit}
    `) as unknown as CandidateRow[]

    report.reengagement.candidates = reengagementCandidates.length
    if (!dryRun) {
      for (const user of reengagementCandidates) {
        const email = getEmailRecipient(undefined, user.email)
        if (!email) {
          report.reengagement.skipped += 1
          continue
        }
        const res = await emailService.sendReengagementEmail({
          username: user.username,
          name: user.name || user.username,
          email,
          inactiveDays: Math.max(30, Number(user.extra_days || 30)),
        })
        if (res.success) report.reengagement.sent += 1
        else if (res.skipped) report.reengagement.skipped += 1
        else report.reengagement.failed += 1
      }
    }

    // 5. Weekly Pro Digest: Pro users with digest enabled (7-day cooldown)
    const digestCandidates = (await sql`
      SELECT
        u.username,
        COALESCE(NULLIF(TRIM(us.alert_email_address), ''), u.email) AS email,
        u.name
      FROM users u
      JOIN user_entitlements e ON e.user_id = u.id
      JOIN user_settings us ON us.user_id = u.id
      WHERE e.plan_tier = 'pro'
        AND us.daily_digest_enabled = TRUE
        AND COALESCE(NULLIF(TRIM(us.alert_email_address), ''), u.email) IS NOT NULL
        AND LOWER(COALESCE(NULLIF(TRIM(us.alert_email_address), ''), u.email)) NOT LIKE '%@users.noreply.github.com'
        AND NOT EXISTS (
          SELECT 1 FROM email_dispatches d
          WHERE d.user_id = u.id AND d.event_key = 'weekly_digest' AND d.available_at > NOW()
        )
        AND NOT EXISTS (
          SELECT 1 FROM email_suppressions s
          WHERE s.email = LOWER(TRIM(COALESCE(NULLIF(TRIM(us.alert_email_address), ''), u.email)))
        )
      ORDER BY u.updated_at DESC
      LIMIT ${batchLimit}
    `) as unknown as CandidateRow[]

    report.weeklyDigest.candidates = digestCandidates.length
    if (!dryRun) {
      for (const user of digestCandidates) {
        const email = getEmailRecipient(undefined, user.email)
        if (!email) {
          report.weeklyDigest.skipped += 1
          continue
        }
        const attemptId = await claimEmailDispatch(
          user.username,
          'weekly_digest',
          WEEKLY_DIGEST_COOLDOWN_SECONDS
        )
        if (!attemptId) {
          report.weeklyDigest.skipped += 1
          continue
        }
        const summary = await getAnalyticsSummary(user.username, 'all', '7d').catch(() => ({
          totalRequests: 0,
          totalViews: 0,
          uniqueSources: 0,
          uniqueVisitors: 0,
        }))
        const res = await emailService.sendDailyDigestEmail(
          {
            username: user.username,
            name: user.name || user.username,
            email,
            totalViews: summary.totalRequests ?? summary.totalViews ?? 0,
            uniqueVisitors: summary.uniqueSources ?? summary.uniqueVisitors ?? 0,
          },
          attemptId
        )
        await recordProEmailResult(attemptId, res, {
          username: user.username,
          recipientEmail: email,
          templateName: 'DailyDigestEmail',
          reason: 'Scheduled weekly Pro profile digest',
        })
        if (res.success) report.weeklyDigest.sent += 1
        else if (res.skipped) report.weeklyDigest.skipped += 1
        else report.weeklyDigest.failed += 1
      }
    }

    return Response.json({ ok: true, report }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error('[Email Lifecycle Cron] Failed:', error)
    return Response.json(
      { error: 'Email lifecycle runner failed' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    )
  }
}
