import { txt } from './svg'

// Latin outlines in 500-unit ems, generated with fontTools from Google Fonts.
// Newsreader (opsz 54, weight 730) and Graduate Regular. See adjacent OFL files.
type Glyphs = Record<string, { width: number; path: string }>
export function outlinedLine(
  font: Glyphs,
  value: string,
  center: number,
  baseline: number,
  size: number,
  maxWidth: number,
  arch = 0
) {
  const letters = Array.from(value).map((ch) => font[ch])
  const gap = arch ? 25 : -5
  const length = letters.reduce((sum, g) => sum + (g?.width ?? 0) + gap, 0) - gap
  if (!letters.length || letters.some((g) => !g)) return ''
  const scaleY = size / 500,
    scaleX = Math.min(scaleY, maxWidth / length)
  let cursor = -length / 2
  const shapes = letters
    .map((g) => {
      const t = ((cursor + g.width / 2) * 2) / length
      const tilt = arch ? (Math.atan((4 * arch * t) / (length * scaleX)) * 180) / Math.PI : 0
      const x = (cursor + g.width / 2) * scaleX
      cursor += g.width + gap
      return g.path
        ? `<path transform="translate(${x.toFixed(2)} ${(arch * t * t).toFixed(2)}) rotate(${tilt.toFixed(2)}) scale(${scaleX.toFixed(5)} ${scaleY.toFixed(5)}) translate(${-g.width / 2} 0)" d="${g.path}"/>`
        : ''
    })
    .join('')
  return `<g aria-label="${txt(value)}" transform="translate(${center} ${baseline})">${shapes}</g>`
}
