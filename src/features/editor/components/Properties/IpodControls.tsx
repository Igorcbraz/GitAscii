'use client'

import {
  Activity,
  AtSign,
  BatteryCharging,
  Clock,
  Code2,
  Cpu,
  Disc,
  EyeOff,
  FileText,
  FolderGit2,
  Globe,
  Layers,
  MessageCircle,
  Music,
  Percent,
  Search,
  Smile,
  Sparkles,
  Star,
  Tag,
  Type,
  User,
  X,
  Zap,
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

const IPOD_FINISHES = [
  { id: 'white', key: 'editor.properties.y2k.finish_white', fallback: 'White', color: '#F7F8FA' },
  {
    id: 'graphite',
    key: 'editor.properties.y2k.finish_graphite',
    fallback: 'Graphite',
    color: '#262a33',
  },
  { id: 'pink', key: 'editor.properties.y2k.finish_pink', fallback: 'Pink', color: '#f7a8d4' },
  { id: 'aqua', key: 'editor.properties.y2k.finish_aqua', fallback: 'Aqua', color: '#7ecdf5' },
] as const

export function IpodControls({ widget }: { widget: WidgetInstance }) {
  const { t } = useI18n()
  const repos = useEditorStore((s) => s.githubData?.repos) ?? []
  const update = useEditorStore((s) => s.updateWidgetConfig)
  const [repoSearch, setRepoSearch] = useState('')
  const c = widget.config
  const set = (key: string, value: unknown) => update(widget.instanceId, { [key]: value })

  const renderToggle = (
    key: string,
    caption: string,
    Icon: React.ComponentType<{ size?: number; className?: string }>,
    defaultOn = true
  ) => {
    const checked = defaultOn ? c[key] !== false : c[key] === true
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
        value={String(c[key] ?? '')}
        onChange={(e) => set(key, e.target.value)}
      />
    </div>
  )

  if (widget.widgetId === WIDGET_IDS.Y2K_STICKERS) {
    const cdCount = Math.max(2, Math.min(5, Number(c.cdCount) || 5))
    const hiddenLangs = Array.isArray(c.cdHideLangs) ? (c.cdHideLangs as string[]) : []
    const addHidden = (lang: string) => {
      if (!hiddenLangs.some((l) => l.toLowerCase() === lang.toLowerCase())) {
        set('cdHideLangs', [...hiddenLangs, lang])
      }
    }
    const removeHidden = (lang: string) =>
      set(
        'cdHideLangs',
        hiddenLangs.filter((l) => l !== lang)
      )

    return (
      <div className="space-y-4 pt-3 border-t border-graphite font-inter-tight">
        <div className="flex items-center gap-2 text-signal-lime text-eyebrow uppercase tracking-wider font-medium">
          <Disc size={14} />
          <span>{t('editor.properties.y2k.cd_collection', 'CD-R Collection')}</span>
        </div>

        {renderInput(
          'cdTitle',
          t('editor.properties.y2k.collection_title', 'Collection Title'),
          'CD–R / LANGUAGE COLLECTION',
          34,
          Type
        )}

        <div>
          <div className="flex justify-between text-eyebrow mb-1">
            <span className="text-ash">
              {t('editor.properties.y2k.num_discs', 'Number of Discs')}
            </span>
            <span className="text-chalk font-jetbrains-mono">{cdCount}</span>
          </div>
          <input
            type="range"
            min="2"
            max="5"
            value={cdCount}
            onChange={(e) => set('cdCount', parseInt(e.target.value, 10))}
            className="w-full accent-signal-lime h-1 bg-graphite rounded cursor-pointer"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-eyebrow text-ash block">
            {t('editor.properties.y2k.disc_labels', 'Disc Labels')}
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'text', label: t('editor.properties.y2k.label_text', 'Text'), Icon: Type },
              { id: 'icon', label: t('editor.properties.y2k.label_icons', 'Icons'), Icon: Cpu },
              { id: 'both', label: t('editor.properties.y2k.label_both', 'Both'), Icon: Layers },
            ].map(({ id, label, Icon }) => {
              const active = (c.cdLabels ?? 'text') === id
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => set('cdLabels', id)}
                  className={`flex items-center justify-center gap-1 py-1.5 rounded-xs text-eyebrow transition-all cursor-pointer border ${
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

        <div className="space-y-1">
          {renderToggle(
            'cdHandle',
            t('editor.properties.show_username', 'Show Username'),
            AtSign,
            true
          )}
          {renderToggle(
            'cdShowPercent',
            t('editor.properties.show_percentages', 'Show Percentages'),
            Percent,
            true
          )}
          {renderToggle(
            'y2kTransparent',
            t('editor.properties.transparent_background', 'Transparent Background'),
            EyeOff,
            false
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
                    onClick={() => removeHidden(lang)}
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
                  onClick={() => addHidden(lang)}
                  className="text-caption bg-graphite border border-graphite hover:border-signal-lime hover:text-chalk text-ash px-1.5 py-0.5 rounded-xs transition-colors cursor-pointer"
                >
                  {lang}
                </button>
              ))}
          </div>
        </div>
      </div>
    )
  }

  if (widget.widgetId === WIDGET_IDS.Y2K_GLOSSY_CARD) {
    return (
      <div className="space-y-4 pt-3 border-t border-graphite font-inter-tight">
        <div className="flex items-center gap-2 text-signal-lime text-eyebrow uppercase tracking-wider font-medium">
          <Sparkles size={14} />
          <span>{t('editor.properties.y2k.cyber_card', 'Cyber Space Card')}</span>
        </div>

        <div className="space-y-2.5">
          {renderInput(
            'y2kHeader',
            t('editor.properties.y2k.header_bar', 'Header Bar'),
            'MILLENNIUM CYBER-PORTAL // WEB 2.0 EDITION',
            46,
            Tag
          )}
          {renderInput(
            'y2kTitle',
            t('editor.properties.y2k.profile_headline', 'Profile Headline'),
            t('editor.properties.auto', 'Automatic'),
            38,
            Type
          )}
          {renderInput(
            'y2kBio',
            t('editor.properties.y2k.bio_line', 'Bio Line'),
            t('editor.properties.y2k.github_bio', 'GitHub bio'),
            53,
            FileText
          )}
          <div className="grid grid-cols-2 gap-2">
            {renderInput(
              'y2kMood',
              t('editor.properties.y2k.mood', 'Mood'),
              'HYPER-CREATIVE',
              18,
              Smile
            )}
            {renderInput(
              'y2kStatus',
              t('editor.properties.y2k.status_pill', 'Status Pill'),
              'ONLINE NOW',
              16,
              Activity
            )}
          </div>
        </div>

        <div className="space-y-1">
          {renderToggle(
            'y2kShowAvatar',
            t('editor.properties.y2k.chrome_avatar', 'Chrome Avatar'),
            User,
            true
          )}
          {renderToggle(
            'y2kShowPills',
            t('editor.properties.y2k.gel_status_pills', 'Gel Status Pills'),
            Layers,
            true
          )}
          {renderToggle(
            'y2kShowMeta',
            t('editor.properties.y2k.mood_stats_line', 'Mood & Stats Line'),
            FileText,
            true
          )}
          {renderToggle(
            'y2kShowDecor',
            t('editor.properties.y2k.sparkles_rings', 'Sparkles & Rings'),
            Sparkles,
            true
          )}
          {renderToggle(
            'y2kMotion',
            t('editor.properties.y2k.animate_sparkles', 'Animate Sparkles'),
            Zap,
            true
          )}
          {renderToggle(
            'y2kTransparent',
            t('editor.properties.transparent_background', 'Transparent Background'),
            EyeOff,
            false
          )}
        </div>
      </div>
    )
  }

  if (widget.widgetId === WIDGET_IDS.Y2K_MESSENGER) {
    const langCount = Math.max(2, Math.min(5, Number(c.y2kLangCount) || 5))
    return (
      <div className="space-y-4 pt-3 border-t border-graphite font-inter-tight">
        <div className="flex items-center gap-2 text-signal-lime text-eyebrow uppercase tracking-wider font-medium">
          <MessageCircle size={14} />
          <span>{t('editor.properties.y2k.instant_messenger', 'Instant Messenger')}</span>
        </div>

        <div className="space-y-2.5">
          {renderInput(
            'y2kWindowTitle',
            t('editor.properties.y2k.window_title', 'Window Title'),
            'CyberMessenger 2004 — Instant Chat',
            40,
            Type
          )}
          {renderInput(
            'y2kTrack',
            t('editor.properties.y2k.now_playing', 'Now Playing'),
            t('editor.properties.auto', 'Automatic'),
            24,
            Music
          )}
          <div className="grid grid-cols-2 gap-2">
            {renderInput(
              'y2kStatus',
              t('editor.properties.y2k.status', 'Status'),
              'Online',
              14,
              Activity
            )}
            {renderInput(
              'y2kBotName',
              t('editor.properties.y2k.bot_nickname', 'Bot Nickname'),
              'cyber_bot',
              16,
              User
            )}
          </div>
          {renderInput(
            'y2kDraft',
            t('editor.properties.y2k.draft_message', 'Draft Message'),
            'brb pushing commits...',
            38,
            FileText
          )}
        </div>

        <div>
          <div className="flex justify-between text-eyebrow mb-1">
            <span className="text-ash">
              {t('editor.properties.y2k.online_techs', 'Online Technologies')}
            </span>
            <span className="text-chalk font-jetbrains-mono">{langCount}</span>
          </div>
          <input
            type="range"
            min="2"
            max="5"
            value={langCount}
            onChange={(e) => set('y2kLangCount', parseInt(e.target.value, 10))}
            className="w-full accent-signal-lime h-1 bg-graphite rounded cursor-pointer"
          />
        </div>

        <div className="space-y-1">
          {renderToggle(
            'y2kShowAvatar',
            t('editor.properties.profile_avatar', 'Profile Avatar'),
            User,
            true
          )}
          {renderToggle(
            'y2kShowNudge',
            t('editor.properties.y2k.nudge_banner', 'Nudge Alert Banner'),
            Zap,
            true
          )}
          {renderToggle(
            'y2kShowEmoticons',
            t('editor.properties.y2k.emoticon_bar', 'Emoticon Bar'),
            Smile,
            true
          )}
          {renderToggle(
            'y2kMotion',
            t('editor.properties.y2k.animate_nudge', 'Animate Nudge Wiggle'),
            Sparkles,
            true
          )}
          {renderToggle(
            'y2kTransparent',
            t('editor.properties.transparent_background', 'Transparent Background'),
            EyeOff,
            false
          )}
        </div>
      </div>
    )
  }

  const filteredRepos = repos
    .filter((r) => !r.fork && r.name.toLowerCase().includes(repoSearch.trim().toLowerCase()))
    .sort((a, b) => b.stargazers_count - a.stargazers_count)

  return (
    <div className="space-y-4 pt-3 border-t border-graphite font-inter-tight">
      <div className="flex items-center gap-2 text-signal-lime text-eyebrow uppercase tracking-wider font-medium">
        <Music size={14} />
        <span>{t('editor.properties.y2k.click_wheel_ipod', 'Click-Wheel iPod')}</span>
      </div>

      <div className="space-y-1.5">
        <label className="text-eyebrow text-ash block">
          {t('editor.properties.y2k.lcd_mode', 'LCD Display Mode')}
        </label>
        <div className="grid grid-cols-3 gap-1">
          {[
            {
              id: 'projects',
              label: t('editor.properties.y2k.mode_repo', 'Repo'),
              Icon: FolderGit2,
            },
            { id: 'languages', label: t('editor.properties.y2k.mode_lang', 'Lang'), Icon: Code2 },
            {
              id: 'activity',
              label: t('editor.properties.y2k.mode_activity', 'Activity'),
              Icon: Activity,
            },
          ].map(({ id, label, Icon }) => {
            const active = (c.ipodScreen ?? 'projects') === id
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => set('ipodScreen', id)}
                className={`flex items-center justify-center gap-1 py-1.5 rounded-xs text-eyebrow transition-all cursor-pointer border ${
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

      {c.ipodScreen !== 'activity' && c.ipodScreen !== 'languages' && (
        <div className="space-y-2">
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-eyebrow text-ash">
              <FolderGit2 size={11} />
              <span>{t('editor.properties.y2k.featured_repo', 'Featured Repository')}</span>
            </label>
            <div className="relative">
              <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-ash" />
              <input
                type="search"
                className={searchInputCls}
                placeholder={String(
                  c.ipodRepo || t('editor.properties.search_repo', 'Search repository...')
                )}
                value={repoSearch}
                onChange={(e) => setRepoSearch(e.target.value)}
              />
            </div>
            <div className="custom-scrollbar max-h-32 space-y-1 overflow-y-auto p-1 bg-carbon rounded-xs border border-graphite">
              <button
                type="button"
                aria-pressed={!c.ipodRepo}
                onClick={() => set('ipodRepo', '')}
                className={`w-full px-2 py-1.5 rounded-xs text-left text-eyebrow transition-all cursor-pointer border ${
                  !c.ipodRepo
                    ? 'bg-signal-lime text-black border-signal-lime font-bold'
                    : 'bg-graphite text-ash border-graphite hover:border-slate hover:text-chalk'
                }`}
              >
                {t('editor.properties.auto', 'Automatic')}
              </button>
              {filteredRepos.map((repo) => {
                const active = c.ipodRepo === repo.name
                return (
                  <button
                    key={repo.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => set('ipodRepo', repo.name)}
                    className={`flex w-full items-center justify-between gap-1.5 px-2 py-1.5 rounded-xs text-eyebrow transition-all cursor-pointer border ${
                      active
                        ? 'bg-signal-lime text-black border-signal-lime font-bold'
                        : 'bg-graphite text-ash border-graphite hover:border-slate hover:text-chalk'
                    }`}
                  >
                    <span className="truncate">{repo.name}</span>
                    <span className="shrink-0 flex items-center gap-0.5 font-jetbrains-mono text-caption">
                      <Star size={10} />
                      {repo.stargazers_count}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {!c.ipodRepo && (
            <div className="space-y-1.5">
              <label className="text-eyebrow text-ash block">
                {t('editor.properties.auto_sort', 'Auto Sort')}
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  {
                    id: 'stars',
                    label: t('editor.properties.most_stars', 'Most Stars'),
                    Icon: Star,
                  },
                  { id: 'recent', label: t('editor.properties.recent', 'Recent'), Icon: Clock },
                ].map(({ id, label, Icon }) => {
                  const active = (c.ipodSort ?? 'stars') === id
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => set('ipodSort', id)}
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
        </div>
      )}

      <div className="space-y-1.5">
        <label className="text-eyebrow text-ash block">
          {t('editor.properties.y2k.case_finish', 'Case Finish')}
        </label>
        <div className="grid grid-cols-4 gap-1">
          {IPOD_FINISHES.map((fin) => {
            const active = (c.ipodFinish ?? 'white') === fin.id
            return (
              <button
                key={fin.id}
                type="button"
                aria-pressed={active}
                onClick={() => set('ipodFinish', fin.id)}
                className={`flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-xs text-caption transition-all cursor-pointer border ${
                  active
                    ? 'border-signal-lime bg-signal-lime/15 text-signal-lime font-bold'
                    : 'bg-graphite text-ash border-graphite hover:border-slate hover:text-chalk'
                }`}
              >
                <span
                  className="w-3.5 h-3.5 rounded-full border border-black/30 shrink-0"
                  style={{ backgroundColor: fin.color }}
                />
                <span>{t(fin.key, fin.fallback)}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="flex items-center gap-1.5 text-eyebrow text-ash">
          <Globe size={11} />
          <span>{t('editor.properties.y2k.lcd_language', 'LCD Language')}</span>
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { id: 'en', label: 'English' },
            { id: 'pt', label: 'Português' },
          ].map(({ id, label }) => {
            const active = (c.ipodLocale ?? 'en') === id
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => set('ipodLocale', id)}
                className={`py-1.5 rounded-xs text-eyebrow transition-all cursor-pointer border ${
                  active
                    ? 'bg-signal-lime text-black border-signal-lime font-bold'
                    : 'bg-graphite text-ash border-graphite hover:border-slate hover:text-chalk'
                }`}
              >
                {label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="space-y-1">
        {renderToggle(
          'ipodShowStatus',
          t('editor.properties.y2k.top_status_battery', 'Top Status & Battery'),
          BatteryCharging,
          true
        )}
        {renderToggle(
          'ipodDetails',
          t('editor.properties.y2k.scrubber_detail', 'Scrubber & Activity Detail'),
          Activity,
          true
        )}
        {renderToggle(
          'ipodShowSparkles',
          t('editor.properties.y2k.outer_sparkles', 'Outer Sparkles'),
          Sparkles,
          true
        )}
        {renderToggle(
          'ipodMotion',
          t('editor.properties.y2k.animate_screen_wheel', 'Animate Screen & Wheel'),
          Zap,
          true
        )}
        {renderToggle(
          'y2kTransparent',
          t('editor.properties.transparent_background', 'Transparent Background'),
          EyeOff,
          false
        )}
      </div>
    </div>
  )
}
