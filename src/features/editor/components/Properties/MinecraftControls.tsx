'use client'

import {
  Activity,
  ArrowDown,
  ArrowUp,
  BarChart2,
  Blocks,
  Calendar,
  Clock,
  Compass,
  FileText,
  Flag,
  Flame,
  FolderGit2,
  Gem,
  GitFork,
  Percent,
  Pickaxe,
  Search,
  Sparkles,
  Star,
  Sun,
  Trophy,
  Type,
  Users,
  X,
} from 'lucide-react'
import type React from 'react'
import { useState } from 'react'

import { Switch } from '@/components/ui/Switch'
import { COMMON_LANGUAGES } from '@/constants'
import { WIDGET_IDS } from '@/constants/widgetIds'
import type { WidgetInstance } from '@/engine/types'
import { useI18n } from '@/i18n'

import { useEditorStore } from '../../store/editorStore'

const inputCls =
  'w-full min-w-0 bg-graphite border border-graphite text-chalk font-inter-tight text-note px-2.5 py-1.5 rounded-xs focus:border-signal-lime focus:outline-none placeholder:text-ash/60'

const searchInputCls =
  'w-full min-w-0 bg-graphite border border-graphite text-chalk font-inter-tight text-eyebrow pl-7 pr-2 py-1.5 rounded-xs focus:border-signal-lime focus:outline-none placeholder:text-ash/60'

const BIOMES = [
  {
    id: 'meadow',
    key: 'editor.properties.mc.biome_meadow',
    fallback: 'Meadow',
    colors: ['#b5eb76', '#527d40', '#14281e'],
  },
  {
    id: 'cavern',
    key: 'editor.properties.mc.biome_cavern',
    fallback: 'Cavern',
    colors: ['#88e1ed', '#407a95', '#172330'],
  },
  {
    id: 'mesa',
    key: 'editor.properties.mc.biome_mesa',
    fallback: 'Mesa',
    colors: ['#ffbc78', '#a85e3a', '#322019'],
  },
] as const

const SERVER_METRICS = [
  {
    id: 'repos',
    key: 'editor.properties.repositories',
    fallback: 'Repositories',
    Icon: FolderGit2,
  },
  { id: 'followers', key: 'editor.properties.followers', fallback: 'Followers', Icon: Users },
  { id: 'stars', key: 'editor.properties.stars', fallback: 'Stars', Icon: Star },
] as const

