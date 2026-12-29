import { NextResponse } from 'next/server'

import {
  getUserProfiles,
  promoteProfileToCanonicalDefault,
} from '@/features/pro/server/profileManagerStore'
import { isValidProfileSlug, requireProSession } from '@/features/pro/server/requireProSession'
import { promoteProfileToDefaultV2 } from '@/lib/v2/profilePublisher'

export const dynamic = 'force-dynamic'

export async function POST(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const auth = await requireProSession()
  if (auth.error) return auth.error
  const { session } = auth

  const { slug } = await params
  const cleanSlug = slug.toLowerCase().trim()
  if (!isValidProfileSlug(cleanSlug)) {
    return NextResponse.json({ error: 'Invalid profile slug' }, { status: 400 })
  }

  try {
    if (cleanSlug === 'default') {
      return NextResponse.json({
        profiles: await getUserProfiles(session.username),
        defaultSlug: 'default',
      })
    }
    const snapshot = await promoteProfileToDefaultV2(session.username, cleanSlug)
    const updatedProfiles = await promoteProfileToCanonicalDefault(
      session.username,
      cleanSlug,
      snapshot
    )
    return NextResponse.json({ profiles: updatedProfiles, defaultSlug: 'default' })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to set default profile'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
