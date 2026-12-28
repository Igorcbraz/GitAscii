import crypto from 'crypto'

import { flushQueuedTelemetry } from '@/features/pro/server/telemetryQueueRedis'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function isAuthorized(authHeader: string | null, secret: string): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false
  const actual = Buffer.from(authHeader.slice('Bearer '.length))
  const expected = Buffer.from(secret)
  if (actual.length !== expected.length) return false
  return crypto.timingSafeEqual(actual, expected)
}

// Optional hourly scheduler/manual drain. It does not bypass the shared hourly budget.
export async function POST(request: Request) {
  const secret = (process.env.TELEMETRY_CRON_SECRET || process.env.CRON_SECRET)?.trim()
  if (!secret) return Response.json({ error: 'Not configured' }, { status: 503 })
  if (!isAuthorized(request.headers.get('authorization'), secret))
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    return Response.json(
      { processed: await flushQueuedTelemetry({ bypassLocalThrottle: true }) },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  } catch {
    return Response.json(
      { error: 'Telemetry drain unavailable; queued batches retained' },
      { status: 503 }
    )
  }
}
