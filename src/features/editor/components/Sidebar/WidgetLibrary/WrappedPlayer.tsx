import { ChevronLeft, ChevronRight, Pause, Play, Plus, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { WIDGET_IDS as ids } from '@/constants/widgetIds'
import { wrappedMeta, wrappedRenderers } from '@/features/widgets/themes/packs/wrapped'
import { type Story, storyData } from '@/features/widgets/themes/shared/wrappedData'
import { wrappedFonts } from '@/features/widgets/themes/shared/wrappedFonts'
import { useI18n } from '@/i18n'
import { handleSvgImageError } from '@/utils/svgImageFallback'
import { sanitizeSvg } from '@/utils/svgSanitizer'

import { useEditorStore } from '../../../store/editorStore'
import styles from './WrappedPlayer.module.css'

type TranslateFn = (
  key: string,
  defaultValue?: string,
  variables?: Record<string, string>
) => string

function caption(id: string, s: Story, t: TranslateFn, locale: string) {
  const {
    total,
    active,
    days,
    longest,
    weekend,
    projects,
    project,
    languages,
    denominator,
    stars,
    delta,
    bestMonth,
  } = s
  const share = (a: number, b: number) => Math.round((100 * a) / b) + '%'
  if (id === ids.WRAPPED_TOP_LANGUAGES && denominator) {
    const top = languages.slice(0, 2)
    const names = top.map(([name]) => name).join(' + ')
    const pct = share(
      top.reduce((n, [, v]) => n + v, 0),
      denominator
    )
    return s.rankByStars
      ? t('editor.wrapped_player.caption_langs_stars', '{names} made up {pct} of ranked stars.', {
          names,
          pct,
        })
      : t(
          'editor.wrapped_player.caption_langs_projects',
          '{names} made up {pct} of projects with a language.',
          { names, pct }
        )
  }
  if (id === ids.WRAPPED_TOP_REPO && project && stars) {
    const pct = share(project.stargazers_count, stars)
    return t('editor.wrapped_player.caption_top_repo', '{pct} of your stars went to {name}.', {
      pct,
      name: project.name,
    })
  }
  if (id === ids.WRAPPED_SUMMARY)
    return t(
      'editor.wrapped_player.caption_summary',
      '@{login} • {count} projects, one signature.',
      {
        login: s.login,
        count: String(projects.length),
      }
    )
  if (total) {
    if (id === ids.WRAPPED_INTRO)
      return t('editor.wrapped_player.caption_intro', 'You showed up on {active} of {days} days.', {
        active: String(active),
        days: String(days.length),
      })
    if (id === ids.WRAPPED_RECEIPT) {
      const avg = new Intl.NumberFormat(locale === 'pt' ? 'pt-BR' : locale, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }).format(total / active)
      return t(
        'editor.wrapped_player.caption_receipt',
        'You averaged {avg} contributions per active day.',
        { avg }
      )
    }
    if (id === ids.WRAPPED_PERSONA)
      return t(
        'editor.wrapped_player.caption_persona',
        '{pct} of your activity happened on weekends.',
        { pct: share(weekend, total) }
      )
    if (id === ids.WRAPPED_TOTAL_COMMITS && delta !== null) {
      if (delta === 0) {
        return t('editor.wrapped_player.caption_commits_same', 'Two periods, the same count.')
      }
      return delta > 0
        ? t(
            'editor.wrapped_player.caption_commits_more',
            '{count} more contributions than the previous 30 days.',
            { count: String(Math.abs(delta)) }
          )
        : t(
            'editor.wrapped_player.caption_commits_fewer',
            '{count} fewer contributions than the previous 30 days.',
            { count: String(Math.abs(delta)) }
          )
    }
    if (id === ids.WRAPPED_ERAS && bestMonth && s.c.wrapEra !== 'days')
      return t(
        'editor.wrapped_player.caption_eras',
        'One month accounted for {pct} of your activity.',
        { pct: share(bestMonth[1], total) }
      )
    return t('editor.wrapped_player.caption_streak', 'Your longest streak lasted {longest} days.', {
      longest: String(longest),
    })
  }
  return days.length
    ? s.range
    : t('editor.wrapped_player.calendar_unavailable', 'Calendar unavailable')
}

