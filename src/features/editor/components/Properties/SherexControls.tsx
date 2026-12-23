'use client'

import {
  Activity,
  AlertOctagon,
  Clock,
  Cpu,
  FileText,
  FolderGit2,
  GitPullRequest,
  HardDrive,
  Layers,
  MessageCircle,
  PanelLeft,
  Radio,
  Search,
  Sparkles,
  Star,
  Tag,
  Terminal,
  Type,
  User,
  Users,
} from 'lucide-react'
import type React from 'react'
import { useState } from 'react'

import { Switch } from '@/components/ui/Switch'
import { WIDGET_IDS } from '@/constants/widgetIds'
import type { WidgetInstance } from '@/engine/types'
import { useI18n } from '@/i18n'

import { useEditorStore } from '../../store/editorStore'

const inputCls =
  'w-full min-w-0 bg-graphite border border-graphite text-chalk font-inter-tight text-note px-2.5 py-1.5 rounded-xs focus:border-signal-lime focus:outline-none placeholder:text-ash/60'

const searchInputCls =
  'w-full min-w-0 bg-graphite border border-graphite text-chalk font-inter-tight text-eyebrow pl-7 pr-2 py-1.5 rounded-xs focus:border-signal-lime focus:outline-none placeholder:text-ash/60'

export function SherexControls({ widget }: { widget: WidgetInstance }) {
  const { t } = useI18n()
  const repos = useEditorStore((state) => state.githubData?.repos) ?? []
  const update = useEditorStore((state) => state.updateWidgetConfig)
  const [search, setSearch] = useState('')
  const { widgetId, instanceId, config } = widget
  const set = (key: string, value: unknown) => update(instanceId, { [key]: value })

  const isTerminal =
    widgetId === WIDGET_IDS.SHREK_STORYBOOK || widgetId === WIDGET_IDS.SHREK_POTIONS
  const isPopup = widgetId === WIDGET_IDS.SHREK_EYES
  const isChat = widgetId === WIDGET_IDS.SHREK_WANTED || widgetId === WIDGET_IDS.SHREK_QUEST_MAP

  const HeaderIcon = isTerminal ? Terminal : isPopup ? AlertOctagon : isChat ? MessageCircle : Cpu

  const headerTitle = isTerminal
    ? t('editor.properties.sherex.claude_terminal', 'Claude Terminal')
    : isPopup
      ? t('editor.properties.sherex.alert_popup', 'Sherex Alert Popup')
      : isChat
        ? t('editor.properties.sherex.live_chat', 'Live Stream Chat')
        : t('editor.properties.sherex.task_manager', 'Task Manager')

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

  const filteredRepos = repos
    .filter((repo) => !repo.fork && repo.name.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => b.stargazers_count - a.stargazers_count)

  return (
    <div className="space-y-4 pt-3 border-t border-graphite font-inter-tight">
      <div className="flex items-center gap-2 text-signal-lime text-eyebrow uppercase tracking-wider font-medium">
        <HeaderIcon size={14} />
        <span>{headerTitle}</span>
      </div>

      {isTerminal ? (
        <div className="space-y-3">
          {renderInput(
            'sherexTabTitle',
            t('editor.properties.sherex.tab_title', 'Tab Title'),
            '>_  Claude Code',
            20,
            Terminal
          )}
          {renderInput(
            'sherexPrompt',
            t('editor.properties.sherex.claude_prompt', 'Claude Prompt'),
            '> Claude, resolve esse bug pra mim.',
            42,
            MessageCircle
          )}
          {renderInput(
            'sherexReaction',
            t('editor.properties.sherex.reaction', 'Reaction'),
            '> Quem instalou o Sherex aqui?!',
            40,
            AlertOctagon
          )}
          {renderInput(
            'sherexReply',
            t('editor.properties.sherex.claude_reply', 'Claude Reply'),
            '● Vou tirar um print pra investigar.',
            42,
            FileText
          )}

          <div className="space-y-1.5">
            <label className="text-eyebrow text-ash block">
              {t('editor.properties.sherex.output_metric', 'Terminal Output Metric')}
            </label>
            <div className="grid grid-cols-3 gap-1">
              {[
                {
                  id: 'contributions',
                  label: t('editor.properties.contribs_short', 'Contribs'),
                  Icon: Activity,
                },
                {
                  id: 'pulls',
                  label: t('editor.properties.pulls_short', 'PRs'),
                  Icon: GitPullRequest,
                },
                { id: 'stars', label: t('editor.properties.stars', 'Stars'), Icon: Star },
              ].map(({ id, label, Icon }) => {
                const active = (config.sherexActivity ?? 'contributions') === id
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => set('sherexActivity', id)}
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

          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-eyebrow text-ash">
              <FolderGit2 size={11} />
              <span>{t('editor.properties.sherex.repo_in_prompt', 'Repository in Prompt')}</span>
            </label>
            <div className="relative">
              <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-ash" />
              <input
                className={searchInputCls}
                type="search"
                placeholder={String(
                  config.sherexRepo || t('editor.properties.search_repo', 'Search repository...')
                )}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="custom-scrollbar max-h-36 space-y-1 overflow-y-auto p-1 bg-carbon rounded-xs border border-graphite">
              <button
                type="button"
                aria-pressed={!config.sherexRepo}
                onClick={() => set('sherexRepo', '')}
                className={`w-full px-2 py-1.5 rounded-xs text-left text-eyebrow transition-all cursor-pointer border ${
                  !config.sherexRepo
                    ? 'bg-signal-lime text-black border-signal-lime font-bold'
                    : 'bg-graphite text-ash border-graphite hover:border-slate hover:text-chalk'
                }`}
              >
                {t('editor.properties.auto_most_starred', 'Auto (Most starred)')}
              </button>
              {filteredRepos.map((repo) => {
                const active = config.sherexRepo === repo.name
                return (
                  <button
                    key={repo.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => set('sherexRepo', repo.name)}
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

          <div className="space-y-1">
            {renderToggle(
              'sherexShowLog',
              t('editor.properties.sherex.capture_log', 'ShareX Capture Log'),
              HardDrive
            )}
            {renderToggle(
              'sherexShowFooter',
              t('editor.properties.sherex.status_bar_footer', 'Status Bar Footer'),
              FileText
            )}
          </div>
        </div>
      ) : isPopup ? (
        <div className="space-y-3">
          {renderInput(
            'sherexWindowBar',
            t('editor.properties.sherex.window_title_bar', 'Window Title Bar'),
            'ShareX / Screenshots',
            28,
            Type
          )}
          {renderInput(
            'sherexHeadline',
            t('editor.properties.sherex.popup_headline', 'Popup Headline'),
            'Quem instalou o Sherex?!',
            25,
            AlertOctagon
          )}
          {renderInput(
            'sherexSubline',
            t('editor.properties.sherex.subtitle_line', 'Subtitle Line'),
            '8.000 prints / @user',
            32,
            FileText
          )}
          <div className="grid grid-cols-2 gap-2">
            {renderInput(
              'sherexBadge',
              t('editor.properties.sherex.alert_badge', 'Alert Badge'),
              '28 GB!',
              10,
              Tag
            )}
            {renderInput(
              'sherexOpenLabel',
              t('editor.properties.sherex.left_button', 'Left Button'),
              'Abrir pasta',
              16,
              FolderGit2
            )}
          </div>
          {renderInput(
            'sherexBlameLabel',
            t('editor.properties.sherex.right_button', 'Right Button'),
            'Culpar Claude',
            16,
            MessageCircle
          )}

          <div className="space-y-1">
            {renderToggle(
              'sherexShowBadge',
              t('editor.properties.sherex.show_badge_callout', 'Show 28 GB! Callout'),
              Tag
            )}
            {renderToggle(
              'sherexShowButtons',
              t('editor.properties.sherex.show_action_buttons', 'Show Action Buttons'),
              Layers
            )}
          </div>
        </div>
      ) : isChat ? (
        <div className="space-y-3">
          {renderInput(
            'sherexChatTitle',
            t('editor.properties.sherex.stream_title', 'Stream Title'),
            'CHAT DA LIVE',
            55,
            Radio
          )}
          <div className="grid grid-cols-2 gap-2">
            {renderInput(
              'sherexLiveBadge',
              t('editor.properties.sherex.live_badge', 'Live Badge'),
              'AO VIVO',
              10,
              Tag
            )}
            {renderInput(
              'sherexChatName',
              t('editor.properties.sherex.chat_nickname', 'Chat Nickname'),
              'dev_cansado',
              20,
              User
            )}
          </div>
          {renderInput(
            'sherexMsg1',
            t('editor.properties.sherex.first_message', 'First Chat Message'),
            'O SHEREX COMEU 28GB DE RAM...',
            80,
            MessageCircle
          )}

          <div className="space-y-1">
            {renderToggle(
              'sherexMotion',
              t('editor.properties.sherex.pulse_live', 'Pulse Live Indicator'),
              Sparkles
            )}
            {renderToggle(
              'sherexShowFollowers',
              t('editor.properties.sherex.followers_counter', 'Followers Counter'),
              Users
            )}
            {renderToggle(
              'sherexShowFooter',
              t('editor.properties.sherex.streamer_stats_bar', 'Streamer Stats Bar'),
              FileText
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {renderInput(
            'sherexTaskTitle',
            t('editor.properties.y2k.window_title', 'Window Title'),
            'Gerenciador de Tarefas',
            25,
            Type
          )}
          <div className="grid grid-cols-2 gap-2">
            {renderInput(
              'sherexRamLabel',
              t('editor.properties.sherex.ram_usage_text', 'RAM Usage Text'),
              '28.042 MB',
              14,
              Cpu
            )}
            {renderInput(
              'sherexPrintsLabel',
              t('editor.properties.sherex.output_text', 'Output Text'),
              '8.000 prints',
              16,
              HardDrive
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-eyebrow text-ash block">
              {t('editor.properties.sherex.repo_order', 'Repository Order')}
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'stars', label: t('editor.properties.most_stars', 'Most Stars'), Icon: Star },
                { id: 'recent', label: t('editor.properties.recent', 'Recent'), Icon: Clock },
              ].map(({ id, label, Icon }) => {
                const active = (config.sherexRepoSort ?? 'stars') === id
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => set('sherexRepoSort', id)}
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

          <div className="space-y-1">
            {renderToggle(
              'sherexShowSidebar',
              t('editor.properties.sherex.left_sidebar', 'Left Sidebar'),
              PanelLeft
            )}
            {renderToggle(
              'sherexShowSharex',
              t('editor.properties.sherex.sharex_row', 'ShareX.exe Row'),
              AlertOctagon
            )}
            {renderToggle(
              'sherexShowClaude',
              t('editor.properties.sherex.claude_row', 'Claude Code Row'),
              Terminal
            )}
            {renderToggle(
              'sherexShowMemPct',
              t('editor.properties.sherex.mem_pct_header', '99% Memory Header'),
              Cpu
            )}
          </div>
        </div>
      )}
    </div>
  )
}
