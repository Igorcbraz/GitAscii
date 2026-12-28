import { unstable_cache } from 'next/cache'

import type { SavedConfiguration } from '@/engine/types'
import { getPublicCounterStore } from '@/features/pro/server/publicCounterCache'
import { getAppInstallations } from '@/lib/githubApp'
import { API_ENDPOINTS } from '@/services/endpoints'

import type { CommunityProfileItem } from './constants'

export type { CommunityProfileItem }

const DIRECTORY_COUNT_KEY = 'gitascii:public:directory-count:v1'
const DIRECTORY_COUNT_TTL_SECONDS = 14 * 86400

// Reuse the last public directory scan without fetching the directory on every homepage miss.
export async function getDirectoryCount(): Promise<number | null> {
  const count = await getPublicCounterStore()?.get(DIRECTORY_COUNT_KEY)
  return typeof count === 'number' && Number.isSafeInteger(count) && count >= 0 ? count : null
}

export async function setDirectoryCount(count: number): Promise<void> {
  if (!Number.isSafeInteger(count) || count < 0) return
  await getPublicCounterStore()?.set(DIRECTORY_COUNT_KEY, count, {
    ex: DIRECTORY_COUNT_TTL_SECONDS,
  })
}

function parseConfigToProfileItem(config: SavedConfiguration): CommunityProfileItem | null {
  if (!config || !config.username) return null

  const asciiWidget = config.widgets?.find(
    (w) =>
      w.widgetId === 'ascii-art' &&
      Array.isArray((w.config as Record<string, unknown>)?.asciiText) &&
      ((w.config as Record<string, unknown>).asciiText as unknown[]).length > 0
  )

  return {
    username: config.username,
    profileSlug: config.profileSlug || 'default',
    templateId: config.templateId || 'terminal',
    widgetsCount: config.widgets?.length || 0,
    hasAsciiArt: Boolean(asciiWidget),
    tags: [
      config.templateId || 'terminal',
      asciiWidget ? 'ASCII Art' : 'SVG Widgets',
      'Verified Data',
    ],
    isStored: true,
  }
}

async function fetchConfigFromUrl(url: string): Promise<SavedConfiguration | null> {
  try {
    const res = await fetch(url, {
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(3000),
    })

    if (!res.ok) return null
    const text = await res.text()
    const config = JSON.parse(text)
    if (config && typeof config === 'object' && Array.isArray(config.widgets)) {
      return config as SavedConfiguration
    }
  } catch {
    // Non-blocking fetch error
  }
  return null
}

async function fetchUserGitAscii(username: string): Promise<SavedConfiguration | null> {
  const published = await fetchConfigFromUrl(
    API_ENDPOINTS.GITHUB.RAW_PROFILE_FILE(username, 'gitascii', 'gitascii.json')
  )
  if (published) return published
  const urls = [
    API_ENDPOINTS.GITHUB.RAW_PROFILE_FILE(username, 'main', 'gitascii.json'),
    API_ENDPOINTS.GITHUB.RAW_PROFILE_FILE(username, 'main', '.github/gitascii.json'),
    API_ENDPOINTS.GITHUB.RAW_PROFILE_FILE(username, 'master', 'gitascii.json'),
    API_ENDPOINTS.GITHUB.RAW_PROFILE_FILE(username, 'master', '.github/gitascii.json'),
  ]

  const results = await Promise.all(urls.map(fetchConfigFromUrl))
  return results.find((config) => config !== null) || null
}

// The homepage displays six cards. Never crawl every installation or legacy
// branch on a homepage cache miss. The complete directory lives on /explore.
export const getLandingProfiles = unstable_cache(
  async (): Promise<CommunityProfileItem[]> => {
    const users = await getAppInstallations()
    const candidates = [...new Set(users)].slice(-12).reverse()
    const profiles = await Promise.all(
      candidates.map(async (username) => {
        const config = await fetchConfigFromUrl(
          API_ENDPOINTS.GITHUB.RAW_PROFILE_FILE(username, 'gitascii', 'gitascii.json')
        )
        if (
          typeof config?.username !== 'string' ||
          config.username.toLowerCase() !== username.toLowerCase()
        )
          return null
        return parseConfigToProfileItem(config)
      })
    )
    return profiles.filter((item): item is CommunityProfileItem => item !== null).slice(0, 6)
  },
  ['landing-public-profiles'],
  { revalidate: 600 }
)

export const getStoredProfiles = unstable_cache(
  async (): Promise<CommunityProfileItem[]> => {
    const profileMap = new Map<string, CommunityProfileItem>()
    let installedUsers: string[] = []

    try {
      installedUsers = await getAppInstallations()
    } catch (error) {
      console.warn('Failed to load GitHub App installations:', error)
      return []
    }

    const chunkSize = 30
    for (let i = 0; i < installedUsers.length; i += chunkSize) {
      const chunk = installedUsers.slice(i, i + chunkSize)
      await Promise.allSettled(
        chunk.map(async (username) => {
          try {
            const config = await fetchUserGitAscii(username)
            if (!config) return
            const profileItem = parseConfigToProfileItem(config)
            if (profileItem) {
              profileMap.set(profileItem.username.toLowerCase(), profileItem)
            }
          } catch (e) {
            console.warn(`Failed to load profile for ${username}:`, e)
          }
        })
      )
    }

    if (profileMap.size > 0) {
      try {
        await setDirectoryCount(profileMap.size)
      } catch {
        // The count is optional. A cache outage must not affect the public directory.
      }
    }
    return Array.from(profileMap.values())
  },
  ['community-profiles'],
  { revalidate: 600 }
)
