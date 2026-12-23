import { Disc, MessageCircle, Music, Sparkles, Sticker } from 'lucide-react'

import { WIDGET_CATEGORIES, WIDGET_IDS } from '@/constants/widgetIds'
import type { GlobalStyles, NormalizedGitHubData, WidgetInstance } from '@/engine/types'

import marks from '../shared/languageMarks.json'
import { label, panel } from '../shared/panel'
import { avatarImage, compact, escapeXml, motionCss, scopeId, sizeOf, txt } from '../shared/svg'
import { getThemeMetrics, type ThemeLanguage } from '../shared/themeMetrics'
import type { ThemePackMeta, ThemeRendererMap } from '../types'

const Y2K = {
  aquaTop: '#6AD1FF',
  aquaMid: '#1B9CFC',
  aquaDeep: '#0973D6',
  pinkTop: '#FFB3E6',
  pink: '#FF8AD4',
  pinkDeep: '#EC3898',
  lilacTop: '#E2CBFF',
  lilac: '#C69BFF',
  lilacDeep: '#8452E8',
  mint: '#5EF2C8',
  mintDeep: '#10B981',
  chromeLight: '#F5F7FA',
  chromeMid: '#9BA5B4',
  chromeSoft: '#E2E7EE',
  chromeDark: '#647082',
  polyWhite: '#F7F8FA',
  polyShade: '#E5EAF2',
  lcdTop: '#D7EEFC',
  lcdMid: '#C8E4F8',
  lcdBot: '#B2D5F0',
  lcdInk: '#14304D',
  ink: '#1F2937',
  nightBg: '#161224',
  nightMid: '#231C3A',
  nightBorder: '#3B2F63',
  ledGreen: '#39FF14',
} as const

const FONT_Y2K = "'Trebuchet MS', 'Verdana', 'Segoe UI', system-ui, sans-serif"
const FONT_MONO = "'Consolas', 'JetBrains Mono', 'Courier New', monospace"

function sparkle4(cx: number, cy: number, r: number, fill = '#FFFFFF', opacity = 1): string {
  const k = (r * 0.22).toFixed(2)
  return `<path d="M ${cx},${(cy - r).toFixed(1)} C ${(cx + Number(k)).toFixed(1)},${(cy - Number(k)).toFixed(1)} ${(cx + Number(k)).toFixed(1)},${(cy - Number(k)).toFixed(1)} ${(cx + r).toFixed(1)},${cy} C ${(cx + Number(k)).toFixed(1)},${(cy + Number(k)).toFixed(1)} ${(cx + Number(k)).toFixed(1)},${(cy + Number(k)).toFixed(1)} ${cx},${(cy + r).toFixed(1)} C ${(cx - Number(k)).toFixed(1)},${(cy + Number(k)).toFixed(1)} ${(cx - Number(k)).toFixed(1)},${(cy + Number(k)).toFixed(1)} ${(cx - r).toFixed(1)},${cy} C ${(cx - Number(k)).toFixed(1)},${(cy - Number(k)).toFixed(1)} ${(cx - Number(k)).toFixed(1)},${(cy - Number(k)).toFixed(1)} ${cx},${(cy - r).toFixed(1)} Z" fill="${fill}" opacity="${opacity}" />`
}

function renderGelPill(opts: {
  x: number
  y: number
  w: number
  h: number
  gradId: string
  shineId: string
  border: string
  label: string
  textColor?: string
  fontSize?: number
  dotColor?: string
}): string {
  const rx = opts.h / 2
  const fs = opts.fontSize || 11
  const shineH = Math.max(4, opts.h * 0.44)
  const shineInset = Math.max(5, rx * 0.55)
  const textX = opts.dotColor ? opts.x + opts.w / 2 + 5 : opts.x + opts.w / 2
  return `
    <g>
      <rect x="${opts.x}" y="${opts.y + 1.5}" width="${opts.w}" height="${opts.h}" rx="${rx}" fill="#0F172A" opacity="0.22" />
      <rect x="${opts.x}" y="${opts.y}" width="${opts.w}" height="${opts.h}" rx="${rx}" fill="url(#${opts.gradId})" stroke="${opts.border}" stroke-width="1.2" />
      <rect x="${(opts.x + shineInset).toFixed(1)}" y="${(opts.y + 2).toFixed(1)}" width="${Math.max(8, opts.w - shineInset * 2).toFixed(1)}" height="${shineH.toFixed(1)}" rx="${(shineH / 2).toFixed(1)}" fill="url(#${opts.shineId})" />
      ${opts.dotColor ? `<circle cx="${opts.x + 15}" cy="${opts.y + opts.h / 2}" r="4" fill="${opts.dotColor}" stroke="#FFFFFF" stroke-width="1" />` : ''}
      <text x="${textX}" y="${(opts.y + opts.h / 2 + fs * 0.36).toFixed(1)}" text-anchor="middle" font-family="${FONT_Y2K}" font-size="${fs}" font-weight="700" fill="${opts.textColor || '#091534'}">${opts.label}</text>
    </g>
  `
}

function initialsOf(nameOrLogin: string): string {
  const clean = (nameOrLogin || 'Y2K').replace(/[^a-zA-Z0-9 ]/g, ' ').trim()
  const parts = clean.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return escapeXml(`${parts[0][0]}${parts[1][0]}`.toUpperCase())
  return escapeXml((clean.slice(0, 2) || 'Y2').toUpperCase())
}

