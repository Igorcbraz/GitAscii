import { NextResponse } from 'next/server'
import { z } from 'zod'

import { getAnalyticsSummary } from '@/features/pro/server/analyticsStore'
import {
  claimTestDigest,
  getEmailRecipient,
  isProEmailAvailable,
  recipientSchema,
  recordProEmailResult,
} from '@/features/pro/server/emailDispatch'
import { getProEmailLogs, MAX_TEST_DIGESTS } from '@/features/pro/server/emailLogStore'
import {
  getProEntitlements,
  getUserSettings,
  updateUserSettings,
} from '@/features/pro/server/entitlements'
import { getSession, type UserSession } from '@/lib/auth'
import { hasDbConfig } from '@/lib/db/client'
import { countTestDigestDispatches } from '@/lib/db/repositories/emailDispatchRepository'
import { ensureUser, getUserByUsername } from '@/lib/db/repositories/userRepository'
import { emailService } from '@/lib/email/service'

export const dynamic = 'force-dynamic'

const settingsSchema = z
  .object({
    emailAlertsEnabled: z.boolean(),
    alertEmailAddress: z
      .string()
      .trim()
      .pipe(z.union([z.literal(''), recipientSchema])),
  })
  .strict()

async function authorizeEmailSettings() {
  const session = await getSession()
  if (!session?.username) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const entitlements = await getProEntitlements(session.username)
  if (entitlements.tier === 'free') {
    return NextResponse.json({ error: 'Email settings require Pro.' }, { status: 403 })
  }
  return session
}

async function getEmailSettings(session: UserSession) {
  const [settings, persistedAccount] = await Promise.all([
    getUserSettings(session.username),
    hasDbConfig() ? getUserByUsername(session.username) : null,
  ])
  const accountEmail = session.email || persistedAccount?.user.email || null
  const recipientEmail = getEmailRecipient(settings.alertEmailAddress, accountEmail || undefined)
  return { settings, accountEmail, recipientEmail }
}

async function getEmailDashboard(session: UserSession) {
  const { settings, accountEmail, recipientEmail } = await getEmailSettings(session)
  const providerAvailable = isProEmailAvailable()
  const [emails, testDigestCount, suppressed] = await Promise.all([
    getProEmailLogs(session.username),
    hasDbConfig() ? countTestDigestDispatches(session.username) : 0,
    recipientEmail ? emailService.isDeliverySuppressed(recipientEmail) : false,
  ])
  return {
    emails,
    providerAvailable,
    suppressed,
    testDigestCount,
    canSendTest:
      providerAvailable &&
      Boolean(recipientEmail) &&
      !suppressed &&
      testDigestCount < MAX_TEST_DIGESTS,
    recipientEmail,
    accountEmail,
    customAlertEmail: settings.alertEmailAddress || null,
    emailAlertsEnabled: settings.emailAlertsEnabled,
  }
}

function allowMutation(request: Request) {
  return request.headers.get('origin') === new URL(request.url).origin
}

export async function GET() {
  try {
    const session = await authorizeEmailSettings()
    if (session instanceof Response) return session
    return NextResponse.json(await getEmailDashboard(session))
  } catch {
    return NextResponse.json({ error: 'Failed to fetch email settings.' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  if (!allowMutation(request)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 })
  }
  try {
    const session = await authorizeEmailSettings()
    if (session instanceof Response) return session
    const parsed = settingsSchema.safeParse(await request.json().catch(() => null))
    if (!parsed.success) {
      return NextResponse.json({ error: 'Enter a valid recipient address.' }, { status: 400 })
    }
    await updateUserSettings(session.username, parsed.data)
    return NextResponse.json(await getEmailDashboard(session))
  } catch {
    return NextResponse.json({ error: 'Failed to save email preferences.' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  if (!allowMutation(request)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 })
  }
  try {
    const session = await authorizeEmailSettings()
    if (session instanceof Response) return session
    if (!isProEmailAvailable()) {
      return NextResponse.json({ error: 'Email sending is unavailable.' }, { status: 503 })
    }
    const { recipientEmail } = await getEmailSettings(session)
    if (!recipientEmail || (await emailService.isDeliverySuppressed(recipientEmail))) {
      return NextResponse.json(
        { error: 'Set a recipient who can receive this test email.' },
        { status: 422 }
      )
    }
    if ((await countTestDigestDispatches(session.username)) >= MAX_TEST_DIGESTS) {
      return NextResponse.json(
        { error: 'The limit is 3 test emails per 90 days.' },
        { status: 429 }
      )
    }
    const summary = await getAnalyticsSummary(session.username, 'all', '24h')
    await ensureUser(session.username, { githubId: session.githubId, email: session.email })
    const attemptId = await claimTestDigest(session.username)
    if (!attemptId) {
      return NextResponse.json(
        { error: 'The limit is 3 test emails per 90 days.' },
        { status: 429 }
      )
    }
    const result = await emailService.sendDailyDigestEmail(
      {
        username: session.username,
        email: recipientEmail,
        test: true,
        totalViews: summary.totalRequests ?? summary.totalViews,
        uniqueVisitors: summary.uniqueSources ?? summary.uniqueVisitors,
      },
      attemptId
    )
    await recordProEmailResult(attemptId, result, {
      username: session.username,
      recipientEmail,
      templateName: 'ProDigestEmail',
      reason: 'Test digest requested in email settings',
    })
    const dashboard = await getEmailDashboard(session)
    if (!result.success || !result.messageId) {
      return NextResponse.json(
        {
          ...dashboard,
          error: result.reason || result.error || 'The provider did not accept the test digest.',
        },
        { status: 502 }
      )
    }
    return NextResponse.json({ ...dashboard, success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to complete test digest dispatch.' }, { status: 500 })
  }
}
