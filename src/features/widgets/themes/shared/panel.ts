import type { WidgetInstance } from '@/engine/types'

import type { ThemeRendererFn } from '../types'
import { scopeId, sizeOf, txt } from './svg'
import { getThemeMetrics, type ThemeMetrics } from './themeMetrics'

export function panel(
  width: number,
  height: number,
  background: string | ((widget: WidgetInstance) => string),
  paint: (m: ThemeMetrics, id: string, widget: WidgetInstance) => string
): ThemeRendererFn {
  return (widget, data) => {
    const { w, h } = sizeOf(widget, { width, height })
    const id = scopeId(widget, widget.widgetId)
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="${typeof background === 'function' ? background(widget) : background}"/>${paint(getThemeMetrics(data), id, widget)}</svg>`
  }
}
export function label(
  x: number,
  y: number,
  value: unknown,
  size = 13,
  fill = '#fff',
  font = 'Arial',
  anchor = 'start',
  weight = 700,
  max = 48
) {
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}">${txt(value, max)}</text>`
}
