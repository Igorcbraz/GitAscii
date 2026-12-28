import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

import {
  computeEntitlements,
  getProEntitlements,
  invalidateEntitlementsCache,
} from '@/features/pro/server/entitlements'
import { syncUserFromStripe } from '@/features/pro/server/stripeSync'
import { PRO_PLAN_TIERS } from '@/features/pro/types/subscription'
import { getSession } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET(request?: Request) {
  const session = await getSession()
  if (session?.username) {
    const forceSync = Boolean(request?.url && new URL(request.url).searchParams.get('sync') === '1')
    if (forceSync) {
      invalidateEntitlementsCache(session.username)
    }

    let entitlements = await getProEntitlements(session.username)

    if (forceSync && entitlements.tier === PRO_PLAN_TIERS.FREE) {
      const synced = await syncUserFromStripe(session.username).catch(() => null)
      if (synced?.isPro) {
        invalidateEntitlementsCache(session.username)
        entitlements = computeEntitlements(PRO_PLAN_TIERS.PRO)
      }
    }

    if (process.env.NODE_ENV !== 'production') {
      try {
        const cookieStore = await cookies()
        const devOverride = cookieStore.get('gitascii_dev_pro_override')?.value
        if (devOverride === 'pro') {
          entitlements = computeEntitlements(PRO_PLAN_TIERS.PRO)
        }
      } catch {}
    }

    return NextResponse.json(
      {
        session: {
          username: session.username,
          githubId: session.githubId,
          name: session.name,
          email: session.email,
          isPro: entitlements.tier !== PRO_PLAN_TIERS.FREE,
          tier: entitlements.tier,
          entitlements,
        },
      },
      { headers: { 'Cache-Control': 'private, no-store' } }
    )
  }
  return NextResponse.json({ session })
}
