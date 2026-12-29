import { NextResponse } from 'next/server'
import { z } from 'zod'

import { deleteProfile, updateProfile } from '@/features/pro/server/profileManagerStore'
import { isValidProfileSlug, requireProSession } from '@/features/pro/server/requireProSession'
import { deletePublishedProfileV2 } from '@/lib/v2/profilePublisher'

export const dynamic = 'force-dynamic'

const patchProfileSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    description: z.string().trim().max(500).optional(),
    status: z.enum(['active', 'draft', 'archived']).optional(),
  })
  .strict()

export async function PATCH(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const auth = await requireProSession()
  if (auth.error) return auth.error
  const { session } = auth

  const { slug } = await params
  const cleanSlug = slug.toLowerCase().trim()
  if (!isValidProfileSlug(cleanSlug)) {
    return NextResponse.json({ error: 'Invalid profile slug' }, { status: 400 })
  }

  try {
    const rawBody = await request.json().catch(() => null)
    const parsed = patchProfileSchema.safeParse(rawBody)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid profile update payload' }, { status: 400 })
    }
    const updated = await updateProfile(session.username, cleanSlug, parsed.data)
    if (!updated) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }
    return NextResponse.json({ profile: updated })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to update profile'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const auth = await requireProSession()
  if (auth.error) return auth.error
  const { session } = auth

  const { slug } = await params
  const cleanSlug = slug.toLowerCase().trim()
  if (!isValidProfileSlug(cleanSlug)) {
    return NextResponse.json({ error: 'Invalid profile slug' }, { status: 400 })
  }

  try {
    await deletePublishedProfileV2(session.username, cleanSlug)
    await deleteProfile(session.username, cleanSlug)
    return NextResponse.json({ success: true })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to delete profile'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
