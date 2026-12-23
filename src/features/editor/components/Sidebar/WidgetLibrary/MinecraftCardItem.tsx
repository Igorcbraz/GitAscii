'use client'

import { Plus } from 'lucide-react'

import type { WidgetCatalogItem } from '../../../config/widgets'
import { handleWidgetDragEnd, handleWidgetDragStart } from '../widgetDragHelper'

interface MinecraftCardItemProps {
  item: WidgetCatalogItem
  onAdd: (id: string) => void
  onHover: (item: WidgetCatalogItem, rect: DOMRect) => void
  onLeave: () => void
}

export function MinecraftCardItem({ item, onAdd, onHover, onLeave }: MinecraftCardItemProps) {
  const marks: Record<string, string> = {
    hud: 'M1 18v-5h6V8h6V3h6v7h6v4h6v5Z',
    inventory: 'M2 7l14-5 14 5-14 5ZM2 9l13 5v8L2 17Zm16 5 12-5v8l-12 5Z',
    chat: 'M1 4q7-3 14 1v15q-7-4-14-1Zm16 1q7-4 14-1v15q-7-3-14 1Z',
    achievement: 'M5 2h5v5h4V2h5v5h4V2h4v11l-8 4v2h4v3H9v-3h4v-2l-8-4Z',
    server: 'M1 13l14-7 15 7-15 8Zm11-9 5-3 6 3v6l-6 3-5-3Z',
    'death-screen': 'M0 21 14 6v-5h8l-4 3h-3v2l16 15Z',
    freight: 'M1 5h30l-4 12H5Zm5 14h5v3H6Zm15 0h5v3h-5Z',
    beacon: 'M4 19h24v3H4Zm4-4h16v3H8Zm5-4h6v3h-6Zm1-11h4v10h-4Z',
  }
  const key = item.id.slice('minecraft-'.length)
  return (
    <button
      type="button"
      draggable
      onDragStart={(e) => handleWidgetDragStart(e, item)}
      onDragEnd={handleWidgetDragEnd}
      onClick={() => onAdd(item.id)}
      data-testid={`add-widget-${item.id}`}
      onMouseEnter={(e) => onHover(item, e.currentTarget.getBoundingClientRect())}
      onMouseLeave={onLeave}
      onFocus={(e) => onHover(item, e.currentTarget.getBoundingClientRect())}
      onBlur={onLeave}
      className="group flex h-8 w-full cursor-pointer items-center gap-2 border-l-2 border-[#527d40] bg-[#26251f] px-2 text-left text-xs text-[#f7fbf3] shadow-[inset_0_-2px_#14281e] hover:bg-[#403b2e] focus-visible:outline-2 focus-visible:outline-[#b5eb76]"
    >
      <span className="grid h-7 w-10 shrink-0 place-items-center border-r border-[#605440] bg-[#191b18] text-[#cfb389]">
        <svg
          viewBox="0 0 32 24"
          width="27"
          height="21"
          aria-hidden
          className="motion-safe:transition-transform motion-safe:duration-300 group-hover:-translate-y-0.5 group-focus-visible:-translate-y-0.5"
        >
          <path d={marks[key]} fill="currentColor" />
        </svg>
      </span>
      <span className="min-w-0 flex-1 truncate">{item.name}</span>
      <Plus size={15} aria-hidden="true" className="shrink-0 text-[#b5eb76]" />
    </button>
  )
}
