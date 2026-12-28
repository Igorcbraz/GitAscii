import { unstable_cache } from 'next/cache'

import { templateList } from '@/data/templatesData'
import { getDirectoryCount, getStoredProfiles } from '@/features/explore/getCommunityProfiles'
import { getPublicCounterStore } from '@/features/pro/server/publicCounterCache'
import {
  getLoggedInUsersCount,
  getProSocialProof,
  refreshLoggedInUsersCount,
  refreshProSocialProof,
} from '@/features/pro/server/socialProofStore'
import { getAppInstallations } from '@/lib/githubApp'
import { DEFAULT_REPO_STARS, getRepoStars } from '@/services/repoStars'

import { WIDGET_IDS } from './widgetIds'

export interface LandingMetrics {
  stars: number
  users: number
  readmes: number
  templates: number
  widgets: number
  profiles: number
  proCustomers: number
  proUsernames: string[]
  loggedInUsers: number
}

interface LandingMetricsSnapshot {
  value: LandingMetrics
  freshUntil: number
  retainUntil: number
  updatedAt: string
}

export const LANDING_METRICS_CACHE_KEY = 'gitascii:public:landing-metrics:v1'
export const LANDING_METRICS_REFRESH_SECONDS = 4 * 24 * 3600
export const LANDING_METRICS_RETAIN_SECONDS = 14 * 24 * 3600
const ON_DEMAND_REFRESH_BUDGET_SECONDS = 3600

export const TEMPLATES_COUNT = templateList?.length || 22
export const WIDGETS_COUNT = Object.keys(WIDGET_IDS).length || 113

export const DEFAULT_LANDING_METRICS: LandingMetrics = {
  stars: DEFAULT_REPO_STARS,
  users: 459,
  readmes: 245,
  templates: TEMPLATES_COUNT,
  widgets: WIDGETS_COUNT,
  profiles: 245,
  proCustomers: 12,
  proUsernames: [
    'mrliedson',
    'brun0442',
    'kalimbinha',
    'silvanickm',
    'qzh200',
    'emilfunk',
    'gvolexe',
    'igorcbraz',
  ],
  loggedInUsers: 750,
}

function isPositiveInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

function isValidLandingMetrics(value: unknown): value is LandingMetrics {
  if (!value || typeof value !== 'object') return false
  const m = value as Partial<LandingMetrics>
  return (
    isPositiveInt(m.stars) &&
    isPositiveInt(m.users) &&
    isPositiveInt(m.readmes) &&
    isPositiveInt(m.profiles) &&
    isPositiveInt(m.proCustomers) &&
    isPositiveInt(m.loggedInUsers) &&
    Array.isArray(m.proUsernames) &&
    m.proUsernames.every((u) => typeof u === 'string')
  )
}

function parseSnapshot(raw: unknown): LandingMetricsSnapshot | null {
  try {
    const parsed: unknown = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (!parsed || typeof parsed !== 'object') return null
    const candidate = parsed as Partial<LandingMetricsSnapshot>
    if (
      !isValidLandingMetrics(candidate.value) ||
      typeof candidate.freshUntil !== 'number' ||
      !Number.isFinite(candidate.freshUntil) ||
      typeof candidate.retainUntil !== 'number' ||
      !Number.isFinite(candidate.retainUntil) ||
      candidate.retainUntil <= Date.now()
    ) {
      return null
    }
    return {
      value: {
        ...candidate.value,
        templates: TEMPLATES_COUNT,
        widgets: WIDGETS_COUNT,
      },
      freshUntil: candidate.freshUntil,
      retainUntil: candidate.retainUntil,
      updatedAt: typeof candidate.updatedAt === 'string' ? candidate.updatedAt : '',
    }
  } catch {
    return null
  }
}

async function readLandingMetricsSnapshot(): Promise<LandingMetricsSnapshot | null> {
  try {
    const store = getPublicCounterStore()
    if (!store) return null
    return parseSnapshot(await store.get(LANDING_METRICS_CACHE_KEY))
  } catch {
    return null
  }
}

async function writeLandingMetricsSnapshot(metrics: LandingMetrics): Promise<{
  persisted: boolean
  updatedAt: string
}> {
  const now = Date.now()
  const updatedAt = new Date(now).toISOString()
  try {
    const store = getPublicCounterStore()
    if (!store) return { persisted: false, updatedAt }
    const snapshot: LandingMetricsSnapshot = {
      value: {
        ...metrics,
        templates: TEMPLATES_COUNT,
        widgets: WIDGETS_COUNT,
      },
      freshUntil: now + LANDING_METRICS_REFRESH_SECONDS * 1000,
      retainUntil: now + LANDING_METRICS_RETAIN_SECONDS * 1000,
      updatedAt,
    }
    await store.set(LANDING_METRICS_CACHE_KEY, snapshot, {
      ex: LANDING_METRICS_RETAIN_SECONDS,
    })
    return { persisted: true, updatedAt }
  } catch {
    return { persisted: false, updatedAt }
  }
}

