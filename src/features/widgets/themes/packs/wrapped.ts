import {
  AudioLines,
  ChartNoAxesCombined,
  Disc3,
  Layers,
  LayoutGrid,
  Music2,
  Receipt,
} from 'lucide-react'

import { WIDGET_CATEGORIES, WIDGET_IDS } from '@/constants/widgetIds'
import type { NormalizedGitHubData } from '@/engine/types'

import { avatarImage, compact, scopeId, seeded, sizeOf, txt } from '../shared/svg'
import { type Story, storyData } from '../shared/wrappedData'
import { wrappedFonts } from '../shared/wrappedFonts'
import type { ThemePackMeta, ThemeRendererFn, ThemeRendererMap } from '../types'

const black = '#131212',
  cream = '#fcf8e9',
  sans = "WrappedBricolage,'Arial',sans-serif",
  mono = "WrappedSpaceMono,'Courier New',monospace"
const pos = (n: number) => Number(n.toFixed(2))
function type(
  x: number,
  y: number,
  v: unknown,
  size: number,
  color: string,
  width: number,
  weight = 800,
  anchor = 'start',
  font = sans
) {
  const str = String(v)
  const est =
    Array.from(str).reduce(
      (n, l) =>
        n +
        (font === mono
          ? 0.61
          : /[MW@%]|[^\u0020-\u00ff]/.test(l)
            ? 1
            : /[. ilI:!]/.test(l)
              ? 0.32
              : /[A-Z]/.test(l)
                ? 0.74
                : 0.59),
      0
    ) * size
  const fit = est > width ? `textLength="${width}" lengthAdjust="spacingAndGlyphs"` : ''
  return `<text x="${x}" y="${y}" font-family="${font}" font-weight="${weight}" font-size="${size}" letter-spacing="${size > 30 ? -0.045 * size : 0}" text-anchor="${anchor}" fill="${color}" ${fit}>${txt(v, 70)}</text>`
}
const cap = (x: number, y: number, s: string, color: string, w = 300) =>
  type(x, y, s.toUpperCase(), 12, color, w, 700, 'start', mono)
