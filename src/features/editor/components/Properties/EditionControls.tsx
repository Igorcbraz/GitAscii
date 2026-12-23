'use client'

import {
  Activity,
  ArrowDown,
  ArrowUp,
  AtSign,
  BarChart2,
  Barcode,
  Calendar,
  Code2,
  FileText,
  FolderGit2,
  GitCommitHorizontal,
  GitPullRequest,
  Grid,
  Hash,
  Image,
  Layers,
  MessageSquare,
  Newspaper,
  Plane,
  PlaneLanding,
  PlaneTakeoff,
  Search,
  Shield,
  Shirt,
  Sparkles,
  Star,
  Ticket,
  Type,
  User,
  Users,
} from 'lucide-react'
import { useState } from 'react'

import { Switch } from '@/components/ui/Switch'
import { WIDGET_IDS } from '@/constants/widgetIds'
import { clubs, teamFor } from '@/features/widgets/themes/shared/teams'
import { useI18n } from '@/i18n'

import { useEditorStore } from '../../store/editorStore'

const inputCls =
  'w-full min-w-0 bg-graphite border border-graphite text-chalk font-inter-tight text-note px-2.5 py-1.5 rounded-xs focus:border-signal-lime focus:outline-none placeholder:text-ash/60'

const searchInputCls =
  'w-full min-w-0 bg-graphite border border-graphite text-chalk font-inter-tight text-eyebrow pl-7 pr-2 py-1.5 rounded-xs focus:border-signal-lime focus:outline-none placeholder:text-ash/60'

const PAPER_SWATCHES = [
  { id: 'white', key: 'ed.white', fallback: 'White', color: '#f4f0e5' },
  { id: 'cream', key: 'ed.cream', fallback: 'Ivory', color: '#f4ead4' },
  { id: 'rose', key: 'ed.rose', fallback: 'Rose', color: '#f7e1d8' },
] as const

const PASS_COLORS = [
  { id: 'blue', key: 'ed.blue', fallback: 'Blue', color: '#092852' },
  { id: 'wine', key: 'ed.wine', fallback: 'Wine', color: '#731633' },
  { id: 'green', key: 'ed.green', fallback: 'Green', color: '#075141' },
  {
    id: 'obsidian',
    key: 'editor.properties.edition.obsidian',
    fallback: 'Obsidian',
    color: '#17171b',
  },
  { id: 'gold', key: 'editor.properties.edition.gold', fallback: 'Gold', color: '#784b00' },
] as const

const CABIN_CLASSES = [
  { id: 'Y', label: 'Y · Econ' },
  { id: 'W', label: 'W · Prem' },
  { id: 'J', label: 'J · Bus' },
  { id: 'F', label: 'F · First' },
] as const

const PRESS_STAT_ITEMS = [
  {
    id: 'repos',
    key: 'editor.properties.repositories',
    fallback: 'Repositories',
    Icon: FolderGit2,
  },
  { id: 'followers', key: 'editor.properties.followers', fallback: 'Followers', Icon: Users },
  { id: 'stars', key: 'editor.properties.stars', fallback: 'Stars', Icon: Star },
  { id: 'prs', key: 'editor.properties.pulls_short', fallback: 'PRs', Icon: GitPullRequest },
  { id: 'reviews', key: 'editor.properties.reviews', fallback: 'Reviews', Icon: MessageSquare },
  { id: 'issues', key: 'editor.properties.issues', fallback: 'Issues', Icon: Activity },
] as const

type Props = { instanceId: string; widgetId: string; config: Record<string, unknown> }

