'use client'

import {
  Activity,
  ArrowDown,
  ArrowUp,
  BarChart2,
  Car,
  Clock,
  Code2,
  FileText,
  Flag,
  Flame,
  Gauge,
  GitFork,
  Hash,
  Radio,
  Shield,
  Sparkles,
  Star,
  Tag,
  Timer,
  Type,
  User,
} from 'lucide-react'
import type React from 'react'

import { Switch } from '@/components/ui/Switch'
import { constructors, teamFor } from '@/features/widgets/themes/shared/teams'
import { useI18n } from '@/i18n'

import { useEditorStore } from '../../store/editorStore'

const inputCls =
  'w-full min-w-0 bg-graphite border border-graphite text-chalk font-inter-tight text-note px-2.5 py-1.5 rounded-xs focus:border-signal-lime focus:outline-none placeholder:text-ash/60'

const DRIVER_STATS = [
  {
    id: 'contributions',
    key: 'editor.properties.contributions',
    fallback: 'Contributions',
    Icon: Activity,
  },
  { id: 'stars', key: 'editor.properties.stars', fallback: 'Stars', Icon: Star },
  { id: 'number', key: 'editor.properties.f1.race_no_short', fallback: 'Race No.', Icon: Hash },
] as const

export function SportsControls({
  widgetId,
  instanceId,
  config,
}: {
  widgetId: string
  instanceId: string
  config: Record<string, unknown>
}) {
  const { t } = useI18n()
  const update = useEditorStore((s) => s.updateWidgetConfig)
  const data = useEditorStore((s) => s.githubData)
  const team = teamFor(config, true)

  const set = (key: string, value: unknown) => update(instanceId, { [key]: value })

  const isStartLights = widgetId === 'f1-start-lights'
  const isTimingTower = widgetId === 'f1-timing-tower' || widgetId === 'f1-standings'
  const isDriverCard = widgetId === 'f1-driver-card' || widgetId === 'f1-team-radio'
  const isTelemetry = widgetId === 'f1-telemetry' || widgetId === 'f1-tyre-strategy'

  const HeaderIcon = isStartLights ? Flag : isTimingTower ? Timer : isDriverCard ? Car : Gauge

  const headerTitle = isStartLights
    ? t('editor.properties.f1.start_lights', 'Start Lights Gantry')
    : isTimingTower
      ? t('editor.properties.f1.timing_tower', 'Timing Tower')
      : isDriverCard
        ? t('editor.properties.f1.driver_card', 'Driver Broadcast Card')
        : t('editor.properties.f1.sector_telemetry', 'Sector Telemetry')

  const renderToggle = (
    key: string,
    caption: string,
    Icon: React.ComponentType<{ size?: number; className?: string }>
  ) => {
    const checked = config[key] !== false
    return (
      <div className="flex items-center justify-between p-2 bg-graphite rounded-sm border border-graphite">
        <label
          className="flex items-center gap-1.5 text-eyebrow text-chalk font-inter-tight cursor-pointer"
          onClick={() => set(key, !checked)}
        >
          <Icon size={12} className="text-ash shrink-0" />
          <span>{caption}</span>
        </label>
        <Switch checked={checked} onChange={(v) => set(key, v)} />
      </div>
    )
  }

  const renderInput = (
    key: string,
    caption: string,
    placeholder: string,
    maxLength: number,
    Icon: React.ComponentType<{ size?: number; className?: string }>
  ) => (
    <div className="space-y-1">
      <label className="flex items-center gap-1.5 text-eyebrow text-ash font-inter-tight">
        <Icon size={11} className="shrink-0" />
        <span>{caption}</span>
      </label>
      <input
        className={inputCls}
        maxLength={maxLength}
        placeholder={placeholder}
        value={String(config[key] ?? '')}
        onChange={(e) => set(key, e.target.value)}
      />
    </div>
  )

  const maxEntries = Math.max(3, Math.min(8, Number(config.f1MaxEntries) || 8))
  const raceNum = Number(config.raceNumber) || 1
  const hiddenDriverStats = Array.isArray(config.f1HiddenStats)
    ? (config.f1HiddenStats as string[])
    : []

  const defaultDriverOrder = DRIVER_STATS.map((s) => s.id)
  const rawDriverOrder = Array.isArray(config.f1StatOrder)
    ? (config.f1StatOrder as string[])
    : defaultDriverOrder
  const orderedDriverStats = [
    ...rawDriverOrder
      .map((id) => DRIVER_STATS.find((s) => s.id === id))
      .filter((s): s is (typeof DRIVER_STATS)[number] => Boolean(s)),
    ...DRIVER_STATS.filter((s) => !rawDriverOrder.includes(s.id)),
  ]

  const toggleDriverStat = (statId: string, visible: boolean) => {
    const updated = visible
      ? hiddenDriverStats.filter((s) => s !== statId)
      : [...hiddenDriverStats.filter((s) => s !== statId), statId]
    set('f1HiddenStats', updated)
  }

  const moveDriverStat = (idx: number, dir: -1 | 1) => {
    const next = idx + dir
    if (next < 0 || next >= orderedDriverStats.length) return
    const ids = orderedDriverStats.map((s) => s.id)
    ;[ids[idx], ids[next]] = [ids[next], ids[idx]]
    set('f1StatOrder', ids)
  }

  return (
    <div className="space-y-4 pt-3 border-t border-graphite font-inter-tight">
      <div className="flex items-center gap-2 text-signal-lime text-eyebrow uppercase tracking-wider font-medium">
        <HeaderIcon size={14} />
        <span>{headerTitle}</span>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-eyebrow">
          <span className="text-ash">{t('editor.properties.f1.constructor', 'Constructor')}</span>
          <span className="text-chalk font-jetbrains-mono text-caption">{team[0]}</span>
        </div>
        <div className="grid grid-cols-2 gap-1 p-1 bg-carbon rounded-xs border border-graphite">
          {constructors.map(([name, color]) => {
            const active = name === team[0]
            return (
              <button
                key={name}
                type="button"
                aria-pressed={active}
                onClick={() => update(instanceId, { team: name, driver: '' })}
                className={`flex min-w-0 items-center gap-2 rounded-xs border px-2 py-1.5 text-left text-eyebrow transition-all cursor-pointer ${
                  active
                    ? 'border-signal-lime bg-signal-lime/15 text-signal-lime font-bold'
                    : 'border-graphite bg-graphite text-ash hover:border-slate hover:text-chalk'
                }`}
              >
                <span
                  aria-hidden
                  className="shrink-0 rounded-[1px]"
                  style={{ background: color, width: 4, height: 14, transform: 'skewX(-12deg)' }}
                />
                <span className="truncate">{name}</span>
              </button>
            )
          })}
        </div>
      </div>

      {isStartLights && (
        <div className="space-y-3">
          {renderInput(
            'f1RaceCall',
            t('editor.properties.f1.race_call', 'Race Call'),
            "IT'S LIGHTS OUT AND AWAY WE GO",
            52,
            Radio
          )}
          <div className="grid grid-cols-2 gap-2">
            {renderInput(
              'f1ControlLabel',
              t('editor.properties.f1.left_tag', 'Left Tag'),
              'RACE CONTROL',
              20,
              Tag
            )}
            {renderInput(
              'f1TrackStatus',
              t('editor.properties.f1.track_status', 'Track Status'),
              'TRACK CLEAR',
              18,
              Shield
            )}
          </div>
          <div className="space-y-1">
            {renderToggle(
              'f1ShowTeam',
              t('editor.properties.f1.constructor_name', 'Constructor Name'),
              Flag
            )}
            {renderToggle(
              'f1ShowStreak',
              t('editor.properties.f1.streak_counter', 'Streak Counter'),
              Flame
            )}
            {renderToggle(
              'f1ShowStatus',
              t('editor.properties.f1.track_status', 'Track Status'),
              Shield
            )}
            {renderToggle(
              'f1ShowFooter',
              t('editor.properties.f1.race_call_footer', 'Race Call Footer'),
              FileText
            )}
            {renderToggle(
              'f1Motion',
              t('editor.properties.f1.animate_lights', 'Animate Lights Sequence'),
              Sparkles
            )}
          </div>
        </div>
      )}

      {isTimingTower && (
        <div className="space-y-3">
          {renderInput(
            'f1TowerTitle',
            t('editor.properties.f1.tower_title', 'Tower Title'),
            team[0],
            20,
            Type
          )}

          <div className="space-y-1.5">
            <label className="text-eyebrow text-ash block">
              {t('editor.properties.f1.classification_metric', 'Classification Metric')}
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'stars', label: t('editor.properties.stars', 'Stars'), Icon: Star },
                { id: 'forks', label: t('editor.properties.forks', 'Forks'), Icon: GitFork },
              ].map(({ id, label, Icon }) => {
                const active = (config.classification || 'stars') === id
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => set('classification', id)}
                    className={`flex items-center justify-center gap-1.5 py-1.5 rounded-xs text-eyebrow transition-all cursor-pointer border ${
                      active
                        ? 'bg-signal-lime text-black border-signal-lime font-bold'
                        : 'bg-graphite text-ash border-graphite hover:border-slate hover:text-chalk'
                    }`}
                  >
                    <Icon size={12} />
                    <span>{label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-eyebrow mb-1">
              <span className="text-ash">
                {t('editor.properties.f1.repos_shown', 'Repositories Shown')}
              </span>
              <span className="text-chalk font-jetbrains-mono">{maxEntries}</span>
            </div>
            <input
              type="range"
              min="3"
              max="8"
              value={maxEntries}
              onChange={(e) => set('f1MaxEntries', parseInt(e.target.value, 10))}
              className="w-full accent-signal-lime h-1 bg-graphite rounded cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            {renderToggle(
              'f1ShowTeam',
              t('editor.properties.f1.tower_header_title', 'Tower Header Title'),
              Flag
            )}
            {renderToggle(
              'f1ShowGapHeader',
              t('editor.properties.f1.gap_column_label', 'Gap Column Label'),
              Tag
            )}
            {renderToggle(
              'f1ShowLanguage',
              t('editor.properties.f1.language_bar_label', 'Language Bar & Label'),
              Code2
            )}
            {renderToggle(
              'f1ShowPace',
              t('editor.properties.f1.pace_chart_12w', '12-Week Pace Chart'),
              BarChart2
            )}
            {renderToggle(
              'f1ShowFooter',
              t('editor.properties.f1.pr_reviews_summary', 'PR & Reviews Summary'),
              Activity
            )}
          </div>
        </div>
      )}

      {isDriverCard && (
        <div className="space-y-3">
          {renderInput(
            'f1DriverName',
            t('editor.properties.f1.driver_name', 'Driver Name'),
            data?.user.name || data?.user.login || 'Driver',
            28,
            User
          )}
          {renderInput(
            'f1BadgeText',
            t('editor.properties.f1.corner_badge', 'Corner Badge'),
            'PIT WALL',
            12,
            Tag
          )}

          <div className="space-y-1">
            <div className="flex justify-between items-center text-eyebrow">
              <span className="flex items-center gap-1.5 text-ash">
                <Hash size={11} />
                {t('editor.properties.f1.race_number', 'Race Number')}
              </span>
              <input
                type="number"
                min={1}
                max={99}
                className="w-14 bg-graphite border border-graphite text-chalk font-jetbrains-mono text-eyebrow px-2 py-0.5 rounded-xs text-right focus:border-signal-lime focus:outline-none"
                value={String(config.raceNumber ?? '')}
                placeholder={t('editor.properties.auto', 'Automatic')}
                onChange={(e) => set('raceNumber', e.target.value)}
              />
            </div>
            <input
              type="range"
              min="1"
              max="99"
              value={raceNum}
              onChange={(e) => set('raceNumber', e.target.value)}
              className="w-full accent-signal-lime h-1 bg-graphite rounded cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            {renderToggle(
              'f1ShowTeam',
              t('editor.properties.f1.constructor_name', 'Constructor Name'),
              Flag
            )}
            {renderToggle(
              'f1ShowAvatar',
              t('editor.properties.f1.driver_portrait', 'Driver Portrait'),
              User
            )}
            {renderToggle(
              'f1ShowWatermark',
              t('editor.properties.f1.watermark_number', 'Watermark Number'),
              Hash
            )}
            {renderToggle(
              'f1ShowStats',
              t('editor.properties.f1.broadcast_stats_strip', 'Broadcast Stats Strip'),
              BarChart2
            )}
            {config.f1ShowStats !== false && (
              <div className="space-y-1 p-1.5 bg-carbon rounded-xs border border-graphite">
                {orderedDriverStats.map(({ id, key, fallback, Icon }, idx) => {
                  const isVisible = !hiddenDriverStats.includes(id)
                  return (
                    <div
                      key={id}
                      className="flex items-center justify-between gap-1 px-2 py-1 rounded-xs bg-graphite border border-graphite"
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveDriverStat(idx, -1)}
                            title={t('editor.properties.move_up', 'Move up')}
                            className="p-0.5 text-ash hover:text-chalk disabled:opacity-25 cursor-pointer"
                          >
                            <ArrowUp size={10} />
                          </button>
                          <button
                            type="button"
                            disabled={idx === orderedDriverStats.length - 1}
                            onClick={() => moveDriverStat(idx, 1)}
                            title={t('editor.properties.move_down', 'Move down')}
                            className="p-0.5 text-ash hover:text-chalk disabled:opacity-25 cursor-pointer"
                          >
                            <ArrowDown size={10} />
                          </button>
                        </div>
                        <Icon size={11} className="text-ash shrink-0" />
                        <span className="truncate text-eyebrow text-chalk">{t(key, fallback)}</span>
                      </div>
                      <Switch checked={isVisible} onChange={(v) => toggleDriverStat(id, v)} />
                    </div>
                  )
                })}
              </div>
            )}
            {renderToggle(
              'f1ShowFooter',
              t('editor.properties.f1.super_licence_footer', 'Super Licence Footer'),
              FileText
            )}
          </div>
        </div>
      )}

      {isTelemetry && (
        <div className="space-y-3">
          {renderInput(
            'f1TelemetryTitle',
            t('editor.properties.f1.telemetry_title', 'Telemetry Title'),
            'SECTOR TELEMETRY',
            22,
            Type
          )}

          <div className="space-y-1.5">
            <label className="text-eyebrow text-ash block">
              {t('editor.properties.f1.telemetry_window', 'Telemetry Window')}
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: '3w', label: t('editor.properties.f1.weeks_3', '3 weeks') },
                { id: '12w', label: t('editor.properties.f1.weeks_12', '12 weeks') },
              ].map(({ id, label }) => {
                const active = (config.sectorWindow || '12w') === id
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => set('sectorWindow', id)}
                    className={`flex items-center justify-center gap-1.5 py-1.5 rounded-xs text-eyebrow transition-all cursor-pointer border ${
                      active
                        ? 'bg-signal-lime text-black border-signal-lime font-bold'
                        : 'bg-graphite text-ash border-graphite hover:border-slate hover:text-chalk'
                    }`}
                  >
                    <Clock size={12} />
                    <span>{label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="space-y-1">
            {renderToggle(
              'f1ShowTeam',
              t('editor.properties.f1.constructor_name', 'Constructor Name'),
              Flag
            )}
            {renderToggle(
              'f1ShowDrs',
              t('editor.properties.f1.drs_badge', 'DRS Status Badge'),
              Shield
            )}
            {renderToggle('f1ShowRpm', t('editor.properties.f1.rpm_leds', 'RPM Shift LEDs'), Gauge)}
            {renderToggle(
              'f1ShowSectors',
              t('editor.properties.f1.sector_cards', 'Sector Cards (S1–S3)'),
              BarChart2
            )}
            {renderToggle(
              'f1ShowTrackLabel',
              t('editor.properties.f1.circuit_footer', 'Circuit Footer Label'),
              FileText
            )}
          </div>
        </div>
      )}
    </div>
  )
}
