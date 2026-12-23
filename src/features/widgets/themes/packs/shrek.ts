import { AlertOctagon, Cpu, MessageCircle, Terminal } from 'lucide-react'

import { WIDGET_CATEGORIES, WIDGET_IDS } from '@/constants/widgetIds'
import type { GlobalStyles, NormalizedGitHubData, WidgetInstance } from '@/engine/types'

import { label, panel } from '../shared/panel'
import { cfgString, compact, scopeId, sizeOf, txt } from '../shared/svg'
import { getThemeMetrics } from '../shared/themeMetrics'
import type { ThemePackMeta, ThemeRendererMap } from '../types'

const MONO = "'JetBrains Mono', 'Consolas', 'Courier New', monospace"
const UI = "'Segoe UI', 'Inter Tight', Arial, sans-serif"

/* -------------------------------------------------------------------------- */
/* 1. SHREK_SWAMP_SIGN -> Gerenciador de Tarefas: Sherex.exe (28.0 GB RAM)    */
/* -------------------------------------------------------------------------- */

const renderSherexTaskManager = panel(
  768,
  240,
  (w) => String(w.config?.backgroundColor || '').trim() || '#202020',
  (m, _, widget) => {
    const cfg = widget.config ?? {}
    const accent = String(cfg.accentColor || '').trim() || '#006c9e'
    const recent = cfg.sherexRepoSort === 'recent'
    const repos = recent ? m.recentRepos : m.topRepos
    const showSidebar = cfg.sherexShowSidebar !== false
    const showSharex = cfg.sherexShowSharex !== false
    const showClaude = cfg.sherexShowClaude !== false
    const showMemPct = cfg.sherexShowMemPct !== false
    const rows: string[][] = []
    if (showSharex) {
      rows.push([
        'ShareX.exe',
        'Não respondendo',
        cfgString(widget, 'sherexRamLabel', '28.042 MB'),
        cfgString(widget, 'sherexPrintsLabel', '8.000 prints'),
      ])
    }
    if (showClaude) {
      rows.push(['Claude Code', 'Em execução', '—', compact(m.totalContributions) + ' contrib.'])
    }
    const repoSlots = Math.max(1, 5 - rows.length)
    rows.push(
      ...repos
        .slice(0, repoSlots)
        .map((r) => [r.name, r.language || '—', '—', compact(r.stargazers_count) + ' ★'])
    )
    if (!repos.length && rows.length < 5) rows.push(['Sem repositórios públicos', '—', '—', '—'])
    const leftX = showSidebar ? 150 : 0
    const cols = showSidebar ? [165, 367, 612, 749] : [18, 280, 580, 749]
    return `<rect width="768" height="38" fill="#292929"/>
 <path d="M15 26L21 18 26 24 34 10" stroke="#77d4fa" stroke-width="2" fill="none"/>
 ${label(46, 25, cfgString(widget, 'sherexTaskTitle', 'Gerenciador de Tarefas'), 14, 'white', UI, 'start', 500, 25)}
 ${label(748, 25, '─     □     ×', 14, 'white', UI, 'end')}
 ${
   showSidebar
     ? `<rect width="149" y="38" height="202" fill="#292929"/>
 <rect x="6" y="51" width="137" height="32" rx="4" fill="#383838"/><rect x="6" y="58" width="3" height="18" rx="1" fill="#58c7ff"/>
 ${label(22, 72, 'Processos', 14, '#ececec', UI)}
 ${label(22, 125, '@' + m.login, 12, '#d5e7ef', MONO, 'start', 400, 16)}
 ${label(22, 154, recent ? 'Mais recentes' : 'Mais estrelas', 12, '#9bdcff', UI)}
 ${label(22, 184, compact(m.publicRepos) + ' repositórios', 12, '#ececec', UI)}`
     : ''
 }
 ${['Nome', 'Status', 'Memória ↓', 'Saída'].map((v, i) => label(cols[i], 75, v, 13, '#cbd0d5', UI, i > 1 ? 'end' : 'start', 400)).join('')}
 ${showMemPct ? label(cols[2], 57, '99%', 15, 'white', UI, 'end') : ''}
 ${rows
   .map(
     (row, i) => `<g transform="translate(0 ${84 + i * 30})">
 <rect x="${leftX}" width="${768 - leftX}" height="29" fill="${i === 0 && showSharex ? '#333333' : '#202020'}"/>
 <rect x="${cols[2] - 117}" width="127" height="29" fill="${i === 0 && showSharex ? accent : '#12384f'}"/>
 ${row.map((v, j) => label(cols[j], 20, v, 13, i === 0 && showSharex && j === 1 ? '#ffca77' : 'white', UI, j > 1 ? 'end' : 'start', 400, j ? 17 : 23)).join('')}</g>`
   )
   .join('')}`
  }
)