export function WrappedPlayer({ onAdd }: { onAdd: (id: string) => void }) {
  const { t, language } = useI18n()
  const reduce = useReducedMotion()
  const [direction, setDirection] = useState(1)
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const [playing, setPlaying] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const data = useEditorStore((s) => s.githubData)
  const layout = useEditorStore((s) => s.config)
  const tracks = wrappedMeta.entries
  const track = tracks[index]
  const label = t('editor.wrapped_player.play_recap', 'Play recap')
  const last = index === tracks.length - 1
  useEffect(() => {
    if (!open || !playing) return
    const timer = setTimeout(() => {
      if (last) setPlaying(false)
      else {
        setDirection(1)
        setIndex((i) => i + 1)
      }
    }, 7000)
    return () => clearTimeout(timer)
  }, [open, playing, index, last])
  if (!data || !layout || data.isDemo) return null
  const existing = layout.widgets.find((w) => w.widgetId === track.id)
  const config = existing?.config ?? { wrapLocale: language === 'pt' ? 'pt' : 'en' }
  const svg = open
    ? wrappedRenderers[track.id]?.(
        {
          widgetId: track.id,
          instanceId: 'player_' + track.id,
          size: track.defaultSize,
          config,
          position: { x: 0, y: 0 },
          visible: true,
          locked: false,
          zIndex: 1,
        },
        data,
        layout.globalStyles
      )
    : ''
  const jump = (next: number) => {
    setDirection(next < index ? -1 : 1)
    setPlaying(false)
    setIndex(Math.max(0, Math.min(tracks.length - 1, next)))
  }
  const trackLabel = t(`widget.catalog.${track.id}.name`, track.name)
  return (
    <>
      <style>{wrappedFonts}</style>
      <button
        type="button"
        className={styles.launch}
        title={label}
        aria-label={label}
        onClick={() => {
          setDirection(1)
          setIndex(0)
          setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
          setOpen(true)
          dialog.current?.showModal()
        }}
      >
        <Play fill="currentColor" size={13} />
      </button>
      <dialog
        ref={dialog}
        className={styles.player}
        aria-label={label}
        onClose={() => {
          setOpen(false)
          setPlaying(false)
        }}
        onKeyDown={(e) => {
          e.stopPropagation()
          if (e.key === 'ArrowRight') jump(index + 1)
          if (e.key === 'ArrowLeft') jump(index - 1)
        }}
      >
        {open && (
          <>
            <div className={styles.timeline}>
              {tracks.map((item, i) => {
                const itemName = t(`widget.catalog.${item.id}.name`, item.name)
                return (
                  <button
                    key={item.id}
                    title={itemName}
                    aria-label={itemName}
                    type="button"
                    onClick={() => jump(i)}
                    aria-current={i === index}
                    data-done={i < index}
                    data-playing={playing && i === index}
                  />
                )
              })}
            </div>
            <div className={styles.top}>
              <b>{t('editor.sidebar.filter.wrapped', 'GitHub Wrapped')}</b>
              <span>
                0{index + 1} / 0{tracks.length}
              </span>
              <button
                aria-label={t('editor.wrapped_player.close', 'Close')}
                type="button"
                onClick={() => dialog.current?.close()}
              >
                <X size={19} />
              </button>
            </div>
            <div className={styles.stage}>
              <AnimatePresence custom={direction} initial={false}>
                <motion.div
                  className={styles.scene}
                  key={track.id}
                  custom={direction}
                  variants={{
                    enter: (d: number) => ({ opacity: 0, x: d * 95, scale: 0.9, rotate: d * 3 }),
                    center: { opacity: 1, x: 0, scale: 1, rotate: 0 },
                    exit: (d: number) => ({
                      opacity: 0,
                      x: -d * 115,
                      scale: 0.93,
                      rotate: -d * 3,
                      transition: { duration: 0.22 },
                    }),
                  }}
                  initial={reduce ? false : 'enter'}
                  animate="center"
                  exit={reduce ? undefined : 'exit'}
                  transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  <h2>{caption(track.id, storyData(data, config), t, language)}</h2>
                  <div
                    className={styles.art}
                    dangerouslySetInnerHTML={{ __html: sanitizeSvg(svg ?? '') }}
                    onErrorCapture={handleSvgImageError}
                  />
                </motion.div>
              </AnimatePresence>
            </div>
            <div className={styles.controls}>
              <button
                type="button"
                aria-label={t('editor.wrapped_player.previous', 'Previous')}
                disabled={!index}
                onClick={() => jump(index - 1)}
              >
                <ChevronLeft />
              </button>
              <button
                type="button"
                aria-label={
                  playing
                    ? t('editor.wrapped_player.pause', 'Pause')
                    : t('editor.wrapped_player.play', 'Play')
                }
                onClick={() => {
                  if (!playing && last) setIndex(0)
                  setPlaying(!playing)
                }}
              >
                {playing ? <Pause /> : <Play />}
              </button>
              <button
                type="button"
                aria-label={t('editor.wrapped_player.next', 'Next')}
                disabled={last}
                onClick={() => jump(index + 1)}
              >
                <ChevronRight />
              </button>
              <button
                type="button"
                className={styles.add}
                onClick={() => {
                  onAdd(track.id)
                  const state = useEditorStore.getState()
                  const added = state.config?.widgets.at(-1)
                  if (
                    added?.widgetId === track.id &&
                    !layout.widgets.some((w) => w.instanceId === added.instanceId)
                  )
                    state.updateWidgetConfig(added.instanceId, config)
                  dialog.current?.close()
                }}
              >
                <Plus size={16} />
                {trackLabel}
              </button>
              <button
                type="button"
                className={styles.template}
                title={t(
                  'editor.wrapped_player.replace_layout_title',
                  'Replace the layout with all 8 stories'
                )}
                onClick={() => {
                  useEditorStore.getState().applyTemplate('wrapped')
                  dialog.current?.close()
                }}
              >
                {t('editor.wrapped_player.use_full_template', 'Use full template')}
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  )
}
