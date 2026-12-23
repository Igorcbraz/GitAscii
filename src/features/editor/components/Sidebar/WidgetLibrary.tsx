'use client'

import { ChevronDown, ExternalLink, GitFork, Plus, Sparkles, Zap } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import React, { useEffect, useMemo, useRef, useState } from 'react'

import { EXTERNAL_LINKS, WIDGET_CATEGORIES } from '@/constants'
import { THEME_PACKS } from '@/features/widgets/themes'
import { useI18n } from '@/i18n'

import {
  FEATURED_WIDGET_IDS,
  isExternalWidget,
  isNativeWidget,
  WIDGET_CATALOG,
  WIDGET_FILTERS,
  type WidgetCatalogItem,
} from '../../config/widgets'
import { useEditorStore } from '../../store/editorStore'
import { AsciiProfileCardItem } from './WidgetLibrary/AsciiProfileCardItem'
import { CategoryFold } from './WidgetLibrary/CategoryFold'
import { ContributeCommunityWidgetModal } from './WidgetLibrary/ContributeCommunityWidgetModal'
import { ContributeFeaturedWidgetModal } from './WidgetLibrary/ContributeFeaturedWidgetModal'
import { ControlPlaneCardItem } from './WidgetLibrary/ControlPlaneCardItem'
import { GodProfileCardItem } from './WidgetLibrary/GodProfileCardItem'
import { MinecraftCardItem } from './WidgetLibrary/MinecraftCardItem'
import { PremiumAsciiWidgetCardItem } from './WidgetLibrary/PremiumAsciiWidgetCardItem'
import { SurveillanceCardItem } from './WidgetLibrary/SurveillanceCardItem'
import { TemplateLibrarySection } from './WidgetLibrary/TemplateLibrarySection'
import { ThemePackSection } from './WidgetLibrary/ThemePackCardItem'
import { WidgetCardItem } from './WidgetLibrary/WidgetCardItem'
import { WidgetFilterBar } from './WidgetLibrary/WidgetFilterBar'
import { WinXPCardItem } from './WidgetLibrary/WinXPCardItem'
import { WidgetPreviewTooltip } from './WidgetPreviewTooltip'

