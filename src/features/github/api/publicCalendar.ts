import type { NormalizedGitHubData } from '../types/github'

type Calendar = NonNullable<NormalizedGitHubData['contributions']>
// Public GitHub calendars are laid out by weekday. Join each cell to its
// accessible count, then restore chronological order before grouping weeks.
export function parsePublicCalendar(html: string): Calendar | undefined {
  const counts = new Map<string, number>()
  for (const match of html.matchAll(
    /<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on /gi
  )) {
    counts.set(match[1], match[2].toLowerCase() === 'no' ? 0 : Number(match[2].replaceAll(',', '')))
  }
  const colors = ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353']
  const days = []
  for (const [cell] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g)) {
    const date = cell.match(/data-date="(\d{4}-\d\d-\d\d)"/)?.[1]
    const count = counts.get(cell.match(/\bid="([^"]+)"/)?.[1] ?? '')
    if (!date || count === undefined || !Number.isSafeInteger(count)) return
    days.push({
      date,
      contributionCount: count,
      color: colors[Number(cell.match(/data-level="(\d)"/)?.[1])] ?? colors[0],
    })
  }
  if (!days.length) return
  days.sort((a, b) => a.date.localeCompare(b.date))
  const weeks: Calendar['weeks'] = []
  let totalContributions = 0
  for (const [i, day] of days.entries()) {
    const time = Date.parse(day.date)
    if (i && time - Date.parse(days[i - 1].date) !== 86400000) return
    if (!i || new Date(time).getUTCDay() === 0) weeks.push({ contributionDays: [] })
    weeks[weeks.length - 1].contributionDays.push(day)
    totalContributions += day.contributionCount
  }
  return { totalContributions, weeks }
}

export async function publicCalendar(login: string) {
  try {
    const response = await fetch(
      'https://github.com/users/' + encodeURIComponent(login) + '/contributions',
      {
        headers: { 'Accept-Language': 'en-US' },
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(3500),
      }
    )
    if (response.ok) return parsePublicCalendar(await response.text())
  } catch {
    // Leave the period unavailable rather than fabricating activity.
  }
}
