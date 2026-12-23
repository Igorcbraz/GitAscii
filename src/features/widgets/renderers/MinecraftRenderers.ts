import type { NormalizedGitHubData, WidgetInstance } from '@/engine/types'

import { cfgString, hash, scopeId, sizeOf, txt } from '../themes/shared/svg'
import { getThemeMetrics } from '../themes/shared/themeMetrics'

const minecraftBiomes = {
  meadow: {
    background: '#14281e',
    panel: '#203a2b',
    light: '#b5eb76',
    side: '#527d40',
    shade: '#31533a',
  },
  cavern: {
    background: '#172330',
    panel: '#233549',
    light: '#88e1ed',
    side: '#407a95',
    shade: '#2c516c',
  },
  mesa: {
    background: '#322019',
    panel: '#4b2e21',
    light: '#ffbc78',
    side: '#a85e3a',
    shade: '#753e31',
  },
}

type Biome = (typeof minecraftBiomes)[keyof typeof minecraftBiomes]
type Metric = readonly [string, string | number]

function block(x: number, y: number, palette: Biome) {
  return `<g transform="translate(${x} ${y})">
    <path d="M0 8 16 0 32 8 16 16Z" fill="${palette.light}"/>
    <path d="M0 8 16 16V33L0 25Z" fill="${palette.side}"/>
    <path d="M16 16 32 8V25L16 33Z" fill="${palette.shade}"/>
    <path d="M4 15 8 17V20L4 18ZM21 20 27 17V20L21 23Z" fill="#fff" opacity=".22"/>
  </g>`
}

