import type { GlobalStyles, NormalizedGitHubData, WidgetInstance } from '@/engine/types'

import { outlinedLine } from '../shared/displayType'
import graduate from '../shared/graduateGlyphs.json'
import { escapeXml, hash, motionCss, scopeId, sizeOf, txt } from '../shared/svg'
import { teamFor } from '../shared/teams'
import { getThemeMetrics } from '../shared/themeMetrics'

const PALETTE = {
  navyDeep: '#060F1E',
  navy: '#0B1D36',
} as const

const FONT_VARSITY = "'Impact', 'Arial Black', 'Franklin Gothic Heavy', system-ui, sans-serif"

const FONT_LED = "'JetBrains Mono', 'Consolas', 'Courier New', monospace"

// Cut twill numerals on a 40 × 64 grid. Keeping the counters in the
// same path makes the inner and outer stitching follow the same contours.
const digits = [
  'M8 0H32L40 8V56L32 64H8L0 56V8ZM14 12V52H26V12Z',
  'M6 10L19 0H29V52H38V64H3V52H14V17L6 21Z',
  'M0 8L8 0H32L40 8V29L14 46V52H27V46H40V64H0V40L26 23V12H14V21H0Z',
  'M0 8L8 0H32L40 8V26L34 32L40 38V56L32 64H8L0 56V44H14V52H26V38H13V26H26V12H14V20H0Z',
  'M17 0H35V37H40V49H35V64H22V49H0V36ZM22 16L12 37H22Z',
  'M0 0H39V12H14V24H32L40 32V56L32 64H8L0 56V45H14V52H26V36H0Z',
  'M0 8L8 0H32L40 8V18H26V12H14V25H32L40 33V56L32 64H8L0 56ZM14 37V52H26V37Z',
  'M0 0H40V13L21 64H6L25 12H13V21H0Z',
  'M8 0H32L40 8V25L34 32L40 39V56L32 64H8L0 56V39L6 32L0 25V8ZM14 12V26H26V12ZM14 38V52H26V38Z',
  'M8 0H32L40 8V56L32 64H8L0 56V46H14V52H26V39H8L0 31V8ZM14 12V27H26V12Z',
]

function sewnNumber(value: string, trim: string, id: string) {
  const width = value.length * 48 - 8
  const sx = Math.min(1.22, 101 / width)
  const sy = Math.min(1.34, sx * 1.46)
  const cut = Array.from(
    value,
    (ch, i) =>
      `<path transform="translate(${i * 48} 0)" d="${digits[Number(ch)] ?? 'M2 26H38V38H2Z'}"/>`
  ).join('')
  return `<g aria-label="${txt(value)}" transform="translate(${125 - (width * sx) / 2} ${194 - 32 * sy}) scale(${sx} ${sy})" fill-rule="evenodd" stroke-linejoin="round">
 <g fill="none" stroke="${trim}" stroke-width="6">${cut}</g>
 <g fill="url(#${id}_twill)" stroke="#0a0e20" stroke-width="3" paint-order="stroke">${cut}</g>
 ${value.length <= 3 ? `<g fill="none" stroke="#647089" stroke-width=".65" stroke-dasharray="1 1.4">${cut}</g>` : ''}</g>`
}

function jerseyNumberOf(login: string): number {
  return (hash(login || 'developer') % 99) + 1
}

