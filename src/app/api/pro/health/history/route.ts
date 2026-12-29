import { NextResponse } from 'next/server'

import { getHealthHistory } from '@/features/pro/server/healthMonitoringStore'
import { requireProSession } from '@/features/pro/server/requireProSession'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const auth = await requireProSession()
  if (auth.error) return auth.error
  const { session } = auth

  const { searchParams } = new URL(request.url)
  const parsedDays = parseInt(searchParams.get('days') || '30', 10)
  const days = Number.isFinite(parsedDays) ? Math.min(Math.max(1, parsedDays), 90) : 30

  try {
    const history = await getHealthHistory(session.username, days)
    return NextResponse.json({ history })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to fetch health history'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