function board(
  widget: WidgetInstance,
  title: string,
  subtitle: string,
  metrics: Metric[],
  defaultHeight: number,
  chart: number[] = []
) {
  const { w, h } = sizeOf(
    widget,
    { width: 480, height: defaultHeight },
    { width: 340, height: metrics.length > 3 ? 145 : 96 }
  )
  const cfg = widget.config ?? {}
  const biome = cfgString(widget, 'mcBiome', 'meadow')
  const basePalette = Object.hasOwn(minecraftBiomes, biome)
    ? minecraftBiomes[biome as keyof typeof minecraftBiomes]
    : minecraftBiomes.meadow
  const palette = {
    ...basePalette,
    background: String(cfg.backgroundColor || '').trim() || basePalette.background,
    light: String(cfg.accentColor || '').trim() || basePalette.light,
  }
  const width = 640
  const height = defaultHeight
  const heading = cfgString(widget, 'mcTitle', title)
  const sub = cfgString(widget, 'mcSubtitle', subtitle)
  const showSubtitle = cfg.mcShowSubtitle !== false
  const text = (x: number, y: number, value: unknown, size = 14, color = '#fbf4dc', max = 55) =>
    `<text x="${x}" y="${y}" font-family="Consolas,monospace" font-weight="bold" font-size="${size}" fill="${color}">${txt(value, max)}</text>`
  const box = (x: number, y: number, w: number, h: number, fill: string) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`
  const repeated = (count: number, paint: (i: number) => string) =>
    Array.from({ length: count }, (_, i) => paint(i)).join('')
  const { light, shade, side, background } = palette
  const datum = (i: number) => metrics[i]?.[1] ?? '—'
  let scene = ''
  if (title === 'Activity Terrain') {
    const peak = Math.max(1, ...chart)
    const showSun = cfg.mcShowSun !== false
    const showMetrics = cfg.mcShowMetrics !== false
    scene =
      box(0, 0, width, height, '#172c39') +
      (showSun ? box(566, 14, 23, 23, '#f7d39b') : '') +
      '<path d="M0 130V95h48V76h40V59h40v18h36v24h85V73h40V55h31V39h33v23h40v34h58V76h47V56h45v24h34v22h63v55Z" fill="#34525a"/>' +
      text(18, 26, heading, 21, '#fbf4dc', 40) +
      (showSubtitle ? text(19, 46, sub, 11, '#d5e4df') : '') +
      chart
        .map((value, i) => {
          const x = 16 + i * 51,
            y = 146 - Math.round(((value / peak) * 82) / 4) * 4
          const depth = 11
          return `<g transform="translate(${x} ${y})"><title>${value} contributions</title>
            <path d="M0 0l${depth} -7h38l-11 7Z" fill="${light}"/>
            <path d="M38 0l11 -7v${159 - y}l-11 7Z" fill="${shade}"/>
            ${box(0, 0, 38, 159 - y, '#694f3e')}${box(0, 0, 38, 6, side)}
            ${repeated(Math.floor((150 - y) / 8), (j) => box(3 + (((i + j) * 11) % 25), 9 + j * 8, 5 + (j % 5), 3, j % 2 ? '#927157' : '#493c36'))}
            ${box(18, -4, 8, 2, side)}${box(5, 5, 5, 4, side)}</g>`
        })
        .join('') +
      box(0, 159, width, 51, background) +
      (showMetrics
        ? metrics
            .map(
              ([label, value], i) =>
                text(16 + i * 207, 177, label, 10, light) + text(16 + i * 207, 199, value, 19)
            )
            .join('')
        : '')
  } else if (title === 'Materials Vault' && widget.config?.mcEdition !== 'classic') {
    const showPercent = cfg.mcShowPercent !== false
    const showOre = cfg.mcShowOre !== false
    const minerals = [
      ['Lapis', '#5698e6'],
      ['Gold', '#ffce57'],
      ['Emerald', '#5de3a0'],
      ['Copper', '#e49368'],
      ['Amethyst', '#bd8feb'],
      ['Diamond', '#87e3ed'],
      ['Redstone', '#fd625b'],
      ['Iron', '#d6b8a1'],
    ]
    const veins: Record<string, number> = {
      typescript: 0,
      javascript: 1,
      python: 2,
      html: 3,
      css: 4,
      go: 5,
      ruby: 6,
      rust: 7,
    }
    scene =
      box(0, 4, 640, 147, '#513728') +
      box(4, 9, 632, 136, '#8e6943') +
      box(10, 13, 620, 127, '#352a23') +
      text(21, 34, heading, 19, '#f9e8c7', 30) +
      text(459, 32, 'ASSAY / LANGUAGES', 13, light) +
      metrics
        .map(([pct, language], i) => {
          const name = String(language),
            key = name.toLowerCase(),
            x = 17 + 153 * i
          const mineral =
            minerals[Object.hasOwn(veins, key) ? veins[key] : hash(key) % minerals.length]
          const [ore, color] = mineral
          const metal = ['Gold', 'Copper', 'Iron'].includes(ore)
          const sample = metal
            ? '<path d="M0 12l19-10 18 4-1 8-19 10-18-5Z"/><path d="m1 12 17 4 18-10-17-3Z" fill="#fff" opacity=".35"/><path d="m18 16-1 8 19-10 1-8Z" fill="#241a12" opacity=".38"/>'
            : '<path d="m2 15 3-11 6-4 5 6-3 15-7 4Zm15 4 2-8 7-4 5 5-5 12-7 2Z"/><path d="m5 5 6-5-2 16-3 8-3-8Zm15 7 6-5-5 15-3 3Z" fill="#fff" opacity=".43"/><path d="m11 0 5 6-3 15-5 3 3-13Z" fill="#16151b" opacity=".25"/>'
          const seed = hash(key)
          const matrix = (
            transform: string,
            face: string,
            faceIndex: number
          ) => `<g transform="${transform}">${box(0, 0, 32, 32, face)}
          ${repeated(26, (j) => {
            const v = hash(seed + '-' + faceIndex + '-' + j)
            return box(
              4 * (v % 8),
              4 * ((v >>> 5) % 8),
              4,
              4,
              ['#696970', '#73747b', '#55565f'][v % 3]
            )
          })}
          ${repeated(4, (j) => {
            const v = hash(key + 'vein' + faceIndex + j),
              a = 4 * (v % 6),
              b = 4 * ((v >>> 5) % 6)
            return (
              box(a, b, 8, 4, color) + box(a + 4, b + 4, 4, 4, color) + box(a, b, 3, 2, '#fff2cc')
            )
          })}</g>`
          return (
            box(x, 43, 147, 89, '#a68a66') +
            box(x + 2, 45, 143, 85, '#29282b') +
            (name === 'Unavailable'
              ? ''
              : `<g transform="translate(${x + 12} 48)">${matrix('matrix(.8,.36,-.8,.36,26,0)', '#828389', 0)}${matrix('matrix(.8,.36,0,.8,.4,11.52)', '#575961', 1)}${matrix('matrix(.8,-.36,0,.8,26,23.04)', '#484951', 2)}<g transform="translate(26 37) scale(.88)" fill="${color}">${sample}</g></g>`) +
            (showPercent ? text(x + 73, 65, pct, 14, light, 8) : '') +
            (showOre && name !== 'Unavailable' ? text(x + 73, 84, ore, 12, color) : '') +
            text(x + 10, 120, name, 15, '#fff0cf', 14)
          )
        })
        .join('')
  } else if (title === 'Project Log' && widget.config?.mcEdition !== 'classic') {
    const id = scopeId(widget, 'journal')
    const left = 'M16 15Q175 -7 318 17V142Q203 120 16 139Z'
    const right = 'M322 17Q458 -7 623 15V139Q472 121 322 142Z'
    scene =
      `<defs><linearGradient id="${id}leaf"><stop stop-color="#dbc291"/><stop offset=".12" stop-color="#f5e4bd"/><stop offset=".70" stop-color="#fff0cf"/><stop offset=".94" stop-color="#e1c79e"/><stop offset="1" stop-color="#a88a63"/></linearGradient><linearGradient id="${id}verso"><stop stop-color="#95754f"/><stop offset=".08" stop-color="#e7cea7"/><stop offset=".42" stop-color="#fff0cc"/><stop offset="1" stop-color="#ecd5ae"/></linearGradient></defs>
      <path d="M3 16Q164 -7 319 16Q479 -6 637 15V149Q471 132 329 153H311Q160 130 3 150Z" fill="#5c3027" stroke="#301f1d" stroke-width="4"/>
      ${repeated(4, (i) => `<g transform="translate(0 ${9 - i * 2})" fill="${i % 2 ? '#ceae84' : '#917350'}"><path d="${left}"/><path d="${right}"/></g>`)}
      <path d="${left}" fill="url(#${id}leaf)"/><path d="${right}" fill="url(#${id}verso)"/>
      <g stroke="#885d3e" fill="none" stroke-width="1.3">${repeated(5, (i) => `<path d="M310 ${32 + i * 21}q10 5 19-1"/>`)}</g>
      <g transform="translate(573 76)" opacity=".27" fill="none" stroke="#81613b"><path d="M0 37l8-8 6 1 7-11 6 2 9-18M2 40l12-7 6 2 7-8 7 2 9-10"/><path d="M2 43q10-25 24-21t16-20" stroke-dasharray="2 3"/><path d="m36 1 6 6m0-6-6 6"/></g>
      <path d="M551 8l13 1v35l-7 -6 -6 5Z" fill="${shade}"/>
      <path d="M5 24v-7l16-2M633 24v-7l-13-2M5 132v13l16-2M633 134v11l-13-1" fill="none" stroke="#c29b59" stroke-width="4"/>
      ${repeated(5, (i) => `<path d="M28 ${50 + 16 * i}Q161 ${39 + 16 * i} 299 ${51 + 16 * i}M343 ${51 + 16 * i}Q477 ${39 + 16 * i} 608 ${50 + 16 * i}" fill="none" stroke="#75583b" opacity=".12"/>`)}` +
      text(34, 36, heading, 19, '#413123', 22) +
      text(347, 35, 'FIELD NOTES', 12, shade) +
      metrics
        .map(([date, name], i) => {
          const x = i < 2 ? 37 : 348,
            y = 58 + (i % 2) * 39
          return (
            (cfg.mcShowDates !== false ? text(x, y, date, 10, '#795b42') : '') +
            text(x, y + 17, name, 15, '#322b24', 26)
          )
        })
        .join('') +
      text(281, 129, 'I', 10, '#967b59') +
      text(595, 129, 'II', 10, '#967b59')
  } else if (title === 'Freight Line') {
    const showStars = cfg.mcShowStars !== false
    const unit = cfg.mcSort === 'forks' ? ' F' : ' ★'
    scene =
      box(0, 0, width, height, background) +
      text(18, 25, heading, 19) +
      text(447, 24, cfg.mcSort === 'forks' ? 'REPOSITORY FORKS' : 'REPOSITORY STARS', 13, light) +
      repeated(28, (i) => box(i * 24, 106, 13, 8, '#9b734d')) +
      box(0, 103, 640, 4, '#9a9e9f') +
      metrics
        .map(([repo, stars], i) => {
          const x = 20 + i * 206
          return `<g transform="translate(${x} 0)"><path d="M6 46H184L169 91H22Z" fill="#4d545a" stroke="#adb7bb" stroke-width="3"/><path d="M12 51h164l-3 8H15Z" fill="${side}"/><circle cx="39" cy="95" r="9" fill="#26282c" stroke="#bbb"/><circle cx="152" cy="95" r="9" fill="#26282c" stroke="#bbb"/>${text(27, 80, repo, 14, '#fff', 16)}${showStars ? text(30, 43, stars + unit, 14, light) : ''}</g>`
        })
        .join('')
  } else if (title === 'Beacon Watch') {
    const showBeam = cfg.mcShowBeam !== false
    scene =
      box(0, 0, width, height, background) +
      repeated(3, (i) => box(42 + i * 11, 96 - i * 10, 95 - i * 22, 9, [shade, side, light][i])) +
      box(78, 53, 22, 23, light) +
      (showBeam ? box(84, 0, 10, 60, side) + box(87, 0, 4, 62, light) : '') +
      '<path d="M71 71V48l18-8 18 8v23l-18 8Z" fill="none" stroke="#d4fff4" stroke-width="2"/>' +
      text(163, 33, heading, 21) +
      text(165, 77, datum(0), 34, light) +
      text(315, 74, 'DAY STREAK', 17) +
      (showSubtitle ? text(166, 99, sub, 12) : '')
  } else if (title === 'Materials Vault') {
    const showPercent = cfg.mcShowPercent !== false
    scene =
      box(0, 0, width, height, '#37281f') +
      repeated(5, (i) => box(0, i * 32 + 1, width, 2, '#69503c')) +
      text(18, 28, heading, 22, '#fff2d6', 29) +
      text(440, 26, 'LANGUAGE SHARE', 12, light) +
      metrics
        .map(([pct, name], i) => {
          const x = 16 + i * 154
          return (
            box(x, 39, 146, 103, '#886947') +
            box(x + 3, 42, 140, 97, '#241d1b') +
            `<g transform="translate(${x + 12} 49)">${block(0, 0, palette)}</g>` +
            repeated(5, (j) =>
              box(
                x + 17 + ((j * 7) % 21),
                60 + ((j * 5) % 14),
                4,
                4,
                ['#83dcf7', '#e7af62', '#d396df', '#b6d47b'][i]
              )
            ) +
            (showPercent ? text(x + 54, 75, pct, 16, light) : '') +
            text(x + 10, 119, name, 15, '#fff2d6', 14)
          )
        })
        .join('')
  } else if (title === 'Project Log') {
    const ink = '#3b3025'
    scene =
      '<path d="M4 10L25 5H297L320 11L344 5H614L636 11V149H342L320 155L295 149H4Z" fill="#633e29"/><path d="M10 7L30 2H298L319 9V146L295 140H10Z" fill="#f0dcb2"/><path d="M321 9L344 2H628V140H345L321 146Z" fill="#e4cba0"/>' +
      box(311, 11, 6, 128, '#d7ba8e') +
      box(577, 2, 13, 24, shade) +
      text(26, 31, heading, 21, ink, 21) +
      text(345, 29, 'PROJECT JOURNAL', 12, shade) +
      metrics
        .map(([date, name], i) => {
          const x = i < 2 ? 28 : 345,
            y = 56 + (i % 2) * 47
          return (
            (cfg.mcShowDates !== false ? text(x, y, date, 11, shade) : '') +
            text(x, y + 19, name, 16, ink, 26)
          )
        })
        .join('')
  } else if (title === 'Milestone Marker') {
    scene =
      '<path d="M20 6H610V14H632V76H610V87H20V79H6V14H20Z" fill="#715027"/><path d="M22 12H606V20H625V71H605V81H22V73H13V21H22Z" fill="#202320"/>' +
      '<path d="M34 20h16v17h12V20h16v29H67v9H46v-9H34Z" fill="#edbd53"/><path d="M51 58h11v9h10v5H41v-5h10Z" fill="#b98b42"/>' +
      text(99, 34, heading, 15, light, 35) +
      text(99, 65, datum(0), 28) +
      text(267, 63, metrics[0][0], 16) +
      (showSubtitle ? text(455, 34, sub, 12, '#d8d0bd', 21) : '')
  } else if (title === 'World Directory') {
    scene =
      box(0, 0, width, height, background) +
      repeated(16, (i) => {
        const row = Math.floor(i / 4),
          col = i % 4
        return `<g transform="translate(${55 + (col - row) * 13} ${45 + (col + row) * 6}) scale(.82)">${block(0, 0, palette)}</g>`
      }) +
      '<path fill="#745239" d="M51 63V30h9v38Z"/><path fill="#513d2b" d="m60 30 5-3v38l-5 3Z"/>' +
      `<path d="M28 29l23-12 31 12-24 12Z" fill="${light}"/><path d="M28 29l30 12v14L28 42Z" fill="${side}"/><path d="m58 41 24-12v13L58 55Z" fill="${shade}"/><g transform="translate(42 6) scale(.92)">${block(0, 0, palette)}</g>` +
      text(115, 36, heading, 23, '#fbf4dc', 34) +
      (showSubtitle ? text(116, 59, sub, 15, light) : '') +
      metrics
        .map(
          ([label, value], i) =>
            text(116 + i * 166, 90, value, 16) + text(168 + i * 166, 89, label, 10, light)
        )
        .join('')
  } else {
    const showStars = cfg.mcShowStars !== false
    const showFlag = cfg.mcShowFlag !== false
    scene =
      box(0, 0, width, height, '#191c2c') +
      (showStars ? repeated(25, (i) => box((i * 83) % 640, (i * 29) % 85, 2, 2, '#b8becb')) : '') +
      '<path d="M260 110V99h32V87h28V73h24V58h23V42h21V26h19V14h19v17h17v17h22v17h27v14h40v15h33v16Z" fill="#546879"/><path d="M346 73V58h21V42h21V26h19V14h19v17h17v17h-24v-8h-12v10h-20v13h-17v10Z" fill="#daecee"/>' +
      (showFlag ? box(416, 4, 2, 13, '#eee') + box(418, 3, 14, 6, light) : '') +
      text(18, 30, heading, 21, '#fbf4dc', 30) +
      text(19, 54, 'PEAK CONTRIBUTIONS', 11, light) +
      text(18, 93, datum(1), 34) +
      text(110, 89, datum(0), 18) +
      text(483, 34, 'SUMMIT LOG', 12, light)
  }
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg"><title>${txt(heading)}</title>${scene}</svg>`
}

