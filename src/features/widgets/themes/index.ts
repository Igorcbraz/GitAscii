import type { WidgetId } from '@/constants'
import { WIDGET_IDS } from '@/constants/widgetIds'

import { renderBoardingPass } from './packs/airport'
import { f1Meta, f1Renderers } from './packs/f1'
import { renderJersey } from './packs/nba'
import { renderPressNewspaper } from './packs/press'
import { shrekMeta, shrekRenderers } from './packs/shrek'
import { wrappedMeta, wrappedRenderers } from './packs/wrapped'
import { y2kMeta, y2kRenderers } from './packs/y2k'
import type { ThemePackMeta, ThemeRendererFn, ThemeRendererMap } from './types'

export type { ThemeCatalogEntry, ThemePackMeta, ThemeRendererFn, ThemeRendererMap } from './types'

export const THEME_PACKS: readonly ThemePackMeta[] = [wrappedMeta, shrekMeta, f1Meta, y2kMeta]

export const THEME_RENDERERS: ThemeRendererMap = {
  [WIDGET_IDS.PRESS_NEWSPAPER]: renderPressNewspaper,
  [WIDGET_IDS.AIRPORT_BOARDING_PASS]: renderBoardingPass,
  [WIDGET_IDS.NBA_JERSEY]: renderJersey,
  ...wrappedRenderers,
  ...shrekRenderers,
  ...f1Renderers,
  ...y2kRenderers,
}

export const THEME_RENDERER_ENTRIES = Object.entries(THEME_RENDERERS) as Array<
  [WidgetId, ThemeRendererFn]
>
