import { NextResponse } from 'next/server'

import {
  createProfileVersion,
  getProfileVersions,
  getUserProfiles,
} from '@/features/pro/server/profileManagerStore'
import { isValidProfileSlug, requireProSession } from '@/features/pro/server/requireProSession'
import { loadProfileConfig } from '@/lib/profileStorage'

export const dynamic = 'force-dynamic'

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const auth = await requireProSession()
  if (auth.error) return auth.error
  const { session } = auth

  const { slug } = await params
  const cleanSlug = slug.toLowerCase().trim()
  if (!isValidProfileSlug(cleanSlug)) {
    return NextResponse.json({ error: 'Invalid profile slug' }, { status: 400 })
  }

  try {
    const versions = await getProfileVersions(session.username, cleanSlug)
    return NextResponse.json({ versions })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to fetch versions'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const auth = await requireProSession()
  if (auth.error) return auth.error
  const { session } = auth

  const { slug } = await params
  const cleanSlug = slug.toLowerCase().trim()
  if (!isValidProfileSlug(cleanSlug)) {
    return NextResponse.json({ error: 'Invalid profile slug' }, { status: 400 })
  }

  try {
    const existingProfiles = await getUserProfiles(session.username, { includeSyncStatus: false })
    if (!existingProfiles.some((p) => p.slug === cleanSlug)) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    const body = await request.json().catch(() => ({}))
    const { label, description } = body

    const config = body.config || (await loadProfileConfig(session.username, cleanSlug))

    if (!config) {
      return NextResponse.json(
        { error: 'Cannot create snapshot without active configuration' },
        { status: 400 }
      )
    }

    const version = await createProfileVersion(session.username, cleanSlug, {
      config,
      label: label || 'Manual Snapshot',
      description,
      createdBy: session.username,
    })

    return NextResponse.json({ version }, { status: 201 })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to create version snapshot'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
