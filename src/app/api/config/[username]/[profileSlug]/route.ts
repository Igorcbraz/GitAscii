import { NextResponse } from 'next/server'

import { isValidProfileSlug } from '@/features/pro/server/requireProSession'
import { loadProfileConfig } from '@/lib/profileStorage'
import { isValidGitHubUsername } from '@/utils/githubUsername'

export const dynamic = 'force-dynamic'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ username: string; profileSlug: string }> }
) {
  try {
    const { username, profileSlug } = await params
    const cleanUsername = (username || '').trim()
    const cleanSlug = (profileSlug || 'default').toLowerCase().trim()

    if (!cleanUsername || !isValidGitHubUsername(cleanUsername)) {
      return NextResponse.json({ error: 'Invalid username' }, { status: 400 })
    }

    if (!isValidProfileSlug(cleanSlug)) {
      return NextResponse.json({ error: 'Invalid profile slug' }, { status: 400 })
    }

    const config = await loadProfileConfig(cleanUsername, cleanSlug, {
      preferGitHub: true,
    })

    if (!config) {
      return NextResponse.json({ error: 'Config not found' }, { status: 404 })
    }

    return NextResponse.json(config, {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch config'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
