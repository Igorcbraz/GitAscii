import { LANGUAGE_COLORS } from '@/constants/editor'
import type { NormalizedGitHubData } from '@/engine/types'
import type { GitHubRepo } from '@/features/github/types/github'

import { clamp } from './svg'

export interface ThemeLanguage {
  name: string
  /** 0–100, share of the profile's language bytes */
  percent: number
  color: string
}

export interface ThemeMetrics {
  login: string
  name: string
  avatarUrl: string
  bio: string
  location: string
  company: string

  followers: number
  following: number
  publicRepos: number
  totalStars: number
  totalForks: number

  totalCommits: number
  totalPRs: number
  totalIssues: number
  totalReviews: number
  /** Contributions in the last year (calendar) — falls back to commits. */
  totalContributions: number

  accountCreatedYear: number
  accountAgeYears: number

  currentStreak: number
  longestStreak: number
  /** Days with ≥1 contribution in the calendar window. */
  activeDays: number
  /** Number of days covered by the contribution calendar. */
  calendarDays: number
  last30Contributions: number
  /** Last 12 weeks, oldest → newest. */
  weekly: number[]
  /** Last 12 months, oldest → newest. */
  monthly: number[]
  /** Flattened daily counts, oldest → newest (up to ~371). */
  daily: number[]
  /** Busiest single day in the calendar. */
  bestDay: { date: string; count: number }

  topLanguages: ThemeLanguage[]
  /** Non-fork repos sorted by stars desc. */
  topRepos: GitHubRepo[]
  /** Non-fork repos sorted by last update desc. */
  recentRepos: GitHubRepo[]

  peakHour: number
  peakDay: string
  isNightOwl: boolean

  /** 0–100 composite of stars, followers and commits (log-scaled). */
  powerScore: number
  /** 0–100 recent activity (last 30 days + streak). */
  activityScore: number
  /** 0–100 share of active days. */
  consistency: number
  /** Count of languages with ≥3% share. */
  breadth: number
  /** 0–100 account age, saturates at 12 years. */
  veteranScore: number
  /** Letter tier derived from powerScore. */
  tier: 'S' | 'A' | 'B' | 'C' | 'D'
}

const FALLBACK_LANG_COLOR = '#8b949e'

function logScore(value: number, ceiling: number): number {
  if (value <= 0) return 0
  return clamp((Math.log10(value + 1) / Math.log10(ceiling + 1)) * 100, 0, 100)
}

export function languageColor(name: string): string {
  return (LANGUAGE_COLORS as Record<string, string>)[name] || FALLBACK_LANG_COLOR
}

function computeLanguages(data: NormalizedGitHubData): ThemeLanguage[] {
  const ranking = data.languageBreakdown?.ranking
  if (ranking && ranking.length > 0) {
    return ranking
      .filter((l) => l.name && l.percentage > 0)
      .slice(0, 12)
      .map((l) => ({
        name: l.name,
        percent: Math.round(l.percentage * 10) / 10,
        color: languageColor(l.name),
      }))
  }
  const entries = Object.entries(data.languages || {}).filter(([, v]) => Number(v) > 0)
  const total = entries.reduce((s, [, v]) => s + Number(v), 0)
  if (total <= 0) {
    const fromRepos = new Map<string, number>()
    for (const r of data.repos || []) {
      if (r.language) fromRepos.set(r.language, (fromRepos.get(r.language) || 0) + 1)
    }
    const repoTotal = [...fromRepos.values()].reduce((s, v) => s + v, 0)
    return [...fromRepos.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(([name, count]) => ({
        name,
        percent: Math.round((count / Math.max(1, repoTotal)) * 1000) / 10,
        color: languageColor(name),
      }))
  }
  return entries
    .sort((a, b) => Number(b[1]) - Number(a[1]))
    .slice(0, 12)
    .map(([name, v]) => ({
      name,
      percent: Math.round((Number(v) / total) * 1000) / 10,
      color: languageColor(name),
    }))
}

function computeCalendar(data: NormalizedGitHubData) {
  const days = (data.contributions?.weeks || [])
    .flatMap((w) => w.contributionDays || [])
    .filter((d) => d && typeof d.contributionCount === 'number')
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))

  const daily = days.map((d) => Math.max(0, d.contributionCount))

  let longest = 0
  let run = 0
  for (const c of daily) {
    run = c > 0 ? run + 1 : 0
    if (run > longest) longest = run
  }
  // Current streak: allow today to be empty (day not finished yet).
  let current = 0
  for (let i = daily.length - 1; i >= 0; i--) {
    if (daily[i] > 0) current++
    else if (i === daily.length - 1) continue
    else break
  }

  const weekly: number[] = []
  for (let i = 0; i < 12; i++) {
    const end = daily.length - i * 7
    const start = Math.max(0, end - 7)
    weekly.unshift(end > 0 ? daily.slice(start, end).reduce((s, v) => s + v, 0) : 0)
  }

  const monthlyMap = new Map<string, number>()
  for (const d of days) {
    const key = d.date.slice(0, 7)
    monthlyMap.set(key, (monthlyMap.get(key) || 0) + d.contributionCount)
  }
  const monthly = [...monthlyMap.entries()]
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .slice(-12)
    .map(([, v]) => v)
  while (monthly.length < 12) monthly.unshift(0)

  let bestDay = { date: '', count: 0 }
  for (const d of days) {
    if (d.contributionCount > bestDay.count) bestDay = { date: d.date, count: d.contributionCount }
  }

  return {
    daily,
    weekly,
    monthly,
    longest,
    current,
    activeDays: daily.filter((c) => c > 0).length,
    calendarDays: daily.length,
    last30: daily.slice(-30).reduce((s, v) => s + v, 0),
    total: daily.reduce((s, v) => s + v, 0),
    bestDay,
  }
}