function renderY2kAvatar(
  id: string,
  url: string,
  cx: number,
  cy: number,
  r: number,
  label: string
): { defs: string; body: string } {
  const clipId = `${id}_av_clip`
  const orbId = `${id}_av_orb`
  const glossId = `${id}_av_gloss`
  const defs = `
    <clipPath id="${clipId}">
      <circle cx="${cx}" cy="${cy}" r="${r}" />
    </clipPath>
    <radialGradient id="${orbId}" cx="35%" cy="28%" r="72%">
      <stop offset="0%" stop-color="#BDF0FF" />
      <stop offset="48%" stop-color="${Y2K.aquaMid}" />
      <stop offset="100%" stop-color="${Y2K.lilacDeep}" />
    </radialGradient>
    <linearGradient id="${glossId}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.78" />
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
    </linearGradient>
  `
  if (url) {
    return {
      defs,
      body: `
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="#D8EEFF" />
        ${avatarImage(url, cx - r, cy - r, r * 2, r * 2, clipId)}
        <ellipse cx="${cx}" cy="${(cy - r * 0.44).toFixed(1)}" rx="${(r * 0.68).toFixed(1)}" ry="${(r * 0.36).toFixed(1)}" fill="url(#${glossId})" />
      `,
    }
  }
  return {
    defs,
    body: `
      <g clip-path="url(#${clipId})">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${orbId})" />
        <ellipse cx="${cx}" cy="${(cy + r * 0.55).toFixed(1)}" rx="${(r * 0.85).toFixed(1)}" ry="${(r * 0.42).toFixed(1)}" fill="${Y2K.pink}" opacity="0.35" />
        ${sparkle4(cx - r * 0.42, cy - r * 0.28, r * 0.18, '#FFFFFF', 0.85)}
        <text x="${cx}" y="${(cy + r * 0.25).toFixed(1)}" text-anchor="middle" font-family="${FONT_Y2K}" font-size="${Math.round(r * 0.72)}" font-weight="800" fill="#FFFFFF">${initialsOf(label)}</text>
        <ellipse cx="${cx}" cy="${(cy - r * 0.45).toFixed(1)}" rx="${(r * 0.68).toFixed(1)}" ry="${(r * 0.34).toFixed(1)}" fill="url(#${glossId})" />
      </g>
    `,
  }
}

function getFallbackLanguages(langs: ThemeLanguage[]): ThemeLanguage[] {
  if (langs.length >= 4) return langs
  const defaults: ThemeLanguage[] = [
    { name: 'TypeScript', percent: 44, color: '#3178C6' },
    { name: 'JavaScript', percent: 28, color: '#F59E0B' },
    { name: 'HTML / CSS', percent: 18, color: '#EC4899' },
    { name: 'CyberCore', percent: 10, color: '#06B6D4' },
  ]
  const out = [...langs]
  for (const d of defaults) {
    if (out.length >= 4) break
    if (!out.some((x) => x.name.toLowerCase() === d.name.toLowerCase())) out.push(d)
  }
  return out
}