const rect = (x: number, y: number, w: number, h: number, color: string) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}"/>`
const circle = (x: number, y: number, r: number, fill: string) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const repeat = (n: number, draw: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => draw(i)).join('')
// An optical record cut from nested offset grooves.
function disc(x: number, y: number, r: number, ink: string, paper: string, accent: string) {
  return `<g transform="translate(${x} ${y})"><g class="spin">${circle(0, 0, r, ink)}${repeat(14, (i) => `<circle cx="${pos(Math.sin(i * 0.36) * r * 0.11)}" cy="${pos(Math.cos(i * 0.36) * r * 0.11)}" r="${pos(r * (0.87 - i * 0.043))}" stroke="${paper}" stroke-width="${pos(r * 0.019)}" fill="none"/>`)}${circle(0, 0, r * 0.23, accent)}${circle(0, 0, r * 0.056, ink)}</g></g>`
}
function flower(x: number, y: number, r: number, a: string, b: string, count = 14) {
  return `<g transform="translate(${x} ${y})"><g class="spin">${repeat(count, (i) => `<ellipse rx="${pos((r * 2) / count)}" ry="${r * 0.48}" cy="${-r * 0.52}" fill="${a}" transform="rotate(${pos((360 * i) / count)})"/>`)}${circle(0, 0, r * 0.28, b)}</g></g>`
}
function cover(
  size: [number, number],
  draw: (s: Story, id: string, d: NormalizedGitHubData) => string
): ThemeRendererFn {
  return (widget, data, _styles, forceStatic) => {
    const [width, height] = size
    const { w, h } = sizeOf(widget, { width, height })
    const id = 'mix_' + scopeId(widget, widget.widgetId)
    const s = storyData(data, widget.config)
    const css =
      forceStatic || s.c.wrapMotion === false
        ? ''
        : `<style>@media(prefers-reduced-motion:no-preference){#${id} .spin{animation:${id}spin 32s linear infinite}#${id} .beat{transform-box:fill-box;transform-origin:center bottom;animation:${id}beat .75s cubic-bezier(.22,.8,.22,1) both}#${id} .trace{stroke-dasharray:1;animation:${id}trace 1.4s ease both}@keyframes ${id}trace{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}@keyframes ${id}spin{to{transform:rotate(360deg)}}@keyframes ${id}beat{from{transform:scaleY(.06)}to{transform:scaleY(1)}}}</style>`
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${width} ${height}" id="${id}"><style>${wrappedFonts}</style>${css}${data.isDemo ? rect(0, 0, width, height, black) + type(width / 2, height / 2, s.say('Profile unavailable', 'Perfil indisponível'), 18, cream, width - 30, 700, 'middle') : draw(s, id, data)}</svg>`
  }
}
const intro = cover([768, 190], (s) => {
  const {
    colors: [acid, pink, violet],
    c,
    say,
    days,
    login,
    total,
    range,
    active,
    longest,
  } = s
  const name = String(c.wrapTitle || '@' + login)
  const metric = c.wrapMetric === 'streak' ? longest : c.wrapMetric === 'days' ? active : total
  const unit =
    c.wrapMetric === 'streak'
      ? say('days in a row', 'dias seguidos')
      : c.wrapMetric === 'days'
        ? say('active days', 'dias ativos')
        : say('contributions', 'contribuições')
  const bands = Array.from({ length: 52 }, (_, i) =>
    s.sum(days.slice(Math.floor((i * days.length) / 52), Math.floor(((i + 1) * days.length) / 52)))
  )
  const peak = Math.max(1, ...bands)
  const kicker = String(c.wrapKicker || 'GITHUB  /  WRAPPED')
  return (
    rect(0, 0, 768, 190, acid) +
    (c.wrapShowDisc === false ? '' : disc(659, 87, 173, black, cream, pink)) +
    (c.wrapShowWave === false
      ? ''
      : `<g transform="translate(489 92) rotate(-12)">${bands
          .map((v, i) => {
            const h = 10 + Math.sqrt(v / peak) * 128
            return `<rect class="beat" style="animation-delay:${i * 9}ms" x="${i * 3.3 - 75}" y="${pos(-h / 2)}" rx="1.3" width="3" height="${pos(h)}" fill="${i < 33 ? black : violet}"/>`
          })
          .join('')}</g>`) +
    cap(22, 25, kicker, black, 190) +
    type(22, 60, name, 29, black, 343) +
    type(17, 136, days.length ? s.grouped(metric) : '—', 90, black, 228, 900) +
    type(254, 131, unit, 20, black, 138) +
    (c.wrapShowRange === false ? '' : cap(22, 171, range, black, 330))
  )
})
const languages = cover([476, 340], (s) => {
  const {
    colors: [acid, pink, violet],
    say,
    languages: langs,
    denominator,
    c,
    rankByStars,
  } = s
  const n = Math.max(3, Math.min(5, Number(c.wrapCount) || 5)),
    top = langs.slice(0, n)
  const step = 222 / Math.max(top.length, 1)
  return (
    rect(0, 0, 476, 340, black) +
    (c.wrapShowDecor === false ? '' : flower(436, 26, 58, violet, black, 11)) +
    cap(21, 26, say('THE CHARTS', 'AS PARADAS'), pink) +
    type(
      18,
      71,
      String(c.wrapHeading || say('Your top languages', 'Seu top de linguagens')),
      35,
      cream,
      331,
      900
    ) +
    (top.length
      ? top
          .map(([name, value], i) => {
            const y = 92 + i * step,
              h = step - 6,
              share = value / denominator,
              color = [acid, pink, violet, cream, acid][i]
            return (
              rect(20, y, 436, h, '#211f21') +
              rect(20, y, 42, h, color) +
              type(41, y + h / 2 + 7, '0' + (i + 1), 17, black, 33, 800, 'middle', mono) +
              `<g class="beat" style="animation-delay:${i * 80}ms">${rect(63, y + h - 3, 316 * share, 3, color)}</g>` +
              type(75, y + h / 2 + 7, name, 21, cream, 238) +
              (c.wrapPercent === false
                ? ''
                : type(
                    367,
                    y + h / 2 + 5,
                    (share * 100).toFixed(1).replace('.', s.pt ? ',' : '.') + '%',
                    14,
                    color,
                    55,
                    700,
                    'end',
                    mono
                  )) +
              rect(379, y, 77, h, color) +
              type(443, y + h / 2 + 7, compact(value), 20, black, 60, 900, 'end')
            )
          })
          .join('')
      : type(
          22,
          176,
          say('No ranked languages yet', 'Ainda sem linguagens classificadas'),
          22,
          cream,
          430
        )) +
    (c.wrapShowFooter === false
      ? ''
      : cap(
          20,
          327,
          rankByStars
            ? say('Stars by primary language', 'Estrelas por linguagem principal')
            : say('Repositories by primary language', 'Repositórios por linguagem principal'),
          cream,
          420
        ))
  )
})
const receipt = cover([276, 340], (s, id, data) => {
  const {
    say,
    days,
    total,
    active,
    longest,
    login,
    projects,
    stars,
    forks,
    c,
    colors: [acid],
  } = s
  const commits = data.contributions?.totalCommitContributions ?? data.activityMetrics?.totalCommits
  const repoMode = c.wrapReceipt === 'projects'
  const collaboration = [
    ['Commits', commits],
    ['Pull requests', data.contributions?.totalPRs ?? data.activityMetrics?.totalPullRequests],
    ['Reviews', data.contributions?.totalReviews ?? data.activityMetrics?.totalReviews],
    ['Issues', data.contributions?.totalIssues ?? data.activityMetrics?.totalIssues],
  ].filter(([, v]) => typeof v === 'number')
  const detail = [
    ...collaboration,
    [say('Weekend activity', 'Fim de semana'), days.length ? s.weekend : null],
    [say('Peak day', 'Dia de pico'), s.best?.contributionCount],
    [say('Last 30 days', 'Últimos 30 dias'), days.length ? s.sum(days.slice(-30)) : null],
    [say('Repositories', 'Repositórios'), projects.length],
  ].slice(0, 4)
  const list = repoMode
    ? [
        [say('Repositories', 'Repositórios'), projects.length],
        [say('Languages', 'Linguagens'), s.languages.length],
        ['Forks', forks],
        [say('Followers', 'Seguidores'), data.user?.followers],
        [say('Following', 'Seguindo'), data.user?.following],
        ['Gists', data.user?.public_gists],
      ]
    : [
        [say('Active days', 'Dias ativos'), days.length ? active : null],
        [say('Best streak', 'Maior sequência'), days.length ? longest : null],
        ...detail,
      ]
  const rand = seeded(login)
  const tear = (bottom: boolean) =>
    repeat(90, (i) => {
      const x = 3 + (bottom ? 89 - i : i) * 3
      return (
        'L' + x + ' ' + pos((bottom ? 336 : 2) + (bottom ? -1 : 1) * (rand() * 1.8 + (i % 2) * 2))
      )
    })
  const edge =
    'M3 4' +
    tear(false) +
    'Q274 97 271 165L273 253Q274 310 270 334' +
    tear(true) +
    'Q5 280 3 223L5 143Q2 80 3 4Z'
  return (
    `<defs>
      <linearGradient id="${id}_paper" x2=".95" y2=".26">
        <stop stop-color="#bcb6a9"/><stop offset=".08" stop-color="#f5f2e9"/><stop offset=".3" stop-color="#fffef9"/><stop offset=".68" stop-color="#f1eee6"/><stop offset=".92" stop-color="#fffcf5"/><stop offset="1" stop-color="#c8c2b7"/>
      </linearGradient>
      <linearGradient id="${id}_curl" x2=".055" y2="1">
        <stop stop-color="#796955" stop-opacity=".25"/><stop offset=".065" stop-color="#fff" stop-opacity=".1"/>
        <stop offset=".45" stop-opacity="0"/><stop offset=".485" stop-color="#786f64" stop-opacity=".16"/><stop offset=".49" stop-color="#fff" stop-opacity=".7"/><stop offset=".53" stop-opacity="0"/>
        <stop offset=".86" stop-opacity="0"/><stop offset=".93" stop-color="#776752" stop-opacity=".12"/><stop offset=".98" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-opacity=".23"/>
      </linearGradient>
      <pattern id="${id}_fibres" width="39" height="33" patternUnits="userSpaceOnUse">${repeat(48, () => rect(pos(rand() * 39), pos(rand() * 33), pos(rand() * 2 + 0.4), 0.55, '#564732'))}</pattern>
    </defs>
    <path d="${edge}" transform="translate(2 3)" fill="#000" opacity=".3"/>
    <path d="${edge}" fill="url(#${id}_paper)"/>
    <path d="${edge}" fill="url(#${id}_curl)"/>
    <path d="${edge}" fill="url(#${id}_fibres)" opacity=".13"/>
    <path d="M4 221l18 16 -17 -12M271 96l-31 18 31 -13M270 303l-29 27 30 -20" fill="#807665" opacity=".12"/>
    <path d="M4 225l18 12 -17 -8M271 101l-31 13 31 -9M270 310l-29 20 29 -15" fill="#fff" opacity=".73"/>` +
    type(138, 37, String(c.wrapReceiptTitle || 'RECEIPTIFY'), 26, black, 215, 900, 'middle', mono) +
    (c.wrapReceiptUser === false
      ? ''
      : type(138, 57, '@' + login, 13, black, 232, 700, 'middle', mono)) +
    (c.wrapReceiptDate === false
      ? ''
      : type(
          138,
          80,
          repoMode ? say('PUBLIC PROFILE', 'PERFIL PÚBLICO') : s.range,
          11,
          black,
          236,
          700,
          'middle',
          mono
        )) +
    `<path d="M17 92H259M17 234H259" stroke="${black}" stroke-dasharray="4 3"/>` +
    list
      .map(
        ([k, v], i) =>
          type(18, 113 + i * 22, k, 14, black, 153, 500, 'start', mono) +
          type(
            257,
            113 + i * 22,
            typeof v === 'number' ? s.grouped(v) : '—',
            14,
            black,
            76,
            700,
            'end',
            mono
          )
      )
      .join('') +
    (c.wrapShowTotal === false
      ? ''
      : rect(16, 243, 244, 35, acid) +
        cap(
          22,
          265,
          repoMode ? say('Total stars', 'Estrelas') : say('Contributions', 'Contribuições'),
          black,
          133
        ) +
        type(
          252,
          268,
          repoMode ? s.grouped(stars) : days.length ? s.grouped(total) : '—',
          22,
          black,
          94,
          900,
          'end',
          mono
        )) +
    (c.wrapShowBarcode === false
      ? ''
      : `<g class="beat">${repeat(81, (i) => rect(26 + i * 2.8, 284, rand() > 0.5 ? 1 : 2, 13, black))}</g>`) +
    type(
      138,
      311,
      String(c.wrapNote || say('THANK YOU FOR SHIPPING', 'OBRIGADO POR CRIAR')),
      11,
      black,
      238,
      700,
      'middle',
      mono
    ) +
    '<a href="https://receiptify.herokuapp.com/" target="_blank">' +
    type(
      138,
      325,
      say('Inspired by ', 'Inspirado em ') + 'receiptify.herokuapp.com',
      10,
      black,
      239,
      400,
      'middle',
      mono
    ) +
    '</a>'
  )
})
const rhythm = cover([768, 210], (s) => {
  const {
    c,
    colors: [acid, pink, violet],
    say,
    days,
    weekday,
    dayIndex,
    delta,
    sum,
  } = s
  const byDay = c.wrapChart === 'weekdays'
  const keys = say('Sun Mon Tue Wed Thu Fri Sat', 'Dom Seg Ter Qua Qui Sex Sáb').split(' ')
  const recent = s.all.slice(-84)
  const values = byDay
    ? weekday
    : Array.from({ length: 12 }, (_, i) =>
        sum(
          recent.slice(
            Math.max(0, recent.length - (12 - i) * 7),
            Math.max(0, recent.length - (11 - i) * 7)
          )
        )
      )
  const peak = Math.max(1, ...values),
    step = 458 / values.length
  const amount = byDay ? weekday[dayIndex] : sum(s.all.slice(-30))
  return (
    rect(0, 0, 768, 210, violet) +
    rect(268, 0, 500, 210, black) +
    cap(
      18,
      28,
      byDay ? say('Loudest weekday', 'Dia mais ativo') : say('Last 30 days', 'Últimos 30 dias'),
      black,
      233
    ) +
    type(15, 101, days.length ? s.grouped(amount) : '—', 75, black, 232, 900) +
    type(19, 127, say('contributions', 'contribuições'), 20, black, 228) +
    (c.wrapShowDelta === false
      ? ''
      : type(
          18,
          162,
          !days.length
            ? '—'
            : byDay
              ? amount
                ? keys[dayIndex]
                : '—'
              : delta === null
                ? '—'
                : (delta > 0 ? '+' : '') + s.grouped(delta),
          24,
          black,
          227
        ) +
        type(
          18,
          190,
          byDay ? s.range : say('vs. the previous 30 days', 'vs. os 30 dias anteriores'),
          13,
          black,
          231,
          700
        )) +
    cap(
      288,
      27,
      byDay
        ? say('Your week on repeat', 'Sua semana em replay')
        : say('Week ending  /  contributions', 'Fim da semana  /  contribuições'),
      cream,
      439
    ) +
    (days.length
      ? values
          .map((v, i) => {
            const h = (99 * v) / peak,
              x = 288 + i * step,
              missing = !byDay && recent.length < (12 - i) * 7
            return (
              `<g class="beat" style="animation-delay:${i * 45}ms">${rect(x, 156 - Math.max(1, h), step - 7, Math.max(1, h), v === peak ? acid : pink)}</g>` +
              (c.wrapShowValues === false
                ? ''
                : type(
                    x + (step - 7) / 2,
                    149 - h,
                    missing ? '—' : compact(v),
                    12,
                    cream,
                    step - 4,
                    700,
                    'middle',
                    mono
                  )) +
              type(
                x + (step - 7) / 2,
                185,
                byDay
                  ? keys[i]
                  : missing
                    ? '—'
                    : s.stamp(recent[recent.length - 1 - (11 - i) * 7].date),
                byDay ? 12 : 10,
                v === peak ? acid : cream,
                step - 4,
                700,
                'middle',
                mono
              )
            )
          })
          .join('')
      : type(288, 117, s.range, 23, cream, 440))
  )
})
function identity(s: Story) {
  const { say, total, active, longest, weekend, days } = s
  if (!total)
    return [
      say('The debut', 'A estreia'),
      days.length
        ? say('No contributions in this period', 'Sem contribuições no período')
        : s.range,
    ]
  const consistency = Math.round((100 * active) / days.length)
  if (weekend / total >= 0.4)
    return [
      say('Weekend club', 'Clube do fim de semana'),
      Math.round((100 * weekend) / total) + say('% landed on weekends', '% aos fins de semana'),
    ]
  if (longest >= 10)
    return [say('On repeat', 'Em sequência'), longest + say(' days in a row', ' dias seguidos')]
  if (consistency >= 50)
    return [
      say('Steady beat', 'Ritmo constante'),
      consistency + say('% of days active', '% dos dias com atividade'),
    ]
  return [
    say('Peak mode', 'Pico criativo'),
    Math.round((100 * (s.best?.contributionCount ?? 0)) / total) +
      say('% on your biggest day', '% no seu melhor dia'),
  ]
}
const persona = cover([376, 250], (s) => {
  const {
    colors: [acid, pink],
    say,
    best,
    bestMonth,
    monthNames,
  } = s
  const [club, reason] = identity(s)
  const clubTitle = String(s.c.wrapClubName || club)
  const peak = s.c.wrapPeak === 'month' && bestMonth
  return (
    rect(0, 0, 376, 250, pink) +
    (s.c.wrapShowDecor === false ? '' : flower(310, 56, 91, black, acid, 10 + (s.longest % 9))) +
    cap(18, 28, say('YOUR CODING CLUB', 'SEU CLUBE'), black, 180) +
    type(16, 94, clubTitle, 38, black, 197, 900) +
    type(18, 126, reason, 16, black, 193, 700) +
    (s.c.wrapShowPeak === false
      ? ''
      : rect(18, 163, 340, 2, black) +
        cap(
          18,
          188,
          peak ? say('Best full month', 'Melhor mês completo') : say('Peak day', 'Dia de pico'),
          black
        ) +
        type(
          17,
          229,
          s.total && best
            ? peak
              ? monthNames[Number(peak[0].slice(5)) - 1] + ' ' + peak[0].slice(0, 4)
              : s.stamp(best.date)
            : '—',
          30,
          black,
          144
        ) +
        type(
          356,
          226,
          s.total && best
            ? compact(peak ? peak[1] : best.contributionCount) +
                say(' contributions', ' contribuições')
            : '—',
          16,
          black,
          178,
          700,
          'end'
        ))
  )
})
const project = cover([376, 250], (s) => {
  const {
    colors: [acid, pink, violet],
    say,
    project: r,
    stars,
    c,
  } = s
  const share = r && stars ? Math.round((100 * r.stargazers_count) / stars) : 0
  return (
    rect(0, 0, 376, 250, acid) +
    (c.wrapShowDisc === false ? '' : disc(339, 38, 89, black, acid, pink)) +
    cap(
      18,
      27,
      c.wrapRepo && r?.name === c.wrapRepo
        ? say('Handpicked', 'Minha escolha')
        : c.wrapSort === 'forks'
          ? say('Most forked', 'Mais forks')
          : c.wrapSort === 'recent'
            ? say('Latest update', 'Atualização recente')
            : say('Most starred', 'Mais estrelas'),
      black,
      205
    ) +
    type(17, 87, r?.name || say('No releases', 'Sem projetos'), 36, black, 227) +
    type(18, 119, r?.language || '—', 18, black, 210) +
    (c.wrapShowStats === false
      ? ''
      : rect(0, 145, 376, 105, black) +
        type(17, 186, r ? s.grouped(r.stargazers_count) : '—', 34, cream, 105) +
        cap(18, 207, say('Stars', 'Estrelas'), acid) +
        type(146, 186, r ? s.grouped(r.forks_count) : '—', 34, cream, 98) +
        cap(147, 207, 'Forks', pink) +
        type(358, 186, stars ? share + '%' : '—', 34, cream, 97, 800, 'end') +
        type(358, 207, say('of all stars', 'das estrelas'), 12, cream, 111, 700, 'end') +
        (c.wrapShowBar === false
          ? ''
          : rect(18, 223, 340, 9, violet) + rect(18, 223, (340 * share) / 100, 9, acid)))
  )
})
const eras = cover([768, 244], (s) => {
  const {
    colors: [acid, pink, violet],
    say,
    monthNames,
    c,
  } = s
  const daily = c.wrapEra === 'days'
  const months = s.completeMonths.map(([key, count]) => ({
    name: monthNames[Number(key.slice(5)) - 1],
    year: key.slice(0, 4),
    value: daily
      ? s.days.filter((d) => d.date.startsWith(key) && d.contributionCount > 0).length
      : count,
  }))
  const title = String(c.wrapHeading || say('Your peak month', 'Seu mês de pico'))
  const start = rect(0, 0, 768, 244, pink) + cap(20, 29, title, black, 230)
  const high = Math.max(0, ...months.map((m) => m.value))
  const top = months.findIndex((m) => m.value === high)
  if (!high)
    return (
      start +
      type(
        20,
        123,
        say('No active full month yet', 'Sem mês completo com atividade'),
        32,
        black,
        540
      ) +
      flower(680, 110, 110, black, acid)
    )
  const winner = months[top],
    prev = months[top - 1]
  const diff = prev ? winner.value - prev.value : 0
  const scale = 440 / Math.max(1, months.length - 1)
  const nodes = months.map((m, i) => ({
    x: pos(294 + i * scale),
    y: pos(160 - (95 * m.value) / high),
  }))
  const d = nodes
    .map((p, i) =>
      i === 0
        ? `M${p.x} ${p.y}`
        : `C${pos(p.x - scale * 0.5)} ${nodes[i - 1].y} ${pos(p.x - scale * 0.5)} ${p.y} ${p.x} ${p.y}`
    )
    .join(' ')
  return (
    start +
    type(16, 97, winner.name + ' ' + winner.year, 53, black, 230, 900) +
    type(19, 143, s.grouped(high), 39, black, 210) +
    type(
      20,
      166,
      daily ? say('active days', 'dias ativos') : say('contributions', 'contribuições'),
      17,
      black,
      220
    ) +
    (c.wrapShowDiff === false
      ? ''
      : type(
          20,
          213,
          prev
            ? '+' + diff + say(' vs. ', ' em relação a ') + prev.name
            : say('First full month', 'Primeiro mês completo'),
          15,
          black,
          216
        )) +
    rect(260, 0, 508, 244, black) +
    cap(282, 28, say('Full months only', 'Apenas meses completos'), cream, 360) +
    `<path d="${d}V189H294Z" fill="${violet}"/><path class="trace" pathLength="1" d="${d}" stroke="${cream}" stroke-width="3" fill="none"/>` +
    nodes
      .map(
        ({ x, y }, i) =>
          circle(x, y, i === top ? 10 : 5, black) +
          circle(x, y, i === top ? 7 : 3, i === top ? acid : cream) +
          (c.wrapShowValues === false
            ? ''
            : type(
                x,
                y - 15,
                compact(months[i].value),
                11,
                i === top ? acid : cream,
                34,
                700,
                'middle',
                mono
              )) +
          type(x, 215, months[i].name, 12, i === top ? acid : cream, 35, 700, 'middle', mono)
      )
      .join('')
  )
})

