'use client'

import { ChevronDown, ChevronRight, Pause, Play, Plus, SkipBack, SkipForward } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import React from 'react'

import type { ThemePackMeta } from '@/features/widgets/themes/types'

import type { WidgetCatalogItem } from '../../../config/widgets'
import { handleWidgetDragEnd, handleWidgetDragStart } from '../widgetDragHelper'
import { CategoryFold } from './CategoryFold'
import styles from './ThemePack.module.css'
import { WrappedPlayer } from './WrappedPlayer'

interface ThemePackCardItemProps {
  item: WidgetCatalogItem
  pack: ThemePackMeta
  onAdd: (id: string) => void
  onHover: (item: WidgetCatalogItem, rect: DOMRect) => void
  onLeave: () => void
}

interface SectionProps extends Omit<ThemePackCardItemProps, 'item'> {
  items: WidgetCatalogItem[]
  label: string
  previewLabel: string
  collapsed: boolean
  expanded: boolean
  toggle: () => void
  expand: () => void
  more: string
}

function TrackCover({ index }: { index: number }) {
  const fills = [
    '#d3ff35',
    '#131212',
    '#fdf8e9',
    '#9386ff',
    '#ff99ce',
    '#ff623c',
    '#ff99ce',
    '#e9ddfd',
  ]
  return (
    <svg className={styles.sleeve} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" fill={fills[index]} />
      {index === 0 ? (
        <g fill="none" stroke="#141313" strokeWidth="1.8">
          {Array.from({ length: 7 }, (_, i) => (
            <circle key={i} cx={21 - i} cy="14" r={19 - i * 2.6} />
          ))}
        </g>
      ) : index === 1 ? (
        <g transform="rotate(-18 16 16)">
          {['#d3ff35', '#ff99ce', '#9386ff', '#fff'].map((fill, i) => (
            <rect key={i} fill={fill} x="2" y={3 + i * 7} width={30 - i * 5} height="5" />
          ))}
        </g>
      ) : index === 2 ? (
        <>
          <path d="M4 6H28M4 11H18M22 11H28M4 15H28" stroke="#161615" strokeWidth="2" />
          <path d="M4 23H28" stroke="#141313" strokeWidth="7" strokeDasharray="2 1 1 1" />
        </>
      ) : index === 3 ? (
        <path
          d="M1 18H6L10 7 15 25 20 2 24 21 29 12 34 12"
          fill="none"
          stroke="#101010"
          strokeWidth="3.5"
        />
      ) : index === 4 ? (
        <g>
          {Array.from({ length: 10 }, (_, i) => (
            <ellipse key={i} cx="16" cy="6" rx="3.5" ry="9" transform={`rotate(${i * 36} 16 16)`} />
          ))}
          <circle cx="16" cy="16" r="4" fill="#d3ff35" />
        </g>
      ) : index === 5 ? (
        <>
          <circle cx="13" cy="18" r="15" />
          <circle cx="13" cy="18" r="8" fill="none" stroke="#fff" />
          <circle cx="13" cy="18" r="4" fill="#d3ff35" />
        </>
      ) : index === 6 ? (
        <path d="M0 28Q7 4 14 17T32 1V32H0Z" fill="#321dad" stroke="#121212" strokeWidth="2" />
      ) : (
        <>
          <path d="M-2 31Q15 6 34 31" fill="#4827fc" />
          <circle cx="16" cy="11" r="9" fill="#171516" />
        </>
      )}
    </svg>
  )
}
function Mark({ id, index, icon: Icon }: { id: string; index: number; icon: React.ElementType }) {
  switch (id) {
    case 'y2k':
      return null
    case 'wrapped':
      return <TrackCover index={index} />
    case 'f1':
      return (
        <svg width="28" height="20" viewBox="0 0 32 22" fill="none" aria-hidden="true">
          {index === 0 ? (
            [2, 8, 14, 20, 26].map((x, i) => (
              <g key={x}>
                <rect x={x} y="3" width="5" height="15" rx="1" fill="#30303a" />
                <circle cx={x + 2.5} cy="8" r="1.9" fill="#ff514b" />
                <circle cx={x + 2.5} cy="14" r="1.9" fill={i < 3 ? '#ff514b' : '#773536'} />
              </g>
            ))
          ) : index === 1 ? (
            [5, 11, 17].map((y, i) => (
              <g key={y}>
                <path d={`M3 ${y} h${24 - i * 4}`} stroke="#cbd0d8" strokeWidth="2" />
                <rect
                  x="2"
                  y={y - 2}
                  width="4"
                  height="4"
                  fill={['#bd79ff', '#42d09e', '#ffcd51'][i]}
                />
              </g>
            ))
          ) : index === 2 ? (
            <>
              <path d="M3 17C2 5 9 1 18 2c7 0 11 5 11 12l-3 5H7Z" fill="#ebebee" />
              <path d="m15 8 14 1-1 5-13-2Z" fill="#21212d" />
              <path d="m5 14 8 4h12" stroke="#ec2922" strokeWidth="2" />
            </>
          ) : (
            <path d="M1 13h5l3-8 4 14 4-15 3 10 3-5 2 4h6" stroke="#42dfa3" strokeWidth="2" />
          )}
        </svg>
      )
    default:
      return <Icon size={15} />
  }
}

