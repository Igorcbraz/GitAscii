import { after } from 'next/server'

import type { SavedConfiguration } from '@/engine/types'
import { REDIS_KEYS } from '@/features/pro/server/analyticsStore'
import { getProRedisClient } from '@/features/pro/server/redisClient'
import { hasDbConfig } from '@/lib/db/client'
import {
  getProfileConfigFromDb,
  saveProfileConfigInDb,
} from '@/lib/db/repositories/profileRepository'
import { API_ENDPOINTS } from '@/services/endpoints'
import { invalidateSvgCache } from '@/services/profileSvgCache'

interface CacheEntry {
  config: SavedConfiguration
  expiresAt: number
}

const memoryCache = new Map<string, CacheEntry>()
const MAX_MEMORY_CACHE_ENTRIES = 200
const MEMORY_CACHE_TTL_MS = 5 * 60 * 1000
const GITHUB_CACHE_TTL_SECONDS = 15 * 60

function setMemoryCache(key: string, entry: CacheEntry): void {
  memoryCache.delete(key)
  if (memoryCache.size >= MAX_MEMORY_CACHE_ENTRIES) {
    const now = Date.now()
    for (const [k, v] of memoryCache) {
      if (v.expiresAt <= now) memoryCache.delete(k)
    }
  }
  while (memoryCache.size >= MAX_MEMORY_CACHE_ENTRIES) {
    const oldest = memoryCache.keys().next().value
    if (oldest === undefined) break
    memoryCache.delete(oldest)
  }
  memoryCache.set(key, entry)
}

function scheduleBackground(task: () => Promise<void>): void {
  try {
    after(task)
  } catch {
    void task()
  }
}

async function purgeCommonEdgeSvgEntries(username: string, slug: string): Promise<void> {
  if (typeof caches === 'undefined') return
  const edgeCache = (caches as CacheStorage & { default?: Cache }).default
  if (!edgeCache) return
  const suffix = slug === 'default' ? '' : `/${slug}`
  const basePaths = [
    `/api/${username}${suffix}`,
    `/api/svg/${username}${suffix}`,
    `/${username}${suffix}.svg`,
    `/${username}${suffix}/dark.svg`,
    `/${username}${suffix}/light.svg`,
    `/api/svg/${username}${suffix}/dark.svg`,
    `/api/svg/${username}${suffix}/light.svg`,
  ]
  const requests: Request[] = []
  for (const path of basePaths) {
    const bare = new URL(path, 'https://gitascii.com')
    bare.searchParams.set('__gitascii_user', username)
    requests.push(new Request(bare))
    if (!path.endsWith('/dark.svg') && !path.endsWith('/light.svg')) {
      for (const theme of ['dark', 'light']) {
        const themed = new URL(path, 'https://gitascii.com')
        themed.searchParams.set('__gitascii_user', username)
        themed.searchParams.set('theme', theme)
        themed.searchParams.sort()
        requests.push(new Request(themed))
      }
    }
  }
  await Promise.all(requests.map((req) => edgeCache.delete(req)))
}

export async function invalidateProfileConfig(
  username: string,
  slug: string = 'default'
): Promise<void> {
  const usernameLower = username.toLowerCase()
  const slugLower = slug.toLowerCase()
  memoryCache.delete(`${usernameLower}_${slugLower}`)
  if (!hasDbConfig()) {
    try {
      const redis = getProRedisClient()
      const configKey = REDIS_KEYS.profileConfig(usernameLower, slugLower)
      await redis.del(configKey)
    } catch (error) {
      console.warn('[ProfileStorage] Failed to invalidate Redis cache:', error)
    }
  }
  await invalidateSvgCache(usernameLower)
  await purgeCommonEdgeSvgEntries(usernameLower, slugLower).catch((error) =>
    console.warn('[ProfileStorage cache operation] Failed:', error)
  )
}

export function cacheProfileConfig(config: SavedConfiguration): void {
  const username = config.username.toLowerCase()
  const slug = (config.profileSlug || 'default').toLowerCase()
  const cacheKey = `${username}_${slug}`

  setMemoryCache(cacheKey, {
    config,
    expiresAt: Date.now() + MEMORY_CACHE_TTL_MS,
  })
}

export async function saveProfileConfig(config: SavedConfiguration): Promise<void> {
  const username = config.username.toLowerCase()
  const slug = (config.profileSlug || 'default').toLowerCase()

  await saveProfileConfigInDb(username, slug, config)
  cacheProfileConfig(config)

  if (!hasDbConfig()) {
    try {
      const redis = getProRedisClient()
      const configKey = REDIS_KEYS.profileConfig(username, slug)
      await redis.set(configKey, JSON.stringify(config))
    } catch (err) {
      console.warn('[ProfileStorage] Failed to persist config to Redis:', err)
    }
  }

  await invalidateSvgCache(username)
  await purgeCommonEdgeSvgEntries(username, slug).catch((error) =>
    console.warn('[ProfileStorage cache operation] Failed:', error)
  )
}

