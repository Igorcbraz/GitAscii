import { unstable_cache } from 'next/cache'

import { templateList } from '@/data/templatesData'
import { getDirectoryCount } from '@/features/explore/getCommunityProfiles'
import { getLoggedInUsersCount, getProSocialProof } from '@/features/pro/server/socialProofStore'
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

export const TEMPLATES_COUNT = templateList?.length || 18
export const WIDGETS_COUNT = Object.keys(WIDGET_IDS).length || 70

export const DEFAULT_LANDING_METRICS: LandingMetrics = {
  stars: DEFAULT_REPO_STARS,
  users: 37,
  readmes: 37,
  templates: TEMPLATES_COUNT,
  widgets: WIDGETS_COUNT,
  profiles: 37,
  proCustomers: 0,
  proUsernames: [],
  loggedInUsers: 287,
}

export const fetchLandingMetrics = unstable_cache(
  async (): Promise<LandingMetrics> => {
    let stars = DEFAULT_LANDING_METRICS.stars
    let users = DEFAULT_LANDING_METRICS.users
    let profilesCount = DEFAULT_LANDING_METRICS.profiles
    let proCustomers = DEFAULT_LANDING_METRICS.proCustomers
    let proUsernames = DEFAULT_LANDING_METRICS.proUsernames
    let loggedInUsers = DEFAULT_LANDING_METRICS.loggedInUsers

    try {
      const [starRes, installations, directoryCount, socialProofRes, loggedInRes] =
        await Promise.allSettled([
          getRepoStars(DEFAULT_LANDING_METRICS.stars),
          getAppInstallations(),
          getDirectoryCount(),
          getProSocialProof(),
          getLoggedInUsersCount(),
        ])

      if (
        starRes.status === 'fulfilled' &&
        typeof starRes.value === 'number' &&
        starRes.value > 0
      ) {
        stars = Math.max(stars, starRes.value)
      }

      if (
        installations.status === 'fulfilled' &&
        Array.isArray(installations.value) &&
        installations.value.length > 0
      ) {
        users = Math.max(users, installations.value.length)
      }

      if (directoryCount.status === 'fulfilled' && directoryCount.value !== null) {
        profilesCount = directoryCount.value
      }

      if (socialProofRes.status === 'fulfilled') {
        proCustomers = Math.max(proCustomers, socialProofRes.value.count)
        proUsernames = socialProofRes.value.usernames
      }

      if (loggedInRes.status === 'fulfilled' && loggedInRes.value > 0) {
        loggedInUsers = Math.max(loggedInUsers, loggedInRes.value)
        users = Math.max(users, profilesCount)
      }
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
  },
  ['landing-metrics'],
  { revalidate: 300 }
)