/* -------------------------------------------------------------------------- */
/* 2. SHREK_STORYBOOK -> Sessão Caótica do Claude Code                        */
/* -------------------------------------------------------------------------- */

const renderClaudeChaosTerminal = panel(
  476,
  260,
  (w) => String(w.config?.backgroundColor || '').trim() || '#111213',
  (m, _, widget) => {
    const cfg = widget.config ?? {}
    const accent = String(cfg.accentColor || '').trim() || '#ffb287'
    const selected = m.topRepos.find((repo) => repo.name === cfg.sherexRepo)
    const project = selected ?? m.topRepos[0]
    const act = cfg.sherexActivity
    const count =
      act === 'pulls' ? m.totalPRs : act === 'stars' ? m.totalStars : m.totalContributions
    const metric =
      act === 'pulls' ? 'pull requests' : act === 'stars' ? 'estrelas' : 'contribuições'
    const showLog = cfg.sherexShowLog !== false
    const showFooter = cfg.sherexShowFooter !== false
    const metricIcon =
      act === 'pulls'
        ? '<g transform="translate(280 234)" fill="none" stroke="#a5daba" stroke-width="1.6"><circle cx="3" cy="2" r="2"/><circle cx="3" cy="10" r="2"/><circle cx="15" cy="10" r="2"/><path d="M3 4v4M15 8V6q0-4-8-4m4-2-3 2 3 2"/></g>'
        : '<g transform="translate(280 234)" fill="none" stroke="#a5daba" stroke-width="1.6"><circle cx="8" cy="6" r="3"/><path d="M0 6h5m6 0h5"/></g>'
    return `
<rect width="476" height="34" fill="#242528"/>
<path fill="#111213" d="M9 34V7H211V34Z"/>
${label(23, 25, cfgString(widget, 'sherexTabTitle', '>_  Claude Code'), 14, '#d9d9d9', MONO, 'start', 700, 20)}
${label(230, 24, '+', 18, '#ccc', UI)}
${label(452, 24, '─    □    ×', 13, 'white', UI, 'end')}
${label(16, 61, '$ cd ~/repos/' + (project?.name || m.login), 14, '#95cff7', MONO, 'start', 400, 45)}
${label(16, 91, cfgString(widget, 'sherexPrompt', '> Claude, resolve esse bug pra mim.'), 14, 'white', MONO, 'start', 400, 42)}
${showLog ? label(16, 119, '● ShareX.capture_screen()', 14, accent, MONO) + label(32, 141, '└ 8.000 arquivos salvos · 28 GB', 13, '#aaaeb5', MONO) : ''}
${label(16, showLog ? 177 : 132, cfgString(widget, 'sherexReaction', '> Quem instalou o Sherex aqui?!'), 15, '#fff', MONO, 'start', 400, 40)}
${label(16, showLog ? 204 : 162, cfgString(widget, 'sherexReply', '● Vou tirar um print pra investigar.'), 14, accent, MONO, 'start', 400, 42)}
${
  showFooter
    ? `<path d="M16 222H460" stroke="#525252"/>
${label(16, 245, '@' + m.login, 12, '#a5daba', MONO, 'start', 400, 31)}
${metricIcon}${label(460, 245, compact(count) + ' ' + metric, 12, '#a5daba', MONO, 'end')}`
    : ''
}`
  }
)

/* -------------------------------------------------------------------------- */
/* 3. SHREK_EYES -> Popup "QUEM INSTALOU O SHEREX?!" + Pasta 8.000 Prints      */
/* -------------------------------------------------------------------------- */