/* -------------------------------------------------------------------------- */
/* 1. Y2K_GLOSSY_CARD (768 x 175)                                             */
/* -------------------------------------------------------------------------- */
function renderGlossyCard(
  widget: WidgetInstance,
  data: NormalizedGitHubData,
  _globalStyles: GlobalStyles,
  forceStatic?: boolean
): string {
  const id = scopeId(widget, 'y2k_glossy_card')
  const { w, h } = sizeOf(widget, { width: 768, height: 175 })
  const m = getThemeMetrics(data)
  const av = renderY2kAvatar(id, m.avatarUrl, 76, 106, 40, m.name || m.login)

  const cfg = widget.config ?? {}
  const heroTitle = txt(cfg.y2kTitle || `~*~ @${m.login}'s cyber space ~*~`, 38)
  const headerBar = txt(cfg.y2kHeader || 'MILLENNIUM CYBER-PORTAL // WEB 2.0 EDITION', 46)
  const moodText = txt(cfg.y2kMood || 'HYPER-CREATIVE', 18)
  const statusText = txt(cfg.y2kStatus || 'ONLINE NOW', 16)
  const showAvatar = cfg.y2kShowAvatar !== false
  const showPills = cfg.y2kShowPills !== false
  const showMeta = cfg.y2kShowMeta !== false
  const showDecor = cfg.y2kShowDecor !== false
  const subInfo = txt(
    [m.name, m.location || m.company || `est. ${m.accountCreatedYear}`].filter(Boolean).join(' • '),
    54
  )
  const bioLine = txt(
    cfg.y2kBio ||
      m.bio ||
      'welcome 2 my digital world!! building shiny future apps + pixel dreams *.*',
    53
  )

  const customAccent = String(cfg.accentColor || '').trim()
  const customBg = String(cfg.backgroundColor || '').trim()
  const css = motionCss(
    `
    #${id} .y2k-twinkle { animation: ${id}_twinkle 2.4s ease-in-out infinite; }
    #${id} .y2k-twinkle2 { animation: ${id}_twinkle 2.4s ease-in-out 1.1s infinite; }
    @keyframes ${id}_twinkle {
      0%, 100% { opacity: 0.45; }
      50% { opacity: 1; }
    }
    `,
    forceStatic || cfg.y2kMotion === false
  )

  return `<svg id="${id}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>${css}</style>
    <linearGradient id="${id}_chrome" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${Y2K.chromeLight}" />
      <stop offset="25%" stop-color="${Y2K.chromeMid}" />
      <stop offset="50%" stop-color="#FFFFFF" />
      <stop offset="78%" stop-color="${Y2K.chromeDark}" />
      <stop offset="100%" stop-color="${Y2K.chromeSoft}" />
    </linearGradient>
    <linearGradient id="${id}_card_face" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#EAF7FF" />
      <stop offset="52%" stop-color="#F6EEFF" />
      <stop offset="100%" stop-color="#E1F4FF" />
    </linearGradient>
    <linearGradient id="${id}_hdr_bar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${customAccent || '#1E88E5'}" />
      <stop offset="50%" stop-color="#8A64F7" />
      <stop offset="100%" stop-color="#FF6AC2" />
    </linearGradient>
    <linearGradient id="${id}_shine" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.88" />
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.12" />
    </linearGradient>
    <linearGradient id="${id}_aqua_gel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${Y2K.aquaTop}" />
      <stop offset="55%" stop-color="${Y2K.aquaMid}" />
      <stop offset="100%" stop-color="${Y2K.aquaDeep}" />
    </linearGradient>
    <linearGradient id="${id}_pink_gel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${Y2K.pinkTop}" />
      <stop offset="55%" stop-color="${Y2K.pink}" />
      <stop offset="100%" stop-color="${Y2K.pinkDeep}" />
    </linearGradient>
    <linearGradient id="${id}_lilac_gel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${Y2K.lilacTop}" />
      <stop offset="55%" stop-color="${Y2K.lilac}" />
      <stop offset="100%" stop-color="${Y2K.lilacDeep}" />
    </linearGradient>
    <pattern id="${id}_checker" width="12" height="12" patternUnits="userSpaceOnUse">
      <rect width="6" height="6" fill="#FFFFFF" opacity="0.34" />
      <rect x="6" y="6" width="6" height="6" fill="#FFFFFF" opacity="0.34" />
    </pattern>
    ${av.defs}
  </defs>

  <!-- Liquid Chrome Outer Bevel -->
  ${
    widget.config?.y2kTransparent
      ? ''
      : `<rect width="${w}" height="${h}" rx="18" fill="url(#${id}_chrome)" />
  <rect x="4" y="4" width="${w - 8}" height="${h - 8}" rx="15" fill="${customBg || `url(#${id}_card_face)`}" stroke="#FFFFFF" stroke-width="1.5" />`
  }

  <svg x="0" y="0" width="${w}" height="${h}" viewBox="0 0 768 175" preserveAspectRatio="xMidYMid meet">
    <!-- Subtle Y2K Orbital Rings on Card Face -->
    ${
      showDecor
        ? `<ellipse cx="645" cy="115" rx="125" ry="44" fill="none" stroke="${Y2K.aquaTop}" stroke-width="1.4" opacity="0.45" transform="rotate(-12 645 115)" />
    <ellipse cx="645" cy="115" rx="92" ry="30" fill="none" stroke="${Y2K.pink}" stroke-width="1.2" opacity="0.4" transform="rotate(-12 645 115)" />`
        : ''
    }

    <!-- Checkerboard + Sparkle Header Strip -->
    <rect x="10" y="10" width="748" height="30" rx="10" fill="url(#${id}_hdr_bar)" />
    <rect x="14" y="14" width="72" height="22" rx="6" fill="url(#${id}_checker)" />
    <rect x="650" y="14" width="60" height="22" rx="6" fill="url(#${id}_checker)" />
    <rect x="18" y="12" width="732" height="11" rx="5.5" fill="url(#${id}_shine)" opacity="0.48" />

    ${showDecor ? `<g class="y2k-twinkle">${sparkle4(102, 25, 7.5, '#FFFFFF', 0.95)}</g>` : ''}
    <text x="116" y="29.5" font-family="${FONT_Y2K}" font-size="11.5" font-weight="800" fill="#FFFFFF" letter-spacing="1">${headerBar}</text>
    ${showDecor ? `<g class="y2k-twinkle2">${sparkle4(634, 25, 7, '#FFF4B8', 0.95)}</g>` : ''}

    <!-- Glossy Window Jewel Controls -->
    <circle cx="724" cy="25" r="5.5" fill="${Y2K.aquaTop}" stroke="#FFFFFF" stroke-width="1" />
    <circle cx="738" cy="25" r="5.5" fill="${Y2K.pink}" stroke="#FFFFFF" stroke-width="1" />

    <!-- Chrome-Ringed Circular Avatar -->
    ${
      showAvatar
        ? `<circle cx="76" cy="106" r="47" fill="url(#${id}_chrome)" stroke="#7B8798" stroke-width="1.2" />
    <circle cx="76" cy="106" r="41.5" fill="#FFFFFF" />
    ${av.body}
    ${showDecor ? `<g class="y2k-twinkle">${sparkle4(120, 68, 9, Y2K.aquaMid, 0.9)}</g><g class="y2k-twinkle2">${sparkle4(32, 142, 7, Y2K.pinkDeep, 0.85)}</g>` : ''}`
        : ''
    }

    <!-- Hero Title & Bio -->
    <text x="${showAvatar ? 142 : 24}" y="72" font-family="${FONT_Y2K}" font-size="20" font-weight="800" fill="#1D3557">${heroTitle}</text>
    <text x="${showAvatar ? 143 : 25}" y="90" font-family="${FONT_Y2K}" font-size="11" font-weight="700" fill="#4c29c5">✦ ${subInfo} • Tier ${m.tier}</text>

    <!-- Frosted Glass Bio Capsule -->
    <rect x="${showAvatar ? 142 : 24}" y="98" width="${showAvatar ? (showPills ? 388 : 596) : showPills ? 506 : 714}" height="32" rx="10" fill="#FFFFFF" fill-opacity="0.78" stroke="#BDDDFC" stroke-width="1.2" />
    <text x="${showAvatar ? 154 : 36}" y="118" font-family="${FONT_Y2K}" font-size="11" fill="${Y2K.ink}">${bioLine}</text>

    <!-- Bottom Mini Metadata -->
    ${showMeta ? `<text x="${showAvatar ? 144 : 26}" y="150" font-family="${FONT_MONO}" font-size="10" font-weight="700" fill="#475569">♫ MOOD: ${moodText}  |  REPOS: ${m.publicRepos}  |  COMMITS: ${compact(m.totalContributions)}</text>` : ''}

    <!-- Right Stack: Liquid-Glass Aqua / Pink / Lilac Status Pills -->
    ${
      showPills
        ? `${renderGelPill({
            x: 552,
            y: 54,
            w: 194,
            h: 32,
            gradId: `${id}_aqua_gel`,
            shineId: `${id}_shine`,
            border: '#0B63B8',
            label: statusText,
            fontSize: 11.5,
            dotColor: Y2K.mint,
          })}
    ${renderGelPill({
      x: 552,
      y: 93,
      w: 93,
      h: 32,
      gradId: `${id}_pink_gel`,
      shineId: `${id}_shine`,
      border: '#C81E78',
      label: `${compact(m.totalStars)} ★`,
      fontSize: 11.5,
    })}
    ${renderGelPill({
      x: 653,
      y: 93,
      w: 93,
      h: 32,
      gradId: `${id}_lilac_gel`,
      shineId: `${id}_shine`,
      border: '#6636C6',
      label: `${compact(m.followers)} BFFs`,
      fontSize: 11,
    })}
    ${renderGelPill({
      x: 552,
      y: 132,
      w: 194,
      h: 27,
      gradId: `${id}_aqua_gel`,
      shineId: `${id}_shine`,
      border: '#0B63B8',
      label: `+ Add @${txt(m.login, 12)} 2 Top 8`,
      fontSize: 10.5,
    })}`
        : ''
    }
  </svg>
</svg>`
}