async function collectLandingMetrics(options: {
  base: LandingMetrics
  forceRefresh: boolean
  includeDirectoryScan: boolean
}): Promise<LandingMetrics> {
  let stars = options.base.stars
  let users = options.base.users
  let profilesCount = options.base.profiles
  let proCustomers = options.base.proCustomers
  let proUsernames = options.base.proUsernames
  let loggedInUsers = options.base.loggedInUsers

  try {
    const [starRes, installations, directoryRes, socialProofRes, loggedInRes] =
      await Promise.allSettled([
        getRepoStars(stars, { forceRefresh: options.forceRefresh }),
        getAppInstallations(),
        options.includeDirectoryScan
          ? getStoredProfiles().then((items) => (items.length > 0 ? items.length : null))
          : getDirectoryCount(),
        options.forceRefresh
          ? refreshProSocialProof(LANDING_METRICS_REFRESH_SECONDS, LANDING_METRICS_RETAIN_SECONDS)
          : getProSocialProof(),
        options.forceRefresh
          ? refreshLoggedInUsersCount(
              LANDING_METRICS_REFRESH_SECONDS,
              LANDING_METRICS_RETAIN_SECONDS
            )
          : getLoggedInUsersCount(),
      ])

    if (starRes.status === 'fulfilled' && typeof starRes.value === 'number' && starRes.value > 0) {
      stars = starRes.value
    }

    if (
      installations.status === 'fulfilled' &&
      Array.isArray(installations.value) &&
      installations.value.length > 0
    ) {
      users = installations.value.length
    }

    if (
      directoryRes.status === 'fulfilled' &&
      typeof directoryRes.value === 'number' &&
      directoryRes.value > 0
    ) {
      profilesCount = directoryRes.value
    }

    if (socialProofRes.status === 'fulfilled' && socialProofRes.value.count > 0) {
      proCustomers = socialProofRes.value.count
      if (socialProofRes.value.usernames.length > 0) {
        proUsernames = socialProofRes.value.usernames
      }
    }

    if (loggedInRes.status === 'fulfilled' && loggedInRes.value > 0) {
      loggedInUsers = loggedInRes.value
    }

    users = Math.max(users, profilesCount)
  } catch (error) {
    console.warn('Failed to fetch dynamic landing metrics, using fallbacks:', error)
  }

  return {
    stars,
    users,
    readmes: profilesCount,
    templates: TEMPLATES_COUNT,
    widgets: WIDGETS_COUNT,
    profiles: profilesCount,
    proCustomers,
    proUsernames,
    loggedInUsers,
  }
}

export async function refreshLandingMetrics(options?: {
  includeDirectoryScan?: boolean
}): Promise<{ metrics: LandingMetrics; updatedAt: string; persisted: boolean }> {
  const existing = await readLandingMetricsSnapshot()
  const base = existing?.value ?? DEFAULT_LANDING_METRICS
  const metrics = await collectLandingMetrics({
    base,
    forceRefresh: true,
    includeDirectoryScan: options?.includeDirectoryScan ?? true,
  })
  const { persisted, updatedAt } = await writeLandingMetricsSnapshot(metrics)
  return { metrics, updatedAt, persisted }
}

export const fetchLandingMetrics = unstable_cache(
  async (): Promise<LandingMetrics> => {
    const existing = await readLandingMetricsSnapshot()
    if (existing && existing.freshUntil > Date.now()) {
      const liveStars = await getRepoStars(existing.value.stars).catch(() => existing.value.stars)
      return {
        ...existing.value,
        stars: liveStars > 0 ? liveStars : existing.value.stars,
      }
    }

    const store = getPublicCounterStore()
    if (store) {
      try {
        const reserved = await store.set(
          `${LANDING_METRICS_CACHE_KEY}:refresh-budget`,
          'reserved',
          { nx: true, ex: ON_DEMAND_REFRESH_BUDGET_SECONDS }
        )
        if (reserved !== 'OK') {
          const peer = await readLandingMetricsSnapshot()
          const fallbackMetrics = peer?.value ?? existing?.value ?? DEFAULT_LANDING_METRICS
          const liveStars = await getRepoStars(fallbackMetrics.stars).catch(
            () => fallbackMetrics.stars
          )
          return {
            ...fallbackMetrics,
            stars: liveStars > 0 ? liveStars : fallbackMetrics.stars,
          }
        }
      } catch {
        const fallbackMetrics = existing?.value ?? DEFAULT_LANDING_METRICS
        const liveStars = await getRepoStars(fallbackMetrics.stars).catch(
          () => fallbackMetrics.stars
        )
        return {
          ...fallbackMetrics,
          stars: liveStars > 0 ? liveStars : fallbackMetrics.stars,
        }
      }
    }

    const base = existing?.value ?? DEFAULT_LANDING_METRICS
    const metrics = await collectLandingMetrics({
      base,
      forceRefresh: false,
      includeDirectoryScan: false,
    })
    await writeLandingMetricsSnapshot(metrics)
    return metrics
  },
  ['landing-metrics'],
  { revalidate: 300 }
)
