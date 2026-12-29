import { NextResponse } from 'next/server'

import { getUserProfiles, restoreProfileVersion } from '@/features/pro/server/profileManagerStore'
import { isValidProfileSlug, requireProSession } from '@/features/pro/server/requireProSession'
import { publishStoredProfileV2 } from '@/lib/v2/profilePublisher'

export const dynamic = 'force-dynamic'

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ slug: string; versionId: string }> }
) {
  const auth = await requireProSession()
  if (auth.error) return auth.error
  const { session } = auth

  const { slug, versionId } = await params
  const cleanSlug = slug.toLowerCase().trim()
  if (!isValidProfileSlug(cleanSlug)) {
    return NextResponse.json({ error: 'Invalid profile slug' }, { status: 400 })
  }

  try {
    const existingProfiles = await getUserProfiles(session.username, { includeSyncStatus: false })
    if (!existingProfiles.some((p) => p.slug === cleanSlug)) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    const result = await restoreProfileVersion(session.username, cleanSlug, versionId)
    await publishStoredProfileV2(session.username, cleanSlug)
    return NextResponse.json(result)
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to restore version snapshot'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