export function renderMinecraftHud(widget: WidgetInstance, data: NormalizedGitHubData) {
  const m = getThemeMetrics(data)
  const streak = cfgString(widget, 'mcStreak', 'current') === 'longest'
  return board(
    widget,
    'Activity Terrain',
    m.calendarDays ? 'CONTRIBUTIONS BY WEEK · LAST 12 WEEKS' : 'CONTRIBUTION CALENDAR UNAVAILABLE',
    [
      ['LAST 30 DAYS', m.calendarDays ? m.last30Contributions : '—'],
      [
        streak ? 'LONGEST STREAK' : 'CURRENT STREAK',
        m.calendarDays ? `${m[streak ? 'longestStreak' : 'currentStreak']}d` : '—',
      ],
      ['ACTIVE DAYS', m.calendarDays ? m.activeDays : '—'],
    ],
    210,
    m.calendarDays ? m.weekly : []
  )
}

export function renderMinecraftInventory(widget: WidgetInstance, data: NormalizedGitHubData) {
  const m = getThemeMetrics(data)
  const hidden = Array.isArray(widget.config?.mcHideLangs)
    ? (widget.config.mcHideLangs as string[]).map((s) => s.toLowerCase())
    : []
  const languages: Metric[] = m.topLanguages
    .filter((l) => !hidden.includes(l.name.toLowerCase()))
    .slice(0, 4)
    .map(({ name, percent }) => [`${percent}%`, name])
  return board(
    widget,
    'Materials Vault',
    'LANGUAGE SHARE · GITHUB PROFILE',
    languages.length ? languages : [['LANGUAGES', 'Unavailable']],
    155
  )
}

