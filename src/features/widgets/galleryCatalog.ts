import { WIDGET_IDS } from '@/constants'
import { WIDGET_CATALOG } from '@/features/editor/config/widgets'

const aliasToWidgetId: Record<string, string> = {
  streak: WIDGET_IDS.STREAK_STATS,
  ascii: WIDGET_IDS.ASCII_ART,
  stack: WIDGET_IDS.TECH_STACK,
}

export function widgetIdForGallery(id: string) {
  return aliasToWidgetId[id] ?? id
}

export const recentWidgets = [
  WIDGET_IDS.WRAPPED_RECEIPT,
  WIDGET_IDS.Y2K_IPOD,
  WIDGET_IDS.F1_TIMING_TOWER,
  WIDGET_IDS.SHREK_STORYBOOK,
  WIDGET_IDS.PRESS_NEWSPAPER,
  WIDGET_IDS.AIRPORT_BOARDING_PASS,
].flatMap((id) => {
  const entry = WIDGET_CATALOG.find((widget) => widget.id === id)
  if (!entry) return []
  return [
    {
      id,
      icon: entry.icon,
      name: entry.name,
      description: entry.desc ?? '',
    },
  ]
})
