import { NextResponse } from 'next/server'

import { getWidgetHealthList } from '@/features/pro/server/healthMonitoringStore'
import { requireProSession } from '@/features/pro/server/requireProSession'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const auth = await requireProSession()
  if (auth.error) return auth.error
  const { session } = auth

  const { searchParams } = new URL(request.url)
  const profile = searchParams.get('profile') || undefined

  try {
    const widgets = await getWidgetHealthList(session.username, profile)
    return NextResponse.json({ widgets })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to fetch widget health metrics'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
