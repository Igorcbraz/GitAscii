'use client'

import { ArrowRight, Blocks, ExternalLink, Github, Monitor, Zap } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useEffect, useState } from 'react'

import { APP_URL, EXTERNAL_LINKS, WIDGET_CATEGORIES, WIDGET_DOCS_MAP } from '@/constants'
import { attributions, WidgetItem, widgetsList } from '@/data/widgetsData'
import { getClientSession } from '@/features/auth/clientSession'
import { WIDGET_CATALOG } from '@/features/editor/config/widgets'
import { useI18n } from '@/i18n'
import { analytics } from '@/lib/analytics'

import { recentWidgets, widgetIdForGallery } from './galleryCatalog'
import { WidgetDefaultPreview } from './WidgetDefaultPreview'

const DEFAULT_EDITOR_USERNAME = 'Igorcbraz'

export function WidgetShowcase() {
  const { t } = useI18n()
  const router = useRouter()
  const [sessionUsername, setSessionUsername] = useState<string | null>(null)

  useEffect(() => {
    getClientSession()
      .then((session) => {
        if (session?.username) {
          setSessionUsername(session.username)
        }
      })
      .catch(() => {})
  }, [])

  const editWidget = (id: string) => {
    const username = sessionUsername || DEFAULT_EDITOR_USERNAME
    analytics.track('cta_clicked', { location: 'widgets_gallery', destination: '/editor' })
    router.push(
      `/${encodeURIComponent(username)}?widget=${encodeURIComponent(widgetIdForGallery(id))}&source=widgets_gallery`
    )
  }

  const previewWidget = (widget: Pick<WidgetItem, 'id' | 'name'>, className?: string) => (
    <WidgetDefaultPreview
      widgetId={widgetIdForGallery(widget.id)}
      name={widget.name}
      className={className}
    />
  )

  const nativeWidgets = widgetsList

  const externalWidgets: WidgetItem[] = React.useMemo(() => {
    const existingIds = new Set(widgetsList.map((w) => w.id))
    return WIDGET_CATALOG.filter(
      (w) =>
        w.category === 'external' || w.category === 'godprofile' || w.category === 'controlplane'
    )
      .map((w) => ({
        id: w.id,
        name: w.name,
        type: 'External Widget',
        description: w.desc || '',
        codeSnippet: `![${w.name}](${APP_URL}/api/YOUR_USERNAME?widgets=${w.id})`,
        features: ['Live SVG Rendering', 'Editor Integration', 'Dynamic Theme Support'],
        githubSourceUrl: EXTERNAL_LINKS.GITHUB_REPO,
      }))

      .filter((w) => !existingIds.has(w.id))
  }, [])

  const winXpWidgets: WidgetItem[] = React.useMemo(() => {
    return WIDGET_CATALOG.filter((w) => w.category === WIDGET_CATEGORIES.WINDOWS_XP).map((w) => ({
      id: w.id,
      name: w.name,
      type: 'Windows XP Widget',
      description: w.desc || '',
      codeSnippet: `![${w.name}](${APP_URL}/api/YOUR_USERNAME?widgets=${w.id})`,
      features: ['Luna Blue Theme', 'Retro Nostalgia', 'Classic Windows XP'],
      githubSourceUrl: EXTERNAL_LINKS.GITHUB_REPO,
    }))
  }, [])

  const minecraftWidgets: WidgetItem[] = React.useMemo(() => {
    return WIDGET_CATALOG.filter((w) => w.category === WIDGET_CATEGORIES.MINECRAFT).map((w) => ({
      id: w.id,
      name: w.name,
      type: 'Minecraft Widget',
      description: w.desc || '',
      codeSnippet: `![${w.name}](${APP_URL}/api/YOUR_USERNAME?widgets=${w.id})`,
      features: ['100% Minecraft Style', 'Live GitHub Telemetry', 'Authentic Pixel Art'],
      githubSourceUrl: EXTERNAL_LINKS.GITHUB_REPO,
    }))
  }, [])

  return (
    <div className="space-y-16">
      <section>
        <h2 className="font-pt-serif font-light text-3xl text-chalk">
          {t('gallery.recent_widgets', 'Widgets from recent themed packs')}
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recentWidgets.map((widget) => {
            const name = t(`widget.${widget.id}`, widget.name)
            const item = { ...widget, name }
            return (
              <article
                id={`widget-${widget.id}`}
                key={widget.id}
                className="flex flex-col gap-4 border border-graphite bg-onyx p-5 hover:border-signal-lime/50"
              >
                <div className="flex items-start gap-3">
                  <widget.icon
                    className="mt-0.5 size-5 shrink-0 text-signal-lime"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-subheading font-medium text-chalk">{name}</h3>
                    <p className="mt-1 text-note text-bone">
                      {t(`widget.${widget.id}.desc`, widget.description)}
                    </p>
                  </div>
                </div>
                <div className="mt-auto space-y-2">
                  {previewWidget(item)}
                  <button
                    type="button"
                    onClick={() => editWidget(widget.id)}
                    className="w-full bg-signal-lime px-3 py-2 text-label font-medium text-black hover:brightness-110 cursor-pointer"
                  >
                    {t('widget_showcase.edit_builder', 'Edit in Visual Builder')}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section>
        <div className="flex items-end justify-between mb-8 pb-4 border-b border-graphite">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 font-jetbrains-mono text-caption text-signal-lime uppercase tracking-widest bg-signal-lime/10 border border-signal-lime/30 px-2.5 py-1">
                <Zap className="size-3" />
                {t('widget_showcase.native_label', 'GitAscii Native')}
              </span>
            </div>
            <h2 className="font-pt-serif font-light text-3xl text-chalk">
              {t('widget_showcase.native_title', 'Native Widgets')}
            </h2>
            <p className="text-note text-ash font-inter-tight mt-1 max-w-lg">
              {t(
                'widget_showcase.native_description',
                'Built and maintained by GitAscii. Full editor integration, live SVG rendering, and automatic theme adaptation.'
              )}
            </p>
          </div>
          <span className="font-jetbrains-mono text-caption text-ash/60 uppercase tracking-widest hidden md:block">
            {nativeWidgets.length} {t('widget_showcase.widgets_count', 'widgets')}
          </span>
        </div>

        <div className="space-y-4">
          {nativeWidgets.map((widget) => {
            return (
              <article
                id={`widget-${widget.id}`}
                key={widget.id}
                className="bg-onyx border border-graphite p-6 flex flex-col lg:flex-row justify-between items-start gap-6 hover:border-signal-lime/40 transition-all duration-200 group"
              >
                <div className="flex-1 space-y-4">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-jetbrains-mono text-caption text-signal-lime uppercase tracking-widest bg-signal-lime/10 border border-signal-lime/20 px-2.5 py-1">
                      {widget.type}
                    </span>
                    <a
                      href={widget.githubSourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-jetbrains-mono text-eyebrow text-ash hover:text-white flex items-center gap-1 transition-colors"
                    >
                      <Github className="size-3.5" />
                      <span>{t('widget_showcase.view_source', 'View Source Code ↗')}</span>
                    </a>
                  </div>

                  <h3 className="text-subheading font-medium text-chalk group-hover:text-signal-lime transition-colors">
                    {widget.name}
                  </h3>
                  <p className="text-bone leading-relaxed text-note">{widget.description}</p>

                  <div className="flex items-center gap-4 flex-wrap pt-1">
                    {widget.features.map((f, idx) => (
                      <span
                        key={idx}
                        className="text-note text-ash flex items-center gap-1.5 font-inter-tight"
                      >
                        <span className="text-signal-lime font-bold">•</span> {f}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="w-full lg:w-72 shrink-0 bg-carbon border border-graphite p-4 flex flex-col justify-between gap-4 self-stretch lg:self-start">
                  <div>
                    <span className="font-jetbrains-mono text-caption text-ash uppercase tracking-wider block mb-2">
                      {t('widget_showcase.live_preview', '[ LIVE PREVIEW ]')}
                    </span>
                    <div className="bg-void-black border border-graphite p-2.5 rounded-none flex flex-col items-center justify-center text-center overflow-hidden min-h-22.5">
                      {previewWidget(widget, 'flex w-full items-center justify-center')}
                    </div>
                  </div>

                  <div className="space-y-2">
                    {Object.hasOwn(WIDGET_DOCS_MAP, widget.id) && (
                      <Link
                        href={`/widgets/${widget.id}`}
                        className="w-full inline-flex items-center justify-center gap-2 bg-graphite hover:bg-signal-lime hover:text-black text-chalk font-medium text-caption py-2 uppercase tracking-wider transition-all"
                      >
                        <span>{t('widget_showcase.view_docs', 'View Docs & API Params')}</span>
                        <ArrowRight size={12} />
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() => editWidget(widget.id)}
                      className="w-full inline-flex items-center justify-center gap-2 bg-carbon border border-graphite hover:border-signal-lime text-ash hover:text-white font-medium text-caption py-1.5 uppercase tracking-wider transition-all"
                    >
                      <span>{t('widget_showcase.edit_builder', 'Edit in Visual Builder')}</span>
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section>
        <div className="mb-8 pb-4 border-b-2 border-[#1b56b5]">
          <div className="flex items-end justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span
                  className="inline-flex items-center gap-1.5 font-sans text-[11px] font-bold text-white uppercase tracking-widest px-3 py-1.5"
                  style={{
                    background: 'linear-gradient(180deg, #2989f5 0%, #1461d3 50%, #0c4fbf 100%)',
                    boxShadow:
                      'inset 0 1px 0 rgba(255,255,255,0.4), inset 0 -1px 0 rgba(0,0,0,0.3)',
                    border: '1px solid #0a3a9e',
                  }}
                >
                  <Monitor className="size-3.5" />
                  Windows XP
                </span>
              </div>
              <h2 className="font-pt-serif font-light text-3xl text-chalk">Windows XP Widgets</h2>
              <p className="text-note text-ash font-inter-tight mt-1 max-w-lg">
                Nostalgic Windows XP Luna theme widgets — classic dialogs, games, and apps
                reimagined as GitHub profile decorations.
              </p>
            </div>
            <span className="font-jetbrains-mono text-caption text-ash/60 uppercase tracking-widest hidden md:block">
              {winXpWidgets.length} widgets
            </span>
          </div>
        </div>

        <div className="space-y-4">
          {winXpWidgets.map((widget) => {
            return (
              <article
                id={`widget-${widget.id}`}
                key={widget.id}
                className="flex flex-col lg:flex-row justify-between items-start gap-6 p-6 group"
                style={{
                  background: 'linear-gradient(180deg, #dce9f9 0%, #c5d9f5 40%, #adc6ef 100%)',
                  border: '2px solid #1b56b5',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.8), 2px 2px 8px rgba(0,0,0,0.25)',
                  fontFamily: 'Tahoma, Arial, sans-serif',
                }}
              >
                <div className="flex-1 space-y-4">
                  <div className="flex items-center gap-3 flex-wrap">
                    <a
                      href={widget.githubSourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 transition-colors"
                      style={{
                        color: '#0a3a9e',
                        fontSize: '11px',
                        fontFamily: 'Tahoma, Arial, sans-serif',
                      }}
                    >
                      <Github className="size-3.5" />
                      <span>{t('widget_showcase.view_source', 'View Source Code ↗')}</span>
                    </a>
                  </div>

                  <h3
                    className="text-subheading font-bold"
                    style={{ color: '#003087', fontFamily: 'Tahoma, Arial, sans-serif' }}
                  >
                    {widget.name}
                  </h3>
                  <p
                    style={{
                      color: '#1a1a2e',
                      fontSize: '13px',
                      lineHeight: '1.5',
                      fontFamily: 'Tahoma, Arial, sans-serif',
                    }}
                  >
                    {widget.description}
                  </p>
                </div>

                <div
                  className="w-full lg:w-72 shrink-0 flex flex-col justify-between gap-4 self-stretch lg:self-start"
                  style={{
                    background: 'linear-gradient(180deg, #e8f0fb 0%, #d6e4f7 100%)',
                    border: '2px solid #1b56b5',
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.7)',
                  }}
                >
                  <div
                    className="flex items-center gap-1.5 px-2 py-1"
                    style={{
                      background: 'linear-gradient(180deg, #2989f5 0%, #1461d3 50%, #0c4fbf 100%)',
                      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35)',
                    }}
                  >
                    <Monitor className="size-3 text-white opacity-90" />
                    <span
                      style={{
                        color: 'white',
                        fontSize: '11px',
                        fontFamily: 'Tahoma, Arial, sans-serif',
                        fontWeight: 'bold',
                        textShadow: '1px 1px 2px rgba(0,0,0,0.5)',
                      }}
                    >
                      {t('widget_showcase.live_preview', 'Live Preview')}
                    </span>
                    <div className="ml-auto flex gap-1">
                      <span
                        className="w-3.5 h-3.5 rounded-sm inline-block"
                        style={{
                          background: 'linear-gradient(135deg, #f5c842, #e0a800)',
                          border: '1px solid #a07800',
                          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.4)',
                        }}
                      />
                      <span
                        className="w-3.5 h-3.5 rounded-sm inline-block"
                        style={{
                          background: 'linear-gradient(135deg, #4caf50, #2e7d32)',
                          border: '1px solid #1b5e20',
                          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.4)',
                        }}
                      />
                      <span
                        className="w-3.5 h-3.5 rounded-sm inline-block"
                        style={{
                          background: 'linear-gradient(135deg, #f44336, #b71c1c)',
                          border: '1px solid #7f0000',
                          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.4)',
                        }}
                      />
                    </div>
                  </div>

                  <div className="p-3">
                    <div
                      className="flex flex-col items-center justify-center text-center overflow-hidden min-h-22.5"
                      style={{
                        background: '#ffffff',
                        border: '2px inset #ced7e3',
                        padding: '10px',
                        boxShadow: 'inset 1px 1px 3px rgba(0,0,0,0.15)',
                      }}
                    >
                      {previewWidget(widget, 'flex w-full items-center justify-center')}
                    </div>
                  </div>

                  <div className="px-3 pb-3 space-y-2">
                    {Object.hasOwn(WIDGET_DOCS_MAP, widget.id) && (
                      <Link
                        href={`/widgets/${widget.id}`}
                        className="w-full inline-flex items-center justify-center gap-2 font-bold text-[12px] uppercase py-1.5 px-4 cursor-pointer transition-all active:translate-y-px"
                        style={{
                          fontFamily: 'Tahoma, Arial, sans-serif',
                          color: '#000000',
                          background:
                            'linear-gradient(180deg, #f5f5f5 0%, #e0e0e0 45%, #d0d0d0 50%, #e8e8e8 100%)',
                          border: '2px solid',
                          borderColor: '#ffffff #808080 #808080 #ffffff',
                          boxShadow: '1px 1px 0 #000000, inset 0 1px 0 rgba(255,255,255,0.9)',
                        }}
                      >
                        <span>{t('widget_showcase.view_docs', 'View Docs & API Params')}</span>
                        <ArrowRight size={12} />
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() => editWidget(widget.id)}
                      className="w-full inline-flex items-center justify-center gap-2 font-bold text-[12px] py-1.5 px-4 cursor-pointer transition-all active:translate-y-px"
                      style={{
                        fontFamily: 'Tahoma, Arial, sans-serif',
                        color: '#000000',
                        background:
                          'linear-gradient(180deg, #f0f6ff 0%, #d6e8ff 45%, #c4dbff 50%, #dceeff 100%)',
                        border: '2px solid',
                        borderColor: '#ffffff #4080d0 #4080d0 #ffffff',
                        boxShadow: '1px 1px 0 #003087, inset 0 1px 0 rgba(255,255,255,0.9)',
                      }}
                    >
                      <span>{t('widget_showcase.edit_builder', 'Edit in Visual Builder')}</span>
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section>
        <div className="mb-8 pb-4 border-b-2 border-[#373737]">
          <div className="flex items-end justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold text-white uppercase tracking-widest px-3 py-1.5"
                  style={{
                    backgroundColor: '#6b6b6b',
                    boxShadow:
                      'inset 2px 2px 0px #8b8b8b, inset -2px -2px 0px #373737, 0 0 0 2px #000000',
                    fontFamily: "'Minecraft', 'Courier New', monospace",
                  }}
                >
                  <Blocks className="size-3.5 text-[#80ff20]" />
                  Minecraft Edition
                </span>
              </div>
              <h2
                className="text-3xl text-chalk font-bold"
                style={{
                  fontFamily: "'Minecraft', 'Courier New', monospace",
                  textShadow: '2px 2px 0 #1e1e1e',
                }}
              >
                Minecraft Widgets
              </h2>
              <p className="text-note text-[#aaaaaa] font-mono mt-1 max-w-lg">
                Widgets inspirados 100% no Minecraft Java Edition com dados reais do seu perfil
                GitHub e estilo visual de botões de pedra e telas do jogo.
              </p>
            </div>
            <span
              className="text-caption text-[#80ff20] uppercase tracking-widest hidden md:block"
              style={{ fontFamily: "'Minecraft', 'Courier New', monospace" }}
            >
              {minecraftWidgets.length} widgets
            </span>
          </div>
        </div>

        <div className="space-y-4">
          {minecraftWidgets.map((widget) => {
            return (
              <article
                id={`widget-${widget.id}`}
                key={widget.id}
                className="flex flex-col lg:flex-row justify-between items-start gap-6 p-6 group transition-transform"
                style={{
                  backgroundColor: '#4a4a4a',
                  boxShadow:
                    'inset 3px 3px 0px #707070, inset -3px -3px 0px #222222, 0 0 0 2px #000000',
                  fontFamily: "'Minecraft', 'Courier New', monospace",
                }}
              >
                <div className="flex-1 space-y-4">
                  <div className="flex items-center gap-3 flex-wrap">
                    <a
                      href={widget.githubSourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 transition-colors text-[#55ffff] hover:text-white text-[11px]"
                    >
                      <Github className="size-3.5" />
                      <span>{t('widget_showcase.view_source', 'View Source Code ↗')}</span>
                    </a>
                  </div>

                  <h3
                    className="text-subheading font-bold"
                    style={{
                      color: '#ffffff',
                      textShadow: '2px 2px 0 #1e1e1e',
                    }}
                  >
                    {widget.name}
                  </h3>
                  <p
                    style={{
                      color: '#cccccc',
                      fontSize: '13px',
                      lineHeight: '1.5',
                      textShadow: '1px 1px 0 #111111',
                    }}
                  >
                    {widget.description}
                  </p>
                </div>

                <div
                  className="w-full lg:w-72 shrink-0 flex flex-col justify-between gap-4 self-stretch lg:self-start"
                  style={{
                    backgroundColor: '#373737',
                    boxShadow:
                      'inset 2px 2px 0px #555555, inset -2px -2px 0px #1e1e1e, 0 0 0 2px #000000',
                  }}
                >
                  <div
                    className="flex items-center gap-1.5 px-3 py-1.5"
                    style={{
                      backgroundColor: '#2b2b2b',
                      borderBottom: '2px solid #141414',
                    }}
                  >
                    <Blocks className="size-3 text-[#80ff20]" />
                    <span
                      style={{
                        color: '#ffff55',
                        fontSize: '11px',
                        fontWeight: 'bold',
                        textShadow: '1px 1px 0 #000000',
                      }}
                    >
                      [ PREVIEW ]
                    </span>
                  </div>

                  <div className="p-3">
                    <div
                      className="flex flex-col items-center justify-center text-center overflow-hidden min-h-22.5"
                      style={{
                        backgroundColor: '#111111',
                        boxShadow: 'inset 2px 2px 0px #000000, inset -2px -2px 0px #2a2a2a',
                        padding: '10px',
                      }}
                    >
                      {previewWidget(widget, 'flex w-full items-center justify-center')}
                    </div>
                  </div>

                  <div className="px-3 pb-3 space-y-2">
                    {Object.hasOwn(WIDGET_DOCS_MAP, widget.id) && (
                      <Link
                        href={`/widgets/${widget.id}`}
                        className="w-full inline-flex items-center justify-center gap-2 font-bold text-[12px] uppercase py-2 px-4 cursor-pointer transition-all active:translate-y-px"
                        style={{
                          color: '#ffffff',
                          backgroundColor: '#6b6b6b',
                          boxShadow:
                            'inset 2px 2px 0px #8b8b8b, inset -2px -2px 0px #373737, 0 0 0 2px #000000',
                          textShadow: '1px 1px 0 #2a2a2a',
                        }}
                      >
                        <span>View Docs</span>
                        <ArrowRight size={12} />
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() => editWidget(widget.id)}
                      className="w-full inline-flex items-center justify-center gap-2 font-bold text-[12px] uppercase py-2 px-4 cursor-pointer transition-all active:translate-y-px"
                      style={{
                        color: '#ffffff',
                        backgroundColor: '#4a4a4a',
                        boxShadow:
                          'inset 2px 2px 0px #666666, inset -2px -2px 0px #222222, 0 0 0 2px #000000',
                        textShadow: '1px 1px 0 #2a2a2a',
                      }}
                    >
                      <span>{t('widget_showcase.edit_builder', 'Edit in Visual Builder')}</span>
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section>
        <div className="flex items-end justify-between mb-8 pb-4 border-b border-graphite">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 font-jetbrains-mono text-caption text-pearl uppercase tracking-widest bg-graphite border border-slate px-2.5 py-1">
                <ExternalLink className="size-3" />
                {t('widget_showcase.external_label', 'Third-Party')}
              </span>
            </div>
            <h2 className="font-pt-serif font-light text-3xl text-chalk">
              {t('widget_showcase.external_title', 'External Widgets')}
            </h2>
            <p className="text-note text-ash font-inter-tight mt-1 max-w-lg">
              {t(
                'widget_showcase.external_description',
                'Community-built widgets integrated into GitAscii Editor. These are open-source projects maintained by their respective authors.'
              )}
            </p>
          </div>
          <span className="font-jetbrains-mono text-caption text-ash uppercase tracking-widest hidden md:block">
            {externalWidgets.length} {t('widget_showcase.widgets_count', 'integrations')}
          </span>
        </div>

        <div className="space-y-4">
          {externalWidgets.map((widget) => {
            return (
              <article
                id={`widget-${widget.id}`}
                key={widget.id}
                className="bg-carbon border border-graphite p-6 flex flex-col lg:flex-row justify-between items-start gap-6 hover:border-signal-lime/40 transition-all duration-200 group relative overflow-hidden"
              >
                <div className="absolute inset-0 border border-dashed border-transparent group-hover:border-signal-lime/30 pointer-events-none transition-colors duration-200"></div>

                <div className="flex-1 space-y-4 relative z-10">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-jetbrains-mono text-caption text-signal-lime uppercase tracking-widest bg-graphite border border-slate px-2.5 py-1 flex items-center gap-1.5">
                      <ExternalLink className="size-3" />
                      {widget.type}
                    </span>
                    <a
                      href={widget.githubSourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-jetbrains-mono text-eyebrow text-ash hover:text-white flex items-center gap-1 transition-colors"
                    >
                      <Github className="size-3.5" />
                      <span>{t('widget_showcase.view_source', 'View Source Code ↗')}</span>
                    </a>
                  </div>

                  <h3 className="text-subheading font-medium text-chalk group-hover:text-signal-lime transition-colors">
                    {widget.name}
                  </h3>
                  <p className="text-bone leading-relaxed text-note">{widget.description}</p>

                  <div className="flex items-center gap-4 flex-wrap pt-1">
                    {widget.features.map((f, idx) => (
                      <span
                        key={idx}
                        className="text-note text-ash flex items-center gap-1.5 font-inter-tight"
                      >
                        <span className="text-signal-lime font-bold">•</span> {f}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="w-full lg:w-72 shrink-0 bg-void-black border border-graphite p-4 flex flex-col justify-between gap-4 self-stretch lg:self-start relative z-10">
                  <div>
                    <div className="bg-carbon border border-graphite p-2.5 rounded-none flex flex-col items-center justify-center text-center overflow-hidden min-h-22.5">
                      {previewWidget(widget, 'flex w-full items-center justify-center')}
                    </div>
                  </div>

                  <div className="space-y-2">
                    {Object.hasOwn(WIDGET_DOCS_MAP, widget.id) && (
                      <Link
                        href={`/widgets/${widget.id}`}
                        className="w-full inline-flex items-center justify-center gap-2 bg-graphite hover:bg-signal-lime hover:text-black text-chalk font-medium text-caption py-2 uppercase tracking-wider transition-all"
                      >
                        <span>{t('widget_showcase.view_docs', 'View Docs & API Params')}</span>
                        <ArrowRight size={12} />
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() => editWidget(widget.id)}
                      className="w-full inline-flex items-center justify-center gap-2 bg-void-black border border-graphite hover:border-signal-lime text-ash hover:text-white font-medium text-caption py-1.5 uppercase tracking-wider transition-all"
                    >
                      <span>{t('widget_showcase.edit_builder', 'Edit in Visual Builder')}</span>
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>

        <p className="font-jetbrains-mono text-eyebrow text-ash/40 uppercase tracking-wider mt-6 text-center">
          {t(
            'widget_showcase.external_disclaimer',
            'External widgets are third-party projects. GitAscii provides editor integration only.'
          )}
        </p>
      </section>

      <section className="bg-onyx border border-graphite p-8 rounded-none space-y-6">
        <div className="border-b border-graphite pb-4">
          <span className="font-jetbrains-mono text-caption text-signal-lime uppercase tracking-widest block mb-1">
            {t(
              'widget_showcase.attribution_label',
              '[ OPEN SOURCE ATTRIBUTION & ACKNOWLEDGEMENTS ]'
            )}
          </span>
          <h3 className="font-pt-serif font-light text-2xl text-chalk">
            {t('widget_showcase.powered_by', 'Powered by the Open Source Ecosystem')}
          </h3>
          <p className="text-note text-ash font-inter-tight mt-1">
            {t(
              'widget_showcase.attribution_description',
              'GitAscii stands on the shoulders of incredible open-source projects, APIs, and standard libraries.'
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {attributions.map((item) => (
            <div key={item.name} className="bg-carbon border border-graphite p-5 space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-inter-tight font-medium text-chalk text-subheading">
                  {item.name}
                </h4>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-jetbrains-mono text-eyebrow text-signal-lime hover:underline flex items-center gap-1"
                >
                  <span>{t('widget_showcase.website', 'Website')}</span>
                  <ExternalLink size={12} />
                </a>
              </div>
              <p className="text-note text-bone leading-relaxed">{item.description}</p>
              <div className="pt-1">
                <span className="font-jetbrains-mono text-caption text-ash uppercase">
                  {t('widget_showcase.license', 'License:')} {item.license}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