/* -------------------------------------------------------------------------- */
/* 2. Y2K_IPOD (256 x 390)                                                    */
/* -------------------------------------------------------------------------- */
function renderIpod(
  widget: WidgetInstance,
  data: NormalizedGitHubData,
  _globalStyles: GlobalStyles,
  forceStatic?: boolean
): string {
  const id = scopeId(widget, 'y2k_ipod')
  const { w, h } = sizeOf(widget, { width: 256, height: 390 })
  const m = getThemeMetrics(data)

  const c = widget.config
  const pt = c.ipodLocale === 'pt'
  const say = (en: string, br: string) => (pt ? br : en)
  const repos = c.ipodSort === 'recent' ? m.recentRepos : m.topRepos
  const repo = repos.find((item) => item.name === c.ipodRepo) ?? repos[0]
  const language = m.topLanguages[0]
  const activity = c.ipodScreen === 'activity'
  const languages = c.ipodScreen === 'languages'
  const trackTitle = txt(
    activity
      ? m.calendarDays
        ? compact(m.last30Contributions)
        : '—'
      : languages
        ? (language?.name ?? say('No language data', 'Sem linguagens'))
        : (repo?.name ?? say('No public projects', 'Sem projetos públicos')),
    24
  )
  const artist = txt(
    activity
      ? m.calendarDays
        ? say('Contributions in 30 days', 'Contribuições em 30 dias')
        : say('Calendar unavailable', 'Calendário indisponível')
      : languages
        ? language
          ? say('Top language', 'Linguagem principal')
          : ''
        : (repo?.language ?? ''),
    27
  )
  const album = txt(`@${m.login}`, 24)
  const repoStars = repo?.stargazers_count ?? 0
  const progress = activity
    ? m.consistency
    : languages
      ? (language?.percent ?? 0)
      : (repoStars / Math.max(1, m.totalStars)) * 100
  const scrubW = Math.round((159 * Math.min(progress, 100)) / 100)
  const finish = String(c.ipodFinish ?? 'white')
  const customAccent = String(c.accentColor || '').trim()
  const customBg = String(c.backgroundColor || '').trim()
  const shellColors = customAccent
    ? [customAccent, customAccent, customAccent]
    : finish === 'graphite'
      ? ['#525763', '#262a33', '#171922']
      : finish === 'pink'
        ? ['#ffd6ec', '#f7a8d4', '#e07cb5']
        : finish === 'aqua'
          ? ['#cff2ff', '#7ecdf5', '#4ba5dc']
          : ['#FFFFFF', Y2K.polyWhite, Y2K.polyShade]
  const showStatus = c.ipodShowStatus !== false
  const showDetails = c.ipodDetails !== false
  const showSparkles = c.ipodShowSparkles !== false

  const css = motionCss(
    `
    @media (hover:hover) and (prefers-reduced-motion:no-preference){
      #${id} .ip-wheel { transform-origin:128px 272px; transition:transform .28s ease-out; }
      #${id}:hover .ip-wheel { transform:rotate(6deg); }
      #${id}:hover .ip-center { animation:${id}_click .48s ease-out; transform-origin:128px 272px; }
      @keyframes ${id}_click { 50% {transform:scale(.91)} }
    }
    #${id} .ip-eq { animation: ${id}_eq 1.8s ease-in-out infinite; }
    @keyframes ${id}_eq {
      0%, 100% { opacity: 0.78; }
      50% { opacity: 1; }
    }
    `,
    forceStatic || c.ipodMotion === false
  )

  return `<svg id="${id}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>${css}</style>
    <linearGradient id="${id}_ambient" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1E1736" />
      <stop offset="100%" stop-color="#13223D" />
    </linearGradient>
    <linearGradient id="${id}_chrome_rim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="30%" stop-color="#9BA5B4" />
      <stop offset="62%" stop-color="#F1F5F9" />
      <stop offset="100%" stop-color="#64748B" />
    </linearGradient>
    <linearGradient id="${id}_poly_shell" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${shellColors[0]}" />
      <stop offset="55%" stop-color="${shellColors[1]}" />
      <stop offset="100%" stop-color="${shellColors[2]}" />
    </linearGradient>
    <linearGradient id="${id}_lcd" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${Y2K.lcdTop}" />
      <stop offset="55%" stop-color="${Y2K.lcdMid}" />
      <stop offset="100%" stop-color="${Y2K.lcdBot}" />
    </linearGradient>
    <linearGradient id="${id}_scrub" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${Y2K.aquaTop}" />
      <stop offset="50%" stop-color="${Y2K.aquaMid}" />
      <stop offset="100%" stop-color="#0B5CAD" />
    </linearGradient>
    <linearGradient id="${id}_wheel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#DCE1E9" />
      <stop offset="100%" stop-color="#C6CDD8" />
    </linearGradient>
    <radialGradient id="${id}_center_btn" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="60%" stop-color="#E5E9F0" />
      <stop offset="100%" stop-color="#B8C2D0" />
    </radialGradient>
  </defs>

  ${
    widget.config?.y2kTransparent
      ? ''
      : `<rect width="${w}" height="${h}" rx="20" fill="${customBg || `url(#${id}_ambient)`}" />
  <rect x="0.75" y="0.75" width="${w - 1.5}" height="${h - 1.5}" rx="19.5" fill="none" stroke="${Y2K.nightBorder}" stroke-width="1.5" />`
  }

  <svg x="0" y="0" width="${w}" height="${h}" viewBox="0 0 256 390" preserveAspectRatio="xMidYMid meet">
    <!-- Subtle Sparkle Accents Around Player -->
    ${showSparkles ? sparkle4(18, 36, 6, Y2K.aquaTop, 0.75) + sparkle4(238, 344, 6.5, Y2K.pink, 0.75) : ''}

    <!-- Outer Chrome Bezel & White Polycarbonate MP3 Body -->
    <rect x="18" y="10" width="220" height="370" rx="26" fill="url(#${id}_chrome_rim)" />
    <rect x="22" y="14" width="212" height="362" rx="23" fill="url(#${id}_poly_shell)" />
    <!-- Polycarbonate Clear-Coat Glass Edge Highlight -->
    <rect x="26" y="18" width="204" height="354" rx="20" fill="none" stroke="#FFFFFF" stroke-width="1.6" opacity="0.9" />

    <!-- Backlit Blue LCD Screen -->
    <rect x="38" y="30" width="180" height="138" rx="8" fill="#475569" />
    <rect x="40" y="32" width="176" height="134" rx="6.5" fill="url(#${id}_lcd)" />

    ${
      showStatus
        ? `<!-- LCD Top Status Bar -->
    <polygon points="48,40 48,48 55,44" fill="${Y2K.lcdInk}" />
    <text x="128" y="47" text-anchor="middle" font-family="${FONT_Y2K}" font-size="10" font-weight="800" fill="${Y2K.lcdInk}">${activity ? say('Activity', 'Atividade') : languages ? say('Languages', 'Linguagens') : say('Now Playing', 'Tocando agora')}</text>
    <!-- 4-Segment Battery Icon -->
    <rect x="190" y="39.5" width="18" height="9" rx="1.5" fill="none" stroke="${Y2K.lcdInk}" stroke-width="1.1" />
    <rect x="208" y="42" width="2" height="4" fill="${Y2K.lcdInk}" />
    <rect x="192" y="41.5" width="3" height="5" fill="${Y2K.lcdInk}" />
    <rect x="196" y="41.5" width="3" height="5" fill="${Y2K.lcdInk}" />
    <rect x="200" y="41.5" width="3" height="5" fill="${Y2K.lcdInk}" />
    <rect x="204" y="41.5" width="2.5" height="5" fill="${Y2K.lcdInk}" />
    <line x1="44" y1="53" x2="212" y2="53" stroke="#7FAAC9" stroke-width="1" />`
        : ''
    }

    <!-- LCD Track Index & Metadata -->
    <text x="48" y="66" font-family="${FONT_Y2K}" font-size="10" font-weight="700" fill="#2D5277">${activity ? say('Public calendar', 'Calendário público') : languages ? '' : repo ? `${repos.indexOf(repo) + 1} / ${repos.length}` : ''}</text>
    <text x="208" y="66" text-anchor="end" font-family="${FONT_MONO}" font-size="10" font-weight="700" fill="#2D5277">${activity && m.calendarDays ? `${m.currentStreak}d ↗` : !activity && !languages && repo ? `★ ${compact(repoStars)}` : ''}</text>

    <text x="128" y="${showDetails ? 86 : 98}" text-anchor="middle" font-family="${FONT_Y2K}" font-size="12.5" font-weight="800" fill="${Y2K.lcdInk}">${trackTitle}</text>
    <text x="128" y="${showDetails ? 102 : 115}" text-anchor="middle" font-family="${FONT_Y2K}" font-size="10.2" font-weight="700" fill="#23486E">${artist}</text>
    <text x="128" y="${showDetails ? 116 : 131}" text-anchor="middle" font-family="${FONT_Y2K}" font-size="10" fill="#23486E">${album}</text>

    ${
      showDetails
        ? `<!-- Glossy Aqua Scrubber Bar -->
    <rect x="48" y="129" width="160" height="9" rx="4.5" fill="#EBF6FF" stroke="#6E9AB8" stroke-width="1" />
    <rect x="48.5" y="129.5" width="${scrubW}" height="8" rx="4" fill="url(#${id}_scrub)" class="ip-eq" />
    <rect x="52" y="130.5" width="${Math.max(0, scrubW - 7)}" height="3" rx="1.5" fill="#FFFFFF" opacity="0.55" />

    <text x="48" y="152" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${Y2K.lcdInk}">${activity ? say('Active days', 'Dias ativos') : languages ? say('Language share', 'Fatia da linguagem') : say('Share of stars', 'Fatia das estrelas')}</text>
    <text x="208" y="152" text-anchor="end" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${Y2K.lcdInk}">${activity ? (m.calendarDays ? `${m.activeDays}/${m.calendarDays}` : '—') : (languages && !language) || (!languages && !m.totalStars) ? '—' : `${Number(progress.toFixed(1))}%`}</text>`
        : ''
    }

    <!-- LCD Diagonal Glass Reflection -->
    <polygon points="40,32 112,32 68,166 40,166" fill="#FFFFFF" opacity="0.16" />

    <!-- Iconic Gray Circular Click Wheel -->
    <g class="ip-wheel"><circle cx="128" cy="272" r="78" fill="url(#${id}_wheel)" stroke="#B6BFCC" stroke-width="1.5" />

    <!-- MENU (top) -->
    <text x="128" y="213" text-anchor="middle" font-family="${FONT_Y2K}" font-size="10.5" font-weight="800" fill="#344257" letter-spacing="1.4">MENU</text>

    <!-- Prev Track Icon (left) -->
    <g fill="#344257">
      <rect x="61" y="266" width="2.2" height="12" rx="0.6" />
      <polygon points="71,266 63.5,272 71,278" />
      <polygon points="78.5,266 71,272 78.5,278" />
    </g>

    <!-- Next Track Icon (right) -->
    <g fill="#344257">
      <polygon points="177.5,266 185,272 177.5,278" />
      <polygon points="185,266 192.5,272 185,278" />
      <rect x="193" y="266" width="2.2" height="12" rx="0.6" />
    </g>

    <!-- Play / Pause Icon (bottom) -->
    <g fill="#344257">
      <polygon points="120,327 128,332.5 120,338" />
      <rect x="130.5" y="327" width="2.3" height="11" rx="0.6" />
      <rect x="134.8" y="327" width="2.3" height="11" rx="0.6" />
    </g>

    <!-- Central Brushed-Silver Select Button -->
    </g><circle class="ip-center" cx="128" cy="272" r="28" fill="url(#${id}_center_btn)" stroke="#AEB8C7" stroke-width="1.3" />
  </svg>