export function EditionControls({ instanceId, config, widgetId }: Props) {
  const { t } = useI18n()
  const update = useEditorStore((s) => s.updateWidgetConfig)
  const data = useEditorStore((s) => s.githubData)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('')
  const team = teamFor(config)
  const repos = data?.repos ?? []
  const commits =
    data?.contributions?.totalCommitContributions ?? data?.activityMetrics?.totalCommits
  const mode = String(config.jerseyMode ?? 'stars')
  const paper = widgetId === WIDGET_IDS.PRESS_NEWSPAPER
  const jersey = widgetId === WIDGET_IDS.NBA_JERSEY

  const set = (key: string, value: unknown) => update(instanceId, { [key]: value })

  const renderToggleRow = (
    key: string,
    caption: string,
    Icon: React.ComponentType<{ size?: number; className?: string }>,
    defaultOn = true
  ) => {
    const checked = defaultOn ? config[key] !== false : config[key] === true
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
    hint: string,
    limit: number,
    Icon?: React.ComponentType<{ size?: number; className?: string }>,
    numeric = false
  ) => (
    <div className="min-w-0 space-y-1">
      <label className="flex items-center gap-1.5 text-eyebrow text-ash font-inter-tight">
        {Icon && <Icon size={11} className="shrink-0" />}
        <span>{caption}</span>
      </label>
      <input
        className={inputCls}
        placeholder={hint}
        maxLength={limit}
        inputMode={numeric ? 'numeric' : 'text'}
        value={String(config[key] ?? '')}
        onChange={(e) => set(key, numeric ? e.target.value.replace(/\D/g, '') : e.target.value)}
      />
    </div>
  )

  const renderOptionalField = (
    key: string,
    caption: string,
    hint: string,
    limit: number,
    enabledKey: string,
    Icon: React.ComponentType<{ size?: number; className?: string }>
  ) => {
    const enabled = config[enabledKey] !== false
    return (
      <div className="space-y-1.5">
        {renderToggleRow(enabledKey, caption, Icon, true)}
        {enabled && (
          <input
            className={inputCls}
            placeholder={hint}
            maxLength={limit}
            value={String(config[key] ?? '')}
            onChange={(e) => set(key, e.target.value)}
          />
        )}
      </div>
    )
  }

  const repoKey = paper ? 'pressRepo' : 'jerseyRepo'
  const filteredRepos = repos
    .filter((r) => (!paper || !r.fork) && r.name.toLowerCase().includes(filter.toLowerCase()))
    .sort((a, b) => b.stargazers_count - a.stargazers_count)

  const repoPicker = (
    <div className="space-y-1.5">
      <label className="flex items-center gap-1.5 text-eyebrow text-ash font-inter-tight">
        <FolderGit2 size={11} />
        <span>{t('jersey.repo', 'Repository')}</span>
      </label>
      <div className="relative">
        <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-ash" />
        <input
          className={searchInputCls}
          type="search"
          placeholder={String(config[repoKey] || t('ed.search', 'Search'))}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
      </div>
      <div className="custom-scrollbar max-h-32 space-y-1 overflow-y-auto p-1 bg-carbon rounded-xs border border-graphite">
        {paper && (
          <button
            type="button"
            aria-pressed={!config[repoKey]}
            onClick={() => set(repoKey, '')}
            className={`w-full px-2 py-1.5 rounded-xs text-left text-eyebrow font-inter-tight transition-all cursor-pointer border ${
              !config[repoKey]
                ? 'bg-signal-lime text-black border-signal-lime font-bold'
                : 'bg-graphite text-ash border-graphite hover:border-slate hover:text-chalk'
            }`}
          >
            {t('editor.properties.auto_most_starred', 'Auto (Most starred)')}
          </button>
        )}
        {filteredRepos.map((r) => {
          const active = config[repoKey] === r.name
          return (
            <button
              key={r.name}
              type="button"
              title={r.name}
              aria-pressed={active}
              onClick={() => set(repoKey, r.name)}
              className={`flex w-full items-center justify-between gap-1.5 px-2 py-1.5 rounded-xs text-eyebrow font-inter-tight transition-all cursor-pointer border ${
                active
                  ? 'bg-signal-lime text-black border-signal-lime font-bold'
                  : 'bg-graphite text-ash border-graphite hover:border-slate hover:text-chalk'
              }`}
            >
              <span className="truncate">{r.name}</span>
              <span className="shrink-0 flex items-center gap-0.5 font-jetbrains-mono text-caption">
                <Star size={10} />
                {r.stargazers_count}
              </span>
            </button>
          )
        })}
        {!filteredRepos.length && (
          <p className="text-caption text-ash text-center py-2">{t('ed.empty', 'No results')}</p>
        )}
      </div>
    </div>
  )

  if (jersey) {
    const filteredClubs = clubs.filter(([name, code]) =>
      (name + ' ' + code).toLowerCase().includes(search.trim().toLowerCase())
    )
    const jerseyModes = [
      {
        id: 'stars',
        label: t('editor.properties.stars', 'Stars'),
        Icon: Star,
        disabled: !repos.length,
      },
      {
        id: 'commits',
        label: t('editor.properties.commits', 'Commits'),
        Icon: GitCommitHorizontal,
        disabled: typeof commits !== 'number',
      },
      {
        id: 'repos',
        label: t('editor.properties.repos', 'Repos'),
        Icon: FolderGit2,
        disabled: false,
      },
      {
        id: 'followers',
        label: t('editor.properties.followers', 'Followers'),
        Icon: Users,
        disabled: false,
      },
      { id: 'manual', label: t('jersey.manual', 'Custom'), Icon: Hash, disabled: false },
    ] as const

    return (
      <div className="space-y-4 pt-3 border-t border-graphite font-inter-tight">
        <div className="flex items-center gap-2 text-signal-lime text-eyebrow uppercase tracking-wider font-medium">
          <Shirt size={14} />
          <span>{t('editor.properties.edition.locker_room_jersey', 'Locker Room Jersey')}</span>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-eyebrow">
            <span className="text-ash">{t('editor.properties.edition.nba_team', 'NBA Team')}</span>
            <span className="text-chalk font-jetbrains-mono text-caption">{team[0]}</span>
          </div>
          <div className="relative">
            <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-ash" />
            <input
              type="search"
              className={searchInputCls}
              value={search}
              placeholder={t('ed.search', 'Search')}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="custom-scrollbar grid max-h-44 grid-cols-5 gap-1 overflow-y-auto p-1 bg-carbon rounded-xs border border-graphite">
            {filteredClubs.map(([name, code, color, trim]) => {
              const active = team[0] === name
              return (
                <button
                  key={code}
                  type="button"
                  title={name}
                  aria-label={name}
                  aria-pressed={active}
                  onClick={() => set('team', name)}
                  className={`flex flex-col items-center justify-center rounded-xs p-1 transition-all cursor-pointer border ${
                    active
                      ? 'border-signal-lime bg-signal-lime/15 text-signal-lime font-bold'
                      : 'border-graphite bg-graphite text-ash hover:border-slate hover:text-chalk'
                  }`}
                >
                  <svg viewBox="0 0 40 44" className="mx-auto h-7" aria-hidden="true">
                    <path
                      d="M8 3L14 1Q20 12 26 1L32 3Q30 14 37 18V42H3V18Q10 14 8 3Z"
                      fill={color}
                      stroke="#fff"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M13 3Q20 16 27 3M10 4Q12 15 6 19V41M30 4Q28 15 34 19V41"
                      stroke={trim}
                      strokeWidth="3"
                      fill="none"
                    />
                    <text
                      x="20"
                      y="31"
                      fill="white"
                      stroke="#111"
                      strokeWidth="2"
                      paintOrder="stroke"
                      textAnchor="middle"
                      fontWeight="900"
                      fontSize="15"
                    >
                      23
                    </text>
                  </svg>
                  <span className="font-jetbrains-mono text-micro">{code}</span>
                </button>
              )
            })}
            {!filteredClubs.length && (
              <span className="col-span-full text-caption text-ash text-center py-2">
                {t('ed.empty', 'No results')}
              </span>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-eyebrow text-ash block font-inter-tight">
            {t('jersey.number', 'Jersey number')}
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {jerseyModes.map(({ id, label, Icon, disabled }) => {
              const active = mode === id
              return (
                <button
                  type="button"
                  key={id}
                  disabled={disabled}
                  aria-pressed={active}
                  onClick={() =>
                    update(instanceId, {
                      jerseyMode: id,
                      jerseyRepo:
                        repos.find((r) => r.name === config.jerseyRepo)?.name ??
                        [...repos]
                          .filter((r) => !r.fork)
                          .sort((a, b) => b.stargazers_count - a.stargazers_count)[0]?.name ??
                        '',
                    })
                  }
                  className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xs text-eyebrow font-inter-tight transition-all cursor-pointer border disabled:opacity-40 disabled:cursor-not-allowed ${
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

        {mode === 'stars' && repoPicker}

        {renderInput(
          'jerseyName',
          t('jersey.name', 'Jersey name'),
          mode === 'stars'
            ? t('editor.properties.edition.auto_repo_name', 'Auto (Repo name)')
            : team[0],
          28,
          Type
        )}

        {mode === 'manual' &&
          renderInput('jerseyNumber', t('jersey.number', 'Jersey number'), '23', 3, Hash, true)}

        <div className="space-y-1.5">
          <label className="text-eyebrow text-ash block font-inter-tight">
            {t('editor.properties.edition.display_elements', 'Display Elements')}
          </label>
          <div className="space-y-1">
            {renderToggleRow(
              'jerseyBackground',
              t('jersey.jerseyBackground', 'Court background'),
              Image,
              true
            )}
            {config.jerseyBackground !== false &&
              renderToggleRow(
                'jerseyShowCourt',
                t('editor.properties.edition.court_lines', 'Court Lines'),
                Grid,
                true
              )}
            {renderToggleRow(
              'jerseyShowLogo',
              t('editor.properties.edition.league_patch', 'League Patch'),
              Shield,
              true
            )}
            {renderToggleRow(
              'jerseyHandle',
              t('jersey.jerseyHandle', 'Show @username'),
              AtSign,
              false
            )}
            {config.jerseyHandle === true && (
              <input
                className={inputCls}
                maxLength={26}
                placeholder={'@' + (data?.user.login ?? 'user')}
                value={String(config.jerseyHandleText ?? '')}
                onChange={(e) => set('jerseyHandleText', e.target.value)}
              />
            )}
            {renderToggleRow(
              'jerseyMotion',
              t('editor.properties.edition.spotlight_animation', 'Spotlight Animation'),
              Sparkles,
              true
            )}
          </div>
        </div>
      </div>
    )
  }

  if (paper) {
    const hiddenStats = Array.isArray(config.pressHiddenStats)
      ? (config.pressHiddenStats as string[])
      : []

    const defaultStatOrder = PRESS_STAT_ITEMS.map((item) => item.id)
    const rawOrder = Array.isArray(config.pressStatOrder)
      ? (config.pressStatOrder as string[])
      : defaultStatOrder
    const orderedStats = [
      ...rawOrder
        .map((id) => PRESS_STAT_ITEMS.find((item) => item.id === id))
        .filter((item): item is (typeof PRESS_STAT_ITEMS)[number] => Boolean(item)),
      ...PRESS_STAT_ITEMS.filter((item) => !rawOrder.includes(item.id)),
    ]

    const toggleStat = (statId: string, visible: boolean) => {
      const updated = visible
        ? hiddenStats.filter((s) => s !== statId)
        : [...hiddenStats.filter((s) => s !== statId), statId]
      set('pressHiddenStats', updated)
    }

    const moveStat = (idx: number, dir: -1 | 1) => {
      const next = idx + dir
      if (next < 0 || next >= orderedStats.length) return
      const ids = orderedStats.map((s) => s.id)
      ;[ids[idx], ids[next]] = [ids[next], ids[idx]]
      set('pressStatOrder', ids)
    }

    return (
      <div className="space-y-4 pt-3 border-t border-graphite font-inter-tight">
        <div className="flex items-center gap-2 text-signal-lime text-eyebrow uppercase tracking-wider font-medium">
          <Newspaper size={14} />
          <span>{t('editor.properties.edition.front_page', 'Front Page Edition')}</span>
        </div>

        <div className="space-y-1.5">
          <label className="text-eyebrow text-ash block font-inter-tight">
            {t('editor.properties.edition.paper_tone', 'Paper Tone')}
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {PAPER_SWATCHES.map((tone) => {
              const active = (config.pressPaper ?? 'white') === tone.id
              return (
                <button
                  key={tone.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => set('pressPaper', tone.id)}
                  className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xs text-eyebrow font-inter-tight transition-all cursor-pointer border ${
                    active
                      ? 'bg-signal-lime text-black border-signal-lime font-bold'
                      : 'bg-graphite text-ash border-graphite hover:border-slate hover:text-chalk'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/30 shrink-0"
                    style={{ backgroundColor: tone.color }}
                  />
                  <span>{t(tone.key, tone.fallback)}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-eyebrow text-ash block font-inter-tight">
            {t('editor.properties.edition.header_copy', 'Header & Copy')}
          </label>
          {renderOptionalField(
            'pressEdition',
            t('ed.edition', 'Edition'),
            'The Open Source Edition',
            34,
            'pressShowEdition',
            FileText
          )}
          {renderOptionalField(
            'pressHeadline',
            t('ed.headline', 'Headline'),
            t('editor.properties.auto', 'Automatic'),
            44,
            'pressShowHeadline',
            Type
          )}
          {renderOptionalField(
            'pressByline',
            t('ed.byline', 'Byline'),
            '@' + (data?.user.login ?? 'user'),
            48,
            'pressShowByline',
            User
          )}
          {renderToggleRow(
            'pressShowMotto',
            t('editor.properties.edition.motto_box', 'Motto Box'),
            FileText,
            true
          )}
          {config.pressShowMotto !== false && (
            <div className="grid grid-cols-2 gap-1.5">
              <input
                className={inputCls}
                maxLength={16}
                placeholder="“All the Code"
                value={String(config.pressMottoLine1 ?? '')}
                onChange={(e) => set('pressMottoLine1', e.target.value)}
              />
              <input
                className={inputCls}
                maxLength={16}
                placeholder="Fit to Print”"
                value={String(config.pressMottoLine2 ?? '')}
                onChange={(e) => set('pressMottoLine2', e.target.value)}
              />
            </div>
          )}
          {renderOptionalField(
            'pressEstYear',
            t('editor.properties.edition.est_year', 'Established Year (EST.)'),
            String(
              data?.user.created_at
                ? new Date(data.user.created_at).getUTCFullYear()
                : new Date().getUTCFullYear()
            ),
            8,
            'pressShowEst',
            Calendar
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-eyebrow text-ash block font-inter-tight">
            {t('editor.properties.edition.sections_modules', 'Sections & Modules')}
          </label>
          <div className="space-y-1.5">
            {renderToggleRow(
              'pressShowPortrait',
              t('editor.properties.edition.portrait_avatar', 'Portrait Avatar'),
              User,
              true
            )}
            {renderToggleRow(
              'pressShow30Days',
              t('editor.properties.edition.counter_30d', '30-Day Counter'),
              Activity,
              true
            )}
            {renderOptionalField(
              'pressChartCaption',
              t('editor.properties.edition.weekly_chart', 'Weekly Engraving Chart'),
              t('editor.properties.auto', 'Automatic'),
              62,
              'pressShowChart',
              BarChart2
            )}
            {renderOptionalField(
              'pressReviewTitle',
              t('editor.properties.edition.activity_summary', 'Activity Summary'),
              t('editor.properties.auto', 'Automatic'),
              28,
              'pressShowActivity',
              Activity
            )}
            {renderOptionalField(
              'pressRepoTitle',
              t('editor.properties.edition.featured_project', 'Featured Project'),
              t('editor.properties.auto', 'Automatic'),
              28,
              'pressShowRepo',
              FolderGit2
            )}
            {config.pressShowRepo !== false && repoPicker}

            {renderToggleRow(
              'pressShowStats',
              t('editor.properties.edition.stats_column', 'Stats Column'),
              BarChart2,
              true
            )}
            {config.pressShowStats !== false && (
              <div className="space-y-1 p-1.5 bg-carbon rounded-xs border border-graphite">
                {orderedStats.map(({ id, key, fallback, Icon }, idx) => {
                  const isVisible = !hiddenStats.includes(id)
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
                            onClick={() => moveStat(idx, -1)}
                            title={t('editor.properties.move_up', 'Move up')}
                            className="p-0.5 text-ash hover:text-chalk disabled:opacity-25 cursor-pointer"
                          >
                            <ArrowUp size={10} />
                          </button>
                          <button
                            type="button"
                            disabled={idx === orderedStats.length - 1}
                            onClick={() => moveStat(idx, 1)}
                            title={t('editor.properties.move_down', 'Move down')}
                            className="p-0.5 text-ash hover:text-chalk disabled:opacity-25 cursor-pointer"
                          >
                            <ArrowDown size={10} />
                          </button>
                        </div>
                        <Icon size={11} className="text-ash shrink-0" />
                        <span className="truncate text-eyebrow text-chalk">{t(key, fallback)}</span>
                      </div>
                      <Switch checked={isVisible} onChange={(v) => toggleStat(id, v)} />
                    </div>
                  )
                })}
              </div>
            )}

            {renderToggleRow(
              'pressShowLanguage',
              t('editor.properties.edition.top_language', 'Top Language'),
              Code2,
              true
            )}
            {config.pressShowLanguage !== false &&
              renderToggleRow('pressLanguage', t('ed.icon', 'Language icon'), Layers, true)}

            {renderOptionalField(
              'pressFooter',
              t('ed.footer', 'Footer'),
              'The GitHub Times • gitascii',
              62,
              'pressShowFooter',
              FileText
            )}
          </div>
        </div>
      </div>
    )
  }

  const currentClass = String(config.passClass ?? 'Y').toUpperCase()

  return (
    <div className="space-y-4 pt-3 border-t border-graphite font-inter-tight">
      <div className="flex items-center gap-2 text-signal-lime text-eyebrow uppercase tracking-wider font-medium">
        <Plane size={14} />
        <span>{t('editor.properties.edition.boarding_pass', 'Boarding Pass')}</span>
      </div>

      <div className="space-y-1.5">
        <label className="text-eyebrow text-ash block font-inter-tight">
          {t('editor.properties.edition.airline_color', 'Airline Color')}
        </label>
        <div className="grid grid-cols-5 gap-1">
          {PASS_COLORS.map((tone) => {
            const active = (config.passColor ?? 'blue') === tone.id
            const label = t(tone.key, tone.fallback)
            return (
              <button
                key={tone.id}
                type="button"
                title={label}
                aria-pressed={active}
                onClick={() => set('passColor', tone.id)}
                className={`flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-xs text-caption font-inter-tight transition-all cursor-pointer border ${
                  active
                    ? 'border-signal-lime bg-signal-lime/15 text-signal-lime font-bold'
                    : 'bg-graphite text-ash border-graphite hover:border-slate hover:text-chalk'
                }`}
              >
                <span
                  className="w-4 h-4 rounded-full border border-white/25 shrink-0"
                  style={{ backgroundColor: tone.color }}
                />
                <span className="truncate max-w-full">{label}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="space-y-2">
        {renderInput('airline', t('ed.airline', 'Airline'), 'Open Source Airways', 29, Plane)}
        {renderInput(
          'passLabel',
          t('editor.properties.edition.pass_header', 'Pass Header'),
          'BOARDING PASS',
          18,
          Ticket
        )}
        {renderInput(
          'passenger',
          t('ed.passenger', 'Passenger'),
          data?.user.login ?? 'GitHub',
          31,
          User
        )}
      </div>

      <div className="space-y-1.5">
        <label className="text-eyebrow text-ash block font-inter-tight">
          {t('editor.properties.edition.route_flight', 'Route & Flight Details')}
        </label>
        <div className="grid grid-cols-2 gap-2">
          {renderInput('fromCode', t('ed.from', 'From'), 'LCL', 3, PlaneTakeoff)}
          {renderInput('toCode', t('ed.to', 'To'), 'PRD', 3, PlaneLanding)}
          {renderInput(
            'fromCity',
            t('editor.properties.edition.origin_city', 'Origin City'),
            'Localhost',
            12
          )}
          {renderInput(
            'toCity',
            t('editor.properties.edition.dest_city', 'Dest. City'),
            'Production',
            12
          )}
          {renderInput(
            'flight',
            t('ed.flight', 'Flight'),
            t('editor.properties.auto', 'Automatic'),
            8,
            Ticket
          )}
          {renderInput(
            'seqNo',
            t('editor.properties.edition.seq_no', 'Seq No.'),
            t('editor.properties.auto', 'Automatic'),
            10,
            Hash
          )}
          {renderInput('gate', t('ed.gate', 'Gate'), t('editor.properties.auto', 'Automatic'), 5)}
          {renderInput('seat', t('ed.seat', 'Seat'), t('editor.properties.auto', 'Automatic'), 5)}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-eyebrow text-ash block font-inter-tight">
          {t('ed.class', 'Class')}
        </label>
        <div className="grid grid-cols-4 gap-1">
          {CABIN_CLASSES.map((cls) => {
            const active = currentClass === cls.id
            return (
              <button
                key={cls.id}
                type="button"
                aria-pressed={active}
                onClick={() => set('passClass', cls.id)}
                className={`py-1.5 px-1 rounded-xs text-caption font-jetbrains-mono transition-all cursor-pointer border ${
                  active
                    ? 'bg-signal-lime text-black border-signal-lime font-bold'
                    : 'bg-graphite text-ash border-graphite hover:border-slate hover:text-chalk'
                }`}
              >
                {cls.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-eyebrow text-ash block font-inter-tight">
          {t('editor.properties.edition.ticket_elements', 'Ticket Elements')}
        </label>
        <div className="space-y-1">
          {renderToggleRow('passBars', t('ed.bars', 'Barcode'), Barcode, true)}
          {renderToggleRow(
            'passShowStub',
            t('editor.properties.edition.tear_off_stub', 'Tear-off Stub'),
            Ticket,
            true
          )}
          {renderToggleRow(
            'passShowPlane',
            t('editor.properties.edition.route_airplane', 'Route Airplane'),
            Plane,
            true
          )}
          {renderToggleRow(
            'passShowStripes',
            t('editor.properties.edition.accent_stripes', 'Accent Stripes'),
            Layers,
            true
          )}
        </div>
      </div>
    </div>
  )
}