export function MinecraftControls({ widget }: { widget: WidgetInstance }) {
  const { t } = useI18n()
  const update = useEditorStore((s) => s.updateWidgetConfig)
  const repos = useEditorStore((s) => s.githubData?.repos) ?? []
  const [repoSearch, setRepoSearch] = useState('')

  const c = widget.config
  const id = widget.widgetId
  const set = (key: string, value: unknown) => update(widget.instanceId, { [key]: value })

  const isHud = id === WIDGET_IDS.MINECRAFT_HUD
  const isInventory = id === WIDGET_IDS.MINECRAFT_INVENTORY
  const isChat = id === WIDGET_IDS.MINECRAFT_CHAT
  const isAchievement = id === WIDGET_IDS.MINECRAFT_ACHIEVEMENT
  const isServer = id === WIDGET_IDS.MINECRAFT_SERVER
  const isDeath = id === WIDGET_IDS.MINECRAFT_DEATH_SCREEN
  const isFreight = id === WIDGET_IDS.MINECRAFT_FREIGHT
  const isBeacon = id === WIDGET_IDS.MINECRAFT_BEACON

  const hasSubtitle = isHud || isAchievement || isServer || isBeacon

  const renderToggle = (
    key: string,
    caption: string,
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
          <span>{caption}</span>
        </label>
        <Switch checked={checked} onChange={(v) => set(key, v)} />
      </div>
    )
  }

  const hiddenLangs = Array.isArray(c.mcHideLangs) ? (c.mcHideLangs as string[]) : []
  const addHiddenLang = (lang: string) => {
    if (!hiddenLangs.some((l) => l.toLowerCase() === lang.toLowerCase())) {
      set('mcHideLangs', [...hiddenLangs, lang])
    }
  }
  const removeHiddenLang = (lang: string) =>
    set(
      'mcHideLangs',
      hiddenLangs.filter((l) => l !== lang)
    )

  const hiddenServerMetrics = Array.isArray(c.mcHiddenMetrics)
    ? (c.mcHiddenMetrics as string[])
    : []
  const defaultServerOrder = SERVER_METRICS.map((m) => m.id)
  const rawServerOrder = Array.isArray(c.mcMetricOrder)
    ? (c.mcMetricOrder as string[])
    : defaultServerOrder
  const orderedServerMetrics = [
    ...rawServerOrder
      .map((mid) => SERVER_METRICS.find((m) => m.id === mid))
      .filter((m): m is (typeof SERVER_METRICS)[number] => Boolean(m)),
    ...SERVER_METRICS.filter((m) => !rawServerOrder.includes(m.id)),
  ]
  const toggleServerMetric = (metricId: string, visible: boolean) => {
    const updated = visible
      ? hiddenServerMetrics.filter((m) => m !== metricId)
      : [...hiddenServerMetrics.filter((m) => m !== metricId), metricId]
    set('mcHiddenMetrics', updated)
  }
  const moveServerMetric = (idx: number, dir: -1 | 1) => {
    const next = idx + dir
    if (next < 0 || next >= orderedServerMetrics.length) return
    const idsList = orderedServerMetrics.map((m) => m.id)
    ;[idsList[idx], idsList[next]] = [idsList[next], idsList[idx]]
    set('mcMetricOrder', idsList)
  }

  const selectedFreightRepos = Array.isArray(c.mcSelectedRepos)
    ? (c.mcSelectedRepos as string[])
    : []
  const toggleFreightRepo = (repoName: string) => {
    if (selectedFreightRepos.includes(repoName)) {
      set(
        'mcSelectedRepos',
        selectedFreightRepos.filter((r) => r !== repoName)
      )
    } else if (selectedFreightRepos.length < 3) {
      set('mcSelectedRepos', [...selectedFreightRepos, repoName])
    }
  }

  const filteredRepos = repos
    .filter((r) => !r.fork && r.name.toLowerCase().includes(repoSearch.trim().toLowerCase()))
    .sort((a, b) => b.stargazers_count - a.stargazers_count)

  return (
    <div className="space-y-4 pt-3 border-t border-graphite font-inter-tight">
      <div className="flex items-center gap-2 text-signal-lime text-eyebrow uppercase tracking-wider font-medium">
        <Pickaxe size={14} />
        <span>{t('editor.properties.mc.mineral_survey', 'Mineral Survey')}</span>
      </div>

      <div className="space-y-2.5">
        <div className="space-y-1">
          <label className="flex items-center gap-1.5 text-eyebrow text-ash">
            <Type size={11} />
            <span>{t('editor.properties.mc.heading', 'Heading')}</span>
          </label>
          <input
            className={inputCls}
            maxLength={32}
            placeholder={t('editor.properties.mc.default_heading', 'Default heading')}
            value={String(c.mcTitle ?? '')}
            onChange={(e) => set('mcTitle', e.target.value)}
          />
        </div>

        {hasSubtitle && (
          <div className="space-y-1.5">
            {renderToggle(
              'mcShowSubtitle',
              t('editor.properties.mc.show_subtitle', 'Show Subtitle'),
              FileText
            )}
            {c.mcShowSubtitle !== false && (
              <input
                className={inputCls}
                maxLength={42}
                placeholder={t('editor.properties.mc.auto_subtitle', 'Automatic subtitle')}
                value={String(c.mcSubtitle ?? '')}
                onChange={(e) => set('mcSubtitle', e.target.value)}
              />
            )}
          </div>
        )}
      </div>

      <div className="space-y-1.5">
        <label className="text-eyebrow text-ash block">
          {t('editor.properties.mc.biome_palette', 'Biome Palette')}
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {BIOMES.map((b) => {
            const active = (c.mcBiome ?? 'meadow') === b.id
            return (
              <button
                key={b.id}
                type="button"
                aria-pressed={active}
                onClick={() => set('mcBiome', b.id)}
                className={`flex flex-col items-center gap-1.5 p-1.5 rounded-xs text-eyebrow transition-all cursor-pointer border ${
                  active
                    ? 'border-signal-lime bg-signal-lime/15 text-signal-lime font-bold'
                    : 'bg-graphite text-ash border-graphite hover:border-slate hover:text-chalk'
                }`}
              >
                <span className="flex w-full h-3 overflow-hidden rounded-[2px] border border-black/30">
                  {b.colors.map((clr) => (
                    <span key={clr} className="flex-1" style={{ backgroundColor: clr }} />
                  ))}
                </span>
                <span className="text-[10px]">{t(b.key, b.fallback)}</span>
              </button>
            )
          })}
        </div>
      </div>

      {(isInventory || isChat) && (
        <div className="space-y-1.5">
          <label className="text-eyebrow text-ash block">
            {t('editor.properties.mc.visual_edition', 'Visual Edition')}
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              {
                id: 'expedition',
                label: t('editor.properties.mc.edition_expedition', 'Expedition'),
                Icon: Compass,
              },
              {
                id: 'classic',
                label: t('editor.properties.mc.edition_classic', 'Classic'),
                Icon: Blocks,
              },
            ].map(({ id: val, label, Icon }) => {
              const active = (c.mcEdition ?? 'expedition') === val
              return (
                <button
                  key={val}
                  type="button"
                  aria-pressed={active}
                  onClick={() => set('mcEdition', val)}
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
      )}

      {(isHud || isBeacon) && (
        <div className="space-y-1.5">
          <label className="text-eyebrow text-ash block">
            {t('editor.properties.mc.streak_metric', 'Streak Metric')}
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              {
                id: 'current',
                label: t('editor.properties.mc.streak_current', 'Current'),
                Icon: Flame,
              },
              {
                id: 'longest',
                label: t('editor.properties.mc.streak_longest', 'Longest'),
                Icon: Trophy,
              },
            ].map(({ id: val, label, Icon }) => {
              const active = (c.mcStreak ?? 'current') === val
              return (
                <button
                  key={val}
                  type="button"
                  aria-pressed={active}
                  onClick={() => set('mcStreak', val)}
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
      )}

      {isAchievement && (
        <div className="space-y-1.5">
          <label className="text-eyebrow text-ash block">
            {t('editor.properties.mc.milestone_metric', 'Milestone Metric')}
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { id: 'stars', label: t('editor.properties.stars', 'Stars'), Icon: Star },
              { id: 'repos', label: t('editor.properties.repos', 'Repos'), Icon: FolderGit2 },
              {
                id: 'followers',
                label: t('editor.properties.followers', 'Followers'),
                Icon: Users,
              },
              {
                id: 'contributions',
                label: t('editor.properties.contribs_short', 'Contribs'),
                Icon: Activity,
              },
            ].map(({ id: val, label, Icon }) => {
              const active = (c.mcMilestone ?? 'stars') === val
              return (
                <button
                  key={val}
                  type="button"
                  aria-pressed={active}
                  onClick={() => set('mcMilestone', val)}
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
      )}

      {isHud && (
        <div className="space-y-1">
          {renderToggle('mcShowSun', t('editor.properties.mc.sky_sun', 'Sky Sun Block'), Sun)}
          {renderToggle(
            'mcShowMetrics',
            t('editor.properties.mc.bottom_metrics', 'Bottom Metrics Strip'),
            BarChart2
          )}
        </div>
      )}

      {isInventory && (
        <div className="space-y-3">
          <div className="space-y-1">
            {renderToggle(
              'mcShowPercent',
              t('editor.properties.show_percentages', 'Show Percentages'),
              Percent
            )}
            {c.mcEdition !== 'classic' &&
              renderToggle(
                'mcShowOre',
                t('editor.properties.mc.show_mineral_names', 'Show Mineral Names'),
                Gem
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

      {isChat && (
        <div className="space-y-3">
          <div className="space-y-1.5">
            <label className="text-eyebrow text-ash block">
              {t('editor.properties.mc.sort_projects', 'Sort Projects')}
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'recent', label: t('editor.properties.recent', 'Recent'), Icon: Clock },
                { id: 'stars', label: t('editor.properties.most_stars', 'Most Stars'), Icon: Star },
              ].map(({ id: val, label, Icon }) => {
                const active = (c.mcSort ?? 'recent') === val
                return (
                  <button
                    key={val}
                    type="button"
                    aria-pressed={active}
                    onClick={() => set('mcSort', val)}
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
          {renderToggle(
            'mcShowDates',
            t('editor.properties.mc.show_dates', 'Show Update Dates'),
            Calendar
          )}
        </div>
      )}

      {isFreight && (
        <div className="space-y-3">
          {selectedFreightRepos.length === 0 && (
            <div className="space-y-1.5">
              <label className="text-eyebrow text-ash block">
                {t('editor.properties.auto_sort', 'Auto Sort')}
              </label>
              <div className="grid grid-cols-3 gap-1">
                {[
                  { id: 'stars', label: t('editor.properties.stars', 'Stars'), Icon: Star },
                  { id: 'forks', label: t('editor.properties.forks', 'Forks'), Icon: GitFork },
                  { id: 'recent', label: t('editor.properties.recent', 'Recent'), Icon: Clock },
                ].map(({ id: val, label, Icon }) => {
                  const active = (c.mcSort ?? 'stars') === val
                  return (
                    <button
                      key={val}
                      type="button"
                      aria-pressed={active}
                      onClick={() => set('mcSort', val)}
                      className={`flex items-center justify-center gap-1 py-1.5 rounded-xs text-eyebrow transition-all cursor-pointer border ${
                        active
                          ? 'bg-signal-lime text-black border-signal-lime font-bold'
                          : 'bg-graphite text-ash border-graphite hover:border-slate hover:text-chalk'
                      }`}
                    >
                      <Icon size={11} />
                      <span>{label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {renderToggle(
            'mcShowStars',
            t('editor.properties.mc.show_cargo_count', 'Show Cargo Count'),
            Star
          )}

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-eyebrow">
              <span className="text-ash">
                {t('editor.properties.mc.pin_minecarts', 'Pin Minecarts (max 3)')}
              </span>
              <span className="text-chalk font-jetbrains-mono text-[10px]">
                {selectedFreightRepos.length > 0
                  ? `${selectedFreightRepos.length}/3`
                  : t('editor.properties.auto', 'Automatic')}
              </span>
            </div>
            <div className="relative">
              <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-ash" />
              <input
                type="search"
                className={searchInputCls}
                placeholder={t('editor.properties.search_repo', 'Search repository...')}
                value={repoSearch}
                onChange={(e) => setRepoSearch(e.target.value)}
              />
            </div>
            <div className="custom-scrollbar max-h-32 space-y-1 overflow-y-auto p-1 bg-carbon rounded-xs border border-graphite">
              {filteredRepos.map((repo) => {
                const active = selectedFreightRepos.includes(repo.name)
                const disabled = !active && selectedFreightRepos.length >= 3
                return (
                  <button
                    key={repo.id}
                    type="button"
                    disabled={disabled}
                    aria-pressed={active}
                    onClick={() => toggleFreightRepo(repo.name)}
                    className={`flex w-full items-center justify-between gap-1.5 px-2 py-1.5 rounded-xs text-eyebrow transition-all cursor-pointer border disabled:opacity-40 ${
                      active
                        ? 'bg-signal-lime text-black border-signal-lime font-bold'
                        : 'bg-graphite text-ash border-graphite hover:border-slate hover:text-chalk'
                    }`}
                  >
                    <span className="truncate">{repo.name}</span>
                    <span className="shrink-0 flex items-center gap-0.5 font-jetbrains-mono text-[10px]">
                      <Star size={10} />
                      {repo.stargazers_count}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {isServer && (
        <div className="space-y-1.5">
          <label className="text-eyebrow text-ash block">
            {t('editor.properties.mc.visible_metrics_order', 'Visible Metrics & Order')}
          </label>
          <div className="space-y-1 p-1.5 bg-carbon rounded-xs border border-graphite">
            {orderedServerMetrics.map(({ id: metricId, key, fallback, Icon }, idx) => {
              const visible = !hiddenServerMetrics.includes(metricId)
              return (
                <div
                  key={metricId}
                  className="flex items-center justify-between gap-1 px-2 py-1.5 bg-graphite rounded-xs border border-graphite"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveServerMetric(idx, -1)}
                        title={t('editor.properties.move_up', 'Move up')}
                        className="p-0.5 text-ash hover:text-chalk disabled:opacity-25 cursor-pointer"
                      >
                        <ArrowUp size={10} />
                      </button>
                      <button
                        type="button"
                        disabled={idx === orderedServerMetrics.length - 1}
                        onClick={() => moveServerMetric(idx, 1)}
                        title={t('editor.properties.move_down', 'Move down')}
                        className="p-0.5 text-ash hover:text-chalk disabled:opacity-25 cursor-pointer"
                      >
                        <ArrowDown size={10} />
                      </button>
                    </div>
                    <Icon size={12} className="text-ash shrink-0" />
                    <span className="truncate text-eyebrow text-chalk">{t(key, fallback)}</span>
                  </div>
                  <Switch checked={visible} onChange={(v) => toggleServerMetric(metricId, v)} />
                </div>
              )
            })}
          </div>
        </div>
      )}

      {isBeacon && (
        <div className="space-y-1">
          {renderToggle(
            'mcShowBeam',
            t('editor.properties.mc.beacon_beam', 'Beacon Light Beam'),
            Sparkles
          )}
        </div>
      )}

      {isDeath && (
        <div className="space-y-1">
          {renderToggle(
            'mcShowStars',
            t('editor.properties.mc.night_stars', 'Night Sky Stars'),
            Sparkles
          )}
          {renderToggle('mcShowFlag', t('editor.properties.mc.summit_flag', 'Summit Flag'), Flag)}
        </div>
      )}
    </div>
  )
}