export function ThemePackSection({
  pack,
  items,
  label,
  previewLabel,
  collapsed,
  expanded,
  toggle,
  expand,
  more,
  onAdd,
  onHover,
  onLeave,
}: SectionProps) {
  const [selection, setSelection] = React.useState('')
  const limit = pack.id === 'y2k' ? items.length : 3
  const visible = expanded ? items : items.slice(0, limit)
  const current = Math.max(
    0,
    visible.findIndex((item) => item.id === selection)
  )
  const move = (step: number) =>
    setSelection(visible[(current + step + visible.length) % visible.length].id)
  const player = pack.id === 'y2k'
  const keyboardPreview = pack.id === 'wrapped' || pack.id === 'shrek'
  const Icon = pack.icon
  function row(item: WidgetCatalogItem) {
    const index = pack.entries.findIndex((entry) => entry.id === item.id)
    return (
      <button
        type="button"
        key={item.id}
        draggable
        data-testid={`add-widget-${item.id}`}
        title={item.desc}
        className={styles.row}
        data-current={player && item === visible[current]}
        onClick={() => onAdd(item.id)}
        onDragStart={(e) => handleWidgetDragStart(e, item)}
        onDragEnd={handleWidgetDragEnd}
        onMouseEnter={(e) => {
          if (player) setSelection(item.id)
          onHover(item, e.currentTarget.getBoundingClientRect())
        }}
        onMouseLeave={onLeave}
        onBlur={keyboardPreview ? onLeave : undefined}
        onFocus={(e) => {
          if (keyboardPreview) onHover(item, e.currentTarget.getBoundingClientRect())
          if (player) setSelection(item.id)
        }}
      >
        <span aria-hidden="true">
          <Mark id={pack.id} index={index} icon={item.icon} />
        </span>
        {pack.id === 'wrapped' && <small className={styles.trackId}>{'0' + (index + 1)}</small>}
        <strong>{item.name}</strong>
        {pack.id === 'wrapped' && (
          <i className={styles.meter} aria-hidden="true">
            {[1, 2, 3, 4, 5].map((i) => (
              <b key={i} />
            ))}
          </i>
        )}
        {pack.id === 'f1' && <i className={styles.sectors} aria-hidden="true" />}
        {pack.id === 'shrek' && (
          <span aria-hidden="true" className={styles.process}>
            {['28 GB', 'CLI', 'PNG', 'LIVE'][index]}
          </span>
        )}
        {player ? <ChevronRight size={16} /> : <Plus size={14} />}
      </button>
    )
  }
  return (
    <section className={`${styles.pack} ${styles[pack.id]}`}>
      <div className={styles.screen}>
        <button type="button" className={styles.title} aria-expanded={!collapsed} onClick={toggle}>
          {player ? <Play size={12} fill="currentColor" /> : <Icon size={15} />}
          <strong>{label}</strong>
          {pack.id === 'wrapped' && (
            <i className={styles.wave} aria-hidden="true">
              {Array.from({ length: 9 }, (_, i) => (
                <b key={i} style={{ transform: 'rotate(' + i * 12 + 'deg)' }} />
              ))}
            </i>
          )}
          {player ? <i /> : <small>{items.length}</small>}
          <ChevronDown size={15} style={{ transform: collapsed ? 'rotate(-90deg)' : undefined }} />
        </button>
        {pack.id === 'wrapped' && <WrappedPlayer onAdd={onAdd} />}
        <CategoryFold open={!collapsed}>
          <>
            {items.slice(0, limit).map(row)}
            <AnimatePresence initial={false}>
              {expanded && items.length > limit && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  style={{ overflow: 'hidden' }}
                >
                  {items.slice(limit).map(row)}
                </motion.div>
              )}
            </AnimatePresence>
            {items.length > limit && (
              <button
                type="button"
                className="group w-full py-2.5 mt-2 cursor-pointer flex items-center justify-center gap-2 text-caption font-inter-tight font-medium text-ash hover:text-signal-lime uppercase tracking-[0.16em] border border-dashed border-graphite hover:border-signal-lime/40 bg-void-black/40 hover:bg-signal-lime/5 rounded-xs transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-0.5"
                aria-expanded={expanded}
                onClick={expand}
              >
                {more}
              </button>
            )}
          </>
        </CategoryFold>
      </div>
      <CategoryFold open={player && !collapsed}>
        <div className={styles.wheel}>
          <button type="button" onClick={toggle}>
            MENU
          </button>
          <button
            type="button"
            aria-label={visible[(current + visible.length - 1) % visible.length].name}
            onClick={() => move(-1)}
          >
            <SkipBack size={16} fill="currentColor" />
          </button>
          <button
            type="button"
            aria-label={visible[current].name}
            onClick={() => onAdd(visible[current].id)}
          >
            <Plus size={14} />
          </button>
          <button
            type="button"
            aria-label={visible[(current + 1) % visible.length].name}
            onClick={() => move(1)}
          >
            <SkipForward size={16} fill="currentColor" />
          </button>
          <button
            type="button"
            aria-label={previewLabel + ' ' + visible[current].name}
            onClick={(e) => onHover(visible[current], e.currentTarget.getBoundingClientRect())}
            onMouseLeave={onLeave}
            onBlur={onLeave}
          >
            <Play size={12} fill="currentColor" />
            <Pause size={12} fill="currentColor" />
          </button>
        </div>
      </CategoryFold>
    </section>
  )
}