export function renderMinecraftChat(widget: WidgetInstance, data: NormalizedGitHubData) {
  const m = getThemeMetrics(data)
  const list = widget.config?.mcSort === 'stars' ? m.topRepos : m.recentRepos
  const events: Metric[] = list
    .slice(0, 4)
    .map((repo) => [repo.updated_at?.slice(0, 10) || 'PROJECT', repo.name])
  return board(
    widget,
    'Project Log',
    'MOST RECENTLY UPDATED PUBLIC PROJECTS',
    events.length ? events : [['PROJECTS', 'None loaded']],
    155
  )
}

export function renderMinecraftAchievement(widget: WidgetInstance, data: NormalizedGitHubData) {
  const m = getThemeMetrics(data)
  const metric = cfgString(widget, 'mcMilestone', 'stars')
  const milestone: Metric =
    metric === 'repos'
      ? ['PUBLIC REPOS', m.publicRepos]
      : metric === 'followers'
        ? ['FOLLOWERS', m.followers]
        : metric === 'contributions'
          ? ['CONTRIBUTIONS', m.totalContributions]
          : ['STARS EARNED', m.totalStars]
  return board(widget, 'Milestone Marker', `@${m.login}`, [milestone], 96)
}

export function renderMinecraftServer(widget: WidgetInstance, data: NormalizedGitHubData) {
  const m = getThemeMetrics(data)
  const hidden = Array.isArray(widget.config?.mcHiddenMetrics)
    ? (widget.config.mcHiddenMetrics as string[])
    : []
  const metricMap = new Map<string, Metric>([
    ['repos', ['PUBLIC REPOS', m.publicRepos]],
    ['followers', ['FOLLOWERS', m.followers]],
    ['stars', ['STARS', m.totalStars]],
  ])
  const defaultOrder = ['repos', 'followers', 'stars']
  const rawOrder = Array.isArray(widget.config?.mcMetricOrder)
    ? (widget.config.mcMetricOrder as string[])
    : defaultOrder
  const orderedIds = [
    ...rawOrder.filter((k) => metricMap.has(k)),
    ...defaultOrder.filter((k) => !rawOrder.includes(k)),
  ]
  const visible = orderedIds.filter((k) => !hidden.includes(k)).map((k) => metricMap.get(k)!)
  return board(
    widget,
    'World Directory',
    `@${m.login}`,
    visible.length ? visible : [['PUBLIC REPOS', m.publicRepos]],
    110
  )
}