const renderSherexPopup = panel(
  276,
  260,
  (w) => String(w.config?.backgroundColor || '').trim() || '#fffefb',
  (m, _, widget) => {
    const cfg = widget.config ?? {}
    const accent = String(cfg.accentColor || '').trim() || '#1264b0'
    const title = cfgString(widget, 'sherexHeadline', 'Quem instalou o Sherex?!')
    const headline = label(138, 186, title, 16, '#181818', UI, 'middle', 700, 25)
    const safeHeadline =
      cfg.sherexHeadline && Array.from(title).length > 13
        ? headline.replace('<text ', '<text textLength="218" lengthAdjust="spacingAndGlyphs" ')
        : headline
    const showBadge = cfg.sherexShowBadge !== false
    const showButtons = cfg.sherexShowButtons !== false
    return `
<path fill="#171718" d="M0 0H276V28H0Z"/>
${label(12, 19, cfgString(widget, 'sherexWindowBar', 'ShareX   /   Screenshots'), 12, '#fff', UI, 'start', 700, 28)}
${label(253, 20, '×', 16)}
<g transform="translate(0 4)" stroke="#1a1919" stroke-linecap="round" stroke-linejoin="round" fill="none">
<path d="M18 157Q133 160 253 156" stroke-width="1.2"/>
<g transform="rotate(-7 128 90)">
${Array.from({ length: 10 }, (_, i) => `<path d="M${81 + (i % 3) * 2} ${97 - i * 5}l106 1 1 -13 -107 -2Z" fill="#fff" stroke-width="1.4"/>`).join('')}
<path d="M86 51l-4 -16 101 2 3 15Z" fill="#fff" stroke-width="1.6"/>
<path d="M93 46l11 -8 5 5 6 -3 9 8M141 43h35" stroke="#2665ac" stroke-width="2"/>
</g>
<path d="M126 108Q104 104 103 87M149 112Q165 111 176 91M127 132L110 153L99 154M144 134L163 155 177 155" stroke-width="3"/>
<path d="M116 124C116 95 126 91 140 94S159 115 155 131Q149 144 129 140Q114 138 116 124" fill="#111"/>
<g fill="white" stroke="none"><circle cx="143" cy="109" r="2.3"/><circle cx="151" cy="108" r="2.3"/></g>
<path d="M74 92L58 90M77 102l-12 5M194 74l12 -8M195 80l17 1" stroke-width="2" stroke="#ed5027"/>
<path d="M179 107q20 -8 36 2" stroke="#c94325"/>
</g>
${showBadge ? label(190, 133, cfgString(widget, 'sherexBadge', '28 GB!'), 15, '#ba3518', MONO, 'start', 700, 10) : ''}
${safeHeadline}
${label(138, 205, cfgString(widget, 'sherexSubline', '8.000 prints  /  @' + m.login), 12, '#444', MONO, 'middle', 400, 32)}
${
  showButtons
    ? `<rect x="13" y="219" width="119" height="30" rx="4" fill="${accent}"/>
<rect x="143" y="219" width="120" height="30" rx="4" fill="#f4f4f4" stroke="#cfcfcf"/>
${label(72, 238, cfgString(widget, 'sherexOpenLabel', 'Abrir pasta'), 12, 'white', UI, 'middle', 700, 16)}
${label(203, 238, cfgString(widget, 'sherexBlameLabel', 'Culpar Claude'), 12, '#222', UI, 'middle', 700, 16)}`
    : ''
}`
  }
)

function renderElGatoLiveChat(
  widget: WidgetInstance,
  data: NormalizedGitHubData,
  _globalStyles: GlobalStyles,
  forceStatic?: boolean
): string {
  const id = scopeId(widget, 'sherex_chat')
  const { w, h } = sizeOf(widget, { width: 768, height: 150 })
  const m = getThemeMetrics(data)

  const cfg = widget.config ?? {}
  const accent = String(cfg.accentColor || '').trim() || '#9146ff'
  const bg = String(cfg.backgroundColor || '').trim() || '#0e0e10'
  const repo1 = m.topRepos[0]?.name || m.login
  const lang1 = m.topLanguages[0]?.name
  const showFollowers = cfg.sherexShowFollowers !== false
  const showFooter = cfg.sherexShowFooter !== false

  const msgs = [
    {
      user: cfgString(widget, 'sherexChatName', 'dev_cansado'),
      color: '#a3e635',
      text: cfgString(widget, 'sherexMsg1', `O SHEREX COMEU 28GB DE RAM NO ${repo1} KKKKKKK`),
    },
    {
      user: 'claude_oficial',
      color: '#d97757',
      text: `@${m.login} tem ${compact(m.totalContributions)} contribuições${lang1 ? ' · Linguagem mais usada: ' + lang1 : ''}`,
    },
    {
      user: 'viewer_raiz',
      color: '#38bdf8',
      text: `QUEM INSTALOU O SHEREX NO PC DO HOMEM??? ★ ${compact(m.totalStars)} stars no perfil`,
    },
  ]

  const css =
    !forceStatic && cfg.sherexMotion !== false
      ? `
    @media (prefers-reduced-motion: no-preference) {
      #${id} .live-dot { animation: ${id}_ld 1.1s ease-in-out infinite; }
    }
    @keyframes ${id}_ld { 0%,100% { opacity: 1; } 50% { opacity: 0.25; } }
    `
      : ''

  return `<svg id="${id}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
  <style>${css}</style>
  <rect x="0" y="0" width="${w}" height="${h}" fill="${bg}"/>

  <svg x="0" y="0" width="${w}" height="${h}" viewBox="0 0 768 150" preserveAspectRatio="xMidYMid meet">
    <rect x="2" y="2" width="764" height="146" rx="4" fill="#18181b" stroke="${accent}" stroke-width="1.5"/>
    <!-- Live Header -->
    <rect x="2" y="2" width="764" height="32" fill="#111114"/>
    <rect x="14" y="9" width="66" height="18" rx="3" fill="#dc2626"/>
    <circle class="live-dot" cx="25" cy="18" r="3.5" fill="#ffffff"/>
    <text x="34" y="21.5" font-family="${UI}" font-size="10" font-weight="800" fill="#ffffff">${txt(cfgString(widget, 'sherexLiveBadge', 'AO VIVO'), 10)}</text>
    <text x="92" y="22" font-family="${UI}" font-size="11.5" font-weight="700" fill="#f4f4f5">${txt(cfgString(widget, 'sherexChatTitle', 'CHAT DA LIVE · PROGRAMANDO COM O CLAUDE (DEURUIM)'), 55)}</text>
    ${showFollowers ? `<text x="752" y="22" text-anchor="end" font-family="${MONO}" font-size="10.5" fill="#f87171">● ${compact(m.followers)} seguidores</text>` : ''}

    <!-- Chat Lines -->
    ${msgs
      .map((msg, i) => {
        const y = 60 + i * 28
        return (
          label(18, y, msg.user + ':', 12, msg.color, UI) +
          label(115, y, msg.text, 12, '#e4e4e7', UI, 'start', 400, 83)
        )
      })
      .join('')}

    ${
      showFooter
        ? `<!-- Bottom Reaction Bar -->
    <line x1="14" y1="126" x2="754" y2="126" stroke="#27272a" stroke-width="1"/>
    ${label(18, 141, 'STREAMER: @' + m.login + ' · REPOS: ' + m.publicRepos + ' · SEQUÊNCIA: ' + m.currentStreak + 'D', 10, '#a1a1aa', MONO, 'start', 400, 103)}`
        : ''
    }
  </svg>
</svg>`
}

