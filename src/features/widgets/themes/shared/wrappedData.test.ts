import { describe, expect, it } from 'vitest'

import { getMockGitHubData } from '@/features/github/api/mockProfile'
import { parsePublicCalendar } from '@/features/github/api/publicCalendar'

import { storyData } from './wrappedData'

describe('Wrapped', () => {
  it('matches public calendar counts by cell and sorts across the week boundary', () => {
    const sample =
      '<td data-date="2026-02-01" id="sun" data-level="3"></td><td id="sat" data-date="2026-01-31"></td><tool-tip for="sat">No contributions on January 31st.</tool-tip><tool-tip for="sun">1,015 contributions on February 1st.</tool-tip>'
    const cal = parsePublicCalendar(sample)
    expect(cal?.totalContributions).toBe(1015)
    expect(cal?.weeks.map((w) => w.contributionDays[0].date)).toEqual(['2026-01-31', '2026-02-01'])
    expect(parsePublicCalendar(sample.replace('for="sun"', 'for="invalid"'))).toBeUndefined()
  })
  it('only ranks complete months and keeps rolling comparisons separate', () => {
    const data = getMockGitHubData('octocat')
    const contributionDays = Array.from({ length: 60 }, (_, i) => ({
      date: new Date(Date.UTC(2026, 0, i + 1)).toISOString().slice(0, 10),
      contributionCount: i === 59 ? 500 : i >= 30 ? 2 : 1,
      color: '#000',
    }))
    data.contributions = { weeks: [{ contributionDays }], totalContributions: 588 }
    const s = storyData(data, {})
    expect(s.bestMonth).toEqual(['2026-02', 56])
    expect(s.longest).toBe(60)
    expect(s.delta).toBe(528)
    expect(storyData(data, { wrapDays: 30 }).total).toBe(558)
    expect(storyData(data, { wrapDays: 30 }).longest).toBe(30)
  })
  it('separates project counts, stars and forks and handles missing dates', () => {
    const data = getMockGitHubData('octocat')
    data.contributions = undefined
    data.repos = [
      { ...data.repos[0], language: 'A', stargazers_count: 2 },
      { ...data.repos[0], language: 'A', stargazers_count: 3 },
      { ...data.repos[0], language: 'B', stargazers_count: 9 },
      { ...data.repos[0], language: 'C', fork: true, stargazers_count: 1000 },
    ]
    expect(storyData(data, {}).languages[0]).toEqual(['A', 2])
    const chart = storyData(data, { wrapRank: 'stars' })
    expect(chart.languages[0]).toEqual(['B', 9])
    expect(chart.denominator).toBe(14)
    expect(chart.delta).toBeNull()
    expect(chart.best).toBeUndefined()
  })
})
