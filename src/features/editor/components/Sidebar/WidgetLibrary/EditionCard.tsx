import { Plus } from 'lucide-react'
import { motion, useReducedMotion, useSpring } from 'motion/react'

import { WIDGET_IDS } from '@/constants/widgetIds'
import { masthead, mastheadWidth } from '@/features/widgets/themes/shared/masthead'

import { handleWidgetDragEnd, handleWidgetDragStart } from '../widgetDragHelper'
import styles from './EditionCard.module.css'
import type { WidgetCardItemProps } from './WidgetCardItem'

export function EditionCard({ item, onAdd, onHover, onLeave }: WidgetCardItemProps) {
  // Keep pointer tracking on its own layer so it never restarts the entrance.
  const reduced = useReducedMotion()
  const spring = { stiffness: 175, damping: 19, mass: 0.7 }
  const rotateX = useSpring(0, spring)
  const rotateZ = useSpring(0, spring)
  const paper = item.id === WIDGET_IDS.PRESS_NEWSPAPER
  const ticket = item.id === WIDGET_IDS.AIRPORT_BOARDING_PASS
  return (
    <button
      type="button"
      draggable
      data-testid={`add-widget-${item.id}`}
      className={`group ${styles.card} ${paper ? styles.paper : ticket ? styles.ticket : styles.jersey}`}
      onPointerMove={(e) => {
        if (reduced || e.pointerType === 'touch') return
        const el = e.currentTarget
        const rect = el.getBoundingClientRect()
        const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
        const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height))
        rotateZ.set((x - 0.5) * 5)
        rotateX.set((0.5 - y) * 18)
      }}
      onPointerLeave={() => {
        rotateZ.set(0)
        rotateX.set(0)
      }}
      onClick={() => onAdd(item.id)}
      onDragStart={(e) => handleWidgetDragStart(e, item)}
      onDragEnd={handleWidgetDragEnd}
      onMouseEnter={(e) => onHover(item, e.currentTarget.getBoundingClientRect())}
      onMouseLeave={onLeave}
      onFocus={(e) => onHover(item, e.currentTarget.getBoundingClientRect())}
      onBlur={onLeave}
    >
      <motion.span className={styles.tracking} style={{ rotateX, rotateZ }}>
        <span className={styles.stage}>
          {paper ? (
            <>
              <span className={styles.sheet} aria-hidden="true" />
              <svg role="img" aria-label={item.name} viewBox={`0 -1800 ${mastheadWidth} 2350`}>
                <path fill="currentColor" d={masthead} />
              </svg>
              <i className={styles.corner} aria-hidden="true" />
              <svg
                data-gesture="underline"
                className={styles.pencil}
                aria-hidden="true"
                viewBox="0 0 210 12"
              >
                <path d="M3 8 Q60 0 204 4 Q137 5 42 10" pathLength="1" />
              </svg>
            </>
          ) : ticket ? (
            <>
              <span className={styles.flight}>
                <svg data-gesture="flight" aria-hidden="true" viewBox="0 0 40 40">
                  <path
                    fill="currentColor"
                    d="M18 4Q20 -2 22 4L23 15 38 25V28L23 23 22 33 28 37V39L20 37 12 39V37L18 33 17 23 2 28V25L17 15Z"
                  />
                </svg>
              </span>
              <strong>{item.name}</strong>
              <b className={styles.barcode} aria-hidden="true" />
            </>
          ) : (
            <>
              <strong>{item.name}</strong>
              <span className={styles.court} aria-hidden="true">
                <svg className={styles.ball} viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="48" fill="#ff7135" stroke="#201027" strokeWidth="4" />
                  <path
                    d="M2 50H98 M50 2V98 M17 15C48 28 48 72 17 85 M83 15C52 28 52 72 83 85"
                    fill="none"
                    stroke="#201027"
                    strokeWidth="4"
                  />
                  <path d="M13 35Q20 16 40 11" stroke="#ffba65" strokeWidth="4" fill="none" />
                </svg>
              </span>
              <span className={styles.rip} aria-hidden="true" />
              <span data-gesture="shirt" className={styles.uniform}>
                <svg viewBox="0 0 52 60" aria-hidden="true">
                  <path
                    d="M11 5L19 3Q26 16 33 3L41 5Q38 19 48 23V57H4V23Q14 19 11 5Z"
                    fill="#ffbf24"
                    stroke="#fff"
                    strokeWidth="2"
                  />
                  <path
                    d="M18 4Q26 21 34 4M12 6Q15 19 6 24V56M40 6Q37 19 46 24V56"
                    stroke="#542385"
                    strokeWidth="3"
                    fill="none"
                  />
                  <path
                    d="M14 29V25H23V36H14V46H23V42M29 25H38V46H29M30 35H38"
                    stroke="white"
                    strokeWidth="6"
                    fill="none"
                  />
                  <path
                    d="M14 29V25H23V36H14V46H23V42M29 25H38V46H29M30 35H38"
                    stroke="#452174"
                    strokeWidth="4"
                    fill="none"
                  />
                </svg>
              </span>
            </>
          )}
          <span className={styles.add} aria-hidden="true">
            <Plus size={15} />
          </span>
        </span>
      </motion.span>
    </button>
  )
}