export const shrekMeta: ThemePackMeta = {
  id: 'shrek',
  category: WIDGET_CATEGORIES.SHREK,
  label: 'Sherex do El Gato',
  tagline: 'ShareX.exe, 8.000 prints e o Claude Code no computador do El Gato.',
  swatch: {
    background: '#161b12',
    foreground: '#bef264',
    accent: '#ef4444',
    fontFamily: MONO,
  },
  icon: AlertOctagon,
  entries: [
    {
      id: WIDGET_IDS.SHREK_SWAMP_SIGN,
      name: 'Gerenciador de Tarefas',
      desc: 'Task Manager com ShareX.exe comendo 28GB e seus top repos ordenados por estrelas.',
      icon: Cpu,
      defaultSize: { width: 768, height: 240 },
      badge: { text: '28GB', type: 'highlight' },
    },
    {
      id: WIDGET_IDS.SHREK_STORYBOOK,
      name: 'Terminal do Claude',
      desc: 'Sessao do Claude Code tirando 8.000 prints e editando seu repositorio principal.',
      icon: Terminal,
      defaultSize: { width: 476, height: 260 },
      badge: { text: 'Claude', type: 'popular' },
    },
    {
      id: WIDGET_IDS.SHREK_EYES,
      name: 'Quem instalou o Sherex?!',
      desc: 'Popup de disco cheio com contador de prints e botoes Abrir pasta / Culpar Claude.',
      icon: AlertOctagon,
      defaultSize: { width: 276, height: 260 },
    },
    {
      id: WIDGET_IDS.SHREK_WANTED,
      name: 'Chat da Live',
      desc: 'Chat ao vivo reagindo aos seus commits, linguagens e a RAM indo de base.',
      icon: MessageCircle,
      defaultSize: { width: 768, height: 150 },
    },
  ],
}

export const shrekRenderers: ThemeRendererMap = {
  [WIDGET_IDS.SHREK_SWAMP_SIGN]: renderSherexTaskManager,
  [WIDGET_IDS.SHREK_STORYBOOK]: renderClaudeChaosTerminal,
  [WIDGET_IDS.SHREK_EYES]: renderSherexPopup,
  [WIDGET_IDS.SHREK_WANTED]: renderElGatoLiveChat,
  // Legacy IDs kept mapped for resilience if referenced in old saved configs
  [WIDGET_IDS.SHREK_LAYERS]: renderSherexTaskManager,
  [WIDGET_IDS.SHREK_POTIONS]: renderClaudeChaosTerminal,
  [WIDGET_IDS.SHREK_QUEST_MAP]: renderElGatoLiveChat,
}
