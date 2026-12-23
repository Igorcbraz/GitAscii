// Monochrome paths from Simple Icons 14.15.0 (CC0), https://simpleicons.org/
import { outlinedLine } from '../shared/displayType'
import marks from '../shared/languageMarks.json'
import { masthead, mastheadWidth } from '../shared/masthead'
import newsreader from '../shared/newsreaderGlyphs.json'
import { label, panel } from '../shared/panel'
import { avatarImage, compact, txt } from '../shared/svg'

const ink = '#151513'
const rule = (y: number, x = 18, end = 622) =>
  `<path stroke="#393933" stroke-width=".75" d="M${x} ${y}H${end}"/>`
// Use each weekly sample as a crest. Smooth tangents keep successive
// engraving lines continuous even when weeks have no contributions.
function engraving(weekly: number[], paper: string) {
  const high = Math.max(...weekly, 1)
  const points = weekly.map((v) => v / high)
  const ridges = Array.from({ length: 66 }, (_, i) => {
    const heights = points.map((v, j) =>
      Math.round(95 + i * 1.4 - v * (76 - i * 0.7) + Math.sin(i * 0.13 + j * 1.6) * 7)
    )
    const path = heights
      .slice(1)
      .map((y, j) => `C${36 * j + 13} ${heights[j]} ${36 * j + 23} ${y} ${36 * j + 36} ${y}`)
      .join('')
    return `<path d="M0 ${heights[0]}${path}V180H0Z" stroke-width="${(0.65 + i * 0.022).toFixed(2)}"/>`
  }).join('')
  return `<svg x="18" y="194" width="396" height="150" viewBox="0 0 396 150">
 <path d="${Array.from({ length: 51 }, (_, i) => 'M0 ' + i * 2 + 'h396').join('')}" stroke="#7c786f" stroke-width=".55"/>
 <circle cx="299" cy="46" r="34" fill="${paper}"/>
 <g fill="${paper}" stroke="#191915">${ridges}</g></svg>`
}
export const renderPressNewspaper = panel(640, 510, 'none', (m, id, widget) => {
  const c = widget.config ?? {}
  const value = (key: string, fallback: string) => String(c[key] ?? '').trim() || fallback
  const serif = "Georgia,'Times New Roman',serif"
  const presetPaper =
    c.pressPaper === 'cream' ? '#f4ead4' : c.pressPaper === 'rose' ? '#f7e1d8' : '#f4f0e5'
  const paper = String(c.backgroundColor || '').trim() || presetPaper
  const language = m.topLanguages[0]?.name || '—'
  const mark = (marks as Record<string, string>)[language.toLowerCase()]
  const icon = c.pressLanguage !== false && language !== '—'
  const glyph =
    typeof mark === 'string'
      ? `<path fill="${ink}" d="${mark}"/>`
      : `<rect width="24" height="24" fill="${ink}"/>${label(12, 17, language.slice(0, 2).toUpperCase(), 12, 'white', 'Arial', 'middle')}`
  function line(x: number, y: number, width: number, value: string, size = 15, weight = 400) {
    return `<text x="${x}" y="${y}" font-family="${serif}" font-size="${size}" font-weight="${weight}" fill="${ink}" textLength="${width}" lengthAdjust="${weight === 700 ? 'spacingAndGlyphs' : 'spacing'}">${txt(value, 90)}</text>`
  }

  const title = (x: number, y: number, v: string, size: number, max = 30, limit?: number) => {
    // Reserve space for wide capitals in custom copy without stretching short headlines.
    const estimated = Array.from(v)
      .slice(0, max)
      .reduce(
        (sum, ch) =>
          sum +
          (/[MW@%]|[^\u0020-\u00ff]/.test(ch)
            ? 1.1
            : /[A-Z]/.test(ch)
              ? 0.82
              : /[ .il]/.test(ch)
                ? 0.35
                : 0.64) *
            size,
        0
      )
    if (size >= 19 || y === 393 || y === 147) {
      const display = outlinedLine(
        newsreader,
        Array.from(v).length > max
          ? Array.from(v)
              .slice(0, max - 1)
              .join('') + '…'
          : v,
        x,
        y,
        size,
        limit ?? 184
      )
      if (display) return `<g fill="${ink}">${display}</g>`
    }
    const node = label(x, y, v, size, ink, serif, 'middle', 700, max)
    return limit && estimated > limit
      ? node.replace('<text ', `<text textLength="${limit}" lengthAdjust="spacingAndGlyphs" `)
      : node
  }
  const repo = m.topRepos.find((r) => r.name === c.pressRepo) ?? m.topRepos[0]
  const total = m.totalContributions.toLocaleString('en-US')
  const profile = '@' + m.login
  const portrait =
    c.pressShowPortrait !== false && c.pressPortrait !== false && m.avatarUrl
      ? `<filter id="${id}_print"><feColorMatrix type="saturate" values="0"/></filter>${avatarImage(m.avatarUrl, 433, 198, 64, 72, undefined, `filter="url(#${id}_print)"`)}`
      : ''
  const headline = value('pressHeadline', total + ' contributions in a year of code')
  const hiddenStats = Array.isArray(c.pressHiddenStats) ? (c.pressHiddenStats as string[]) : []
  const allStatsMap = new Map<string, readonly [string, string, number]>([
    ['repos', ['repos', 'Repositories', m.publicRepos]],
    ['followers', ['followers', 'Followers', m.followers]],
    ['stars', ['stars', 'Stars', m.totalStars]],
    ['prs', ['prs', 'Pull requests', m.totalPRs]],
    ['reviews', ['reviews', 'Reviews', m.totalReviews]],
    ['issues', ['issues', 'Issues', m.totalIssues]],
  ])
  const defaultOrder = ['repos', 'followers', 'stars', 'prs', 'reviews', 'issues']
  const rawOrder = Array.isArray(c.pressStatOrder) ? (c.pressStatOrder as string[]) : defaultOrder
  const orderedIds = [
    ...rawOrder.filter((k) => allStatsMap.has(k)),
    ...defaultOrder.filter((k) => !rawOrder.includes(k)),
  ]
  const stats = orderedIds
    .filter((key) => !hiddenStats.includes(key))
    .map((key) => allStatsMap.get(key)!)
  const lead = repo?.name || 'Public projects'
  const slug = (x: number, y: number, s: string) =>
    label(x, y, s, 10, ink, "'Arial Narrow',Arial,sans-serif", 'start', 700)
  const byline = value('pressByline', 'By ' + profile)
  const body = (x: number, lines: string[]) =>
    lines
      .map((v, i) =>
        i === lines.length - 1
          ? label(x, 417 + i * 17, v, 14, ink, serif, 'start', 400)
          : line(x, 417 + i * 17, 188, v, 14)
      )
      .join('')
  // Render the paper beneath the ink. Narrow, opposing highlights along
  // the folds taper into the margins without washing out the type.
  const sheet =
    'M3 21L23 5Q135 1 307 4L319 7L330 4L609 3L635 14Q632 124 636 239L633 256L637 273L635 470L605 501Q464 505 323 501L310 504L21 501L5 489L6 276L3 254L6 238Z'
  return `<defs>
 <linearGradient id="${id}_stock" x1="0" y1=".2" x2="1" y2=".35">
  <stop stop-color="#7c6748" stop-opacity=".21"/><stop offset=".08" stop-color="#fff" stop-opacity=".13"/>
  <stop offset=".36" stop-color="#fff" stop-opacity=".32"/><stop offset=".74" stop-color="#937a50" stop-opacity=".035"/>
  <stop offset=".95" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#866b42" stop-opacity=".24"/>
 </linearGradient>
 <linearGradient id="${id}_spine">
  <stop stop-color="#5f492d" stop-opacity=".19"/><stop offset=".025" stop-opacity="0"/>
  <stop offset=".46" stop-opacity="0"/><stop offset=".495" stop-color="#65492e" stop-opacity=".1"/>
  <stop offset=".5" stop-color="#fff" stop-opacity=".32"/><stop offset=".525" stop-color="#fff" stop-opacity="0"/>
  <stop offset=".968" stop-opacity="0"/><stop offset="1" stop-color="#5f492d" stop-opacity=".19"/>
 </linearGradient>
 <linearGradient id="${id}_crease" x2="0" y2="1">
  <stop stop-color="#59482c" stop-opacity=".17"/><stop offset=".032" stop-opacity="0"/>
  <stop offset=".47" stop-opacity="0"/><stop offset=".496" stop-color="#fff" stop-opacity=".25"/>
  <stop offset=".502" stop-color="#584125" stop-opacity=".085"/><stop offset=".53" stop-opacity="0"/>
  <stop offset=".959" stop-opacity="0"/><stop offset="1" stop-color="#534124" stop-opacity=".22"/>
 </linearGradient>
 <linearGradient id="${id}_curl" x2=".9" y2="1">
  <stop stop-color="#887b64"/><stop offset=".24" stop-color="${paper}"/><stop offset=".51" stop-color="#fffcf1"/><stop offset=".76" stop-color="#b1a38c"/><stop offset="1" stop-color="#736754"/>
 </linearGradient>
 <pattern id="${id}_grain" width="29" height="23" patternUnits="userSpaceOnUse">
  <path d="M2 3h1m8 7h.7M4 17h1.5M21 5h1M24 18h.8M16 21h1M26 10h1" stroke="#796342" stroke-opacity=".1" stroke-width=".65"/>
 </pattern>
 </defs>
 <g stroke="#887f6b" stroke-width=".7" stroke-linejoin="round">
 <path d="M1 15L627 6L639 488L622 508L321 506L11 510Z" fill="#c9c2ae"/>
 <path d="M8 7L629 8L636 499L315 508L3 502Z" fill="#e2dcca"/>
 <path d="M4 10L633 6L639 478L628 503L316 504L8 506Z" fill="${paper}"/>
 <path d="${sheet}" fill="${paper}"/>
 </g>
 <path d="${sheet}" fill="url(#${id}_stock)"/>
 <path d="${sheet}" fill="url(#${id}_spine)"/>
 <path d="${sheet}" fill="url(#${id}_crease)"/>
 <path d="${sheet}" fill="url(#${id}_grain)"/>
 <path d="M3 21L25 5L25 17Z M607 4L635 15L609 17Z M5 488L23 501L14 481Z M600 502L607 475L635 470Z" fill="#635136" opacity=".23"/>
 <g fill="url(#${id}_curl)" stroke="#a49a85" stroke-width=".45">
 <path d="M3 21Q14 17 23 15L23 5Z"/>
 <path d="M609 3L635 14Q619 11 610 15Z"/>
 <path d="M5 489L21 501Q16 493 15 484Z"/>
 <path d="M605 501Q611 490 606 478Q621 480 635 470Z"/>
 </g>
 <path d="M10 251L62 255L12 257M634 254L593 255L634 258M316 5L318 44L322 6M311 503L316 474L319 503" fill="#66543a" opacity=".1"/>
 <g transform="translate(4 4) scale(.985 .974)">
 <g aria-label="The GitHub Times" transform="translate(109 62) scale(${422 / mastheadWidth})"><path fill="${ink}" d="${masthead}"/></g>
 ${c.pressShowMotto === false ? '' : `<rect x="18" y="20" width="77" height="43" fill="none" stroke="${ink}" stroke-width=".9"/>${title(56, 38, value('pressMottoLine1', '“All the Code'), 10, 16, 72)}${title(56, 51, value('pressMottoLine2', 'Fit to Print”'), 10, 16, 72)}`}
 ${c.pressShowEst === false ? '' : `${title(584, 36, 'EST.', 11)}${title(584, 54, value('pressEstYear', String(m.accountCreatedYear)), 17, 8, 66)}`}
 ${rule(81)}${label(18, 96, 'VOL. ' + Math.max(1, Math.ceil(m.accountAgeYears)) + '   NO. ' + m.publicRepos, 11, ink, serif, 'start', 400)}
 ${c.pressShowEdition === false ? '' : title(320, 96, value('pressEdition', 'THE OPEN SOURCE EDITION'), 11, 34, 270)}
 ${label(622, 96, 'GITASCII    A1', 10, ink, serif, 'end', 400)}
 ${rule(102)}${rule(105)}
 ${c.pressShowHeadline === false ? '' : title(320, 147, headline, 44, 44, 600)}
 ${c.pressShowByline === false ? '' : `<g font-style="italic">${title(320, 172, byline, 16, 48, 550)}</g>`}
 ${rule(183)}
 <path d="M423 194V475 M215 375V475" stroke="#878277" stroke-width=".7"/>
 ${c.pressShowChart === false ? '' : engraving(m.weekly, paper)}
 ${c.pressShowChart === false ? '' : `<g font-style="italic">${label(18, 359, value('pressChartCaption', 'Weekly contributions over the past 12 weeks.'), 12, ink, serif, 'start', 400, 62)}</g>`}
 ${rule(367, 18, 414)}
 ${c.pressShowActivity === false ? '' : title(112, 393, value('pressReviewTitle', 'A year in review'), 20)}
 ${c.pressShowActivity === false ? '' : label(17, 435, 'T', 44, ink, serif)}
 ${c.pressShowActivity === false ? '' : line(53, 417, 153, 'he calendar recorded', 14)}
 ${c.pressShowActivity === false ? '' : line(53, 434, 153, m.activeDays + ' days of activity.', 14)}
 ${c.pressShowActivity === false ? '' : line(18, 451, 188, 'The longest stretch lasted', 14)}
 ${c.pressShowActivity === false ? '' : label(18, 468, m.longestStreak + ' consecutive ' + (m.longestStreak === 1 ? 'day.' : 'days.'), 14, ink, serif, 'start', 400)}
 ${c.pressShowRepo === false ? '' : title(319, 393, value('pressRepoTitle', lead), Math.min(20, 255 / Math.min(20, lead.length)), 20, 188)}
 ${c.pressShowRepo === false ? '' : repo ? body(225, [repo === m.topRepos[0] ? 'The most starred project' : 'The featured repository', 'has earned ' + compact(repo.stargazers_count) + ' stars and', compact(repo.forks_count) + ' forks. The full portfolio', 'has ' + compact(m.totalStars) + ' stars in total.']) : body(225, ['The past month brought', compact(m.last30Contributions) + ' contributions. The', 'busiest day of the year', 'saw ' + compact(m.bestDay.count) + ' contributions.'])}
 ${portrait}
 ${c.pressShow30Days === false ? '' : `${slug(portrait ? 508 : 435, 211, 'IN THE LAST')}${slug(portrait ? 508 : 435, 224, '30 DAYS')}${label(portrait ? 508 : 435, 253, compact(m.last30Contributions), 30, ink, serif, 'start', 700)}<g font-style="italic">${label(portrait ? 508 : 435, 269, 'contributions', 13, ink, serif, 'start', 400)}</g>`}
 ${rule(280, 433, 622)}${rule(283, 433, 622)}
 ${c.pressShowStats === false ? '' : stats.map(([, k, v], i) => label(433, 301 + i * 21, k, 14, ink, serif, 'start', 400) + label(622, 301 + i * 21, compact(v), 14, ink, serif, 'end', 700) + `<path d="M433 ${307 + i * 21}H622" stroke="#b0aa9c" stroke-width=".6"/>`).join('')}
 ${c.pressShowLanguage === false ? '' : slug(434, 434, 'TOP LANGUAGE')}
 ${c.pressShowLanguage === false || !icon ? '' : `<svg x="434" y="444" width="23" height="23" viewBox="0 0 24 24">${glyph}</svg>`}
 ${c.pressShowLanguage === false ? '' : title(icon ? 540 : 527, 463, language, Math.min(19, 210 / language.length), 16, icon ? 148 : 180)}
 ${rule(481, 18, 608)}${rule(484, 18, 608)}
 ${c.pressShowFooter === false ? '' : title(320, 500, value('pressFooter', 'The GitHub Times     •     gitascii'), 11, 62, 594)}
 </g>`
})