export function renderMinecraftDeathScreen(widget: WidgetInstance, data: NormalizedGitHubData) {
  const m = getThemeMetrics(data)
  return board(
    widget,
    'Peak Expedition',
    'BUSIEST DAY IN THE CONTRIBUTION CALENDAR',
    [
      ['DATE', m.bestDay.date || '—'],
      ['CONTRIBUTIONS', m.bestDay.date ? m.bestDay.count : '—'],
    ],
    110
  )
}

export function renderMinecraftFreight(widget: WidgetInstance, data: NormalizedGitHubData) {
  const m = getThemeMetrics(data)
  const sort = widget.config?.mcSort
  const selected = Array.isArray(widget.config?.mcSelectedRepos)
    ? (widget.config.mcSelectedRepos as string[])
    : []
  const pool =
    sort === 'recent'
      ? m.recentRepos
      : sort === 'forks'
        ? [...m.topRepos].sort((a, b) => b.forks_count - a.forks_count)
        : m.topRepos
  const chosen =
    selected.length > 0
      ? selected
          .map((name) => pool.find((r) => r.name === name))
          .filter((r): r is (typeof pool)[number] => Boolean(r))
      : pool.slice(0, 3)
  const repositories = chosen.slice(0, 3)
  return board(
    widget,
    'Freight Line',
    '',
    repositories.length
      ? repositories.map(
          (r) => [r.name, sort === 'forks' ? r.forks_count : r.stargazers_count] as const
        )
      : [['No public repos', 0]],
    118
  )
}
export function renderMinecraftBeacon(widget: WidgetInstance, data: NormalizedGitHubData) {
  const m = getThemeMetrics(data),
    longest = widget.config?.mcStreak === 'longest'
  return board(
    widget,
    'Beacon Watch',
    longest ? 'LONGEST CONTRIBUTION STREAK' : 'CURRENT CONTRIBUTION STREAK',
    [['Days', m.calendarDays ? (longest ? m.longestStreak : m.currentStreak) : '—']],
    110
  )
}
