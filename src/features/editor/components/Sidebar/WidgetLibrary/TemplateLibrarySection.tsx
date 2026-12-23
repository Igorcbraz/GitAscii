'use client'

import { Download, GitFork, Sparkles, Upload, X, Zap } from 'lucide-react'
import React, { useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { useToast } from '@/components/ui/toast'
import { USER_SPECIFIC_FIELDS, WIDGET_CATEGORIES } from '@/constants'
import { TEMPLATE_PRESETS, type TemplatePreset } from '@/engine/core/TemplateRenderer'
import type { SavedConfiguration } from '@/engine/types'
import { THEME_PACKS } from '@/features/widgets/themes'
import { useI18n } from '@/i18n'

import { useEditorStore } from '../../../store/editorStore'
import { TemplatePreviewTooltip } from '../TemplatePreviewTooltip'
import { ContributeTemplateModal } from './ContributeTemplateModal'
import { TemplateRow } from './TemplateRow'

interface TemplateLibrarySectionProps {
  config: SavedConfiguration
  applyTemplate: (templateId: string) => void
  importLayout: (widgets: any[], globalStyles: any, templateId: string) => void
}

const WIDGET_CATEGORY_OPTIONS: { value: string; label: string }[] = [
  { value: 'community', label: 'Comunidade' },
  { value: '', label: 'Nenhuma (GitAscii Native)' },
  { value: WIDGET_CATEGORIES.SURVEILLANCE, label: 'rugbedbugg' },
  { value: WIDGET_CATEGORIES.WINDOWS_XP, label: 'Windows XP' },
  { value: WIDGET_CATEGORIES.ASCIIPROFILE, label: 'ASCII Profile Kit' },
  { value: WIDGET_CATEGORIES.GODPROFILE, label: 'GodProfile' },
  { value: WIDGET_CATEGORIES.CONTROLPLANE, label: 'Control Plane' },
  { value: WIDGET_CATEGORIES.CODEWEB_DEV, label: 'Codeweb-dev' },
  { value: WIDGET_CATEGORIES.MINECRAFT, label: 'Minecraft' },
  ...THEME_PACKS.map((p) => ({ value: p.category, label: p.label })),
  { value: WIDGET_CATEGORIES.EXTERNAL, label: 'Externos' },
]

export function TemplateLibrarySection({
  config,
  applyTemplate,
  importLayout,
}: TemplateLibrarySectionProps) {
  const { t } = useI18n()
  const { error } = useToast()
  const githubData = useEditorStore((state) => state.githubData)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isContributeModalOpen, setIsContributeModalOpen] = useState(false)
  const [showCategoryPicker, setShowCategoryPicker] = useState(false)
  const [pendingWidgetCategory, setPendingWidgetCategory] = useState('community')
  const [hoveredTemplate, setHoveredTemplate] = useState<{
    template: TemplatePreset
    rect: DOMRect
  } | null>(null)

  const handleHover = (tmpl: TemplatePreset, rect: DOMRect) => {
    setHoveredTemplate({ template: tmpl, rect })
  }

  const handleLeave = () => {
    setHoveredTemplate(null)
  }

  const handleExport = (widgetCategory = 'community') => {
    try {
      const sanitizedWidgets = (config.widgets || []).map((w, idx) => {
        const rawPos = (w.position || {}) as unknown as Record<string, unknown>
        const rawSize = (w.size || {}) as unknown as Record<string, unknown>
        const position = {
          x: Math.max(-200, Math.min(2000, Number(rawPos.x) || 0)),
          y: Math.max(0, Math.min(10000, Number(rawPos.y) || 0)),
        }
        const size = {
          width: Math.max(20, Math.min(1200, Number(rawSize.width) || 400)),
          height: Math.max(20, Math.min(3000, Number(rawSize.height) || 200)),
        }

        const cleanCfg = w.config && typeof w.config === 'object' ? { ...w.config } : {}
        USER_SPECIFIC_FIELDS.forEach((field) => {
          delete cleanCfg[field]
        })
        delete cleanCfg.socialUrls
        delete cleanCfg.asciiText
        delete cleanCfg.asciiColors
        delete cleanCfg.imageUrl
        delete cleanCfg.src
        delete cleanCfg.url

        return {
          instanceId: w.instanceId || `widget-${Date.now()}-${idx}`,
          widgetId: w.widgetId,
          name: w.name,
          position,
          size,
          config: cleanCfg,
          locked: Boolean(w.locked),
          visible: w.visible !== false,
          zIndex: Number(w.zIndex) || 1,
        }
      })

      const author = githubData?.user.login || 'unknown'
      const templateSlug =
        author
          .toLowerCase()
          .replace(/[^a-z0-9_-]/g, '_')
          .replace(/^_+|_+$/g, '') || 'custom'

      const exportData: Record<string, unknown> = {
        id: templateSlug,
        templateId: templateSlug,
        name: `${author}'s Template`,
        widgets: sanitizedWidgets,
        globalStyles: config.globalStyles,
      }

      if (widgetCategory) {
        exportData.widgetCategory = widgetCategory
      }
      exportData.author = author
      exportData.authorUrl = `https://github.com/${author}`
      exportData.category = widgetCategory
      exportData.categoryUrl = `https://github.com/${author}`

      const jsonString = JSON.stringify(exportData, null, 2)
      const blob = new Blob([jsonString], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `template_${templateSlug}.json`
      document.body.appendChild(link)
      link.click()

      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Failed to export template:', err)
    }
  }

  const handleImportClick = () => {
    fileInputRef.current?.click()
  }

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onerror = () => {
      error(t('editor.sidebar.import.read_error', 'Erro ao ler arquivo selecionado.'))
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
    reader.onload = (event) => {
      try {
        const result = event.target?.result
        if (typeof result !== 'string') return

        const data = JSON.parse(result)
        if (!data || !Array.isArray(data.widgets)) {
          error(
            t(
              'editor.sidebar.import.invalid_format',
              'Formato de arquivo inválido: lista de widgets não encontrada.'
            )
          )
          return
        }

        const sanitizedWidgets = data.widgets
          .filter((w: unknown) => w && typeof w === 'object')
          .map((w: Record<string, unknown>, idx: number) => {
            const rawId =
              typeof w.instanceId === 'string' ? w.instanceId : `widget-${Date.now()}-${idx}`
            const safeInstanceId = rawId.replace(/[^a-zA-Z0-9_-]/g, '') || `widget-${idx}`
            const rawWidgetId = typeof w.widgetId === 'string' ? w.widgetId : 'unknown'
            const safeWidgetId = rawWidgetId.replace(/[^a-zA-Z0-9_-]/g, '')

            const rawPos = (
              w.position && typeof w.position === 'object' ? w.position : {}
            ) as Record<string, unknown>
            const rawSize = (w.size && typeof w.size === 'object' ? w.size : {}) as Record<
              string,
              unknown
            >

            const position = {
              x: Math.max(-200, Math.min(2000, Number(rawPos.x) || 0)),
              y: Math.max(0, Math.min(10000, Number(rawPos.y) || 0)),
            }
            const size = {
              width: Math.max(20, Math.min(1200, Number(rawSize.width) || 400)),
              height: Math.max(20, Math.min(3000, Number(rawSize.height) || 200)),
            }

            const { config: widgetCfg } = w as {
              config?: Record<string, unknown>
            }

            const cleanCfg = widgetCfg && typeof widgetCfg === 'object' ? { ...widgetCfg } : {}
            USER_SPECIFIC_FIELDS.forEach((field) => {
              delete cleanCfg[field]
            })

            return {
              instanceId: safeInstanceId,
              widgetId: safeWidgetId,
              position,
              size,
              config: cleanCfg,
              locked: Boolean(w.locked),
              visible: w.visible !== false,
              zIndex: Math.max(0, Math.min(999, Number(w.zIndex) || 1)),
            }
          })

        const rawStyles = (
          data.globalStyles && typeof data.globalStyles === 'object' ? data.globalStyles : {}
        ) as Record<string, unknown>
        const safeGlobalStyles = {
          backgroundColor:
            typeof rawStyles.backgroundColor === 'string'
              ? rawStyles.backgroundColor.replace(/[^#a-zA-Z0-9(),\s.-]/g, '').slice(0, 50)
              : '#060606',
          borderColor:
            typeof rawStyles.borderColor === 'string'
              ? rawStyles.borderColor.replace(/[^#a-zA-Z0-9(),\s.-]/g, '').slice(0, 50)
              : '#252525',
          textColor:
            typeof rawStyles.textColor === 'string'
              ? rawStyles.textColor.replace(/[^#a-zA-Z0-9(),\s.-]/g, '').slice(0, 50)
              : '#ffffff',
          accentColor:
            typeof rawStyles.accentColor === 'string'
              ? rawStyles.accentColor.replace(/[^#a-zA-Z0-9(),\s.-]/g, '').slice(0, 50)
              : '#c5ff4a',
          fontFamily:
            typeof rawStyles.fontFamily === 'string'
              ? rawStyles.fontFamily.replace(/[^a-zA-Z0-9\s,'"-]/g, '').slice(0, 100)
              : "'Inter Tight', sans-serif",
          borderRadius: Math.max(0, Math.min(64, Number(rawStyles.borderRadius) || 0)),
          transparentBackground: Boolean(rawStyles.transparentBackground),
          templateStyle:
            typeof rawStyles.templateStyle === 'string'
              ? rawStyles.templateStyle.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 50)
              : 'terminal',
        }

        const safeTemplateId =
          typeof data.templateId === 'string'
            ? data.templateId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 50)
            : 'custom'

        importLayout(sanitizedWidgets, safeGlobalStyles, safeTemplateId)

        if (fileInputRef.current) {
          fileInputRef.current.value = ''
        }
      } catch (err) {
        console.error('Failed to parse import file:', err)
        error(
          t(
            'editor.sidebar.import.invalid_json',
            'Falha ao processar arquivo JSON. Verifique se é um arquivo JSON válido.'
          )
        )
      }
    }
    reader.readAsText(file)
  }

  return (
    <>
      <div className="label-stamp mb-2">{t('editor.sidebar.portability', '[ PORTABILITY ]')}</div>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleImportFile}
        accept=".json"
        className="hidden"
      />
      <div className="grid grid-cols-2 gap-1 mb-3">
        <button
          type="button"
          data-testid="import-layout-btn"
          onClick={handleImportClick}
          title={t('editor.sidebar.import_template_desc', 'Carregar template de arquivo JSON')}
          className="flex items-center justify-center gap-1.5 py-2 text-eyebrow border border-graphite hover:text-signal-lime cursor-pointer"
        >
          <Upload size={13} />
          {t('editor.sidebar.import_template', 'Importar Template')}
        </button>
        <button
          type="button"
          data-testid="export-layout-btn"
          onClick={() => setShowCategoryPicker(true)}
          title={t(
            'editor.sidebar.export_template_desc',
            'Exportar layout atual como template reutilizável'
          )}
          className="flex items-center justify-center gap-1.5 py-2 text-eyebrow border border-graphite hover:text-signal-lime cursor-pointer"
        >
          <Download size={13} />
          {t('editor.sidebar.export_template', 'Exportar Template')}
        </button>
      </div>

      <div className="label-stamp mb-2">
        {t('editor.sidebar.preset_templates', '[ PRESET TEMPLATES ]')}
      </div>
      <p className="text-eyebrow leading-tight text-ash font-inter-tight mb-2">
        {t(
          'editor.sidebar.templates_desc',
          'Switching templates updates colors and layout while preserving your GitHub data.'
        )}
      </p>

      {(() => {
        const presets = Object.values(TEMPLATE_PRESETS)
        const allPresets = presets.filter((p) => !p.categoryUrl)
        const nativePresets = allPresets.filter(
          (p) =>
            (!p.widgetCategory && !p.categoryUrl) ||
            p.widgetCategory === 'essential' ||
            p.widgetCategory === 'native' ||
            p.id === 'blank'
        )
        const communityPresets = presets.filter((p) => Boolean(p.categoryUrl))
        const windowsXpPresets = allPresets.filter(
          (p) => p.widgetCategory === WIDGET_CATEGORIES.WINDOWS_XP
        )
        const surveillancePresets = allPresets.filter(
          (p) => p.widgetCategory === WIDGET_CATEGORIES.SURVEILLANCE
        )
        const asciiPresets = allPresets.filter(
          (p) => p.widgetCategory === WIDGET_CATEGORIES.ASCIIPROFILE
        )
        const codewebPresets = allPresets.filter(
          (p) => p.widgetCategory === WIDGET_CATEGORIES.CODEWEB_DEV
        )
        const godprofilePresets = allPresets.filter(
          (p) => p.widgetCategory === WIDGET_CATEGORIES.GODPROFILE
        )
        const controlplanePresets = allPresets.filter(
          (p) => p.widgetCategory === WIDGET_CATEGORIES.CONTROLPLANE
        )
        const themedPackCategories = new Set<string>([
          WIDGET_CATEGORIES.MINECRAFT,
          ...THEME_PACKS.map((pack) => pack.category),
        ])
        const themedPresets = allPresets.filter(
          (p) => Boolean(p.widgetCategory) && themedPackCategories.has(p.widgetCategory!)
        )
        const themedGroups = [
          { id: WIDGET_CATEGORIES.MINECRAFT, label: 'Minecraft' },
          ...THEME_PACKS.map((pack) => ({ id: pack.category, label: pack.label })),
        ]
          .map((group) => ({
            ...group,
            presets: themedPresets
              .filter((preset) => preset.widgetCategory === group.id)
              .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })),
          }))
          .filter((group) => group.presets.length > 0)
          .sort((a, b) => a.label.localeCompare(b.label, undefined, { sensitivity: 'base' }))

        return (
          <div className="space-y-2 flex flex-col">
            {nativePresets.length > 0 && (
              <div>
                <div className="flex items-center gap-1.5 mb-1 px-0.5">
                  <Zap size={10} className="text-signal-lime shrink-0" />
                  <span className="font-inter-tight text-caption font-medium text-signal-lime uppercase tracking-eyebrow">
                    {t('editor.sidebar.native_category', 'GitAscii Native')}
                  </span>
                  <span className="ml-auto font-inter-tight text-caption text-ash/50">
                    {nativePresets.length}
                  </span>
                </div>
                <div className="space-y-0.5">
                  {nativePresets.map((tmpl) => (
                    <TemplateRow
                      key={tmpl.id}
                      template={tmpl}
                      active={
                        config.templateId === tmpl.id
                          ? t('editor.sidebar.active', 'Active')
                          : undefined
                      }
                      apply={() => applyTemplate(tmpl.id)}
                      preview={(rect) => handleHover(tmpl, rect)}
                      leave={handleLeave}
                    />
                  ))}
                </div>
              </div>
            )}

            {communityPresets.length > 0 && (
              <div className="order-last">
                <div className="border-t border-graphite/50 mb-1.5" />
                <div className="flex items-center gap-1.5 mb-1 px-0.5">
                  <Sparkles size={10} className="text-violet-400 shrink-0" />
                  <span className="font-inter-tight text-caption font-medium text-violet-400 uppercase tracking-eyebrow">
                    {t('editor.sidebar.community_templates', 'Community')}
                  </span>
                  <span className="ml-auto font-inter-tight text-caption text-ash/50">
                    {communityPresets.length}
                  </span>
                </div>
                <div className="space-y-0.5">
                  {communityPresets.map((tmpl) => (
                    <TemplateRow
                      key={tmpl.id}
                      template={tmpl}
                      active={
                        config.templateId === tmpl.id
                          ? t('editor.sidebar.active', 'Active')
                          : undefined
                      }
                      apply={() => applyTemplate(tmpl.id)}
                      preview={(rect) => handleHover(tmpl, rect)}
                      leave={handleLeave}
                    />
                  ))}
                </div>
              </div>
            )}

            {asciiPresets.length > 0 && (
              <div>
                <div className="border-t border-graphite/50 mb-1.5" />
                <div className="flex items-center gap-1.5 mb-1 px-0.5">
                  <span className="font-inter-tight text-caption font-medium text-[#ffa657] uppercase tracking-eyebrow">
                    {t('editor.sidebar.asciiprofile_category', 'ASCII Profile Kit')}
                  </span>
                  <span className="ml-auto font-inter-tight text-caption text-ash/50">
                    {asciiPresets.length}
                  </span>
                </div>
                <div className="space-y-0.5">
                  {asciiPresets.map((tmpl) => (
                    <TemplateRow
                      key={tmpl.id}
                      template={tmpl}
                      active={
                        config.templateId === tmpl.id
                          ? t('editor.sidebar.active', 'Active')
                          : undefined
                      }
                      apply={() => applyTemplate(tmpl.id)}
                      preview={(rect) => handleHover(tmpl, rect)}
                      leave={handleLeave}
                    />
                  ))}
                </div>
              </div>
            )}

            {codewebPresets.length > 0 && (
              <div>
                <div className="border-t border-graphite/50 mb-1.5" />
                <div className="flex items-center gap-1.5 mb-1 px-0.5">
                  <span
                    className="font-mono text-caption font-semibold text-[#6cc382] uppercase tracking-eyebrow"
                    style={{ textShadow: '0 0 8px rgba(108,195,130,0.4)' }}
                  >
                    {t('editor.sidebar.codeweb_category', 'Codeweb Studio')}
                  </span>
                  <span className="ml-auto font-mono text-caption text-[#6b6b8a]">
                    {codewebPresets.length}
                  </span>
                </div>
                <div className="space-y-0.5">
                  {codewebPresets.map((tmpl) => (
                    <TemplateRow
                      key={tmpl.id}
                      template={tmpl}
                      active={
                        config.templateId === tmpl.id
                          ? t('editor.sidebar.active', 'Active')
                          : undefined
                      }
                      apply={() => applyTemplate(tmpl.id)}
                      preview={(rect) => handleHover(tmpl, rect)}
                      leave={handleLeave}
                    />
                  ))}
                </div>
              </div>
            )}

            {windowsXpPresets.length > 0 && (
              <div>
                <div className="border-t border-graphite/50 mb-1.5" />
                <div className="flex items-center gap-1.5 mb-1 px-0.5">
                  <span
                    className="font-mono text-caption font-semibold text-[#2989f5] uppercase tracking-eyebrow"
                    style={{ textShadow: '0 0 8px rgba(41,137,245,0.4)' }}
                  >
                    {t('editor.sidebar.winxp_category', 'Windows XP Retro')}
                  </span>
                  <span className="ml-auto font-mono text-caption text-[#6b8ab0]">
                    {windowsXpPresets.length}
                  </span>
                </div>
                <div className="space-y-0.5">
                  {windowsXpPresets.map((tmpl) => (
                    <TemplateRow
                      key={tmpl.id}
                      template={tmpl}
                      active={
                        config.templateId === tmpl.id
                          ? t('editor.sidebar.active', 'Active')
                          : undefined
                      }
                      apply={() => applyTemplate(tmpl.id)}
                      preview={(rect) => handleHover(tmpl, rect)}
                      leave={handleLeave}
                    />
                  ))}
                </div>
              </div>
            )}

            {surveillancePresets.length > 0 && (
              <div>
                <div className="border-t border-graphite/50 mb-1.5" />
                <div className="flex items-center gap-1.5 mb-1 px-0.5">
                  <span
                    className="font-mono text-caption font-semibold text-[#55ffff] uppercase tracking-eyebrow"
                    style={{ textShadow: '0 0 8px rgba(85,255,255,0.4)' }}
                  >
                    {t('editor.sidebar.surveillance_category', 'rugbedbugg')}
                  </span>
                  <span className="ml-auto font-mono text-caption text-[#6f6478]">
                    {surveillancePresets.length}
                  </span>
                </div>
                <div className="space-y-0.5">
                  {surveillancePresets.map((tmpl) => (
                    <TemplateRow
                      key={tmpl.id}
                      template={tmpl}
                      active={
                        config.templateId === tmpl.id
                          ? t('editor.sidebar.active', 'Active')
                          : undefined
                      }
                      apply={() => applyTemplate(tmpl.id)}
                      preview={(rect) => handleHover(tmpl, rect)}
                      leave={handleLeave}
                    />
                  ))}
                </div>
              </div>
            )}

            {godprofilePresets.length > 0 && (
              <div>
                <div className="border-t border-graphite/50 mb-1.5" />
                <div className="flex items-center gap-1.5 mb-1 px-0.5">
                  <Sparkles size={10} className="text-[#b6a891] shrink-0" />
                  <span className="font-inter-tight text-caption font-medium text-[#d4d4d8] uppercase tracking-eyebrow">
                    {t('editor.sidebar.godprofile_category', 'God Profile (B&W Edition)')}
                  </span>
                  <span className="ml-auto font-inter-tight text-caption text-ash/50">
                    {godprofilePresets.length}
                  </span>
                </div>
                <div className="space-y-0.5">
                  {godprofilePresets.map((tmpl) => (
                    <TemplateRow
                      key={tmpl.id}
                      template={tmpl}
                      active={
                        config.templateId === tmpl.id
                          ? t('editor.sidebar.active', 'Active')
                          : undefined
                      }
                      apply={() => applyTemplate(tmpl.id)}
                      preview={(rect) => handleHover(tmpl, rect)}
                      leave={handleLeave}
                    />
                  ))}
                </div>
              </div>
            )}

            {controlplanePresets.length > 0 && (
              <div>
                <div className="border-t border-graphite/50 mb-1.5" />
                <div className="flex items-center gap-1.5 mb-1 px-0.5">
                  <span
                    className="font-mono text-caption font-semibold text-[#00E5FF] uppercase tracking-eyebrow"
                    style={{ textShadow: '0 0 8px rgba(0,229,255,0.4)' }}
                  >
                    {t('editor.sidebar.controlplane_category', 'Control Plane Toolkit')}
                  </span>
                  <span className="ml-auto font-mono text-caption text-[#4A6B8C]">
                    {controlplanePresets.length}
                  </span>
                </div>
                <div className="space-y-0.5">
                  {controlplanePresets.map((tmpl) => (
                    <TemplateRow
                      key={tmpl.id}
                      template={tmpl}
                      active={
                        config.templateId === tmpl.id
                          ? t('editor.sidebar.active', 'Active')
                          : undefined
                      }
                      apply={() => applyTemplate(tmpl.id)}
                      preview={(rect) => handleHover(tmpl, rect)}
                      leave={handleLeave}
                    />
                  ))}
                </div>
              </div>
            )}

            {themedGroups.map((group) => (
              <div key={group.id}>
                <div className="border-t border-graphite/50 mb-1.5" />
                <div className="flex items-center gap-1.5 mb-1 px-0.5">
                  <Sparkles size={10} className="text-signal-lime shrink-0" />
                  <span className="font-inter-tight text-caption font-semibold text-signal-lime uppercase tracking-eyebrow">
                    {group.label}
                  </span>
                  <span className="ml-auto font-inter-tight text-caption text-ash/70">
                    {group.presets.length}
                  </span>
                </div>
                <div className="space-y-0.5">
                  {group.presets.map((tmpl) => (
                    <TemplateRow
                      key={tmpl.id}
                      template={tmpl}
                      active={
                        config.templateId === tmpl.id
                          ? t('editor.sidebar.active', 'Active')
                          : undefined
                      }
                      apply={() => applyTemplate(tmpl.id)}
                      preview={(rect) => handleHover(tmpl, rect)}
                      leave={handleLeave}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )
      })()}

      <button
        type="button"
        onClick={() => setIsContributeModalOpen(true)}
        className="w-full text-left group block p-2.5 border border-signal-lime/60 bg-signal-lime/5 hover:bg-signal-lime/15 transition-all duration-300 ease-out-expo rounded-none cursor-pointer hover:shadow-[0_0_20px_rgba(197,255,74,0.15)] hover:-translate-y-0.5"
      >
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-xs bg-signal-lime text-black shrink-0">
            <GitFork size={14} />
          </div>
          <div>
            <h4 className="font-inter-tight font-medium text-note text-signal-lime leading-tight">
              {t('editor.sidebar.contribute_template', 'Crie seu próprio Template!')}
            </h4>
            <p className="font-inter-tight text-caption text-chalk/50 leading-tight">
              {t(
                'editor.sidebar.contribute_template_desc',
                'Faça um fork e compartilhe com a comunidade'
              )}
            </p>
          </div>
        </div>
      </button>

      <ContributeTemplateModal
        isOpen={isContributeModalOpen}
        onClose={() => setIsContributeModalOpen(false)}
        onExportTemplate={() => {
          setIsContributeModalOpen(false)
          setPendingWidgetCategory('community')
          setShowCategoryPicker(true)
        }}
      />

      {showCategoryPicker &&
        typeof document !== 'undefined' &&
        createPortal(
          <>
            <div
              aria-hidden="true"
              className="fixed inset-0 z-100 bg-black/70 backdrop-blur-sm transition-opacity duration-200"
              onClick={() => setShowCategoryPicker(false)}
            />
            <div className="fixed z-101 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md p-6 bg-onyx border border-graphite rounded-lg shadow-2xl">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-graphite">
                <h3 className="font-inter-tight font-semibold text-body text-chalk">
                  {t(
                    'editor.sidebar.export_select_category_title',
                    'Categoria do Widget / Template'
                  )}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowCategoryPicker(false)}
                  className="p-1 rounded text-ash hover:text-chalk transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <p className="text-note text-ash font-inter-tight mb-5 leading-relaxed">
                {t(
                  'editor.sidebar.export_select_category_desc',
                  'Selecione a categoria correspondente à aba de widgets que melhor representa este template (opcional):'
                )}
              </p>

              <div className="space-y-2 mb-5 max-h-60 overflow-y-auto pr-1">
                {WIDGET_CATEGORY_OPTIONS.map((opt) => (
                  <label
                    key={opt.value}
                    onClick={() => setPendingWidgetCategory(opt.value)}
                    className={`flex items-center gap-3 p-3 rounded border cursor-pointer transition-all ${
                      pendingWidgetCategory === opt.value
                        ? opt.value === 'community'
                          ? 'border-violet-400 bg-violet-400/15 text-white'
                          : 'border-signal-lime bg-signal-lime/10 text-white'
                        : 'border-graphite bg-carbon/60 hover:bg-carbon text-ash hover:text-chalk'
                    }`}
                  >
                    <input
                      type="radio"
                      name="widgetCategory"
                      value={opt.value}
                      checked={pendingWidgetCategory === opt.value}
                      onChange={() => setPendingWidgetCategory(opt.value)}
                      className={
                        opt.value === 'community' ? 'accent-violet-400' : 'accent-signal-lime'
                      }
                    />
                    <span className="font-inter-tight text-label font-medium">
                      {opt.value === 'community'
                        ? t('editor.sidebar.community_templates', 'Community')
                        : opt.value === ''
                          ? t('editor.sidebar.category_none_native', 'None (GitAscii Native)')
                          : opt.value === WIDGET_CATEGORIES.EXTERNAL
                            ? t('editor.sidebar.category_external', 'External')
                            : opt.label}
                    </span>
                  </label>
                ))}
              </div>

              <div className="mb-2" />

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-graphite">
                <button
                  type="button"
                  onClick={() => setShowCategoryPicker(false)}
                  className="px-3.5 py-2 bg-graphite hover:bg-iron border border-iron rounded-md text-note text-chalk font-inter-tight font-medium transition-colors cursor-pointer"
                >
                  {t('common.cancel', 'Cancelar')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleExport(pendingWidgetCategory)
                    setShowCategoryPicker(false)
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-signal-lime text-black rounded-md text-note font-inter-tight font-semibold glow-lime hover:brightness-110 transition-all cursor-pointer"
                >
                  <Download size={14} />
                  <span>{t('editor.sidebar.export_confirm_btn', 'Exportar JSON')}</span>
                </button>
              </div>
            </div>
          </>,
          document.body
        )}

      {hoveredTemplate && (
        <TemplatePreviewTooltip
          template={hoveredTemplate.template}
          targetRect={hoveredTemplate.rect}
          githubData={githubData}
        />
      )}
    </>
  )
}
