import { NextResponse } from 'next/server'

import { isProUser } from '@/features/pro/server/entitlements'
import { getSession, type UserSession } from '@/lib/auth'

export const VALID_PROFILE_SLUG_REGEX = /^[a-z0-9][a-z0-9_-]{0,49}$/

export function isValidProfileSlug(slug: string): boolean {
  return VALID_PROFILE_SLUG_REGEX.test(slug.toLowerCase().trim())
}

export async function requireProSession(): Promise<
  { session: UserSession; error?: undefined } | { session?: undefined; error: NextResponse }
> {
  const session = await getSession()
  if (!session?.username) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) }
  }
  if (!(await isProUser(session.username))) {
    return {
      error: NextResponse.json({ error: 'Pro subscription required' }, { status: 403 }),
    }
  }
  return { session }
}
