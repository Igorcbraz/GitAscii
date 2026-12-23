import { label, panel } from '../shared/panel'
import { seeded } from '../shared/svg'

export const renderBoardingPass = panel(
  768,
  212,
  (w) => String(w.config?.backgroundColor || '').trim() || '#fdfbf4',
  (m, _id, widget) => {
    const c = widget.config ?? {}
    const value = (key: string, fallback: string) => String(c[key] ?? '').trim() || fallback
    const code = (key: string, fallback: string, n: number) =>
      value(key, fallback).toUpperCase().slice(0, n)
    const from = code('fromCode', 'LCL', 3),
      to = code('toCode', 'PRD', 3)
    const presetNavy =
      c.passColor === 'wine'
        ? '#731633'
        : c.passColor === 'green'
          ? '#075141'
          : c.passColor === 'obsidian'
            ? '#17171b'
            : c.passColor === 'gold'
              ? '#784b00'
              : '#092852'
    const navy = String(c.accentColor || '').trim() || presetNavy,
      ink = '#171d22',
      mono = "'Courier New',monospace"
    const passLabel = code('passLabel', 'BOARDING PASS', 18)
    const seqNo = code('seqNo', String(m.totalContributions).padStart(5, '0'), 10)
    const showStub = c.passShowStub !== false
    const showPlane = c.passShowPlane !== false
    const showStripes = c.passShowStripes !== false
    const gate = code(
      'gate',
      (m.topLanguages[0]?.name || 'OS').slice(0, 2).toUpperCase() + ((m.publicRepos % 9) + 1),
      5
    )
    const flight = code('flight', 'GH' + String(m.publicRepos).padStart(3, '0'), 8)
    const seat = code('seat', 1 + (m.totalStars % 32) + m.tier, 5)
    const passenger = code('passenger', m.login, 31)
    const field = (x: number, y: number, k: string, v: string, max = 16, size = 18) =>
      label(x, y, k, 10, navy, 'Arial', 'start', 700) +
      label(x, y + 20, v, size, ink, mono, 'start', 700, max)
    const rand = seeded(m.login)
    // Decorative stacked print, deliberately not a travel credential.
    const bars = Array.from({ length: 10 }, (_, row) => {
      let d = ''
      for (let x = 0; x < 158; x += 2) if (rand() > 0.48) d += 'M' + x + ' ' + row * 4 + 'h2v4h-2z'
      return d
    }).join('')
    return `${showStub ? '<path fill="#f1f4f5" d="M549 0H768V212H549Z"/>' : ''}
 <rect width="768" height="37" fill="${navy}"/>
 ${showStripes ? '<path fill="#ef493a" d="M0 37L25 0H39L14 37ZM21 37L46 0H53L28 37Z"/>' : ''}
 <g font-style="italic">${label(showStripes ? 63 : 21, 25, value('airline', 'Open Source Airways'), Math.min(19, 315 / value('airline', 'Open Source Airways').length), '#fff', 'Arial', 'start', 700, 29)}</g>
 ${label(526, 24, passLabel, 13, 'white', 'Arial', 'end')}
 ${showStub ? label(570, 24, passLabel, 13) : ''}
 ${showStub ? '<path d="M549 0V212" stroke="#82878b" stroke-width="1.4" stroke-dasharray="2 4"/>' : ''}
 ${field(21, 55, 'NAME OF PASSENGER', passenger, 31)}
 ${field(388, 55, 'FLIGHT', flight, 9)}
 ${field(481, 55, 'CLASS', code('passClass', 'Y', 3))}
 <path d="M20 85H528M20 148H528" stroke="#aebaca"/>
 ${label(20, 128, from, 44, ink, mono)}
 ${label(108, 122, code('fromCity', 'LOCALHOST', 12), 11, navy)}
 ${showPlane ? `<path d="M211 116H307" stroke="#718198" stroke-dasharray="3 3"/><path transform="translate(235 97) scale(.84)" fill="${navy}" d="M1 10H6L14 18H25L15 0H21L39 18H54Q66 22 54 26H39L21 44H15L25 26H14L6 34H1L5 22Z"/>` : ''}
 ${label(325, 128, to, 44, ink, mono)}
 ${label(412, 122, code('toCity', 'PRODUCTION', 12), 11, navy)}
 ${field(21, 165, 'GATE', gate, 5, 23)}${field(113, 165, 'SEAT', seat, 5, 23)}
 ${field(202, 165, 'SEQ NO.', seqNo, 10)}
 ${c.passBars === false ? '' : `<g transform="translate(363 158)" fill="#141414"><path d="${bars}M-6 0h4v40h-4zM159 0h4v40h-4z"/></g>`}
 ${
   showStub
     ? `${field(570, 55, 'PASSENGER', passenger, 19, 15)}
 ${field(570, 99, 'FROM / TO', from + '   ' + to)}
 ${field(570, 143, 'FLIGHT', flight, 9)}${field(687, 143, 'GATE', gate)}
 <path fill="${navy}" d="M567 173H750V204H567Z"/>
 ${label(580, 193, 'SEAT', 11)}${label(738, 197, seat, 24, 'white', mono, 'end')}`
     : ''
 }
 `
  }
)
