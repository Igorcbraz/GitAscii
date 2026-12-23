'use client'

import {
  Activity,
  ArrowDown,
  ArrowUp,
  AtSign,
  AudioLines,
  BarChart2,
  Barcode,
  Calendar,
  CalendarDays,
  Check,
  Clock,
  Code2,
  Disc3,
  ExternalLink,
  FileText,
  Flame,
  FolderGit2,
  GitFork,
  Globe,
  Hash,
  Layers,
  Percent,
  Receipt,
  Search,
  Sparkles,
  Star,
  Tag,
  TrendingUp,
  Type,
  User,
  X,
} from 'lucide-react'
import type React from 'react'
import { useState } from 'react'

import { Switch } from '@/components/ui/Switch'
import { COMMON_LANGUAGES } from '@/constants'
import { WIDGET_IDS as ids } from '@/constants/widgetIds'
import type { WidgetInstance } from '@/engine/types'
import { palettes } from '@/features/widgets/themes/shared/wrappedData'
import { useI18n } from '@/i18n'

import { useEditorStore } from '../../store/editorStore'

const inputCls =
  'w-full min-w-0 bg-graphite border border-graphite text-chalk font-inter-tight text-note px-2.5 py-1.5 rounded-xs focus:border-signal-lime focus:outline-none placeholder:text-ash/60'

const searchInputCls =
  'w-full min-w-0 bg-graphite border border-graphite text-chalk font-inter-tight text-eyebrow pl-7 pr-2 py-1.5 rounded-xs focus:border-signal-lime focus:outline-none placeholder:text-ash/60'

const SUMMARY_ROWS = [
  {
    id: 'contributions',
    key: 'editor.properties.contributions',
    fallback: 'Contributions',
    Icon: Activity,
  },
  {
    id: 'active',
    key: 'editor.properties.wrapped.active_days',
    fallback: 'Active Days',
    Icon: CalendarDays,
  },
  {
    id: 'language',
    key: 'editor.properties.edition.top_language',
    fallback: 'Top Language',
    Icon: Code2,
  },
  {
    id: 'project',
    key: 'editor.properties.wrapped.top_project',
    fallback: 'Top project',
    Icon: FolderGit2,
  },
  { id: 'stars', key: 'editor.properties.stars', fallback: 'Stars', Icon: Star },
] as const