</svg>`
}

/* -------------------------------------------------------------------------- */
/* 3. Y2K_MESSENGER (496 x 390)                                               */
/* -------------------------------------------------------------------------- */
function renderMessenger(
  widget: WidgetInstance,
  data: NormalizedGitHubData,
  _globalStyles: GlobalStyles,
  forceStatic?: boolean
): string {
  const id = scopeId(widget, 'y2k_messenger')
  const { w, h } = sizeOf(widget, { width: 496, height: 390 })
  const m = getThemeMetrics(data)
  const cfg = widget.config ?? {}
  const langCount = Math.max(2, Math.min(5, Number(cfg.y2kLangCount) || 5))
  const langs = getFallbackLanguages(m.topLanguages).slice(0, langCount)
  const topTrack = txt(cfg.y2kTrack || m.topRepos[0]?.name || 'cyber-dreams.mp3', 24)
  const windowTitle = txt(cfg.y2kWindowTitle || 'CyberMessenger 2004 — Instant Chat', 40)
  const statusLabel = txt(cfg.y2kStatus || 'Online', 14)
  const botName = txt(cfg.y2kBotName || 'cyber_bot', 16)
  const draftText = txt(
    cfg.y2kDraft || `brb pushing commits 2 ${m.topRepos[0]?.name || 'main'}...`,
    38
  )
  const showAvatar = cfg.y2kShowAvatar !== false
  const showNudge = cfg.y2kShowNudge !== false
  const showEmoticons = cfg.y2kShowEmoticons !== false
  const av = renderY2kAvatar(id, m.avatarUrl, 38, 65, 17, m.name || m.login)
  const shortUser = txt(m.login, 15)

  const customAccent = String(cfg.accentColor || '').trim()
  const customBg = String(cfg.backgroundColor || '').trim()
  const css = motionCss(
    `
    #${id} .im-nudge { animation: ${id}_nudge 7.5s ease-in-out infinite; }
    @keyframes ${id}_nudge {
      0%, 92%, 100% { transform: translate(0px, 0px); }
      94% { transform: translate(-2px, 1px); }
      96% { transform: translate(2px, -1px); }
      98% { transform: translate(-1.5px, 0px); }
    }
    `,
    forceStatic || cfg.y2kMotion === false
  )

  const buddyRows = langs
    .map((l, idx) => {
      const ry = 132 + idx * 38
      const statusTxt = idx === 0 ? 'Online' : idx === 1 ? 'Coding' : `${l.percent}%`
      return `
      <g>
        <rect x="20" y="${ry}" width="154" height="32" rx="7" fill="#F0F8FF" stroke="#D2E8FC" stroke-width="1" />
        <!-- Glossy Green Buddy Pawn Icon -->
        <circle cx="35" cy="${ry + 11.5}" r="4.5" fill="${Y2K.mintDeep}" />
        <path d="M 27.5,${ry + 25} C 27.5,${ry + 18.5} 42.5,${ry + 18.5} 42.5,${ry + 25} Z" fill="${Y2K.mintDeep}" />
        <circle cx="33.5" cy="${ry + 10}" r="1.4" fill="#FFFFFF" opacity="0.7" />
        <circle cx="42" cy="${ry + 23}" r="3" fill="${escapeXml(l.color)}" stroke="#FFFFFF" stroke-width="0.9" />

        <text x="49" y="${ry + 14.5}" font-family="${FONT_Y2K}" font-size="10.2" font-weight="700" fill="${Y2K.ink}">${txt(l.name, 13)}</text>
        <text x="49" y="${ry + 25.5}" font-family="${FONT_Y2K}" font-size="10" fill="#64748B">(${escapeXml(statusTxt)})</text>
      </g>`
    })
    .join('\n')

  return `<svg id="${id}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>${css}</style>
    <linearGradient id="${id}_win_hdr" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${customAccent || '#3B82F6'}" />
      <stop offset="52%" stop-color="#7C69FA" />
      <stop offset="100%" stop-color="#EC4899" />
    </linearGradient>
    <linearGradient id="${id}_win_bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#DFEFFD" />
      <stop offset="100%" stop-color="#EDE7FF" />
    </linearGradient>
    <linearGradient id="${id}_shine" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.82" />
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.1" />
    </linearGradient>
    <linearGradient id="${id}_send_gel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${Y2K.aquaTop}" />
      <stop offset="55%" stop-color="${Y2K.aquaMid}" />
      <stop offset="100%" stop-color="${Y2K.aquaDeep}" />
    </linearGradient>
    ${av.defs}
  </defs>

  ${
    widget.config?.y2kTransparent
      ? ''
      : `<rect width="${w}" height="${h}" rx="16" fill="${customBg || `url(#${id}_win_bg)`}" />
  <rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="15" fill="none" stroke="#93C5FD" stroke-width="2" />`
  }

  <svg x="0" y="0" width="${w}" height="${h}" viewBox="0 0 496 390" preserveAspectRatio="xMidYMid meet">
    <g class="im-nudge">
      <!-- Glossy Blue/Lilac Title Bar -->
      <rect x="8" y="8" width="480" height="30" rx="10" fill="url(#${id}_win_hdr)" />
      <rect x="14" y="10" width="468" height="11" rx="5.5" fill="url(#${id}_shine)" opacity="0.55" />

      <!-- Custom Twin-Buddy Chat Gem Icon -->
      <circle cx="24" cy="21" r="4.5" fill="${Y2K.mint}" />
      <circle cx="31" cy="24" r="4.5" fill="${Y2K.aquaTop}" />
      <text x="43" y="27" font-family="${FONT_Y2K}" font-size="11.5" font-weight="800" fill="#FFFFFF">${windowTitle}</text>

      <!-- Minimize / Maximize / Close Jewel Buttons -->
      <circle cx="436" cy="23" r="6.5" fill="${Y2K.aquaTop}" stroke="#FFFFFF" stroke-width="1.1" />
      <line x1="433" y1="25" x2="439" y2="25" stroke="#0F172A" stroke-width="1.5" />
      <circle cx="453" cy="23" r="6.5" fill="${Y2K.lilac}" stroke="#FFFFFF" stroke-width="1.1" />
      <rect x="450" y="20" width="6" height="6" fill="none" stroke="#0F172A" stroke-width="1.2" />
      <circle cx="470" cy="23" r="6.5" fill="${Y2K.pink}" stroke="#FFFFFF" stroke-width="1.1" />
      <text x="470" y="26.5" text-anchor="middle" font-family="${FONT_Y2K}" font-size="10" font-weight="800" fill="#0F172A">×</text>

      <!-- Personal Status Header Strip -->
      <rect x="12" y="44" width="472" height="42" rx="10" fill="#FFFFFF" fill-opacity="0.82" stroke="#BFDBFE" stroke-width="1.2" />
      ${showAvatar ? `<circle cx="38" cy="65" r="19" fill="none" stroke="${Y2K.mintDeep}" stroke-width="2" />${av.body}` : ''}

      <text x="${showAvatar ? 66 : 24}" y="61" font-family="${FONT_Y2K}" font-size="12" font-weight="800" fill="${Y2K.ink}">@${shortUser} <tspan fill="${Y2K.mintDeep}" font-size="10.5">(${statusLabel})</tspan></text>
      <text x="${showAvatar ? 66 : 24}" y="77" font-family="${FONT_Y2K}" font-size="10.2" fill="#5B21B6">♫ listening to ${topTrack} — ${compact(m.totalContributions)} commits</text>

      <!-- Left Pane: Online Technologies Buddy List -->
      <rect x="12" y="94" width="170" height="284" rx="10" fill="#FFFFFF" fill-opacity="0.9" stroke="#B9D8FA" stroke-width="1.2" />
      <rect x="18" y="100" width="158" height="24" rx="6" fill="#DBEAFE" />
      <text x="27" y="116" font-family="${FONT_Y2K}" font-size="10.2" font-weight="800" fill="#1E3A8A">▾ Online Technologies (${langs.length})</text>
      ${buddyRows}
      <text x="97" y="366" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" font-weight="700" fill="#64748B">${compact(m.followers)} Buddies • Tier ${m.tier}</text>

      <!-- Right Pane: Active Chat Window -->
      <rect x="190" y="94" width="294" height="218" rx="10" fill="#FFFFFF" fill-opacity="0.94" stroke="#B9D8FA" stroke-width="1.2" />
      <rect x="196" y="100" width="282" height="21" rx="5" fill="#F3E8FF" />
      <text x="205" y="114" font-family="${FONT_Y2K}" font-size="9.8" font-weight="700" fill="#6D28D9">To: Everyone in Cyberspace ✦</text>

      <!-- Chat Messages with Retro Emoticons -->
      <text x="204" y="138" font-family="${FONT_Y2K}" font-size="9.5" font-weight="700" fill="#64748B">${botName} says:</text>
      <text x="204" y="153" font-family="${FONT_Y2K}" font-size="10.5" fill="#0F172A">woah!! ${compact(m.totalStars)} stars &amp; ${m.publicRepos} public repos?! (H)</text>

      <text x="204" y="177" font-family="${FONT_Y2K}" font-size="9.5" font-weight="700" fill="#2563EB">@${shortUser} says:</text>
      <text x="204" y="192" font-family="${FONT_Y2K}" font-size="10.5" fill="#0F172A">hehe thx :-) shipping code on a ${m.currentStreak}d streak!!</text>

      ${
        showNudge
          ? `<!-- Nudge Divider -->
      <rect x="204" y="205" width="266" height="20" rx="5" fill="#FEF3C7" stroke="#F59E0B" stroke-width="0.9" stroke-dasharray="3 2" />
      <text x="337" y="218.5" text-anchor="middle" font-family="${FONT_Y2K}" font-size="9.2" font-weight="700" fill="#B45309">⚡ You have just sent a Nudge! ⚡</text>`
          : ''
      }

      <text x="204" y="${showNudge ? 244 : 222}" font-family="${FONT_Y2K}" font-size="9.5" font-weight="700" fill="#DB2777">@${shortUser} says:</text>
      <text x="204" y="${showNudge ? 259 : 237}" font-family="${FONT_Y2K}" font-size="10.5" fill="#0F172A">consistency at ${m.consistency}% • peak day ${txt(m.peakDay, 10)} &lt;3</text>

      ${
        showEmoticons
          ? `<!-- Emoticon Strip inside Chat Pane -->
      <line x1="198" y1="282" x2="476" y2="282" stroke="#E2E8F0" stroke-width="1" />
      <circle cx="212" cy="296" r="7" fill="#FACC15" stroke="#CA8A04" stroke-width="1" />
      <text x="212" y="299" text-anchor="middle" font-family="${FONT_MONO}" font-size="7.5" font-weight="800" fill="#0F172A">:-)</text>
      <circle cx="232" cy="296" r="7" fill="#38BDF8" stroke="#0284C7" stroke-width="1" />
      <text x="232" y="299" text-anchor="middle" font-family="${FONT_MONO}" font-size="7" font-weight="800" fill="#0F172A">(H)</text>
      <rect x="247" y="288" width="54" height="16" rx="8" fill="#FCE7F3" stroke="#F472B6" stroke-width="1" />
      <text x="274" y="299" text-anchor="middle" font-family="${FONT_Y2K}" font-size="10" font-weight="700" fill="#BE185D">Nudge ⚡</text>
      <text x="470" y="299.5" text-anchor="end" font-family="${FONT_Y2K}" font-size="10" fill="#64748B">Last msg: just now</text>`
          : ''
      }

      <!-- Bottom Input Box & Send Gel Button -->
      <rect x="190" y="320" width="214" height="58" rx="10" fill="#FFFFFF" stroke="#93C5FD" stroke-width="1.2" />
      <text x="202" y="341" font-family="${FONT_Y2K}" font-size="10" fill="#334155">${draftText}</text>
      <text x="202" y="366" font-family="${FONT_MONO}" font-size="10" fill="#94A3B8">Press Enter to send • UTF-8</text>

      ${renderGelPill({
        x: 412,
        y: 326,
        w: 72,
        h: 46,
        gradId: `${id}_send_gel`,
        shineId: `${id}_shine`,
        border: '#0B63B8',
        label: 'Send',
        fontSize: 13,
      })}
    </g>
  </svg>
</svg>`
}

