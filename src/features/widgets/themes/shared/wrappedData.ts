import type { NormalizedGitHubData, WidgetConfig } from '@/engine/types'

export const palettes = {
  citrus: ['#d3ff35', '#ff99ce', '#8c80ff', '#ff613e'],
  ocean: ['#68fbe3', '#aaa4ff', '#ff97cf', '#6bd0ff'],
  sunset: ['#ffd05a', '#ff805f', '#feb6df', '#edff69'],
} as const

export function storyData(data: NormalizedGitHubData, config: WidgetConfig) {
  const c = config ?? {}
  const pt = c.wrapLocale === 'pt'
  const say = (en: string, br: string) => (pt ? br : en)
  const baseColors =
    palettes[c.wrapPalette === 'ocean' || c.wrapPalette === 'sunset' ? c.wrapPalette : 'citrus']
  const customPrimary = String(c.accentColor || '').trim()
  const customSecondary = String(c.secondaryColor || '').trim()
  const colors = [
    customPrimary || baseColors[0],
    customSecondary || baseColors[1],
    baseColors[2],
    baseColors[3],
  ] as const
  const repos = (data.repos ?? []).filter((r) => !r.fork)
  const all = (data.contributions?.weeks ?? [])
    .flatMap((w) => w.contributionDays)
    .filter((d) => Number.isFinite(d.contributionCount) && Number.isFinite(Date.parse(d.date)))
    .sort((a, b) => a.date.localeCompare(b.date))
  const windowSize = c.wrapDays === 30 || c.wrapDays === 90 ? c.wrapDays : 365
  const days = all.slice(-windowSize)
  type Day = (typeof days)[number]
  const sum = (entries: Day[]) => entries.reduce((s, d) => s + d.contributionCount, 0)
  const total = sum(days)
  const best = days.reduce<Day | undefined>(
    (winner, d) => (!winner || winner.contributionCount < d.contributionCount ? d : winner),
    undefined
  )
  const weekday = Array<number>(7).fill(0)
  let run = 0,
    longest = 0
  const months = new Map<string, number>()
  for (const d of days) {
    const k = d.date.slice(0, 7)
    months.set(k, (months.get(k) ?? 0) + d.contributionCount)
    weekday[new Date(d.date).getUTCDay()] += d.contributionCount
    run = d.contributionCount ? run + 1 : 0
    longest = Math.max(run, longest)
  }
  const completeMonths = [...months].filter(
    ([key]) =>
      days.filter((d) => d.date.startsWith(key)).length ===
      new Date(Date.UTC(Number(key.slice(0, 4)), Number(key.slice(5)), 0)).getUTCDate()
  )
  const bestMonth = [...completeMonths].sort((a, b) => b[1] - a[1])[0]
  const active = days.filter((d) => d.contributionCount > 0).length
  const dayIndex = weekday.indexOf(Math.max(...weekday))
  const weekend = weekday[0] + weekday[6]
  const recent = all.slice(-30)
  const prior = all.slice(-60, -30)
  const delta = prior.length === 30 ? sum(recent) - sum(prior) : null
  const monthNames = say(
    'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec',
    'Jan Fev Mar Abr Mai Jun Jul Ago Set Out Nov Dez'
  ).split(' ')
  const stamp = (date: string) =>
    date ? date.slice(8, 10) + ' ' + monthNames[Number(date.slice(5, 7)) - 1] : '—'
  const from = days[0]?.date,
    last = days.at(-1)?.date
  const range =
    from && last
      ? stamp(from) + ' ' + from.slice(0, 4) + ' — ' + stamp(last) + ' ' + last.slice(0, 4)
      : say('Calendar unavailable', 'Calendário indisponível')
  const counts = new Map<string, number>()
  const rankByStars = c.wrapRank === 'stars'
  const hiddenLangs = Array.isArray(c.wrapHideLangs)
    ? (c.wrapHideLangs as string[]).map((s) => s.toLowerCase())
    : []
  for (const repo of repos) {
    if (repo.language && !hiddenLangs.includes(repo.language.toLowerCase()))
      counts.set(
        repo.language,
        (counts.get(repo.language) ?? 0) + (rankByStars ? repo.stargazers_count : 1)
      )
  }
  const languages = [...counts]
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  const denominator = languages.reduce((n, [, v]) => n + v, 0)
  const projects = [...repos].sort((a, b) =>
    c.wrapSort === 'forks'
      ? b.forks_count - a.forks_count
      : c.wrapSort === 'recent'
        ? b.updated_at.localeCompare(a.updated_at)
        : b.stargazers_count - a.stargazers_count
  )
  const project = projects.find((r) => r.name === c.wrapRepo) ?? projects[0]
  const stars = repos.reduce((n, r) => n + r.stargazers_count, 0)
  const forks = repos.reduce((n, r) => n + r.forks_count, 0)
  const login = data.user?.login || 'developer'
  return {
    c,
    pt,
    grouped: (value: number) => value.toLocaleString(pt ? 'pt-BR' : 'en-US'),
    say,
    colors,
    days,
    total,
    best,
    weekday,
    longest,
    active,
    dayIndex,
    weekend,
    delta,
    range,
    stamp,
    completeMonths,
    monthNames,
    bestMonth,
    sum,
    languages,
    denominator,
    projects,
    project,
    stars,
    forks,
    login,
    rankByStars,
    all,
  }
}
export type Story = ReturnType<typeof storyData>
