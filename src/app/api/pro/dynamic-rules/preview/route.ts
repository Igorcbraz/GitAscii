import { NextResponse } from 'next/server'

import { evaluateDynamicProfile } from '@/features/pro/server/dynamicRulesStore'
import { requireProSession } from '@/features/pro/server/requireProSession'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const auth = await requireProSession()
  if (auth.error) return auth.error
  const { session } = auth

  try {
    const body = await request.json()
    const { simulatedDate, simulatedTimezone } = body

    const result = await evaluateDynamicProfile(session.username, {
      simulatedDate: simulatedDate || undefined,
      simulatedTimezone: simulatedTimezone || undefined,
      requestHeaders: request.headers,
    })

    return NextResponse.json(result)
  } catch (error: unknown) {
    const msg =
      error instanceof Error ? error.message : 'Failed to evaluate dynamic profile preview'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