/* -------------------------------------------------------------------------- */
/* 4. Y2K_STICKERS (768 x 185)                                               */
/* -------------------------------------------------------------------------- */

const renderStickers = panel(
  768,
  185,
  (widget) =>
    widget.config?.y2kTransparent
      ? 'none'
      : String(widget.config?.backgroundColor || '').trim() || '#18172c',
  (m, id, widget) => {
    const cfg = widget.config ?? {}
    const titleColor = String(cfg.accentColor || '').trim() || '#ebe4ff'
    const count = Math.max(2, Math.min(5, Number(cfg.cdCount) || 5))
    const hidden = Array.isArray(cfg.cdHideLangs)
      ? (cfg.cdHideLangs as string[]).map((s) => s.toLowerCase())
      : []
    const visibleLangs = m.topLanguages
      .filter((l) => !hidden.includes(l.name.toLowerCase()))
      .slice(0, count)
    const showPercent = cfg.cdShowPercent !== false
    return `
<defs><linearGradient id="${id}disc" x2=".7" y2="1"><stop stop-color="#5bf3ed"/><stop offset=".29" stop-color="#f0faff"/><stop offset=".46" stop-color="#b2aeff"/><stop offset=".65" stop-color="#ffcdf1"/><stop offset=".82" stop-color="#ffffbf"/><stop offset="1" stop-color="#48dfee"/></linearGradient></defs>
${label(20, 26, cfg.cdTitle || 'CD–R   /   LANGUAGE COLLECTION', 13, titleColor, 'Courier New', 'start', 700, 34)}
${cfg.cdHandle === false ? '' : label(748, 26, '@' + m.login, 13, titleColor, 'Courier New', 'end')}
${visibleLangs
  .map((l, i) => {
    const mode = cfg.cdLabels
    const mark = (marks as Record<string, string>)[l.name.toLowerCase()]
    const glyph =
      typeof mark === 'string'
        ? `<path d="${mark}" fill="#211745"/>`
        : label(12, 17, l.name.slice(0, 2), 13, '#211745', 'Verdana', 'middle')
    return `<g transform="translate(${384 + (i - (visibleLangs.length - 1) / 2) * 148} 97)">
<circle r="57" fill="url(#${id}disc)"/><circle r="52" fill="none" stroke="#676398" stroke-width=".6"/>
<path fill="#fff" opacity=".48" d="M0 0L-49 -29A57 57 0 0 1 -31 -48ZM0 0L49 29A57 57 0 0 1 31 48Z"/>
<circle r="18" fill="#dfebf7" stroke="#7e80a0"/><circle r="9" fill="#18172c"/>
${showPercent ? label(0, -26, l.percent.toFixed(1) + '%', 14, '#211745', 'Arial', 'middle') : ''}
<title>${txt(l.name)}</title>
${mode === 'icon' || mode === 'both' ? `<svg x="-13" y="22" width="26" height="26" viewBox="0 0 24 24">${glyph}</svg>` : ''}
${mode === 'icon' ? '' : label(0, 76, l.name, 14, 'white', 'Verdana', 'middle', 700, 14)}</g>`
  })
  .join('')}
${!visibleLangs.length ? label(384, 104, 'No public language data', 16, 'white', 'Arial', 'middle') : ''}`
  }
)