export function WrappedControls({ widget }: { widget: WidgetInstance }) {
  const { t } = useI18n()
  const { widgetId: id, instanceId, config: c } = widget
  const all = useEditorStore((s) => s.config?.widgets)
  const repos = useEditorStore((s) => s.githubData?.repos) ?? []
  const update = useEditorStore((s) => s.updateWidgetConfig)
  const bulk = useEditorStore((s) => s.updateWidgetsConfig)
  const [query, setQuery] = useState('')
  const [synced, setSynced] = useState(false)

  const set = (k: string, v: unknown) => {
    update(instanceId, { [k]: v })
    setSynced(false)
  }

  const renderToggle = (
    key: string,
    title: string,
    Icon: React.ComponentType<{ size?: number; className?: string }>
  ) => {
    const checked = c[key] !== false
    return (
      <div className="flex items-center justify-between p-2 bg-graphite rounded-sm border border-graphite">
        <label
          className="flex items-center gap-1.5 text-eyebrow text-chalk font-inter-tight cursor-pointer"
          onClick={() => set(key, !checked)}
        >
          <Icon size={12} className="text-ash shrink-0" />
          <span>{title}</span>
        </label>
        <Switch checked={checked} onChange={(v) => set(key, v)} />
      </div>
    )
  }

  const renderInput = (
    key: string,
    label: string,
    maxLength: number,
    Icon: React.ComponentType<{ size?: number; className?: string }>,
    placeholder = t('editor.properties.auto', 'Automatic')
  ) => (
    <div className="space-y-1">
      <label className="flex items-center gap-1.5 text-eyebrow text-ash">
        <Icon size={11} className="shrink-0" />
        <span>{label}</span>
      </label>
      <input
        className={inputCls}
        maxLength={maxLength}
        value={String(c[key] ?? '')}
        placeholder={placeholder}
        onChange={(e) => set(key, e.target.value)}
      />
    </div>
  )

  const renderGroup = (
    key: string,
    label: string,
    items: readonly {
      value: string | number
      title: string
      Icon?: React.ComponentType<{ size?: number; className?: string }>
    }[]
  ) => (
    <div className="space-y-1.5">
      <label className="text-eyebrow text-ash block">{label}</label>
      <div className={`grid gap-1 ${items.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
        {items.map(({ value, title, Icon }) => {
          const active = (c[key] ?? items[0].value) === value
          return (
            <button
              key={String(value)}
              type="button"
              aria-pressed={active}
              onClick={() => set(key, value)}
              className={`flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-xs text-eyebrow transition-all cursor-pointer border ${
                active
                  ? 'bg-signal-lime text-black border-signal-lime font-bold'
                  : 'bg-graphite text-ash border-graphite hover:border-slate hover:text-chalk'
              }`}
            >
              {Icon && <Icon size={11} className="shrink-0" />}
              <span className="truncate">{title}</span>
            </button>
          )
        })}
      </div>
    </div>
  )

  const summary = id === ids.WRAPPED_SUMMARY
  const intro = id === ids.WRAPPED_INTRO
  const appearance = {
    wrapPalette: c.wrapPalette ?? 'citrus',
    wrapLocale: c.wrapLocale ?? 'en',
    wrapMotion: c.wrapMotion !== false,
  }
  const tracks = all?.filter((w) => w.widgetId.startsWith('wrapped-')) ?? []

  const hiddenLangs = Array.isArray(c.wrapHideLangs) ? (c.wrapHideLangs as string[]) : []
  const addHiddenLang = (lang: string) => {
    if (!hiddenLangs.some((l) => l.toLowerCase() === lang.toLowerCase())) {
      set('wrapHideLangs', [...hiddenLangs, lang])
    }
  }
  const removeHiddenLang = (lang: string) =>
    set(
      'wrapHideLangs',
      hiddenLangs.filter((l) => l !== lang)
    )

  const hiddenSummaryRows = Array.isArray(c.wrapHiddenRows) ? (c.wrapHiddenRows as string[]) : []
  const defaultRowOrder = SUMMARY_ROWS.map((r) => r.id)
  const rawRowOrder = Array.isArray(c.wrapRowOrder) ? (c.wrapRowOrder as string[]) : defaultRowOrder
  const orderedSummaryRows = [
    ...rawRowOrder
      .map((rowId) => SUMMARY_ROWS.find((r) => r.id === rowId))
      .filter((r): r is (typeof SUMMARY_ROWS)[number] => Boolean(r)),
    ...SUMMARY_ROWS.filter((r) => !rawRowOrder.includes(r.id)),
  ]
  const toggleSummaryRow = (rowId: string, visible: boolean) => {
    const updated = visible
      ? hiddenSummaryRows.filter((r) => r !== rowId)
      : [...hiddenSummaryRows.filter((r) => r !== rowId), rowId]
    set('wrapHiddenRows', updated)
  }
  const moveSummaryRow = (idx: number, dir: -1 | 1) => {
    const next = idx + dir
    if (next < 0 || next >= orderedSummaryRows.length) return
    const idsList = orderedSummaryRows.map((r) => r.id)
    ;[idsList[idx], idsList[next]] = [idsList[next], idsList[idx]]
    set('wrapRowOrder', idsList)
  }

  const wrapCount = Math.max(3, Math.min(5, Number(c.wrapCount) || 5))
  const filteredRepos = repos
    .filter((r) => !r.fork && r.name.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => b.stargazers_count - a.stargazers_count)

  return (
    <div className="space-y-4 pt-3 border-t border-graphite font-inter-tight">
      <div className="flex items-center gap-2 text-signal-lime text-eyebrow uppercase tracking-wider font-medium">
        <AudioLines size={14} />
        <span>{t('editor.sidebar.filter.wrapped', 'GitHub Wrapped')}</span>
      </div>

      <div className="space-y-1.5">
        <label className="text-eyebrow text-ash block">
          {t('editor.properties.wrapped.color_palette', 'Color Palette')}
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {Object.entries(palettes).map(([key, colors]) => {
            const active = appearance.wrapPalette === key
            return (
              <button
                type="button"
                key={key}
                aria-pressed={active}
                onClick={() => set('wrapPalette', key)}
                className={`flex flex-col items-center gap-1 p-1.5 rounded-xs text-[10px] transition-all cursor-pointer border ${
                  active
                    ? 'border-signal-lime bg-signal-lime/15 text-signal-lime font-bold'
                    : 'bg-graphite text-ash border-graphite hover:border-slate hover:text-chalk'
                }`}
              >
                <span className="flex w-full h-3 overflow-hidden rounded-[2px] border border-black/30">
                  {colors.map((fill) => (
                    <span key={fill} className="flex-1" style={{ backgroundColor: fill }} />
                  ))}
                </span>
                <span>{t(`editor.properties.wrapped.palette_${key}`, key).toUpperCase()}</span>
              </button>
            )
          })}
        </div>
      </div>

      {renderGroup('wrapLocale', t('editor.properties.wrapped.card_language', 'Card Language'), [
        { value: 'en', title: 'English', Icon: Globe },
        { value: 'pt', title: 'Português', Icon: Globe },
      ])}

      {renderToggle(
        'wrapMotion',
        t('editor.properties.wrapped.animate_record', 'Animate Record & Charts'),
        Sparkles
      )}

      {tracks.length > 1 && (
        <button
          type="button"
          onClick={() => {
            bulk(
              tracks.map((w) => w.instanceId),
              appearance
            )
            setSynced(true)
          }}
          className={`w-full flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xs text-eyebrow transition-all cursor-pointer border ${
            synced
              ? 'bg-signal-lime text-black border-signal-lime font-bold'
              : 'bg-graphite text-chalk border-graphite hover:border-signal-lime'
          }`}
        >
          {synced && <Check size={12} />}
          <span>
            {t('editor.properties.wrapped.apply_all', 'Apply theme, language & motion to all')} (
            {tracks.length})
          </span>
        </button>
      )}

      {(intro ||
        summary ||
        id === ids.WRAPPED_PERSONA ||
        (id === ids.WRAPPED_TOTAL_COMMITS && c.wrapChart === 'weekdays')) &&
        renderGroup('wrapDays', t('editor.properties.wrapped.activity_window', 'Activity Window'), [
          { value: 365, title: '365d', Icon: Calendar },
          { value: 90, title: '90d', Icon: Calendar },
          { value: 30, title: '30d', Icon: Calendar },
        ])}

      {(intro || summary) &&
        renderInput('wrapTitle', t('editor.properties.wrapped.cover_name', 'Cover Name'), 32, Type)}

      {intro && (
        <div className="space-y-3">
          {renderInput(
            'wrapKicker',
            t('editor.properties.wrapped.top_kicker', 'Top Kicker'),
            24,
            Tag,
            'GITHUB / WRAPPED'
          )}
          {renderGroup('wrapMetric', t('editor.properties.wrapped.lead_number', 'Lead Number'), [
            {
              value: 'contributions',
              title: t('editor.properties.contribs_short', 'Contribs'),
              Icon: Activity,
            },
            {
              value: 'days',
              title: t('editor.properties.wrapped.days', 'Days'),
              Icon: CalendarDays,
            },
            {
              value: 'streak',
              title: t('editor.properties.wrapped.streak', 'Streak'),
              Icon: Flame,
            },
          ])}
          <div className="space-y-1">
            {renderToggle(
              'wrapShowDisc',
              t('editor.properties.wrapped.vinyl_art', 'Vinyl Record Art'),
              Disc3
            )}
            {renderToggle(
              'wrapShowWave',
              t('editor.properties.wrapped.waveform_52', '52-Band Waveform'),
              AudioLines
            )}
            {renderToggle(
              'wrapShowRange',
              t('editor.properties.wrapped.date_range_footer', 'Date Range Footer'),
              Calendar
            )}
          </div>
        </div>
      )}

      {id === ids.WRAPPED_TOP_LANGUAGES && (
        <div className="space-y-3">
          {renderInput(
            'wrapHeading',
            t('editor.properties.wrapped.card_heading', 'Card Heading'),
            28,
            Type
          )}
          {renderGroup('wrapRank', t('editor.properties.wrapped.rank_by', 'Rank Languages By'), [
            {
              value: 'repos',
              title: t('editor.properties.wrapped.projects', 'Projects'),
              Icon: FolderGit2,
            },
            { value: 'stars', title: t('editor.properties.stars', 'Stars'), Icon: Star },
          ])}
          <div>
            <div className="flex justify-between text-eyebrow mb-1">
              <span className="text-ash">
                {t('editor.properties.wrapped.langs_shown', 'Languages Shown')}
              </span>
              <span className="text-chalk font-jetbrains-mono">Top {wrapCount}</span>
            </div>
            <input
              type="range"
              min="3"
              max="5"
              value={wrapCount}
              onChange={(e) => set('wrapCount', parseInt(e.target.value, 10))}
              className="w-full accent-signal-lime h-1 bg-graphite rounded cursor-pointer"
            />
          </div>
          <div className="space-y-1">
            {renderToggle(
              'wrapPercent',
              t('editor.properties.show_percentages', 'Show Percentages'),
              Percent
            )}
            {renderToggle(
              'wrapShowDecor',
              t('editor.properties.wrapped.spinning_flower', 'Spinning Flower Art'),
              Sparkles
            )}
            {renderToggle(
              'wrapShowFooter',
              t('editor.properties.wrapped.ranking_legend', 'Ranking Legend Footer'),
              FileText
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-eyebrow text-ash block">
              {t('editor.properties.hidden_languages', 'Hidden Languages')}
            </label>
            {hiddenLangs.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {hiddenLangs.map((lang) => (
                  <span
                    key={lang}
                    className="inline-flex items-center gap-1 bg-graphite border border-slate text-chalk text-eyebrow px-2 py-0.5 rounded-xs"
                  >
                    {lang}
                    <button
                      type="button"
                      onClick={() => removeHiddenLang(lang)}
                      className="text-ash hover:text-red-400 cursor-pointer"
                    >
                      <X size={10} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <div className="flex flex-wrap gap-1">
              {COMMON_LANGUAGES.filter(
                (l) => !hiddenLangs.some((h) => h.toLowerCase() === l.toLowerCase())
              )
                .slice(0, 10)
                .map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => addHiddenLang(lang)}
                    className="text-caption bg-graphite border border-graphite hover:border-signal-lime hover:text-chalk text-ash px-1.5 py-0.5 rounded-xs transition-colors cursor-pointer"
                  >
                    {lang}
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}

      {id === ids.WRAPPED_RECEIPT && (
        <div className="space-y-3">
          {renderInput(
            'wrapReceiptTitle',
            t('editor.properties.wrapped.receipt_heading', 'Receipt Heading'),
            22,
            Receipt,
            'RECEIPTIFY'
          )}
          {renderGroup('wrapReceipt', t('editor.properties.wrapped.receipt_mode', 'Receipt Mode'), [
            {
              value: 'activity',
              title: t('editor.properties.y2k.mode_activity', 'Activity'),
              Icon: Activity,
            },
            {
              value: 'projects',
              title: t('editor.properties.wrapped.profile', 'Profile'),
              Icon: User,
            },
          ])}
          <div className="space-y-1">
            {renderToggle(
              'wrapReceiptUser',
              t('editor.properties.show_username', 'Show Username'),
              AtSign
            )}
            {renderToggle(
              'wrapReceiptDate',
              t('editor.properties.wrapped.show_period', 'Show Period'),
              Calendar
            )}
            {renderToggle(
              'wrapShowTotal',
              t('editor.properties.wrapped.total_box', 'Total Highlight Box'),
              Hash
            )}
            {renderToggle(
              'wrapShowBarcode',
              t('editor.properties.wrapped.receipt_barcode', 'Receipt Barcode'),
              Barcode
            )}
          </div>
          <a
            href="https://receiptify.herokuapp.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-eyebrow text-ash hover:text-signal-lime underline underline-offset-2"
          >
            <span>
              {t('editor.properties.wrapped.inspired_by_receiptify', 'Inspired by Receiptify')}
            </span>
            <ExternalLink size={11} />
          </a>
        </div>
      )}

      {(id === ids.WRAPPED_RECEIPT || summary) &&
        renderInput(
          'wrapNote',
          t('editor.properties.wrapped.sign_off', 'Sign-off Message'),
          34,
          FileText
        )}

      {id === ids.WRAPPED_TOTAL_COMMITS && (
        <div className="space-y-3">
          {renderGroup('wrapChart', t('editor.properties.wrapped.breakdown', 'Breakdown'), [
            {
              value: 'weeks',
              title: t('editor.properties.wrapped.weeks_12', '12 Weeks'),
              Icon: BarChart2,
            },
            {
              value: 'weekdays',
              title: t('editor.properties.wrapped.weekdays', 'Weekdays'),
              Icon: CalendarDays,
            },
          ])}
          <div className="space-y-1">
            {renderToggle(
              'wrapShowDelta',
              t('editor.properties.wrapped.period_comparison', 'Period Comparison'),
              TrendingUp
            )}
            {renderToggle(
              'wrapShowValues',
              t('editor.properties.wrapped.bar_values', 'Bar Value Labels'),
              Hash
            )}
          </div>
        </div>
      )}

      {id === ids.WRAPPED_ERAS && (
        <div className="space-y-3">
          {renderInput(
            'wrapHeading',
            t('editor.properties.wrapped.section_kicker', 'Section Kicker'),
            24,
            Type
          )}
          {renderGroup('wrapEra', t('editor.properties.wrapped.monthly_totals', 'Monthly Totals'), [
            {
              value: 'contributions',
              title: t('editor.properties.contributions', 'Contributions'),
              Icon: Activity,
            },
            {
              value: 'days',
              title: t('editor.properties.wrapped.active_days', 'Active Days'),
              Icon: CalendarDays,
            },
          ])}
          <div className="space-y-1">
            {renderToggle(
              'wrapShowDiff',
              t('editor.properties.wrapped.mom_delta', 'Month-over-Month Delta'),
              TrendingUp
            )}
            {renderToggle(
              'wrapShowValues',
              t('editor.properties.wrapped.point_values', 'Point Value Labels'),
              Hash
            )}
          </div>
        </div>
      )}

      {id === ids.WRAPPED_PERSONA && (
        <div className="space-y-3">
          {renderInput(
            'wrapClubName',
            t('editor.properties.wrapped.custom_club_title', 'Custom Club Title'),
            22,
            Type
          )}
          {renderGroup(
            'wrapPeak',
            t('editor.properties.wrapped.highlight_period', 'Highlight Period'),
            [
              {
                value: 'day',
                title: t('editor.properties.wrapped.peak_day', 'Peak Day'),
                Icon: Flame,
              },
              {
                value: 'month',
                title: t('editor.properties.wrapped.full_month', 'Full Month'),
                Icon: Calendar,
              },
            ]
          )}
          <div className="space-y-1">
            {renderToggle(
              'wrapShowDecor',
              t('editor.properties.wrapped.spinning_flower', 'Spinning Flower Art'),
              Sparkles
            )}
            {renderToggle(
              'wrapShowPeak',
              t('editor.properties.wrapped.peak_footer', 'Peak Footer Strip'),
              BarChart2
            )}
          </div>
        </div>
      )}

      {id === ids.WRAPPED_TOP_REPO && (
        <div className="space-y-1">
          {renderToggle(
            'wrapShowDisc',
            t('editor.properties.wrapped.vinyl_art', 'Vinyl Record Art'),
            Disc3
          )}
          {renderToggle(
            'wrapShowStats',
            t('editor.properties.wrapped.bottom_stats_panel', 'Bottom Stats Panel'),
            BarChart2
          )}
          {c.wrapShowStats !== false &&
            renderToggle(
              'wrapShowBar',
              t('editor.properties.wrapped.star_share_bar', 'Star Share Bar'),
              Layers
            )}
        </div>
      )}

      {summary && (
        <div className="space-y-3">
          <div className="space-y-1">
            {renderToggle(
              'wrapAvatar',
              t('editor.properties.profile_avatar', 'Profile Avatar'),
              User
            )}
            {renderToggle(
              'wrapShowRange',
              t('editor.properties.wrapped.date_range_subtitle', 'Date Range Subtitle'),
              Calendar
            )}
          </div>
          <div className="space-y-1.5">
            <label className="text-eyebrow text-ash block">
              {t(
                'editor.properties.wrapped.visible_highlights_order',
                'Visible Highlights & Order'
              )}
            </label>
            <div className="space-y-1 p-1.5 bg-carbon rounded-xs border border-graphite">
              {orderedSummaryRows.map(({ id: rowId, key, fallback, Icon }, idx) => {
                const visible = !hiddenSummaryRows.includes(rowId)
                return (
                  <div
                    key={rowId}
                    className="flex items-center justify-between gap-1 px-2 py-1.5 bg-graphite rounded-xs border border-graphite"
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveSummaryRow(idx, -1)}
                          title={t('editor.properties.move_up', 'Move up')}
                          className="p-0.5 text-ash hover:text-chalk disabled:opacity-25 cursor-pointer"
                        >
                          <ArrowUp size={10} />
                        </button>
                        <button
                          type="button"
                          disabled={idx === orderedSummaryRows.length - 1}
                          onClick={() => moveSummaryRow(idx, 1)}
                          title={t('editor.properties.move_down', 'Move down')}
                          className="p-0.5 text-ash hover:text-chalk disabled:opacity-25 cursor-pointer"
                        >
                          <ArrowDown size={10} />
                        </button>
                      </div>
                      <Icon size={12} className="text-ash shrink-0" />
                      <span className="truncate text-eyebrow text-chalk">{t(key, fallback)}</span>
                    </div>
                    <Switch checked={visible} onChange={(v) => toggleSummaryRow(rowId, v)} />
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {(id === ids.WRAPPED_TOP_REPO || summary) && (
        <div className="space-y-2.5">
          {!c.wrapRepo &&
            renderGroup(
              'wrapSort',
              t('editor.properties.wrapped.auto_selection', 'Automatic Selection'),
              [
                { value: 'stars', title: t('editor.properties.stars', 'Stars'), Icon: Star },
                { value: 'forks', title: t('editor.properties.forks', 'Forks'), Icon: GitFork },
                { value: 'recent', title: t('editor.properties.recent', 'Recent'), Icon: Clock },
              ]
            )}
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-eyebrow text-ash">
              <FolderGit2 size={11} />
              <span>{t('editor.properties.wrapped.feature_project', 'Feature a Project')}</span>
            </label>
            <div className="relative">
              <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-ash" />
              <input
                type="search"
                className={searchInputCls}
                placeholder={t('editor.properties.wrapped.search_projects', 'Search projects...')}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="custom-scrollbar max-h-32 space-y-1 overflow-y-auto p-1 bg-carbon rounded-xs border border-graphite">
              <button
                type="button"
                aria-pressed={!c.wrapRepo}
                onClick={() => set('wrapRepo', '')}
                className={`w-full px-2 py-1.5 rounded-xs text-left text-eyebrow transition-all cursor-pointer border ${
                  !c.wrapRepo
                    ? 'bg-signal-lime text-black border-signal-lime font-bold'
                    : 'bg-graphite text-ash border-graphite hover:border-slate hover:text-chalk'
                }`}
              >
                {t('editor.properties.auto', 'Automatic')}
              </button>
              {filteredRepos.map((r) => {
                const active = c.wrapRepo === r.name
                return (
                  <button
                    type="button"
                    key={r.name}
                    aria-pressed={active}
                    onClick={() => set('wrapRepo', r.name)}
                    className={`flex w-full items-center justify-between gap-1.5 px-2 py-1.5 rounded-xs text-eyebrow transition-all cursor-pointer border ${
                      active
                        ? 'bg-signal-lime text-black border-signal-lime font-bold'
                        : 'bg-graphite text-ash border-graphite hover:border-slate hover:text-chalk'
                    }`}
                  >
                    <span className="truncate">{r.name}</span>
                    <span className="shrink-0 flex items-center gap-0.5 font-jetbrains-mono text-[10px]">
                      <Star size={10} />
                      {r.stargazers_count}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
