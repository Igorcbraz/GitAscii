import { NextResponse } from 'next/server'

import { getOverallHealth } from '@/features/pro/server/healthMonitoringStore'
import { requireProSession } from '@/features/pro/server/requireProSession'

export const dynamic = 'force-dynamic'

export async function GET() {
  const auth = await requireProSession()
  if (auth.error) return auth.error
  const { session } = auth

  try {
    const health = await getOverallHealth(session.username)
    return NextResponse.json(health)
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to fetch health monitoring data'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