export const y2kMeta: ThemePackMeta = {
  id: 'y2k',
  category: WIDGET_CATEGORIES.Y2K,
  label: 'Millennium',
  tagline: 'A click wheel, instant messenger and language CDs.',
  swatch: {
    background: Y2K.nightBg,
    foreground: '#F8FAFC',
    accent: Y2K.aquaTop,
    fontFamily: FONT_Y2K,
  },
  icon: Disc,
  entries: [
    {
      id: WIDGET_IDS.Y2K_GLOSSY_CARD,
      name: 'Cyber Space',
      desc: 'Chrome-beveled Web 2.0 hero card with checkerboard strip, avatar & aqua gel status pills.',
      icon: Sparkles,
      defaultSize: { width: 768, height: 175 },
      badge: { text: 'Hero', type: 'highlight' },
    },
    {
      id: WIDGET_IDS.Y2K_IPOD,
      name: 'Click-Wheel iPod',
      desc: 'White polycarbonate & chrome MP3 gadget playing your flagship repo on a backlit blue LCD.',
      icon: Music,
      defaultSize: { width: 256, height: 390 },
      badge: { text: 'Iconic', type: 'popular' },
    },
    {
      id: WIDGET_IDS.Y2K_MESSENGER,
      name: 'Instant Messenger',
      desc: 'Glossy buddy-list & active chat window with Online Technologies, emoticons & nudge wiggle.',
      icon: MessageCircle,
      defaultSize: { width: 496, height: 390 },
      badge: { text: 'Interactive', type: 'interactive' },
    },
    {
      id: WIDGET_IDS.Y2K_STICKERS,
      name: 'CD-R Collection',
      desc: 'Iridescent discs for your top languages',
      icon: Sticker,
      defaultSize: { width: 768, height: 185 },
      badge: { text: 'Holo', type: 'new' },
    },
  ],
}

export const y2kRenderers: ThemeRendererMap = {
  [WIDGET_IDS.Y2K_GLOSSY_CARD]: renderGlossyCard,
  [WIDGET_IDS.Y2K_IPOD]: renderIpod,
  [WIDGET_IDS.Y2K_MESSENGER]: renderMessenger,
  [WIDGET_IDS.Y2K_STICKERS]: renderStickers,
}
