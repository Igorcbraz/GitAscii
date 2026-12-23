import { Car, Flag, Gauge, Timer } from 'lucide-react'

import { WIDGET_CATEGORIES, WIDGET_IDS } from '@/constants/widgetIds'
import type { GlobalStyles, NormalizedGitHubData, WidgetInstance } from '@/engine/types'

import { label, panel } from '../shared/panel'
import { avatarImage, compact, hash, motionCss, scopeId, sizeOf, txt } from '../shared/svg'
import { teamFor } from '../shared/teams'
import { getThemeMetrics, languageColor } from '../shared/themeMetrics'
import type { ThemePackMeta, ThemeRendererMap } from '../types'

const TV_SANS = "'Arial Narrow', 'Inter Tight', 'Helvetica Neue', Arial, sans-serif"
const MONO = "'JetBrains Mono', 'Consolas', monospace"

/* -------------------------------------------------------------------------- */
/* 1. F1_START_LIGHTS — Overhead Carbon Gantry 5-Pod Start Lights             */
/* -------------------------------------------------------------------------- */
function renderStartLights(
  widget: WidgetInstance,
  data: NormalizedGitHubData,
  _globalStyles: GlobalStyles,
  forceStatic?: boolean
): string {
  const id = scopeId(widget, 'f1_lights')
  const { w, h } = sizeOf(widget, { width: 768, height: 112 })
  const m = getThemeMetrics(data)

  const [team, defaultColor] = teamFor(widget.config, true)
  const cfg = widget.config ?? {}
  const color = String(cfg.accentColor || '').trim() || defaultColor
  const bg = String(cfg.backgroundColor || '').trim() || '#0a0a0d'
  const controlLabel = String(cfg.f1ControlLabel ?? '').trim() || 'RACE CONTROL'
  const trackStatus = String(cfg.f1TrackStatus ?? '').trim() || 'TRACK CLEAR'
  const showStreak = cfg.f1ShowStreak !== false
  const showStatus = cfg.f1ShowStatus !== false
  const showFooter = cfg.f1ShowFooter !== false
  const css = motionCss(
    `
    #${id} .pod-1 { animation: ${id}_p1 6s linear infinite; }
    #${id} .pod-2 { animation: ${id}_p2 6s linear infinite; }
    #${id} .pod-3 { animation: ${id}_p3 6s linear infinite; }
    #${id} .pod-4 { animation: ${id}_p4 6s linear infinite; }
    #${id} .pod-5 { animation: ${id}_p5 6s linear infinite; }
    @keyframes ${id}_p1 { 0%,8% { fill:#2a0b0b; } 10%,72% { fill:#ff1e1e; } 74%,100% { fill:#2a0b0b; } }
    @keyframes ${id}_p2 { 0%,20% { fill:#2a0b0b; } 22%,72% { fill:#ff1e1e; } 74%,100% { fill:#2a0b0b; } }
    @keyframes ${id}_p3 { 0%,32% { fill:#2a0b0b; } 34%,72% { fill:#ff1e1e; } 74%,100% { fill:#2a0b0b; } }
    @keyframes ${id}_p4 { 0%,44% { fill:#2a0b0b; } 46%,72% { fill:#ff1e1e; } 74%,100% { fill:#2a0b0b; } }
    @keyframes ${id}_p5 { 0%,56% { fill:#2a0b0b; } 58%,72% { fill:#ff1e1e; } 74%,100% { fill:#2a0b0b; } }
    `,
    forceStatic || cfg.f1Motion === false
  )

  return `<svg id="${id}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
  <style>${css}</style>
  <rect x="0" y="0" width="${w}" height="${h}" fill="${bg}"/>
  <svg x="0" y="0" width="${w}" height="${h}" viewBox="0 0 768 112" preserveAspectRatio="xMidYMid meet">
    <defs>
      <linearGradient id="${id}_alloy" x2="0" y2="1"><stop stop-color="#adb1b3"/><stop offset=".12" stop-color="#41454a"/><stop offset=".56" stop-color="#191b1f"/><stop offset="1" stop-color="#494c50"/></linearGradient>
      <radialGradient id="${id}_glass" cx=".38" cy=".26" r=".75"><stop stop-color="#fff" stop-opacity=".19"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-opacity=".14"/><stop offset="1" stop-opacity=".78"/></radialGradient>
      <pattern id="${id}_diodes" width="3.2" height="2.8" patternUnits="userSpaceOnUse"><path d="M.7 .6h1.3v1.1H.7Z" fill="#ffb0a1" opacity=".42"/></pattern>
      <pattern id="${id}_truss" width="40" height="15" patternUnits="userSpaceOnUse"><path d="M0 14L20 2l20 12" stroke="#5a5c60" stroke-width="2.5" fill="none"/></pattern>
    </defs>
    <path d="M0 3H768M0 16H768" stroke="url(#${id}_alloy)" stroke-width="4"/>
    <rect y="3" width="768" height="14" fill="url(#${id}_truss)"/>
    ${Array.from({ length: 5 }, (_, i) => {
      const lit = forceStatic && i < m.currentStreak ? '#ff3431' : '#371315'
      return `<g transform="translate(${205 + i * 75} 6)">
      <path d="M13 0v7h28V0" fill="none" stroke="#95989a" stroke-width="3"/>
      <path d="M7 6h42l5 6v66l-5 4H6l-5-4V12Z" fill="url(#${id}_alloy)" stroke="#64696e"/>
      <path d="M8 10h38l4 4v60l-4 4H8l-4-4V14Z" fill="#151619"/>
      ${[28, 61].map((y) => `<g><circle cx="27" cy="${y}" r="15" fill="#050608" stroke="#45464a"/><circle cx="27" cy="${y}" r="12" class="pod-${i + 1}" fill="${lit}"/><circle cx="27" cy="${y}" r="12" fill="url(#${id}_diodes)"/><circle cx="27" cy="${y}" r="13" fill="url(#${id}_glass)"/><path d="M10 ${y - 1}q2-26 34-16l-3 9q-18-8-31 7Z" fill="#202327" stroke="#484b4f" stroke-width=".8"/></g>`).join('')}
      ${[9, 45].flatMap((x) => [12, 75].map((y) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#83858a"/>`)).join('')}</g>`
    }).join('')}
    <!-- Left / Right Broadcast Tags -->
    <text x="20" y="52" font-family="${TV_SANS}" font-size="11" font-weight="800" font-style="italic" letter-spacing="1.2" fill="${color}">${txt(controlLabel.toUpperCase(), 20)}</text>
    ${cfg.f1ShowTeam === false ? '' : `<text x="20" y="70" font-family="${TV_SANS}" font-size="16" font-weight="900" font-style="italic" fill="#ffffff">${txt(team.toUpperCase(), 18)}</text>`}
    ${showStreak ? `<text x="748" y="52" text-anchor="end" font-family="${MONO}" font-size="10" fill="#a1a1aa">STREAK ${m.currentStreak} DAYS</text>` : ''}
    ${showStatus ? `<text x="748" y="70" text-anchor="end" font-family="${MONO}" font-size="11" font-weight="bold" fill="#00d26a">${txt(trackStatus.toUpperCase(), 18)}</text>` : ''}
    ${showFooter ? `<text x="384" y="100" text-anchor="middle" font-family="${TV_SANS}" font-size="10.5" font-weight="800" font-style="italic" letter-spacing="2.2" fill="#d4d4d8" textLength="410" lengthAdjust="spacingAndGlyphs">${txt(cfg.f1RaceCall || "IT'S LIGHTS OUT AND AWAY WE GO", 52)} — @${txt(m.login.toUpperCase(), 20)}</text>` : ''}
  </svg>
</svg>`
}

/* -------------------------------------------------------------------------- */
/* 2. F1_TIMING_TOWER — Authentic Broadcast Leaderboard (Top Repos by Stars)  */
/* -------------------------------------------------------------------------- */

const renderTimingTower = panel(
  268,
  420,
  (w) => String(w.config?.backgroundColor || '').trim() || '#101018',
  (m, _id, widget) => {
    const cfg = widget.config ?? {}
    const [team, defaultColor] = teamFor(cfg, true)
    const color = String(cfg.accentColor || '').trim() || defaultColor
    const forks = cfg.classification === 'forks'
    const metric = forks ? 'forks_count' : 'stargazers_count'
    const unit = forks ? ' F' : ' ★'
    const maxEntries = Math.max(3, Math.min(8, Number(cfg.f1MaxEntries) || 8))
    const entries = [...m.topRepos].sort((a, b) => b[metric] - a[metric]).slice(0, maxEntries)
    const leader = entries[0]?.[metric] || 0
    const scores = m.weekly
    const peak = Math.max(1, ...scores)
    const showGapHeader = cfg.f1ShowGapHeader !== false
    const showLang = cfg.f1ShowLanguage !== false
    const showPace = cfg.f1ShowPace !== false
    const showFooter = cfg.f1ShowFooter !== false
    return `<path d="M0 0H256L268 12V44H0Z" fill="#242430"/>
 <path d="M0 2H254L266 14" stroke="${color}" stroke-width="4" fill="none"/>
 ${cfg.f1ShowTeam === false ? '' : label(10, 30, cfg.f1TowerTitle || team.toUpperCase(), 14, 'white', 'Arial Black', 'start', 700, 20)}
 ${showGapHeader ? label(254, 28, forks ? 'FORK GAP' : 'STAR GAP', 12, '#d6d6df', MONO, 'end') : ''}
 ${entries
   .map(
     (r, i) => `<g transform="translate(0 ${48 + i * 35})">
 <rect width="268" height="33" fill="${i % 2 ? '#1d1d27' : '#17171f'}"/>
 <rect x="5" y="4" width="25" height="25" fill="${i ? '#303040' : '#8824bf'}"/>
 ${label(17, 21, i + 1, 14, 'white', 'Arial', 'middle')}
 ${showLang ? `<rect x="35" y="5" width="4" height="23" fill="${languageColor(r.language || '')}"/>` : ''}
 ${label(showLang ? 46 : 38, showLang ? 15 : 21, r.name, 13, 'white', 'Arial', 'start', 700, 15)}
 ${showLang ? label(46, 28, r.language || '—', 11, '#bebec8', MONO, 'start', 400, 15) : ''}
 ${label(257, 21, i ? '−' + compact(leader - r[metric]) + unit : compact(leader) + unit, 13, i ? '#e7e7f2' : '#e5a8ff', MONO, 'end')}</g>`
   )
   .join('')}
 ${
   showPace
     ? `<path d="M8 340H260" stroke="#50505f"/>
 ${label(9, 362, 'PACE / 12 WEEKS', 12, '#ddddea', MONO)}
 ${scores.map((v, i) => `<rect x="${10 + i * 21}" y="${408 - (36 * v) / peak}" width="16" height="${Math.max(1, (36 * v) / peak)}" fill="${v === peak ? '#c555ff' : '#21d7a1'}"/>`).join('')}`
     : ''
 }
 ${
   entries.length <= 4
     ? `<g transform="translate(10 213)">
 <path d="M0 0H248" stroke="#535360"/>
 ${label(0, 21, 'PIT WALL  /  ACTIVITY', 12, '#b9bbca', MONO)}
 ${['Active days', 'Best streak', 'Last 30 days'].map((v, i) => label(0, 45 + 20 * i, v, 13, '#fff', 'Arial', 'start', 400) + label(245, 45 + 20 * i, [m.activeDays, m.longestStreak, compact(m.last30Contributions)][i], 14, '#fff', MONO, 'end')).join('')}</g>`
     : ''
 }
 ${showFooter && entries.length < 7 ? label(12, 320, m.totalPRs + ' PR   /   ' + m.totalReviews + ' REVIEWS', 13, '#96ffe7', MONO) : ''}`
  }
)

/* -------------------------------------------------------------------------- */
/* 3. F1_DRIVER_CARD — Broadcast Lower-Third Driver Graphic                   */
/* -------------------------------------------------------------------------- */
function renderDriverCard(
  widget: WidgetInstance,
  data: NormalizedGitHubData,
  _globalStyles: GlobalStyles
): string {
  const id = scopeId(widget, 'f1_driver')
  const { w, h } = sizeOf(widget, { width: 484, height: 185 })
  const m = getThemeMetrics(data)

  const cfg = widget.config ?? {}
  const [teamName, defaultTeamColor] = teamFor(cfg, true)
  const teamColor = String(cfg.accentColor || '').trim() || defaultTeamColor
  const bg = String(cfg.backgroundColor || '').trim() || '#0c0c10'
  const driver = String(cfg.f1DriverName ?? '').trim() || m.name
  const badgeText = String(cfg.f1BadgeText ?? '').trim() || 'PIT WALL'
  const num =
    Number(cfg.raceNumber) >= 1 && Number(cfg.raceNumber) <= 99
      ? Math.trunc(Number(cfg.raceNumber))
      : (hash(m.login) % 98) + 1
  const showAvatar = cfg.f1ShowAvatar !== false
  const showWatermark = cfg.f1ShowWatermark !== false
  const showStats = cfg.f1ShowStats !== false
  const showFooter = cfg.f1ShowFooter !== false
  const hiddenStats = Array.isArray(cfg.f1HiddenStats) ? (cfg.f1HiddenStats as string[]) : []
  const statMap = new Map([
    [
      'contributions',
      {
        id: 'contributions',
        label: 'CONTRIBUTIONS',
        val: compact(m.totalContributions),
        color: '#ffffff',
      },
    ],
    ['stars', { id: 'stars', label: 'STARS', val: compact(m.totalStars), color: '#ffd600' }],
    ['number', { id: 'number', label: 'NO.', val: `#${num}`, color: teamColor }],
  ])
  const defaultStatOrder = ['contributions', 'stars', 'number']
  const rawStatOrder = Array.isArray(cfg.f1StatOrder)
    ? (cfg.f1StatOrder as string[])
    : defaultStatOrder
  const orderedStatIds = [
    ...rawStatOrder.filter((k) => statMap.has(k)),
    ...defaultStatOrder.filter((k) => !rawStatOrder.includes(k)),
  ]
  const colPositions = [152, 268, 378]
  const statCols = orderedStatIds
    .filter((idKey) => !hiddenStats.includes(idKey))
    .map((idKey, idx) => ({ ...statMap.get(idKey)!, x: colPositions[idx] ?? 152 + idx * 114 }))

  return `<svg id="${id}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="${id}_av"><polygon points="24,18 134,18 118,166 8,166"/></clipPath>
  </defs>
  <rect x="0" y="0" width="${w}" height="${h}" fill="${bg}"/>
  <svg x="0" y="0" width="${w}" height="${h}" viewBox="0 0 484 185" preserveAspectRatio="xMidYMid meet">
    <!-- Diagonal TV Broadcast Backdrop -->
    <polygon points="0,0 472,0 484,12 484,185 0,185" fill="#13131a"/>
    <path d="M0,4 L468,4 L480,16 L480,185" fill="none" stroke="${teamColor}" stroke-width="3.5"/>

    <path d="M0 0H146L122 185H0Z" fill="${teamColor}" opacity=".2"/>
    <path d="M364 4H466L480 18V36H348Z" fill="${teamColor}"/>
    ${label(417, 26, badgeText.toUpperCase(), 13, '#0c0c10', MONO, 'middle', 700, 12)}
    <!-- Giant Watermark Driver Number -->
    ${showWatermark ? `<text x="464" y="138" text-anchor="end" font-family="${TV_SANS}" font-size="112" font-weight="900" font-style="italic" fill="${teamColor}" opacity="0.06">${num}</text>` : ''}

    <!-- Slanted Driver Portrait -->
    <polygon points="24,18 134,18 118,166 8,166" fill="#1c1c26" stroke="${teamColor}" stroke-width="2"/>
    ${
      showAvatar && m.avatarUrl
        ? avatarImage(m.avatarUrl, 8, 18, 126, 148, `${id}_av`)
        : `<text x="72" y="108" text-anchor="middle" font-family="${TV_SANS}" font-size="44" font-weight="900" font-style="italic" fill="${teamColor}">${num}</text>`
    }

    <!-- Driver Identity -->
    <rect x="152" y="24" width="6" height="44" fill="${teamColor}"/>
    ${cfg.f1ShowTeam === false ? '' : `<text x="168" y="35" font-family="${TV_SANS}" font-size="13" font-weight="700" letter-spacing="1.5" fill="#a1a1aa">${txt(teamName.toUpperCase(), 16)}</text>`}
    <text x="168" y="${cfg.f1ShowTeam === false ? 56 : 70}" font-family="${TV_SANS}" font-size="24" font-weight="900" font-style="italic" fill="#ffffff" ${Array.from(driver).length > 17 ? 'textLength="270" lengthAdjust="spacingAndGlyphs"' : ''}>${txt(driver.toUpperCase(), 28)}</text>

    <!-- Broadcast Stat Strip -->
    ${
      showStats && statCols.length > 0
        ? `<line x1="152" y1="90" x2="458" y2="90" stroke="#272733" stroke-width="1"/>
    ${statCols
      .map(
        (s) =>
          `<text x="${s.x}" y="114" font-family="${MONO}" font-size="11" fill="#c3c3ce">${s.label}</text>
    <text x="${s.x}" y="138" font-family="${TV_SANS}" font-size="24" font-weight="900" font-style="italic" fill="${s.color}">${s.val}</text>`
      )
      .join('')}`
        : ''
    }

    ${showFooter ? `<text x="152" y="166" font-family="${MONO}" font-size="10" fill="#b8c0cf">SUPER LICENCE · @${txt(m.login, 18)} · ${m.publicRepos} ENTRIES</text>` : ''}
  </svg>
</svg>`
}