async function fetchConfigFromGitHub(
  username: string,
  slug: string
): Promise<SavedConfiguration | null> {
  const filename = slug === 'default' ? 'gitascii.json' : `gitascii_${slug.toLowerCase()}.json`
  const urls = [
    API_ENDPOINTS.GITHUB.RAW_PROFILE_FILE(username, 'gitascii', filename),
    API_ENDPOINTS.GITHUB.RAW_PROFILE_FILE(username, 'main', filename),
    API_ENDPOINTS.GITHUB.RAW_PROFILE_FILE(username, 'main', `.github/${filename}`),
    API_ENDPOINTS.GITHUB.RAW_PROFILE_FILE(username, 'master', filename),
    API_ENDPOINTS.GITHUB.RAW_PROFILE_FILE(username, 'master', `.github/${filename}`),
  ]

  for (const url of urls) {
    try {
      const res = await fetch(url, {
        next: { revalidate: GITHUB_CACHE_TTL_SECONDS },
        signal: AbortSignal.timeout(3000),
      })
      if (!res.ok) {
        continue
      }
      const text = await res.text()
      try {
        const config = JSON.parse(text)
        if (config && typeof config === 'object' && Array.isArray(config.widgets)) {
          return config as SavedConfiguration
        }
      } catch (parseError) {
        console.warn(`Failed to parse profile JSON from ${url}:`, parseError)
      }
    } catch (fetchError) {
      console.warn(`Failed to fetch profile configuration from ${url}:`, fetchError)
    }
  }
  return null
}

async function readProfileConfig(
  username: string,
  slug: string,
  options: { bypassMemory?: boolean; skipGitHubFallback?: boolean } = {}
): Promise<SavedConfiguration | null> {
  const usernameLower = username.toLowerCase()
  const slugLower = slug.toLowerCase()
  const cacheKey = `${usernameLower}_${slugLower}`

  const cached = memoryCache.get(cacheKey)
  if (!options.bypassMemory && cached && cached.expiresAt > Date.now()) {
    return cached.config
  }

  const databaseConfigured = hasDbConfig()
  let databaseLookupFailed = false
  if (databaseConfigured) {
    try {
      const dbConfig = await getProfileConfigFromDb(usernameLower, slugLower)
      if (dbConfig && Array.isArray(dbConfig.widgets)) {
        setMemoryCache(cacheKey, {
          config: dbConfig,
          expiresAt: Date.now() + MEMORY_CACHE_TTL_MS,
        })
        return dbConfig
      }
    } catch (dbErr) {
      databaseLookupFailed = true
      console.warn('[ProfileStorage] Error reading config from PostgreSQL:', dbErr)
    }
  } else {
    try {
      const redisData = await getProRedisClient().get<string | SavedConfiguration>(
        REDIS_KEYS.profileConfig(usernameLower, slugLower)
      )
      if (redisData) {
        const parsedConfig =
          typeof redisData === 'string' ? (JSON.parse(redisData) as SavedConfiguration) : redisData
        if (parsedConfig && Array.isArray(parsedConfig.widgets)) {
          setMemoryCache(cacheKey, {
            config: parsedConfig,
            expiresAt: Date.now() + MEMORY_CACHE_TTL_MS,
          })
          return parsedConfig
        }
      }
    } catch (err) {
      console.warn('[ProfileStorage] Error reading config from Redis:', err)
    }
  }

  if (options.skipGitHubFallback) {
    memoryCache.delete(cacheKey)
    return null
  }

  const config = await fetchConfigFromGitHub(username, slugLower)

  if (config) {
    setMemoryCache(cacheKey, {
      config,
      expiresAt: Date.now() + MEMORY_CACHE_TTL_MS,
    })

    if (databaseConfigured && !databaseLookupFailed) {
      scheduleBackground(async () => {
        try {
          await saveProfileConfigInDb(usernameLower, slugLower, config)
        } catch (error) {
          console.warn('[ProfileStorage] Failed to persist GitHub fallback in PostgreSQL:', error)
        }
      })
    } else if (!databaseConfigured) {
      scheduleBackground(async () => {
        try {
          await getProRedisClient().set(
            REDIS_KEYS.profileConfig(usernameLower, slugLower),
            JSON.stringify(config)
          )
        } catch (error) {
          console.warn('[ProfileStorage] Failed to cache GitHub fallback:', error)
        }
      })
    }
  } else {
    memoryCache.delete(cacheKey)
  }
  return config
}

export async function loadProfileConfig(
  username: string,
  slug: string,
  options: { bypassMemory?: boolean; preferGitHub?: boolean } = {}
): Promise<SavedConfiguration | null> {
  const owner = username.toLowerCase().trim()
  const profileSlug = slug.toLowerCase().trim()
  const config = options.preferGitHub
    ? (await fetchConfigFromGitHub(owner, profileSlug)) ||
      (await readProfileConfig(owner, profileSlug, { ...options, skipGitHubFallback: true }))
    : await readProfileConfig(owner, profileSlug, options)
  // Stored/imported JSON describes content, never the authority to write another account.
  return config ? { ...config, username: owner, profileSlug } : null
}