const summary = cover([768, 250], (s, id, data) => {
  const {
    c,
    colors: [acid, pink, violet],
    login,
    days,
    total,
    active,
    say,
  } = s
  const url = data.user?.avatar_url
  const show = c.wrapAvatar !== false && url
  const hiddenRows = Array.isArray(c.wrapHiddenRows) ? (c.wrapHiddenRows as string[]) : []
  const rowMap = new Map<string, readonly [string, string, string]>([
    [
      'contributions',
      [
        'contributions',
        say('Contributions', 'Contribuições'),
        days.length ? s.grouped(total) : '—',
      ],
    ],
    [
      'active',
      ['active', say('Active days', 'Dias ativos'), days.length ? s.grouped(active) : '—'],
    ],
    ['language', ['language', say('Top language', 'Linguagem líder'), s.languages[0]?.[0] || '—']],
    ['project', ['project', say('Top project', 'Projeto líder'), s.project?.name || '—']],
    ['stars', ['stars', say('Stars', 'Estrelas'), s.grouped(s.stars)]],
  ])
  const defaultRowOrder = ['contributions', 'active', 'language', 'project', 'stars']
  const rawRowOrder = Array.isArray(c.wrapRowOrder) ? (c.wrapRowOrder as string[]) : defaultRowOrder
  const orderedRowIds = [
    ...rawRowOrder.filter((k) => rowMap.has(k)),
    ...defaultRowOrder.filter((k) => !rawRowOrder.includes(k)),
  ]
  const rows = orderedRowIds.filter((k) => !hiddenRows.includes(k)).map((k) => rowMap.get(k)!)
  return (
    rect(0, 0, 768, 250, cream) +
    rect(0, 0, 270, 250, black) +
    flower(132, 130, 137, pink, black, 16) +
    disc(132, 130, 101, acid, black, violet) +
    (show
      ? `<defs><clipPath id="${id}_photo"><circle cx="132" cy="130" r="67"/></clipPath></defs>${avatarImage(url, 65, 63, 134, 134, id + '_photo')}`
      : circle(132, 130, 59, acid) +
        type(132, 145, login.slice(0, 2).toUpperCase(), 43, black, 85, 900, 'middle')) +
    type(292, 48, String(c.wrapTitle || '@' + login), 37, black, 446, 900) +
    (c.wrapShowRange === false ? '' : cap(294, 73, s.range, black, 444)) +
    rows
      .map(
        ([, key, v], i) =>
          type(294, 104 + i * 28, key, 16, black, 158, 600) +
          type(747, 104 + i * 28, v, 19, black, 264, 900, 'end')
      )
      .join('') +
    rect(270, 228, 498, 22, acid) +
    cap(294, 244, String(c.wrapNote || 'GitHub Wrapped'), black, 436)
  )
})
const tracks = [
  [
    WIDGET_IDS.WRAPPED_INTRO,
    'Year in Code',
    'Your contributions as a 52-band record sleeve.',
    AudioLines,
    768,
    190,
    intro,
  ],
  [
    WIDGET_IDS.WRAPPED_TOP_LANGUAGES,
    'Stack Charts',
    'Top languages by repository count or stars.',
    Layers,
    476,
    340,
    languages,
  ],
  [
    WIDGET_IDS.WRAPPED_RECEIPT,
    'Receiptify',
    'Activity or project totals on a thermal receipt.',
    Receipt,
    276,
    340,
    receipt,
  ],
  [
    WIDGET_IDS.WRAPPED_TOTAL_COMMITS,
    'On Repeat',
    'Compare 30-day totals or reveal your busiest weekday.',
    ChartNoAxesCombined,
    768,
    210,
    rhythm,
  ],
  [
    WIDGET_IDS.WRAPPED_PERSONA,
    'Coding Club',
    'Your coding pattern and peak day or month.',
    Music2,
    376,
    250,
    persona,
  ],
  [
    WIDGET_IDS.WRAPPED_TOP_REPO,
    'Project Spotlight',
    'A featured project and its share of your stars.',
    Disc3,
    376,
    250,
    project,
  ],
  [
    WIDGET_IDS.WRAPPED_ERAS,
    'Monthly Replay',
    'Track your peak month by contributions or active days.',
    AudioLines,
    768,
    244,
    eras,
  ],
  [
    WIDGET_IDS.WRAPPED_SUMMARY,
    'Share Card',
    'Profile portrait and five highlights to share.',
    LayoutGrid,
    768,
    250,
    summary,
  ],
] as const
export const wrappedMeta: ThemePackMeta = {
  id: 'wrapped',
  category: WIDGET_CATEGORIES.WRAPPED,
  label: 'GitHub Wrapped',
  tagline: 'Your year in code in eight tracks.',
  swatch: { background: black, foreground: '#d3ff35', accent: '#ff99ce', fontFamily: sans },
  icon: AudioLines,
  entries: tracks.map(([id, name, desc, icon, width, height]) => ({
    id,
    name,
    desc,
    icon,
    defaultSize: { width, height },
  })),
}
export const wrappedRenderers: ThemeRendererMap = Object.fromEntries(
  tracks.map(([id, , , , , , render]) => [id, render])
)
