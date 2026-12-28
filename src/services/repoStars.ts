import { after } from 'next/server'

import { getProRedisClient } from '@/features/pro/server/redisClient'
import { API_ENDPOINTS } from '@/services/endpoints'

export const DEFAULT_REPO_STARS = 400

const REPO_STARS_CACHE_KEY = 'gitascii:public:repo-stars:v1'
const REPO_STARS_MEMORY_TTL_MS = 5 * 60 * 1000

let lastKnownStars: number | null = null
let lastFetchedAt = 0

function isValidStarCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

export async function getRepoStars(
  fallback: number = DEFAULT_REPO_STARS,
  options?: { forceRefresh?: boolean }
): Promise<number> {
  const now = Date.now()
  if (
    !options?.forceRefresh &&
    lastKnownStars !== null &&
    now - lastFetchedAt < REPO_STARS_MEMORY_TTL_MS
  ) {
    return lastKnownStars
  }

  let persistedStars: number | null = null
  try {
    const stored = await getProRedisClient().get<number | string>(REPO_STARS_CACHE_KEY)
    const parsed = typeof stored === 'string' ? Number(stored) : stored
    if (isValidStarCount(parsed)) {
      persistedStars = parsed
    }
  } catch {
    // Ignore cache read failures and continue to GitHub/fallback
  }

  try {
    const headers: Record<string, string> = {
      'User-Agent': 'GitAscii-App',
      Accept: 'application/vnd.github.v3+json',
    }
    const token = process.env.GITHUB_TOKEN?.trim()
    if (token) {
      headers.Authorization = `token ${token}`
    }

    const res = await fetch(API_ENDPOINTS.GITHUB.GITASCII_REPO, {
      headers,
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(3000),
    })

    if (res.ok) {
      const data = (await res.json()) as { stargazers_count?: unknown }
      if (isValidStarCount(data?.stargazers_count)) {
        lastKnownStars = data.stargazers_count
        lastFetchedAt = now
        // Persist without TTL so the fallback always reflects the latest fetched count.
        const persistStars = async () => {
          try {
            await getProRedisClient().set(REPO_STARS_CACHE_KEY, data.stargazers_count)
          } catch {}
        }
        try {
          after(persistStars)
        } catch {
          void persistStars()
        }
        return data.stargazers_count
      }
    }
  } catch {
    // Fall back to last known value below
  }

  if (lastKnownStars !== null) {
    return lastKnownStars
  }
  if (persistedStars !== null) {
    lastKnownStars = persistedStars
    return persistedStars
  }
  return fallback
}
