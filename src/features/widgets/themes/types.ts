import type { WidgetCategory, WidgetId } from '@/constants'
import type { GlobalStyles, NormalizedGitHubData, WidgetInstance } from '@/engine/types'

/**
 * Pure SVG renderer used by themed packs. Mirrors `WidgetRendererFn` from the
 * engine registry; kept here so pack modules never import the registry
 * (which would create a circular dependency).
 */
export type ThemeRendererFn = (
  widget: WidgetInstance,
  data: NormalizedGitHubData,
  globalStyles: GlobalStyles,
  forceStatic?: boolean
) => string

export type ThemeRendererMap = Partial<Record<WidgetId, ThemeRendererFn>>

export type ThemeBadgeType =
  'popular' | 'essential' | 'highlight' | 'interactive' | 'trending' | 'new'

/** Editor catalog metadata for a single themed widget (no rendering code). */
export interface ThemeCatalogEntry {
  id: WidgetId
  name: string
  desc: string
  /** lucide-react icon component */
  icon: React.ElementType
  defaultSize: { width: number; height: number }
  badge?: { text: string; type: ThemeBadgeType }
}

/** Visual identity of a pack, used for its editor library section header. */
export interface ThemePackMeta {
  id: string
  category: WidgetCategory
  label: string
  tagline: string
  /** Section header styling in the editor sidebar. */
  swatch: {
    background: string
    foreground: string
    accent: string
    fontFamily?: string
  }
  icon: React.ElementType
  entries: ThemeCatalogEntry[]
}
