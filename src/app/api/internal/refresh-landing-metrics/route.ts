import crypto from 'crypto'

import { refreshLandingMetrics } from '@/constants/metrics'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function isAuthorized(authHeader: string | null, secret: string): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false
  const token = authHeader.slice('Bearer '.length)
  const expected = Buffer.from(secret)
  const actual = Buffer.from(token)
  if (expected.length !== actual.length) return false
  return crypto.timingSafeEqual(expected, actual)
}

/**
 * Daily scheduler / manual refresh endpoint for landing page public metrics.
 * Updates the unified Redis snapshot (24h fresh, 7d retention) along with
 * Pro social proof, registered user count, GitHub stars, and directory count.
 */
export async function POST(request: Request) {
  const secret = (process.env.LANDING_METRICS_CRON_SECRET || process.env.CRON_SECRET)?.trim()
  if (!secret) {
    return Response.json({ error: 'Not configured' }, { status: 503 })
  }
  if (!isAuthorized(request.headers.get('authorization'), secret)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const url = new URL(request.url)
    const includeDirectoryScan = url.searchParams.get('scan') !== '0'
    const result = await refreshLandingMetrics({ includeDirectoryScan })
    return Response.json({ ok: true, ...result }, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return Response.json(
      { error: 'Landing metrics refresh failed' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    )
  }
}