/* -------------------------------------------------------------------------- */
/* 4. F1_TELEMETRY — Circuit Track Map (S1/S2/S3) + Steering Wheel Telemetry  */
/* -------------------------------------------------------------------------- */
function renderCircuitTelemetry(
  widget: WidgetInstance,
  data: NormalizedGitHubData,
  _globalStyles: GlobalStyles
): string {
  const id = scopeId(widget, 'f1_circuit')
  const { w, h } = sizeOf(widget, { width: 484, height: 220 })
  const m = getThemeMetrics(data)

  const cfg = widget.config ?? {}
  const [team, defaultColor] = teamFor(cfg, true)
  const color = String(cfg.accentColor || '').trim() || defaultColor
  const bg = String(cfg.backgroundColor || '').trim() || '#0c0c10'
  const span = cfg.sectorWindow === '3w' ? 1 : 4
  const weeks = m.weekly.slice(-3 * span)
  const s1 = weeks.slice(0, span).reduce((a, b) => a + b, 0)
  const s2 = weeks.slice(span, span * 2).reduce((a, b) => a + b, 0)
  const s3 = weeks.slice(span * 2).reduce((a, b) => a + b, 0)
  const best = Math.max(s1, s2, s3, 1)
  const sectorColor = (v: number) =>
    v === best && v > 0 ? '#a020f0' : v > 0 ? '#00d26a' : '#ffd600'
  const total = s1 + s2 + s3
  const showDrs = cfg.f1ShowDrs !== false
  const showRpm = cfg.f1ShowRpm !== false
  const showSectors = cfg.f1ShowSectors !== false
  const showTrackLabel = cfg.f1ShowTrackLabel !== false

  return `<svg id="${id}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="0" width="${w}" height="${h}" fill="${bg}"/>
  <svg x="0" y="0" width="${w}" height="${h}" viewBox="0 0 484 220" preserveAspectRatio="xMidYMid meet">
    <rect x="2" y="2" width="480" height="216" fill="#121218" stroke="${color}" stroke-width="1.5"/>
    <text x="16" y="24" font-family="${TV_SANS}" font-size="12" font-weight="900" font-style="italic" letter-spacing="1.5" fill="#ffffff">${cfg.f1ShowTeam === false ? '' : txt(team.toUpperCase(), 18) + ' // '}${txt(cfg.f1TelemetryTitle || 'SECTOR TELEMETRY', 22)}</text>
    ${showDrs ? `<rect x="378" y="10" width="90" height="18" rx="2" fill="${m.currentStreak > 0 ? '#00d26a' : '#3f3f46'}"/><text x="423" y="22.5" text-anchor="middle" font-family="${MONO}" font-size="9.5" font-weight="bold" fill="#09090b">${m.currentStreak > 0 ? 'DRS ACTIVE' : 'DRS CLOSED'}</text>` : ''}

    <!-- Left: Vector Grand Prix Circuit divided into S1 / S2 / S3 -->
    <g transform="translate(24, 42)">
      <!-- Track Outer Kerb Shadow -->
      <path d="M22,126 L160,126 C195,126 210,104 198,84 L168,46 C158,32 178,16 196,24 L218,36 C236,46 232,12 204,8 L74,8 C42,8 26,32 42,54 L72,82 C82,94 64,108 42,102 L18,96 C4,94 2,126 22,126 Z" fill="none" stroke="#272733" stroke-width="11" stroke-linejoin="round"/>
      <!-- Sector 1 -->
      <path d="M22,126 L160,126 C195,126 210,104 198,84" fill="none" stroke="${sectorColor(s1)}" stroke-width="5" stroke-linecap="round"/>
      <!-- Sector 2 -->
      <path d="M198,84 L168,46 C158,32 178,16 196,24 L218,36 C236,46 232,12 204,8 L110,8" fill="none" stroke="${sectorColor(s2)}" stroke-width="5" stroke-linecap="round"/>
      <!-- Sector 3 -->
      <path d="M110,8 L74,8 C42,8 26,32 42,54 L72,82 C82,94 64,108 42,102 L18,96 C4,94 2,126 22,126" fill="none" stroke="${sectorColor(s3)}" stroke-width="5" stroke-linecap="round"/>
      <!-- Start/Finish Line -->
      <line x1="92" y1="118" x2="92" y2="134" stroke="#ffffff" stroke-width="3"/>
      ${showTrackLabel ? `<text x="92" y="150" text-anchor="middle" font-family="${MONO}" font-size="10" fill="#a1a1aa">${span * 3} WEEKS / CONTRIBUTIONS</text>` : ''}
    </g>

    <!-- Right: Steering Wheel LCD Readout -->
    <g transform="translate(284, 42)">
      <rect x="0" y="0" width="184" height="160" rx="8" fill="#09090d" stroke="#32323e" stroke-width="1.5"/>
      <!-- RPM Shift LEDs -->
      ${
        showRpm
          ? Array.from({ length: 12 }, (_, i) => {
              const clr = i < 4 ? '#00d26a' : i < 8 ? '#e10600' : '#a020f0'
              const on = i < Math.round((s3 / best) * 12)
              return `<circle cx="${16 + i * 13.8}" cy="16" r="4" fill="${on ? clr : '#1e1e26'}"/>`
            }).join('')
          : ''
      }

      <text x="92" y="${showSectors ? 68 : 88}" text-anchor="middle" font-family="${TV_SANS}" font-size="36" font-weight="900" font-style="italic" fill="#ffffff">${compact(total)}</text>
      <text x="92" y="${showSectors ? 86 : 108}" text-anchor="middle" font-family="${MONO}" font-size="9" fill="#a1a1aa">CONTRIBUTIONS · ${span * 3} WEEKS</text>

      ${
        showSectors
          ? `<!-- Sector Split Pills -->
      <rect x="12" y="98" width="50" height="46" rx="3" fill="#16161f"/>
      <rect x="12" y="98" width="50" height="4" fill="${sectorColor(s1)}"/>
      <text x="37" y="116" text-anchor="middle" font-family="${MONO}" font-size="9" fill="#a1a1aa">S1</text>
      <text x="37" y="135" text-anchor="middle" font-family="${MONO}" font-size="12" font-weight="bold" fill="#ffffff">${s1}</text>

      <rect x="67" y="98" width="50" height="46" rx="3" fill="#16161f"/>
      <rect x="67" y="98" width="50" height="4" fill="${sectorColor(s2)}"/>
      <text x="92" y="116" text-anchor="middle" font-family="${MONO}" font-size="9" fill="#a1a1aa">S2</text>
      <text x="92" y="135" text-anchor="middle" font-family="${MONO}" font-size="12" font-weight="bold" fill="#ffffff">${s2}</text>

      <rect x="122" y="98" width="50" height="46" rx="3" fill="#16161f"/>
      <rect x="122" y="98" width="50" height="4" fill="${sectorColor(s3)}"/>
      <text x="147" y="116" text-anchor="middle" font-family="${MONO}" font-size="9" fill="#a1a1aa">S3</text>
      <text x="147" y="135" text-anchor="middle" font-family="${MONO}" font-size="12" font-weight="bold" fill="#ffffff">${s3}</text>`
          : ''
      }
    </g>
  </svg>
</svg>`
}

