import { NextResponse } from 'next/server'

import { simulateHealthIncident } from '@/features/pro/server/healthMonitoringStore'
import { requireProSession } from '@/features/pro/server/requireProSession'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const auth = await requireProSession()
  if (auth.error) return auth.error
  const { session } = auth

  try {
    const body = await request.json().catch(() => ({}))
    const { widgetId, widgetName, profileSlug, errorType, message } = body

    const health = await simulateHealthIncident(session.username, {
      widgetId,
      widgetName,
      profileSlug,
      errorType,
      message,
    })

    return NextResponse.json(health)
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to simulate health incident'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