export function WidgetLibrary() {
  const { t, language } = useI18n()
  const hasConfig = useEditorStore((state) => Boolean(state.config))
  const globalStyles = useEditorStore((state) => state.config?.globalStyles)
  const githubData = useEditorStore((state) => state.githubData)
  const wrappedWidgets = useEditorStore((state) => state.config?.widgets)
  const updateWidgetsConfig = useEditorStore((state) => state.updateWidgetsConfig)
  const addWidget = useEditorStore((state) => state.addWidget)
  const applyTemplate = useEditorStore((state) => state.applyTemplate)
  const importLayout = useEditorStore((state) => state.importLayout)

  const sidebarTab = useEditorStore((state) =>
    state.activeTab === 'templates' ? 'templates' : 'widgets'
  )
  const setSidebarTab = useEditorStore((state) => state.setActiveTab)
  const [hoveredWidget, setHoveredWidget] = useState<{
    item: WidgetCatalogItem
    rect: DOMRect
  } | null>(null)

  const [isFeaturedWidgetModalOpen, setIsFeaturedWidgetModalOpen] = useState(false)
  const [isCommunityWidgetModalOpen, setIsCommunityWidgetModalOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({})
  const [expandedLists, setExpandedLists] = useState<Record<string, boolean>>({})

  useEffect(() => {
    const locale = language === 'pt' ? 'pt' : 'en'
    const ids =
      wrappedWidgets
        ?.filter((w) => w.widgetId.startsWith('wrapped-') && w.config.wrapLocale !== locale)
        .map((w) => w.instanceId) ?? []
    if (ids.length) updateWidgetsConfig(ids, { wrapLocale: locale })
  }, [language, wrappedWidgets, updateWidgetsConfig])

  const toggleSection = (sectionId: string) => {
    setCollapsedSections((prev) => ({ ...prev, [sectionId]: !prev[sectionId] }))
  }

  const scrollRef = useRef<HTMLDivElement>(null)
  const [isMouseDown, setIsMouseDown] = useState(false)
  const [startX, setStartX] = useState(0)
  const [scrollLeftState, setScrollLeftState] = useState(0)
  const [isDragging, setIsDragging] = useState(false)

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return

    const handleWheel = (e: WheelEvent) => {
      if (e.deltaY !== 0) {
        e.preventDefault()
        el.scrollLeft += e.deltaY
      }
    }

    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => el.removeEventListener('wheel', handleWheel)
  }, [])

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!scrollRef.current) return
    setIsMouseDown(true)
    setIsDragging(false)
    setStartX(e.pageX - scrollRef.current.offsetLeft)
    setScrollLeftState(scrollRef.current.scrollLeft)
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isMouseDown || !scrollRef.current) return
    const x = e.pageX - scrollRef.current.offsetLeft
    const walk = (x - startX) * 1.5
    if (Math.abs(walk) > 4) {
      setIsDragging(true)
    }
    scrollRef.current.scrollLeft = scrollLeftState - walk
  }

  const handleMouseUpOrLeave = () => {
    setIsMouseDown(false)
    setTimeout(() => setIsDragging(false), 50)
  }

  const translatedCatalog = useMemo(() => {
    return WIDGET_CATALOG.map((item) => ({
      ...item,
      name: t(`widget.catalog.${item.id}.name`, item.name),
      desc: item.desc ? t(`widget.catalog.${item.id}.desc`, item.desc) : undefined,
      badge: item.badge
        ? {
            ...item.badge,
            text: t(
              `widget.badge.${item.badge.text.toLowerCase().replace(/\s+/g, '_')}`,
              item.badge.text
            ),
          }
        : undefined,
    }))
  }, [t])

  const filteredWidgets = useMemo(() => {
    const normalize = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    const query = normalize(searchQuery.trim())
    const matchingWidgets = translatedCatalog.filter((item) => {
      const filter = WIDGET_FILTERS.find((f) => f.id === categoryFilter)
      if (filter && !filter.match(item)) {
        return false
      }

      if (!query) return true
      return [item.name, item.desc, item.badge?.text, item.id].some(
        (value) => value && normalize(value).includes(query)
      )
    })
    return matchingWidgets
  }, [categoryFilter, searchQuery, translatedCatalog])

  if (!hasConfig || !globalStyles || !githubData) return null

  const handleHover = (item: WidgetCatalogItem, rect: DOMRect) => {
    setHoveredWidget({ item, rect })
  }

  const handleLeave = () => {
    setHoveredWidget(null)
  }

  return (
    <aside className="w-full lg:w-75 h-full bg-onyx border-r-0 lg:border-r border-graphite flex flex-col shrink-0">
      <div className="flex border-b border-graphite bg-void-black">
        <button
          type="button"
          onClick={() => setSidebarTab('widgets')}
          data-testid="widgets-tab-btn"
          data-strobi-context="widgets"
          className={`flex-1 py-3 font-inter-tight text-eyebrow font-medium uppercase tracking-[0.12em] transition-colors cursor-pointer border-b-2 ${
            sidebarTab === 'widgets'
              ? 'border-signal-lime text-signal-lime bg-onyx'
              : 'border-transparent text-ash hover:text-chalk'
          }`}
        >
          {t('editor.sidebar.widgets', 'Widgets')}
        </button>
        <button
          type="button"
          onClick={() => setSidebarTab('templates')}
          data-testid="templates-tab-btn"
          data-strobi-context="templates"
          className={`flex-1 py-3 font-inter-tight text-eyebrow font-medium uppercase tracking-[0.12em] transition-colors cursor-pointer border-b-2 ${
            sidebarTab === 'templates'
              ? 'border-signal-lime text-signal-lime bg-onyx'
              : 'border-transparent text-ash hover:text-chalk'
          }`}
        >
          {t('editor.sidebar.templates', 'Templates')}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {sidebarTab === 'widgets' && (
          <>
            <WidgetFilterBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              categoryFilter={categoryFilter}
              onCategoryChange={(cat) => {
                if (!isDragging) setCategoryFilter(cat)
              }}
              scrollRef={scrollRef}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUpOrLeave={handleMouseUpOrLeave}
              searchPlaceholder={t('editor.sidebar.search_placeholder', 'Buscar widget...')}
            />

            {categoryFilter === 'all' && !searchQuery && (
              <div className="mb-6 space-y-2" id="tour-featured-widgets">
                <div className="label-stamp text-signal-lime/80 mb-3">
                  {t('editor.sidebar.featured_widgets', '[ FEATURED WIDGETS ]')}
                </div>
                {Array.from(FEATURED_WIDGET_IDS)
                  .flatMap((id) => filteredWidgets.filter((item) => item.id === id))
                  .map((item) => (
                    <WidgetCardItem
                      key={item.id}
                      item={item}
                      onAdd={addWidget}
                      onHover={handleHover}
                      onLeave={handleLeave}
                    />
                  ))}
                <div
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault()
                      e.currentTarget.click()
                    }
                  }}
                  onClick={() => setIsFeaturedWidgetModalOpen(true)}
                  className="group relative p-3 border border-dashed border-graphite hover:border-signal-lime bg-void-black/30 hover:bg-signal-lime/5 rounded-xs flex items-center justify-between cursor-pointer transition-all duration-300"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xs bg-graphite/50 group-hover:bg-signal-lime/10 text-ash group-hover:text-signal-lime transition-colors shrink-0">
                      <Plus size={16} />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-inter-tight font-medium text-label text-ash group-hover:text-chalk transition-colors">
                          {t('editor.sidebar.featured_slot', 'Espaço Disponível')}
                        </h4>
                        <span className="text-micro font-inter-tight font-medium text-signal-lime bg-signal-lime/10 border border-signal-lime/20 px-1.5 py-0.5 rounded-xs shrink-0 whitespace-nowrap">
                          {t('editor.sidebar.announce', 'Anuncie Aqui')}
                        </span>
                      </div>
                      <p className="font-inter-tight text-eyebrow text-ash group-hover:text-chalk transition-colors line-clamp-1">
                        {t(
                          'editor.sidebar.featured_slot_desc',
                          'Destaque seu widget para a comunidade'
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {filteredWidgets.length === 0 ? (
              <div
                role="status"
                className="py-8 text-center border border-dashed border-graphite rounded-xs text-ash text-note font-inter-tight"
              >
                {t('editor.sidebar.no_widgets', 'Nenhum widget encontrado para "{query}"', {
                  query: searchQuery,
                })}
                <button
                  type="button"
                  onClick={() => {
                    setCategoryFilter('all')
                    setSearchQuery('')
                  }}
                  className="mx-auto mt-3 block cursor-pointer text-signal-lime underline underline-offset-2"
                >
                  {language === 'pt' ? 'Limpar filtros' : 'Clear filters'}
                </button>
              </div>
            ) : categoryFilter === 'all' && !searchQuery ? (
              <div className="flex flex-col gap-5 [&>div.border-t]:hidden">
                <div id="tour-normal-widgets" className="order-0">
                  <button
                    type="button"
                    onClick={() => toggleSection('native')}
                    aria-expanded={!collapsedSections.native}
                    className="flex w-full items-center gap-1.5 mb-2 px-0.5 cursor-pointer"
                  >
                    <Zap size={10} className="text-signal-lime shrink-0" />
                    <span className="font-inter-tight text-caption font-medium text-signal-lime uppercase tracking-eyebrow">
                      {t('editor.sidebar.native_category', 'GitAscii Native')}
                    </span>
                    <span className="ml-auto font-inter-tight text-caption text-ash/50">
                      {filteredWidgets.filter(isNativeWidget).length}
                    </span>
                    <ChevronDown
                      size={12}
                      className={`text-signal-lime transition-transform ${collapsedSections.native ? '-rotate-90' : ''}`}
                    />
                  </button>
                  <CategoryFold open={!collapsedSections.native}>
                    <div className="space-y-1.5">
                      {(() => {
                        const items = filteredWidgets.filter(isNativeWidget)
                        const baseItems = items.slice(0, 5)
                        const extraItems = items.slice(5)
                        return (
                          <>
                            {baseItems.map((item) => (
                              <WidgetCardItem
                                key={item.id}
                                item={item}
                                onAdd={addWidget}
                                onHover={handleHover}
                                onLeave={handleLeave}
                              />
                            ))}
                            <AnimatePresence initial={false}>
                              {expandedLists['native'] && extraItems.length > 0 && (
                                <motion.div
                                  key="extra-native"
                                  initial={{ height: 0, opacity: 0, marginTop: 0 }}
                                  animate={{ height: 'auto', opacity: 1, marginTop: '0.375rem' }}
                                  exit={{ height: 0, opacity: 0, marginTop: 0 }}
                                  transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                                  className="space-y-1.5 overflow-hidden"
                                >
                                  {extraItems.map((item) => (
                                    <WidgetCardItem
                                      key={item.id}
                                      item={item}
                                      onAdd={addWidget}
                                      onHover={handleHover}
                                      onLeave={handleLeave}
                                    />
                                  ))}
                                </motion.div>
                              )}
                            </AnimatePresence>
                            {items.length > 5 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedLists((prev) => ({ ...prev, native: !prev.native }))
                                }
                                className="group w-full py-2.5 mt-2 cursor-pointer flex items-center justify-center gap-2 text-caption font-inter-tight font-medium text-ash hover:text-signal-lime uppercase tracking-eyebrow border border-dashed border-graphite hover:border-signal-lime/40 bg-void-black/40 hover:bg-signal-lime/5 rounded-xs transition-all duration-300 ease-out-expo hover:-translate-y-0.5"
                              >
                                {expandedLists['native']
                                  ? t('editor.sidebar.show_less', 'Mostrar menos')
                                  : t('editor.sidebar.load_more', 'Carregar mais')}
                              </button>
                            )}
                          </>
                        )
                      })()}
                    </div>
                  </CategoryFold>
                </div>

                <div className="border-t border-graphite/50" />

                <div className="order-1">
                  <button
                    type="button"
                    onClick={() => toggleSection('premiumascii')}
                    className="w-full flex items-center gap-1.5 mb-2 px-0.5 cursor-pointer group"
                  >
                    <span className="font-inter-tight text-caption font-medium text-[#3fb950] uppercase tracking-eyebrow">
                      {t('editor.sidebar.premiumascii_category', 'ASCII Premium Kit')}
                    </span>
                    <a
                      href={EXTERNAL_LINKS.COMMUNITY_REPOS.PEDRO_FONSECA}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#3fb950] hover:text-[#58a6ff] transition-colors ml-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ExternalLink size={10} />
                    </a>

                    <span className="ml-auto font-inter-tight text-caption text-ash">
                      {
                        filteredWidgets.filter(
                          (w) => w.category === WIDGET_CATEGORIES.PREMIUM_ASCII
                        ).length
                      }
                    </span>
                    <ChevronDown
                      size={12}
                      className={`text-[#3fb950]/60 transition-transform duration-200 ${collapsedSections['premiumascii'] ? '-rotate-90' : ''}`}
                    />
                  </button>
                  <CategoryFold open={!collapsedSections['premiumascii']}>
                    <div className="space-y-2">
                      {(() => {
                        const items = filteredWidgets.filter(
                          (w) => w.category === WIDGET_CATEGORIES.PREMIUM_ASCII
                        )
                        const baseItems = items.slice(0, 3)
                        const extraItems = items.slice(3)
                        return (
                          <>
                            {baseItems.map((item) => (
                              <PremiumAsciiWidgetCardItem
                                key={item.id}
                                item={item}
                                onAdd={addWidget}
                                onHover={handleHover}
                                onLeave={handleLeave}
                              />
                            ))}
                            <AnimatePresence initial={false}>
                              {expandedLists['premiumascii'] && extraItems.length > 0 && (
                                <motion.div
                                  key="extra-premiumascii"
                                  initial={{ height: 0, opacity: 0, marginTop: 0 }}
                                  animate={{ height: 'auto', opacity: 1, marginTop: '0.375rem' }}
                                  exit={{ height: 0, opacity: 0, marginTop: 0 }}
                                  transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                                  className="space-y-1.5 overflow-hidden"
                                >
                                  {extraItems.map((item) => (
                                    <PremiumAsciiWidgetCardItem
                                      key={item.id}
                                      item={item}
                                      onAdd={addWidget}
                                      onHover={handleHover}
                                      onLeave={handleLeave}
                                    />
                                  ))}
                                </motion.div>
                              )}
                            </AnimatePresence>
                            {items.length > 3 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedLists((prev) => ({
                                    ...prev,
                                    premiumascii: !prev.premiumascii,
                                  }))
                                }
                                className="group w-full py-2.5 mt-2 cursor-pointer flex items-center justify-center gap-2 text-caption font-inter-tight font-medium text-ash hover:text-signal-lime uppercase tracking-eyebrow border border-dashed border-graphite hover:border-signal-lime/40 bg-void-black/40 hover:bg-signal-lime/5 rounded-xs transition-all duration-300 ease-out-expo hover:-translate-y-0.5"
                              >
                                {expandedLists['premiumascii']
                                  ? t('editor.sidebar.show_less', 'Mostrar menos')
                                  : t('editor.sidebar.load_more', 'Carregar mais')}
                                <ChevronDown
                                  size={12}
                                  className={`text-ash group-hover:text-signal-lime transition-transform duration-300 ${
                                    expandedLists['premiumascii'] ? 'rotate-180' : ''
                                  }`}
                                />
                              </button>
                            )}
                          </>
                        )
                      })()}
                    </div>
                  </CategoryFold>
                </div>

                <div className="border-t border-graphite/50" />

                <div className="order-2">
                  <button
                    type="button"
                    onClick={() => toggleSection('asciiprofile')}
                    className="w-full flex items-center gap-1.5 mb-2 px-0.5 cursor-pointer group"
                  >
                    <span className="font-inter-tight text-caption font-medium text-[#ffa657] uppercase tracking-eyebrow">
                      {t('editor.sidebar.asciiprofile_category', 'ASCII Profile Kit')}
                    </span>
                    <a
                      href={EXTERNAL_LINKS.COMMUNITY_REPOS.ASCII_PROFILE_KIT}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#ffa657] hover:text-[#ffbd2e] transition-colors ml-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ExternalLink size={10} />
                    </a>

                    <span className="ml-auto font-inter-tight text-caption text-ash">
                      {
                        filteredWidgets.filter((w) => w.category === WIDGET_CATEGORIES.ASCIIPROFILE)
                          .length
                      }
                    </span>
                    <ChevronDown
                      size={12}
                      className={`text-[#ffa657]/60 transition-transform duration-200 ${collapsedSections['asciiprofile'] ? '-rotate-90' : ''}`}
                    />
                  </button>
                  <CategoryFold open={!collapsedSections['asciiprofile']}>
                    <div className="space-y-2">
                      {(() => {
                        const items = filteredWidgets.filter(
                          (w) => w.category === WIDGET_CATEGORIES.ASCIIPROFILE
                        )
                        const baseItems = items.slice(0, 3)
                        const extraItems = items.slice(3)
                        return (
                          <>
                            {baseItems.map((item) => (
                              <AsciiProfileCardItem
                                key={item.id}
                                item={item}
                                onAdd={addWidget}
                                onHover={handleHover}
                                onLeave={handleLeave}
                              />
                            ))}
                            <AnimatePresence initial={false}>
                              {expandedLists['asciiprofile'] && extraItems.length > 0 && (
                                <motion.div
                                  key="extra-asciiprofile"
                                  initial={{ height: 0, opacity: 0, marginTop: 0 }}
                                  animate={{ height: 'auto', opacity: 1, marginTop: '0.375rem' }}
                                  exit={{ height: 0, opacity: 0, marginTop: 0 }}
                                  transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                                  className="space-y-1.5 overflow-hidden"
                                >
                                  {extraItems.map((item) => (
                                    <AsciiProfileCardItem
                                      key={item.id}
                                      item={item}
                                      onAdd={addWidget}
                                      onHover={handleHover}
                                      onLeave={handleLeave}
                                    />
                                  ))}
                                </motion.div>
                              )}
                            </AnimatePresence>
                            {items.length > 3 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedLists((prev) => ({
                                    ...prev,
                                    asciiprofile: !prev.asciiprofile,
                                  }))
                                }
                                className="group w-full py-2.5 mt-2 cursor-pointer flex items-center justify-center gap-2 text-caption font-inter-tight font-medium text-ash hover:text-signal-lime uppercase tracking-eyebrow border border-dashed border-graphite hover:border-signal-lime/40 bg-void-black/40 hover:bg-signal-lime/5 rounded-xs transition-all duration-300 ease-out-expo hover:-translate-y-0.5"
                              >
                                {expandedLists['asciiprofile']
                                  ? t('editor.sidebar.show_less', 'Mostrar menos')
                                  : t('editor.sidebar.load_more', 'Carregar mais')}
                              </button>
                            )}
                          </>
                        )
                      })()}
                    </div>
                  </CategoryFold>
                </div>

                <div className="border-t border-graphite/50" />

                <div className="order-7">
                  <button
                    type="button"
                    onClick={() => toggleSection('godprofile')}
                    className="w-full flex items-center gap-1.5 mb-2 px-0.5 cursor-pointer group"
                  >
                    <Sparkles size={10} className="text-[#b6a891] shrink-0" />
                    <span className="font-inter-tight text-caption font-medium text-[#d4d4d8] uppercase tracking-eyebrow group-hover:text-[#b6a891] transition-colors">
                      {t('editor.sidebar.godprofile_category', 'God Profile (B&W Edition)')}
                    </span>
                    <a
                      href={EXTERNAL_LINKS.COMMUNITY_REPOS.GOD_PROFILE}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#b6a891]/70 hover:text-[#b6a891] transition-colors ml-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ExternalLink size={10} />
                    </a>
                    <span className="ml-auto font-inter-tight text-caption text-ash">
                      {
                        filteredWidgets.filter((w) => w.category === WIDGET_CATEGORIES.GODPROFILE)
                          .length
                      }
                    </span>
                    <ChevronDown
                      size={12}
                      className={`text-[#b6a891]/60 transition-transform duration-200 ${collapsedSections['godprofile'] ? '-rotate-90' : ''}`}
                    />
                  </button>
                  <CategoryFold open={!collapsedSections['godprofile']}>
                    <div className="space-y-1.5">
                      {(() => {
                        const items = filteredWidgets.filter(
                          (w) => w.category === WIDGET_CATEGORIES.GODPROFILE
                        )
                        const baseItems = items.slice(0, 3)
                        const extraItems = items.slice(3)
                        return (
                          <>
                            {baseItems.map((item) => (
                              <GodProfileCardItem
                                key={item.id}
                                item={item}
                                onAdd={addWidget}
                                onHover={handleHover}
                                onLeave={handleLeave}
                              />
                            ))}
                            <AnimatePresence initial={false}>
                              {expandedLists['godprofile'] && extraItems.length > 0 && (
                                <motion.div
                                  key="extra-godprofile"
                                  initial={{ height: 0, opacity: 0, marginTop: 0 }}
                                  animate={{ height: 'auto', opacity: 1, marginTop: '0.375rem' }}
                                  exit={{ height: 0, opacity: 0, marginTop: 0 }}
                                  transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                                  className="space-y-1.5 overflow-hidden"
                                >
                                  {extraItems.map((item) => (
                                    <GodProfileCardItem
                                      key={item.id}
                                      item={item}
                                      onAdd={addWidget}
                                      onHover={handleHover}
                                      onLeave={handleLeave}
                                    />
                                  ))}
                                </motion.div>
                              )}
                            </AnimatePresence>
                            {items.length > 3 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedLists((prev) => ({
                                    ...prev,
                                    godprofile: !prev.godprofile,
                                  }))
                                }
                                className="group w-full py-2.5 mt-2 cursor-pointer flex items-center justify-center gap-2 text-caption font-inter-tight font-medium text-ash hover:text-signal-lime uppercase tracking-eyebrow border border-dashed border-graphite hover:border-signal-lime/40 bg-void-black/40 hover:bg-signal-lime/5 rounded-xs transition-all duration-300 ease-out-expo hover:-translate-y-0.5"
                              >
                                {expandedLists['godprofile']
                                  ? t('editor.sidebar.show_less', 'Mostrar menos')
                                  : t('editor.sidebar.load_more', 'Carregar mais')}
                              </button>
                            )}
                          </>
                        )
                      })()}
                    </div>
                  </CategoryFold>
                </div>

                <div className="border-t border-graphite/50" />

                <div className="order-4">
                  <button
                    type="button"
                    onClick={() => toggleSection('controlplane')}
                    className="w-full flex items-center gap-2 mb-2 px-1 py-1.5 bg-[#030d1a] border border-[#0A2744] hover:border-[#00E5FF]/40 rounded-none cursor-pointer group transition-all duration-300 relative overflow-hidden"
                  >
                    <div className="flex items-center gap-1">
                      <span className="font-mono text-caption text-[#00E5FF] font-bold">»</span>
                      <span className="w-1.5 h-1.5 bg-[#00E5FF] group-hover:shadow-[0_0_8px_#00E5FF] transition-all" />
                    </div>
                    <span
                      className="font-mono text-eyebrow font-semibold text-[#00E5FF] uppercase tracking-eyebrow group-hover:text-[#66B2FF] transition-colors"
                      style={{ textShadow: '0 0 8px rgba(0,229,255,0.4)' }}
                    >
                      {t('editor.sidebar.controlplane_category', 'Control Plane Toolkit')}
                    </span>
                    <a
                      href={EXTERNAL_LINKS.COMMUNITY_REPOS.PROFILE_CONTROL_PLANE}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#00E5FF]/70 hover:text-[#00E5FF] transition-colors ml-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ExternalLink size={10} />
                    </a>
                    <span className="ml-auto font-mono text-caption text-[#4A6B8C]">
                      {
                        filteredWidgets.filter((w) => w.category === WIDGET_CATEGORIES.CONTROLPLANE)
                          .length
                      }
                    </span>
                    <ChevronDown
                      size={12}
                      className={`text-[#4A6B8C] transition-transform duration-200 ${collapsedSections['controlplane'] ? '-rotate-90' : ''}`}
                    />
                  </button>
                  <CategoryFold open={!collapsedSections['controlplane']}>
                    <div className="space-y-2">
                      {(() => {
                        const items = filteredWidgets.filter(
                          (w) => w.category === WIDGET_CATEGORIES.CONTROLPLANE
                        )
                        const baseItems = items.slice(0, 3)
                        const extraItems = items.slice(3)
                        return (
                          <>
                            {baseItems.map((item) => (
                              <ControlPlaneCardItem
                                key={item.id}
                                item={item}
                                onAdd={addWidget}
                                onHover={handleHover}
                                onLeave={handleLeave}
                              />
                            ))}
                            <AnimatePresence initial={false}>
                              {expandedLists['controlplane'] && extraItems.length > 0 && (
                                <motion.div
                                  key="extra-controlplane"
                                  initial={{ height: 0, opacity: 0, marginTop: 0 }}
                                  animate={{ height: 'auto', opacity: 1, marginTop: '0.375rem' }}
                                  exit={{ height: 0, opacity: 0, marginTop: 0 }}
                                  transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                                  className="space-y-1.5 overflow-hidden"
                                >
                                  {extraItems.map((item) => (
                                    <ControlPlaneCardItem
                                      key={item.id}
                                      item={item}
                                      onAdd={addWidget}
                                      onHover={handleHover}
                                      onLeave={handleLeave}
                                    />
                                  ))}
                                </motion.div>
                              )}
                            </AnimatePresence>
                            {items.length > 3 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedLists((prev) => ({
                                    ...prev,
                                    controlplane: !prev.controlplane,
                                  }))
                                }
                                className="group w-full py-2.5 mt-2 cursor-pointer flex items-center justify-center gap-2 text-caption font-inter-tight font-medium text-ash hover:text-signal-lime uppercase tracking-eyebrow border border-dashed border-graphite hover:border-signal-lime/40 bg-void-black/40 hover:bg-signal-lime/5 rounded-xs transition-all duration-300 ease-out-expo hover:-translate-y-0.5"
                              >
                                {expandedLists['controlplane']
                                  ? t('editor.sidebar.show_less', 'Mostrar menos')
                                  : t('editor.sidebar.load_more', 'Carregar mais')}
                              </button>
                            )}
                          </>
                        )
                      })()}
                    </div>
                  </CategoryFold>
                </div>

                <div className="border-t border-graphite/50" />

                <div className="order-3">
                  <button
                    type="button"
                    onClick={() => toggleSection('codeweb')}
                    className="w-full flex items-center gap-2 mb-2 px-1 py-1.5 bg-[#0a0a14] border border-[#1e1e38] hover:border-[#6cc382]/40 rounded-xl cursor-pointer group transition-all duration-300 relative overflow-hidden"
                  >
                    <div className="flex items-center gap-1">
                      <span className="font-mono text-caption text-[#6cc382] font-bold">»</span>
                      <span className="w-1.5 h-1.5 bg-[#6cc382] group-hover:shadow-[0_0_8px_#6cc382] transition-all rounded-full" />
                    </div>
                    <span
                      className="font-mono text-eyebrow font-semibold text-[#6cc382] uppercase tracking-eyebrow group-hover:text-[#a0e8b0] transition-colors"
                      style={{ textShadow: '0 0 8px rgba(108,195,130,0.4)' }}
                    >
                      {t('editor.sidebar.codeweb_category', 'Codeweb Studio')}
                    </span>
                    <a
                      href={EXTERNAL_LINKS.COMMUNITY_REPOS.CODEWEB_DEV}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#6cc382]/70 hover:text-[#6cc382] transition-colors ml-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ExternalLink size={10} />
                    </a>
                    <span className="ml-auto font-mono text-caption text-[#6b6b8a]">
                      {
                        filteredWidgets.filter((w) => w.category === WIDGET_CATEGORIES.CODEWEB_DEV)
                          .length
                      }
                    </span>
                    <ChevronDown
                      size={12}
                      className={`text-[#6b6b8a] transition-transform duration-200 ${collapsedSections['codeweb'] ? '-rotate-90' : ''}`}
                    />
                  </button>
                  <CategoryFold open={!collapsedSections['codeweb']}>
                    <div className="space-y-2">
                      {(() => {
                        const items = filteredWidgets.filter(
                          (w) => w.category === WIDGET_CATEGORIES.CODEWEB_DEV
                        )
                        const baseItems = items.slice(0, 3)
                        const extraItems = items.slice(3)
                        return (
                          <>
                            {baseItems.map((item) => (
                              <WidgetCardItem
                                key={item.id}
                                item={item}
                                onAdd={addWidget}
                                onHover={handleHover}
                                onLeave={handleLeave}
                              />
                            ))}
                            <AnimatePresence initial={false}>
                              {expandedLists['codeweb'] && extraItems.length > 0 && (
                                <motion.div
                                  key="extra-codeweb"
                                  initial={{ height: 0, opacity: 0, marginTop: 0 }}
                                  animate={{ height: 'auto', opacity: 1, marginTop: '0.375rem' }}
                                  exit={{ height: 0, opacity: 0, marginTop: 0 }}
                                  transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                                  className="space-y-1.5 overflow-hidden"
                                >
                                  {extraItems.map((item) => (
                                    <WidgetCardItem
                                      key={item.id}
                                      item={item}
                                      onAdd={addWidget}
                                      onHover={handleHover}
                                      onLeave={handleLeave}
                                    />
                                  ))}
                                </motion.div>
                              )}
                            </AnimatePresence>
                            {items.length > 3 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedLists((prev) => ({
                                    ...prev,
                                    codeweb: !prev.codeweb,
                                  }))
                                }
                                className="group w-full py-2.5 mt-2 cursor-pointer flex items-center justify-center gap-2 text-caption font-inter-tight font-medium text-ash hover:text-signal-lime uppercase tracking-eyebrow border border-dashed border-graphite hover:border-signal-lime/40 bg-void-black/40 hover:bg-signal-lime/5 rounded-xs transition-all duration-300 ease-out-expo hover:-translate-y-0.5"
                              >
                                {expandedLists['codeweb']
                                  ? t('editor.sidebar.show_less', 'Mostrar menos')
                                  : t('editor.sidebar.load_more', 'Carregar mais')}
                              </button>
                            )}
                          </>
                        )
                      })()}
                    </div>
                  </CategoryFold>
                </div>

                <div className="border-t border-graphite/50" />

                <div className="order-9">
                  <button
                    type="button"
                    onClick={() => toggleSection('surveillance')}
                    className="w-full flex items-center gap-2 mb-2 px-1 py-1.5 bg-[#050308] border border-[#1a1424] hover:border-[#55ffff]/40 rounded-none cursor-pointer group transition-all duration-300 relative overflow-hidden"
                  >
                    <div className="flex items-center gap-1">
                      <span className="font-mono text-caption text-[#55ffff] font-bold">»</span>
                      <span className="w-1.5 h-1.5 bg-[#55ffff] group-hover:shadow-[0_0_8px_#55ffff] transition-all rounded-none" />
                    </div>
                    <span
                      className="font-mono text-eyebrow font-semibold text-[#55ffff] uppercase tracking-eyebrow group-hover:text-[#e6fbfb] transition-colors"
                      style={{ textShadow: '0 0 8px rgba(85,255,255,0.4)' }}
                    >
                      {t('editor.sidebar.surveillance_category', 'rugbedbugg')}
                    </span>
                    <a
                      href={EXTERNAL_LINKS.COMMUNITY_REPOS.SURVEILLANCE_CONSOLE}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#55ffff]/70 hover:text-[#55ffff] transition-colors ml-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ExternalLink size={10} />
                    </a>
                    <span className="ml-auto font-mono text-caption text-[#6f6478]">
                      {
                        filteredWidgets.filter((w) => w.category === WIDGET_CATEGORIES.SURVEILLANCE)
                          .length
                      }
                    </span>
                    <ChevronDown
                      size={12}
                      className={`text-[#6f6478] transition-transform duration-200 ${collapsedSections['surveillance'] ? '-rotate-90' : ''}`}
                    />
                  </button>
                  <CategoryFold open={!collapsedSections['surveillance']}>
                    <div className="space-y-2">
                      {(() => {
                        const items = filteredWidgets.filter(
                          (w) => w.category === WIDGET_CATEGORIES.SURVEILLANCE
                        )
                        const baseItems = items.slice(0, 3)
                        const extraItems = items.slice(3)
                        return (
                          <>
                            {baseItems.map((item) => (
                              <SurveillanceCardItem
                                key={item.id}
                                item={item}
                                onAdd={addWidget}
                                onHover={handleHover}
                                onLeave={handleLeave}
                              />
                            ))}
                            <AnimatePresence initial={false}>
                              {expandedLists['surveillance'] && extraItems.length > 0 && (
                                <motion.div
                                  key="extra-surveillance"
                                  initial={{ height: 0, opacity: 0, marginTop: 0 }}
                                  animate={{ height: 'auto', opacity: 1, marginTop: '0.375rem' }}
                                  exit={{ height: 0, opacity: 0, marginTop: 0 }}
                                  transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                                  className="space-y-1.5 overflow-hidden"
                                >
                                  {extraItems.map((item) => (
                                    <SurveillanceCardItem
                                      key={item.id}
                                      item={item}
                                      onAdd={addWidget}
                                      onHover={handleHover}
                                      onLeave={handleLeave}
                                    />
                                  ))}
                                </motion.div>
                              )}
                            </AnimatePresence>
                            {items.length > 3 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedLists((prev) => ({
                                    ...prev,
                                    surveillance: !prev.surveillance,
                                  }))
                                }
                                className="group w-full py-2.5 mt-2 cursor-pointer flex items-center justify-center gap-2 text-caption font-inter-tight font-medium text-ash hover:text-signal-lime uppercase tracking-eyebrow border border-dashed border-graphite hover:border-signal-lime/40 bg-void-black/40 hover:bg-signal-lime/5 rounded-xs transition-all duration-300 ease-out-expo hover:-translate-y-0.5"
                              >
                                {expandedLists['surveillance']
                                  ? t('editor.sidebar.show_less', 'Mostrar menos')
                                  : t('editor.sidebar.load_more', 'Carregar mais')}
                              </button>
                            )}
                          </>
                        )
                      })()}
                    </div>
                  </CategoryFold>
                </div>

                <div className="border-t border-graphite/50" />

                <div className="order-11">
                  <button
                    type="button"
                    onClick={() => toggleSection('windows-xp')}
                    className="w-full mb-2 cursor-pointer text-left focus:outline-hidden overflow-hidden group"
                    style={{
                      borderRadius: '4px 4px 0 0',
                      boxShadow:
                        '1px 1px 0px rgba(255,255,255,0.4) inset, -1px -1px 0px rgba(0,0,0,0.3) inset, 0 2px 4px rgba(0,0,0,0.3)',
                    }}
                  >
                    <div
                      className="flex items-center justify-between px-2 py-[5px]"
                      style={{
                        background:
                          'linear-gradient(180deg, #2F6FD4 0%, #1F4FC6 30%, #1245A8 70%, #0A346E 100%)',
                        borderBottom: '1px solid #0A246A',
                      }}
                    >
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-void-black/40"
                          style={{
                            background: 'radial-gradient(circle at 35% 35%, #FF8C8C, #E03030)',
                          }}
                        />
                        <span
                          className="text-eyebrow font-bold tracking-wide"
                          style={{
                            fontFamily: 'Tahoma, Arial, sans-serif',
                            color: '#FFFFFF',
                            textShadow: '1px 1px 2px rgba(0,0,0,0.6)',
                          }}
                        >
                          Windows XP
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span
                          className="text-micro"
                          style={{
                            fontFamily: 'Tahoma, Arial, sans-serif',
                            color: 'rgba(255,255,255,0.8)',
                          }}
                        >
                          {
                            filteredWidgets.filter(
                              (w) => w.category === WIDGET_CATEGORIES.WINDOWS_XP
                            ).length
                          }
                        </span>
                        <ChevronDown
                          size={11}
                          className={`transition-transform duration-200 ${collapsedSections['windows-xp'] ? '-rotate-90' : ''}`}
                          style={{ color: 'rgba(255,255,255,0.9)' }}
                        />
                      </div>
                    </div>
                  </button>
                  <CategoryFold open={!collapsedSections['windows-xp']}>
                    <div className="space-y-2">
                      {(() => {
                        const items = filteredWidgets.filter(
                          (w) => w.category === WIDGET_CATEGORIES.WINDOWS_XP
                        )
                        const baseItems = items.slice(0, 3)
                        const extraItems = items.slice(3)
                        return (
                          <>
                            {baseItems.map((item) => (
                              <WinXPCardItem
                                key={item.id}
                                item={item}
                                onAdd={addWidget}
                                onHover={handleHover}
                                onLeave={handleLeave}
                              />
                            ))}
                            <AnimatePresence initial={false}>
                              {expandedLists['windows-xp'] && extraItems.length > 0 && (
                                <motion.div
                                  key="extra-windows-xp"
                                  initial={{ height: 0, opacity: 0, marginTop: 0 }}
                                  animate={{ height: 'auto', opacity: 1, marginTop: '0.375rem' }}
                                  exit={{ height: 0, opacity: 0, marginTop: 0 }}
                                  transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                                  className="space-y-1.5 overflow-hidden"
                                >
                                  {extraItems.map((item) => (
                                    <WinXPCardItem
                                      key={item.id}
                                      item={item}
                                      onAdd={addWidget}
                                      onHover={handleHover}
                                      onLeave={handleLeave}
                                    />
                                  ))}
                                </motion.div>
                              )}
                            </AnimatePresence>
                            {items.length > 3 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedLists((prev) => ({
                                    ...prev,
                                    'windows-xp': !prev['windows-xp'],
                                  }))
                                }
                                className="group w-full py-2.5 mt-2 cursor-pointer flex items-center justify-center gap-2 text-caption font-inter-tight font-medium text-ash hover:text-signal-lime uppercase tracking-eyebrow border border-dashed border-graphite hover:border-signal-lime/40 bg-void-black/40 hover:bg-signal-lime/5 rounded-xs transition-all duration-300 ease-out-expo hover:-translate-y-0.5"
                              >
                                {expandedLists['windows-xp']
                                  ? t('editor.sidebar.show_less', 'Mostrar menos')
                                  : t('editor.sidebar.load_more', 'Carregar mais')}
                              </button>
                            )}
                          </>
                        )
                      })()}
                    </div>
                  </CategoryFold>
                </div>

                {filteredWidgets.some((item) => item.category === WIDGET_CATEGORIES.MINECRAFT) && (
                  <div className="order-8 border-t border-graphite/50 pt-3">
                    <button
                      type="button"
                      aria-expanded={!collapsedSections.minecraft}
                      onClick={() => toggleSection('minecraft')}
                      className="w-full flex items-center gap-1.5 mb-2 px-0.5 cursor-pointer group"
                    >
                      <div className="flex items-center gap-1 p-0.5 rounded-sm bg-[#203a2b] border border-[#527d40]">
                        <Sparkles size={10} className="text-[#80e040] shrink-0" />
                      </div>
                      <span
                        className="font-mono text-caption font-bold text-white uppercase tracking-widest group-hover:text-gray-200 transition-colors"
                        style={{ textShadow: '1px 1px 0 #3f3f3f' }}
                      >
                        Minecraft
                      </span>
                      <span className="ml-auto font-inter-tight text-caption text-ash">
                        {
                          filteredWidgets.filter((w) => w.category === WIDGET_CATEGORIES.MINECRAFT)
                            .length
                        }
                      </span>
                      <ChevronDown
                        size={12}
                        className={`text-[#c6c6c6] transition-transform duration-200 ${collapsedSections['minecraft'] ? '-rotate-90' : ''}`}
                      />
                    </button>
                    <CategoryFold open={!collapsedSections['minecraft']}>
                      <div className="space-y-1.5">
                        {(() => {
                          const items = filteredWidgets.filter(
                            (w) => w.category === WIDGET_CATEGORIES.MINECRAFT
                          )
                          const baseItems = items.slice(0, 3)
                          const extraItems = items.slice(3)
                          return (
                            <>
                              {baseItems.map((item) => (
                                <MinecraftCardItem
                                  key={item.id}
                                  item={item}
                                  onAdd={addWidget}
                                  onHover={handleHover}
                                  onLeave={handleLeave}
                                />
                              ))}
                              <AnimatePresence initial={false}>
                                {expandedLists['minecraft'] && extraItems.length > 0 && (
                                  <motion.div
                                    key="extra-minecraft"
                                    initial={{ height: 0, opacity: 0, marginTop: 0 }}
                                    animate={{ height: 'auto', opacity: 1, marginTop: '0.375rem' }}
                                    exit={{ height: 0, opacity: 0, marginTop: 0 }}
                                    transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                                    className="space-y-1.5 overflow-hidden"
                                  >
                                    {extraItems.map((item) => (
                                      <MinecraftCardItem
                                        key={item.id}
                                        item={item}
                                        onAdd={addWidget}
                                        onHover={handleHover}
                                        onLeave={handleLeave}
                                      />
                                    ))}
                                  </motion.div>
                                )}
                              </AnimatePresence>
                              {items.length > 3 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedLists((prev) => ({
                                      ...prev,
                                      minecraft: !prev.minecraft,
                                    }))
                                  }
                                  className="group w-full py-2.5 mt-2 cursor-pointer flex items-center justify-center gap-2 text-caption font-inter-tight font-medium text-ash hover:text-signal-lime uppercase tracking-eyebrow border border-dashed border-graphite hover:border-signal-lime/40 bg-void-black/40 hover:bg-signal-lime/5 rounded-xs transition-all duration-300 ease-out-expo hover:-translate-y-0.5"
                                >
                                  {expandedLists['minecraft']
                                    ? t('editor.sidebar.show_less', 'Mostrar menos')
                                    : t('editor.sidebar.load_more', 'Carregar mais')}
                                </button>
                              )}
                            </>
                          )
                        })()}
                      </div>
                    </CategoryFold>
                  </div>
                )}

                {[...THEME_PACKS]
                  .sort((a, b) =>
                    a.label.localeCompare(b.label, undefined, { sensitivity: 'base' })
                  )
                  .map((pack) => {
                    const packItems = filteredWidgets.filter((w) => w.category === pack.category)
                    if (packItems.length === 0) return null
                    return (
                      <div
                        key={pack.id}
                        style={{
                          order:
                            ({ f1: 5, wrapped: 6, shrek: 10, y2k: 12 } as Record<string, number>)[
                              pack.id
                            ] ?? 10,
                        }}
                      >
                        <ThemePackSection
                          key={pack.id}
                          pack={pack}
                          items={packItems}
                          previewLabel={t('editor.sidebar.preview', 'Preview')}
                          label={t(`editor.sidebar.filter.${pack.id}`, pack.label)}
                          collapsed={!!collapsedSections[pack.id]}
                          expanded={!!expandedLists[pack.id]}
                          toggle={() => toggleSection(pack.id)}
                          expand={() =>
                            setExpandedLists((prev) => ({ ...prev, [pack.id]: !prev[pack.id] }))
                          }
                          more={
                            expandedLists[pack.id]
                              ? t('editor.sidebar.show_less', 'Mostrar menos')
                              : t('editor.sidebar.load_more', 'Carregar mais')
                          }
                          onAdd={addWidget}
                          onHover={handleHover}
                          onLeave={handleLeave}
                        />
                      </div>
                    )
                  })}

                <div className="border-t border-graphite/50" />

                <div className="order-last">
                  <button
                    type="button"
                    onClick={() => toggleSection('external')}
                    aria-expanded={!collapsedSections.external}
                    className="flex w-full items-center gap-1.5 mb-2 px-0.5 cursor-pointer"
                  >
                    <Sparkles size={10} className="text-violet-400 shrink-0" />
                    <span className="font-inter-tight text-caption font-medium text-violet-400 uppercase tracking-eyebrow">
                      {t('editor.sidebar.community_category', 'Community & External')}
                    </span>
                    <span className="ml-auto font-inter-tight text-caption text-ash/50">
                      {filteredWidgets.filter(isExternalWidget).length}
                    </span>
                    <ChevronDown
                      size={12}
                      className={`text-violet-400 transition-transform ${collapsedSections.external ? '-rotate-90' : ''}`}
                    />
                  </button>
                  <CategoryFold open={!collapsedSections.external}>
                    <div className="space-y-1.5">
                      {(() => {
                        const items = filteredWidgets.filter(isExternalWidget)
                        const baseItems = items.slice(0, 5)
                        const extraItems = items.slice(5)
                        return (
                          <>
                            {baseItems.map((item) => (
                              <WidgetCardItem
                                key={item.id}
                                item={item}
                                onAdd={addWidget}
                                onHover={handleHover}
                                onLeave={handleLeave}
                              />
                            ))}
                            <AnimatePresence initial={false}>
                              {expandedLists['external'] && extraItems.length > 0 && (
                                <motion.div
                                  key="extra-external"
                                  initial={{ height: 0, opacity: 0, marginTop: 0 }}
                                  animate={{ height: 'auto', opacity: 1, marginTop: '0.375rem' }}
                                  exit={{ height: 0, opacity: 0, marginTop: 0 }}
                                  transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                                  className="space-y-1.5 overflow-hidden"
                                >
                                  {extraItems.map((item) => (
                                    <WidgetCardItem
                                      key={item.id}
                                      item={item}
                                      onAdd={addWidget}
                                      onHover={handleHover}
                                      onLeave={handleLeave}
                                    />
                                  ))}
                                </motion.div>
                              )}
                            </AnimatePresence>
                            {items.length > 5 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedLists((prev) => ({
                                    ...prev,
                                    external: !prev.external,
                                  }))
                                }
                                className="group w-full py-2.5 mt-2 cursor-pointer flex items-center justify-center gap-2 text-caption font-inter-tight font-medium text-ash hover:text-signal-lime uppercase tracking-eyebrow border border-dashed border-graphite hover:border-signal-lime/40 bg-void-black/40 hover:bg-signal-lime/5 rounded-xs transition-all duration-300 ease-out-expo hover:-translate-y-0.5"
                              >
                                {expandedLists['external']
                                  ? t('editor.sidebar.show_less', 'Mostrar menos')
                                  : t('editor.sidebar.load_more', 'Carregar mais')}
                              </button>
                            )}
                          </>
                        )
                      })()}
                    </div>
                  </CategoryFold>
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                {filteredWidgets.map((item) =>
                  item.category === WIDGET_CATEGORIES.MINECRAFT ? (
                    <MinecraftCardItem
                      key={item.id}
                      item={item}
                      onAdd={addWidget}
                      onHover={handleHover}
                      onLeave={handleLeave}
                    />
                  ) : (
                    <WidgetCardItem
                      key={item.id}
                      item={item}
                      onAdd={addWidget}
                      onHover={handleHover}
                      onLeave={handleLeave}
                    />
                  )
                )}
              </div>
            )}

            {filteredWidgets.length > 0 && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setIsCommunityWidgetModalOpen(true)}
                  className="w-full text-left group relative p-2.5 border border-graphite bg-void-black/60 hover:bg-onyx hover:border-pearl transition-all duration-300 ease-out-expo rounded-xs cursor-pointer flex items-center gap-2.5 hover:-translate-y-0.5"
                >
                  <div className="p-1.5 rounded-xs bg-graphite group-hover:bg-slate text-pearl group-hover:text-chalk transition-colors duration-300 shrink-0">
                    <GitFork size={14} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-inter-tight font-medium text-note text-pearl group-hover:text-chalk transition-colors duration-300 leading-tight">
                      {t('editor.sidebar.contribute_widget', 'Adicione seu próprio Widget!')}
                    </h4>
                    <p className="font-inter-tight text-caption text-chalk/50 leading-tight">
                      {t(
                        'editor.sidebar.contribute_widget_desc',
                        'Faça um fork e contribua com a comunidade'
                      )}
                    </p>
                  </div>
                </button>
              </div>
            )}
          </>
        )}

        {sidebarTab === 'templates' && (
          <TemplateLibrarySection
            config={useEditorStore.getState().config!}
            applyTemplate={applyTemplate}
            importLayout={importLayout}
          />
        )}
      </div>

      <ContributeFeaturedWidgetModal
        isOpen={isFeaturedWidgetModalOpen}
        onClose={() => setIsFeaturedWidgetModalOpen(false)}
      />

      <ContributeCommunityWidgetModal
        isOpen={isCommunityWidgetModalOpen}
        onClose={() => setIsCommunityWidgetModalOpen(false)}
      />

      {hoveredWidget && sidebarTab === 'widgets' && (
        <WidgetPreviewTooltip
          widgetItem={hoveredWidget.item}
          targetRect={hoveredWidget.rect}
          globalStyles={globalStyles}
          githubData={githubData}
        />
      )}
    </aside>
  )
}