/**
 * Normalised, theme-agnostic metrics derived only from real GitHub data.
 * Every pack translates these into its own vocabulary.
 */
export function getThemeMetrics(data: NormalizedGitHubData | undefined | null): ThemeMetrics {
  const d = (data || {}) as Partial<NormalizedGitHubData>
  const user = d.user
  const repos = (d.repos || []).filter((r) => r && !r.fork)
  const cal = computeCalendar(d as NormalizedGitHubData)
  const languages = computeLanguages(d as NormalizedGitHubData)

  const totalCommits = d.activityMetrics?.totalCommits || cal.total || 0
  const totalContributions = d.contributions?.totalContributions || cal.total || totalCommits
  const totalStars = d.totalStars || repos.reduce((s, r) => s + (r.stargazers_count || 0), 0)
  const followers = user?.followers || 0

  const created = user?.created_at ? new Date(user.created_at) : null
  const createdValid = created && !Number.isNaN(created.getTime())
  const accountCreatedYear = createdValid ? created!.getFullYear() : new Date().getFullYear()
  const accountAgeYears = createdValid
    ? Math.max(0, (Date.now() - created!.getTime()) / (365.25 * 24 * 3600 * 1000))
    : 0

  const powerScore = Math.round(
    logScore(totalStars, 50_000) * 0.4 +
      logScore(followers, 20_000) * 0.3 +
      logScore(totalContributions, 10_000) * 0.3
  )
  const consistency =
    cal.calendarDays > 0 ? Math.round((cal.activeDays / cal.calendarDays) * 100) : 0
  const activityScore = Math.round(
    clamp(logScore(cal.last30, 600) * 0.7 + clamp((cal.current / 30) * 100, 0, 100) * 0.3, 0, 100)
  )
  const breadth = languages.filter((l) => l.percent >= 3).length
  const veteranScore = Math.round(clamp((accountAgeYears / 12) * 100, 0, 100))
  const tier: ThemeMetrics['tier'] =
    powerScore >= 80
      ? 'S'
      : powerScore >= 60
        ? 'A'
        : powerScore >= 40
          ? 'B'
          : powerScore >= 20
            ? 'C'
            : 'D'

  return {
    login: user?.login || 'developer',
    name: user?.name || user?.login || 'Developer',
    avatarUrl: user?.avatar_url || '',
    bio: user?.bio || '',
    location: user?.location || '',
    company: (user?.company || '').replace(/^@/, ''),

    followers,
    following: user?.following || 0,
    publicRepos: user?.public_repos || repos.length,
    totalStars,
    totalForks: d.totalForks || repos.reduce((s, r) => s + (r.forks_count || 0), 0),

    totalCommits,
    totalPRs: d.activityMetrics?.totalPullRequests || 0,
    totalIssues: d.activityMetrics?.totalIssues || 0,
    totalReviews: d.activityMetrics?.totalReviews || 0,
    totalContributions,

    accountCreatedYear,
    accountAgeYears: Math.round(accountAgeYears * 10) / 10,

    currentStreak: cal.current,
    longestStreak: cal.longest,
    activeDays: cal.activeDays,
    calendarDays: cal.calendarDays,
    last30Contributions: cal.last30,
    weekly: cal.weekly,
    monthly: cal.monthly,
    daily: cal.daily,
    bestDay: cal.bestDay,

    topLanguages: languages,
    topRepos: [...repos].sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0)),
    recentRepos: [...repos].sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1)),

    peakHour: d.habits?.peakHour ?? 14,
    peakDay: d.habits?.peakDayOfWeek || 'Wednesday',
    isNightOwl: Boolean(d.habits?.isNightOwl),

    powerScore,
    activityScore,
    consistency,
    breadth,
    veteranScore,
    tier,
  }
}
