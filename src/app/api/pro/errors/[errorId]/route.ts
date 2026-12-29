import { NextResponse } from 'next/server'

import { deleteWidgetErrors, resolveWidgetError } from '@/features/pro/server/errorTrackerStore'
import { requireProSession } from '@/features/pro/server/requireProSession'

export const dynamic = 'force-dynamic'

export async function PATCH(
  _request: Request,
  { params }: { params: Promise<{ errorId: string }> }
) {
  const auth = await requireProSession()
  if (auth.error) return auth.error
  const { session } = auth

  const { errorId } = await params

  try {
    const success = await resolveWidgetError(session.username, errorId)
    if (!success) {
      return NextResponse.json({ error: 'Error not found' }, { status: 404 })
    }
    return NextResponse.json({ success: true })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to resolve error'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ errorId: string }> }
) {
  const auth = await requireProSession()
  if (auth.error) return auth.error
  const { session } = auth

  const { errorId } = await params

  try {
    await deleteWidgetErrors(session.username, [errorId])
    return NextResponse.json({ success: true })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to delete error'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