export function renderJersey(
  widget: WidgetInstance,
  data: NormalizedGitHubData,
  _globalStyles: GlobalStyles,
  forceStatic?: boolean
): string {
  const id = scopeId(widget, 'nba_jersey')
  const { w, h } = sizeOf(widget, { width: 250, height: 310 })
  const m = getThemeMetrics(data)
  const [club, , defaultTeamColor, defaultTrim] = teamFor(widget.config)
  const cfg = widget.config ?? {}
  const teamColor = String(cfg.accentColor || '').trim() || defaultTeamColor
  const trim = String(cfg.secondaryColor || '').trim() || defaultTrim
  const customBg = String(cfg.backgroundColor || '').trim()
  const mode = cfg.jerseyMode ?? 'stars'
  const repo =
    mode === 'stars'
      ? (data.repos?.find((r) => r.name === cfg.jerseyRepo) ??
        [...(data.repos ?? [])]
          .filter((r) => !r.fork)
          .sort((a, b) => b.stargazers_count - a.stargazers_count)[0])
      : undefined
  const customNumber = String(cfg.jerseyNumber ?? '')
  const jerseyNo = String(
    mode === 'stars'
      ? (repo?.stargazers_count ?? '—')
      : mode === 'commits'
        ? (data.contributions?.totalCommitContributions ??
          data.activityMetrics?.totalCommits ??
          '—')
        : mode === 'repos'
          ? m.publicRepos
          : mode === 'followers'
            ? m.followers
            : /^\d{1,3}$/.test(customNumber)
              ? customNumber
              : jerseyNumberOf(m.login)
  )
  const name =
    mode === 'stars'
      ? String(cfg.jerseyName ?? '').trim() || repo?.name || '—'
      : String(cfg.jerseyName ?? '').trim() || club
  const letters = Array.from(name.toUpperCase())
  // Keep the plate inside the straight portion of the jersey, below the arm openings.
  const rows =
    letters.length <= 12
      ? [letters.join('')]
      : [
          letters.slice(0, Math.min(14, Math.ceil(letters.length / 2))).join(''),
          letters.length > 28
            ? '…' + letters.slice(-13).join('')
            : letters.slice(Math.ceil(letters.length / 2)).join(''),
        ]
  const plate = rows
    .map((row, i) => {
      const count = Array.from(row).length
      const width = Math.min(96, count * 14)
      const height = rows.length === 1 ? Math.min(25, 225 / count) : Math.min(17, 190 / count)
      const curve = rows.length === 1 ? Math.min(5, count * 0.72) : 2
      const print = outlinedLine(
        graduate,
        row,
        125,
        rows.length === 1 ? 128 : 121 + i * 17,
        height,
        width,
        curve
      )
      if (print)
        return `<g stroke-linejoin="round"><g fill="none" stroke="#101328" stroke-width="52">${print}</g><g fill="url(#${id}_twill)" stroke="url(#${id}_twill)" stroke-width="18">${print}</g></g>`
      return `<text x="125" y="${rows.length === 1 ? 131 : 123 + i * 17}" text-anchor="middle" textLength="${width}" lengthAdjust="spacingAndGlyphs" font-family="${FONT_VARSITY}" font-weight="400" letter-spacing="1" font-size="${Math.min(rows.length === 1 ? 22 : 16, 180 / count)}" fill="url(#${id}_twill)" stroke="${PALETTE.navyDeep}" stroke-width="2" paint-order="stroke" stroke-linejoin="round">${txt(row)}</text>`
    })
    .join('')
  const background = cfg.jerseyBackground !== false
  const showCourt = cfg.jerseyShowCourt !== false
  const showLogo = cfg.jerseyShowLogo !== false
  const handle = cfg.jerseyHandle === true
  const handleText = String(cfg.jerseyHandleText ?? '').trim() || '@' + m.login
  const css = motionCss(
    `
    #${id} .jsy-spot { animation: ${id}_spot 4s ease-in-out infinite; }
    @keyframes ${id}_spot {
      0%, 100% { opacity: 0.14; }
      50% { opacity: 0.24; }
    }
    `,
    forceStatic || cfg.jerseyMotion === false
  )

  const neckline = 'M101 53 C108 75 142 75 149 53'
  const armholes = 'M77 61 C81 90 75 110 55 120 M173 61 C169 90 175 110 195 120'
  const jerseyPath =
    neckline +
    ' L170 58 Q173 59 173 62 C169 90 175 110 193 119 Q195 120 195 124 L192 205 L195 277 Q195 282 190 282 Q125 286 60 282 Q55 282 55 277 L58 205 L55 124 Q55 120 57 119 C75 110 81 90 77 62 Q77 59 80 58 Z'

  return `<svg id="${id}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>${css}</style>
    <linearGradient id="${id}_locker_bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${customBg || '#060E1B'}" />
      <stop offset="65%" stop-color="${customBg || PALETTE.navy}" />
      <stop offset="100%" stop-color="${customBg || '#081426'}" />
    </linearGradient>
    <linearGradient id="${id}_twill" x2="1" y2=".2">
      <stop stop-color="#c7cfdb"/><stop offset=".23" stop-color="#fff"/><stop offset=".62" stop-color="#f4f6f9"/><stop offset=".85" stop-color="#d4dbe7"/><stop offset="1" stop-color="#fff"/>
    </linearGradient>
    <linearGradient id="${id}_cloth" x2="0" y2="1">
      <stop stop-color="#fff" stop-opacity=".13"/>
      <stop offset=".36" stop-color="#fff" stop-opacity=".02"/>
      <stop offset="1" stop-color="#070819" stop-opacity=".18"/>
    </linearGradient>
    <linearGradient id="${id}_fold" x2="1" y2="0">
      <stop stop-color="#040519" stop-opacity=".28"/>
      <stop offset=".13" stop-color="#fff" stop-opacity=".06"/>
      <stop offset=".37" stop-opacity="0"/>
      <stop offset=".8" stop-opacity=".04"/>
      <stop offset="1" stop-color="#040519" stop-opacity=".26"/>
    </linearGradient>
    <linearGradient id="${id}_drape" x2="1" y2=".07">
      <stop stop-color="#fff" stop-opacity="0"/>
      <stop offset=".38" stop-color="#fff" stop-opacity=".08"/>
      <stop offset=".62" stop-color="#08061b" stop-opacity=".17"/>
      <stop offset="1" stop-color="#08061b" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="${id}_jsy_clip">
      <path d="${jerseyPath}" />
    </clipPath>
  </defs>

  ${
    background
      ? `<rect width="${w}" height="${h}" rx="14" fill="url(#${id}_locker_bg)" />
  <rect x="0.75" y="0.75" width="${w - 1.5}" height="${h - 1.5}" rx="13.5" fill="none" stroke="#1E3A5F" stroke-width="1.5" />`
      : ''
  }

  <svg x="0" y="0" width="${w}" height="${h}" viewBox="0 0 250 310" preserveAspectRatio="xMidYMid meet">

    ${
      background
        ? `<path d="M0 0H250V310H0Z" fill="${teamColor}" opacity=".17"/>
    ${
      showCourt
        ? `<g stroke="${trim}" fill="none" opacity=".28">
     <path d="M12 12H238V298H12ZM12 155H238M78 12V78H172V12M78 298V232H172V298"/>
     <circle cx="125" cy="155" r="29"/><path d="M30 12V50A95 95 0 0 0 220 50V12M30 298V260A95 95 0 0 1 220 260V298"/>
    </g>`
        : ''
    }
    <radialGradient id="${id}_light"><stop stop-color="${trim}"/><stop offset="1" stop-color="${trim}" stop-opacity="0"/></radialGradient>
    <ellipse cx="125" cy="110" rx="160" ry="145" fill="url(#${id}_light)" class="jsy-spot" opacity=".2"/>`
        : ''
    }
    ${handle ? `<text x="125" y="31" stroke="#071021" stroke-width="3" paint-order="stroke" text-anchor="middle" font-family="${FONT_LED}" font-size="${Math.min(12, 235 / Math.max(1, handleText.length))}" font-weight="700" fill="#fff" letter-spacing="1">${txt(handleText, 26)}</text>` : ''}
    <g transform="${handle ? 'translate(-11 -19) scale(1.09)' : 'translate(-27.5 -50) scale(1.22)'}">

    <path d="${jerseyPath}" transform="translate(0 3)" fill="#040717" opacity=".24"/>
    <path d="M101 53 Q125 60 149 53 L148 73H102Z" fill="${teamColor}"/>
    <path d="M101 53 Q125 60 149 53 L148 73H102Z" fill="#070819" opacity=".53"/>
    <g clip-path="url(#${id}_jsy_clip)">
      <path d="${jerseyPath}" fill="${escapeXml(teamColor)}"/>
      <path d="${jerseyPath}" fill="url(#${id}_cloth)"/>
      <path d="${jerseyPath}" fill="url(#${id}_fold)"/>
      <g fill="url(#${id}_drape)">
        <path d="M78 52Q103 104 79 164Q87 111 62 77Z"/>
        <path d="M143 51Q150 93 171 119L184 51Z"/>
        <path d="M52 291Q82 265 83 192Q84 250 97 289Z"/>
        <path d="M149 290Q173 245 169 215Q189 264 197 290Z"/>
      </g>
      <path d="M55 274Q125 279 195 274V288H55Z" fill="#090320" opacity=".18"/>
      <path d="M55 275Q125 280 195 275" fill="none" stroke="white" stroke-opacity=".2"/>
      <g fill="none">
        <path d="${neckline} ${armholes}" stroke="#fff" stroke-width="12"/>
        <path d="${neckline} ${armholes}" stroke="${teamColor}" stroke-width="9"/>
        <path d="${neckline} ${armholes}" stroke="${trim}" stroke-width="6"/>
        <path d="M79 65L103 59M147 59L171 65" stroke="#100921" stroke-opacity=".28" stroke-width="1.2"/>
      </g>
      ${
        showLogo
          ? `<g transform="translate(120 82)">
        <rect width="10" height="18" rx="1.5" fill="#fff"/>
        <path d="M1 1H5V17H1Z" fill="#154591"/><path d="M5 1H9V17H5Z" fill="#d22a40"/>
        <path d="M4 14V5M4 11Q7 10 7 7" stroke="white" stroke-width="1.35" fill="none"/>
        <g fill="white"><circle cx="4" cy="5" r="1.45"/><circle cx="7" cy="7" r="1.25"/><circle cx="4" cy="14" r="1.45"/></g>
      </g>`
          : ''
      }
    </g>
    ${plate}
    ${sewnNumber(jerseyNo, trim, id)}
    <path d="${jerseyPath}" fill="url(#${id}_fold)" opacity=".38"/>
    </g>
  </svg>
</svg>`
}
