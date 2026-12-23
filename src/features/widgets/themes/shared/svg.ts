import { escapeXml } from '@/engine/core/xmlUtils'
import type { WidgetInstance } from '@/engine/types'

export { escapeXml }

/** Stable, CSS-safe id for scoping `<style>` rules and gradient ids. */
export function scopeId(widget: WidgetInstance | undefined, fallback: string): string {
  return (widget?.instanceId || fallback).replace(/[^a-zA-Z0-9_-]/g, '_')
}

/** Resolve widget size with sane minimums. */
export function sizeOf(
  widget: WidgetInstance | undefined,
  def: { width: number; height: number },
  min: { width: number; height: number } = { width: 160, height: 40 }
): { w: number; h: number } {
  const w = Math.max(min.width, Math.round(Number(widget?.size?.width) || def.width))
  const h = Math.max(min.height, Math.round(Number(widget?.size?.height) || def.height))
  return { w, h }
}

/** Truncate and XML-escape a free-form string for SVG text. */
export function txt(value: unknown, max = 60): string {
  const s = String(value ?? '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
  const chars = Array.from(s)
  const cut =
    chars.length > max
      ? `${chars
          .slice(0, Math.max(1, max - 1))
          .join('')
          .trimEnd()}…`
      : s
  return escapeXml(cut)
}

/** Compact number: 1234 -> 1.2K, 2_500_000 -> 2.5M. */
export function compact(n: number): string {
  const v = Math.max(0, Math.round(Number(n) || 0))
  if (v >= 1_000_000)
    return `${(v / 1_000_000).toFixed(v >= 10_000_000 ? 0 : 1).replace(/\.0$/, '')}M`
  if (v >= 1_000) return `${(v / 1_000).toFixed(v >= 10_000 ? 0 : 1).replace(/\.0$/, '')}K`
  return String(v)
}

/** Thousands separator (1,234,567). */
export function grouped(n: number, sep = ','): string {
  return Math.max(0, Math.round(Number(n) || 0))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, sep)
}

/** Deterministic 32-bit hash (FNV-1a) — stable pseudo-randomness per user. */
export function hash(input: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

/** Seeded PRNG (mulberry32). Same seed -> same layout on every render. */
export function seeded(seed: string | number): () => number {
  let a = typeof seed === 'number' ? seed >>> 0 : hash(seed)
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v))
}

/** Read a string config value with a fallback. */
export function cfgString(
  widget: WidgetInstance | undefined,
  key: string,
  fallback: string
): string {
  const v = widget?.config?.[key]
  return typeof v === 'string' && v.trim() ? v : fallback
}

/** Read a boolean config value with a fallback. */
export function cfgBool(
  widget: WidgetInstance | undefined,
  key: string,
  fallback: boolean
): boolean {
  const v = widget?.config?.[key]
  return typeof v === 'boolean' ? v : fallback
}

/** Polar -> cartesian helper for arcs/rings. */
export function polar(cx: number, cy: number, r: number, deg: number): { x: number; y: number } {
  const rad = ((deg - 90) * Math.PI) / 180
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
}

/** SVG arc path from startDeg to endDeg (clockwise, 0deg = top). */
export function arcPath(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number
): string {
  const sweep = Math.min(359.999, Math.max(0, endDeg - startDeg))
  const s = polar(cx, cy, r, startDeg)
  const e = polar(cx, cy, r, startDeg + sweep)
  const large = sweep > 180 ? 1 : 0
  return `M${s.x.toFixed(2)},${s.y.toFixed(2)} A${r},${r} 0 ${large} 1 ${e.x.toFixed(2)},${e.y.toFixed(2)}`
}

/**
 * Wrap CSS animation rules so they are dropped for static renders and
 * disabled for users who prefer reduced motion.
 */
export function motionCss(css: string, forceStatic?: boolean): string {
  if (forceStatic) return ''
  return `${css}\n@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }`
}

/** Avatar `<image>` (inlined by the engine pipeline) clipped by `clipId`. */
export function avatarImage(
  url: string,
  x: number,
  y: number,
  w: number,
  h: number,
  clipId?: string,
  extra = ''
): string {
  if (!url) return ''
  const clip = clipId ? ` clip-path="url(#${clipId})"` : ''
  return `<image href="${escapeXml(url)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"${clip} ${extra}/>`
}
