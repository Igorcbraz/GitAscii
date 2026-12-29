import { after, NextResponse } from 'next/server'

import { EXTERNAL_LINKS } from '@/constants/links'
import { getSession } from '@/lib/auth'
import { API_ENDPOINTS } from '@/services/endpoints'
import { getRepoStars } from '@/services/repoStars'

const REPO_URL = EXTERNAL_LINKS.GITHUB_REPO
const starThankYouCheckedUsers = new Set<string>()

function scheduleStarThankYouEmail(session: {
  username: string
  name?: string | null
  email?: string | null
}) {
  if (!session.email) return
  const normalizedUsername = session.username.toLowerCase().trim()
  if (starThankYouCheckedUsers.has(normalizedUsername)) return
  if (starThankYouCheckedUsers.size >= 500) {
    starThankYouCheckedUsers.clear()
  }
  starThankYouCheckedUsers.add(normalizedUsername)

  const email = session.email
  const name = session.name || undefined
  const runStarThankYou = async () => {
    try {
      const { emailService } = await import('@/lib/email/service')
      await emailService.sendStarThankYouEmail({
        username: session.username,
        name,
        email,
        repoUrl: REPO_URL,
      })
    } catch (err) {
      starThankYouCheckedUsers.delete(normalizedUsername)
      console.error('[Star Route] Non-blocking star thank-you email error:', err)
    }
  }
  try {
    after(runStarThankYou)
  } catch {
    void runStarThankYou()
  }
}

export async function GET() {
  const stargazersCount = await getRepoStars().catch(() => null)

  try {
    const session = await getSession()
    if (!session || !session.accessToken) {
      return NextResponse.json({
        starred: false,
        authenticated: false,
        repoUrl: REPO_URL,
        stargazersCount,
      })
    }

    const response = await fetch(API_ENDPOINTS.GITHUB.GITASCII_STAR_STATUS, {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        'User-Agent': 'GitAscii-App',
        Accept: 'application/vnd.github.v3+json',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    })

    if (response.status === 401) {
      return NextResponse.json({
        starred: false,
        authenticated: false,
        repoUrl: REPO_URL,
        stargazersCount,
      })
    }

    if (response.status === 204) {
      scheduleStarThankYouEmail(session)
      return NextResponse.json({
        starred: true,
        authenticated: true,
        repoUrl: REPO_URL,
        stargazersCount,
      })
    }

    return NextResponse.json({
      starred: false,
      authenticated: true,
      repoUrl: REPO_URL,
      stargazersCount,
    })
  } catch (error) {
    console.error('Error checking GitHub star status:', error)
    return NextResponse.json({
      starred: false,
      authenticated: false,
      repoUrl: REPO_URL,
      stargazersCount,
    })
  }
}

export async function POST() {
  try {
    const session = await getSession()
    if (!session || !session.accessToken) {
      return NextResponse.json({
        success: false,
        fallbackUrl: REPO_URL,
        reason: 'unauthenticated',
      })
    }

    const response = await fetch(API_ENDPOINTS.GITHUB.GITASCII_STAR_STATUS, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        'User-Agent': 'GitAscii-App',
        Accept: 'application/vnd.github.v3+json',
        'Content-Length': '0',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    })

    if (response.status === 204 || response.ok) {
      scheduleStarThankYouEmail(session)

      return NextResponse.json({
        success: true,
        starred: true,
        repoUrl: REPO_URL,
      })
    }

    return NextResponse.json({
      success: false,
      fallbackUrl: REPO_URL,
      reason: 'scope_or_forbidden',
      status: response.status,
    })
  } catch (error) {
    console.error('Error starring GitHub repo:', error)
    return NextResponse.json({
      success: false,
      fallbackUrl: REPO_URL,
      reason: 'error',
    })
  }
}