export const f1Meta: ThemePackMeta = {
  id: 'f1',
  category: WIDGET_CATEGORIES.F1,
  label: 'F1 Pit Wall',
  tagline:
    'Select a constructor. Compare repos by stars and track contributions across three four-week sectors.',
  swatch: {
    background: '#0e0e12',
    foreground: '#ffffff',
    accent: '#E10600',
    fontFamily: TV_SANS,
  },
  icon: Flag,
  entries: [
    {
      id: WIDGET_IDS.F1_START_LIGHTS,
      name: 'Start Lights',
      desc: 'Overhead carbon race-start gantry with animated 1-to-5 red LED sequence and lights-out trigger.',
      icon: Flag,
      defaultSize: { width: 768, height: 112 },
      badge: { text: 'Lights Out', type: 'highlight' },
    },
    {
      id: WIDGET_IDS.F1_TIMING_TOWER,
      name: 'Timing Tower',
      desc: 'Star gaps to your leading repository and twelve weeks of contribution pace.',
      icon: Timer,
      defaultSize: { width: 268, height: 420 },
      badge: { text: 'Live', type: 'popular' },
    },
    {
      id: WIDGET_IDS.F1_DRIVER_CARD,
      name: 'Driver Card',
      desc: 'Diagonal broadcast driver card with racing number, constructor bar, avatar, and career stats.',
      icon: Car,
      defaultSize: { width: 484, height: 185 },
    },
    {
      id: WIDGET_IDS.F1_TELEMETRY,
      name: 'Sector Telemetry',
      desc: 'Grand Prix track divided into purple/green/yellow S1-S3 sectors plus RPM LED steering display.',
      icon: Gauge,
      defaultSize: { width: 484, height: 220 },
    },
  ],
}

export const f1Renderers: ThemeRendererMap = {
  [WIDGET_IDS.F1_START_LIGHTS]: renderStartLights,
  [WIDGET_IDS.F1_TIMING_TOWER]: renderTimingTower,
  [WIDGET_IDS.F1_DRIVER_CARD]: renderDriverCard,
  [WIDGET_IDS.F1_TELEMETRY]: renderCircuitTelemetry,
  // Legacy IDs kept mapped for resilience
  [WIDGET_IDS.F1_TYRE_STRATEGY]: renderCircuitTelemetry,
  [WIDGET_IDS.F1_TEAM_RADIO]: renderDriverCard,
  [WIDGET_IDS.F1_STANDINGS]: renderTimingTower,
}
