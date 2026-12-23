'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'

import { DEFAULT_POKEMON_CARD_IMAGE, EXTERNAL_LINKS, WIDGET_IDS } from '@/constants'
import { convertImageToAsciiCanvas } from '@/engine/ascii/converter'
import { renderWidgetSvg } from '@/engine/core/WidgetRenderer'
import type { GlobalStyles, WidgetInstance } from '@/engine/types'
import { WIDGET_CATALOG } from '@/features/editor/config/widgets'
import { getMockGitHubData } from '@/features/github/api/mockProfile'
import { handleSvgImageError } from '@/utils/svgImageFallback'

const DEFAULT_SIZE_MAP: Record<string, { width: number; height: number }> = {
  [WIDGET_IDS.HEADER]: { width: 800, height: 90 },
  [WIDGET_IDS.AVATAR]: { width: 160, height: 160 },
  [WIDGET_IDS.ASCII_ART]: { width: 280, height: 280 },
  [WIDGET_IDS.ASCII_TEXT]: { width: 800, height: 120 },
  [WIDGET_IDS.TERMINAL_INFO]: { width: 504, height: 280 },
  [WIDGET_IDS.TECH_STACK]: { width: 800, height: 140 },
  [WIDGET_IDS.SOCIAL_MEDIA]: { width: 800, height: 120 },
  [WIDGET_IDS.BIO]: { width: 800, height: 160 },
  [WIDGET_IDS.STATS]: { width: 800, height: 120 },
  [WIDGET_IDS.LANGUAGES]: { width: 800, height: 140 },
  [WIDGET_IDS.REPOSITORIES]: { width: 800, height: 300 },
  [WIDGET_IDS.GITFEST_LINEUP]: { width: 500, height: 650 },
  [WIDGET_IDS.GITHUB_README_STATS]: { width: 390, height: 210 },
  [WIDGET_IDS.STREAK_STATS]: { width: 390, height: 210 },
  [WIDGET_IDS.PROFILE_TROPHY]: { width: 800, height: 200 },
  [WIDGET_IDS.CONTRIBUTION_SNAKE]: { width: 800, height: 250 },
  [WIDGET_IDS.METRICS_CARD]: { width: 440, height: 380 },
  [WIDGET_IDS.VIEWS_COUNTER]: { width: 200, height: 96 },
  [WIDGET_IDS.README_QUOTES]: { width: 500, height: 210 },
  [WIDGET_IDS.AWESOME_BADGE]: { width: 360, height: 80 },
  [WIDGET_IDS.GHSTATS]: { width: 390, height: 350 },
  [WIDGET_IDS.DIVIDER]: { width: 800, height: 30 },
  [WIDGET_IDS.FOOTER]: { width: 800, height: 50 },
  [WIDGET_IDS.GODPROFILE_TERMINAL]: { width: 450, height: 300 },
  [WIDGET_IDS.GODPROFILE_MARQUEE]: { width: 800, height: 120 },
  [WIDGET_IDS.GODPROFILE_NEURAL]: { width: 800, height: 320 },
  [WIDGET_IDS.GODPROFILE_TROPHIES]: { width: 800, height: 280 },
  [WIDGET_IDS.GODPROFILE_WAKATIME]: { width: 420, height: 260 },
  [WIDGET_IDS.GODPROFILE_GLOBE]: { width: 320, height: 350 },
  [WIDGET_IDS.ASCII_PORTRAIT]: { width: 370, height: 400 },
  [WIDGET_IDS.ASCII_INFO]: { width: 490, height: 400 },
  [WIDGET_IDS.ASCII_HEATMAP]: { width: 780, height: 240 },
  [WIDGET_IDS.CODEWEB_HERO_ORBIT]: { width: 800, height: 360 },
  [WIDGET_IDS.CODEWEB_RETRO_GRID]: { width: 800, height: 260 },
  [WIDGET_IDS.CODEWEB_SHOWCASE_CARDS]: { width: 800, height: 220 },
  [WIDGET_IDS.CODEWEB_SOCIAL_BADGE]: { width: 800, height: 44 },
  [WIDGET_IDS.CODEWEB_MINIMAL_BADGE]: { width: 800, height: 44 },
  [WIDGET_IDS.POKEMON_CARD]: { width: 300, height: 418 },
  [WIDGET_IDS.GITFUT_CARD]: { width: 300, height: 420 },
  [WIDGET_IDS.SURVEILLANCE_HEADER]: { width: 780, height: 417 },
  [WIDGET_IDS.SURVEILLANCE_DOSSIER]: { width: 780, height: 260 },
  [WIDGET_IDS.SURVEILLANCE_LOADOUT]: { width: 780, height: 200 },
  [WIDGET_IDS.SURVEILLANCE_TELEMETRY]: { width: 780, height: 420 },
  [WIDGET_IDS.SURVEILLANCE_TRANSMISSION]: { width: 780, height: 160 },
  [WIDGET_IDS.SURVEILLANCE_FIELD]: { width: 780, height: 438 },
  [WIDGET_IDS.SURVEILLANCE_FEEDS]: { width: 780, height: 190 },
  [WIDGET_IDS.SURVEILLANCE_TITLE]: { width: 780, height: 30 },
  [WIDGET_IDS.PREMIUM_ASCII_PROFILE_CARD]: { width: 520, height: 440 },
  [WIDGET_IDS.PREMIUM_ASCII_DEV_SCORE]: { width: 400, height: 250 },
  [WIDGET_IDS.PREMIUM_ASCII_INSIGHTS]: { width: 400, height: 280 },
  [WIDGET_IDS.PREMIUM_ASCII_DNA]: { width: 400, height: 230 },
  [WIDGET_IDS.PREMIUM_ASCII_CODING_VELOCITY]: { width: 400, height: 160 },
  [WIDGET_IDS.WINXP_WINDOW]: { width: 780, height: 380 },
  [WIDGET_IDS.WINXP_MINESWEEPER]: { width: 780, height: 340 },
  [WIDGET_IDS.WINXP_MEDIA_PLAYER]: { width: 780, height: 300 },
  [WIDGET_IDS.WINXP_PAINT]: { width: 780, height: 360 },
  [WIDGET_IDS.WINXP_TASKBAR]: { width: 780, height: 48 },
  [WIDGET_IDS.WINXP_ERROR_DIALOG]: { width: 520, height: 210 },
  [WIDGET_IDS.WINXP_SYSTEM_PROPERTIES]: { width: 780, height: 400 },
  [WIDGET_IDS.MINECRAFT_BEACON]: { width: 640, height: 110 },
  [WIDGET_IDS.MINECRAFT_FREIGHT]: { width: 640, height: 118 },
  [WIDGET_IDS.MINECRAFT_HUD]: { width: 480, height: 180 },
  [WIDGET_IDS.MINECRAFT_INVENTORY]: { width: 480, height: 155 },
  [WIDGET_IDS.MINECRAFT_CHAT]: { width: 480, height: 155 },
  [WIDGET_IDS.MINECRAFT_ACHIEVEMENT]: { width: 480, height: 96 },
  [WIDGET_IDS.MINECRAFT_SERVER]: { width: 480, height: 110 },
  [WIDGET_IDS.MINECRAFT_DEATH_SCREEN]: { width: 480, height: 110 },
}

const DEFAULT_GLOBAL_STYLES: GlobalStyles = {
  backgroundColor: '#0d1117',
  textColor: '#e6edf3',
  accentColor: '#c5ff4a',
  borderColor: '#30363d',
  fontFamily: "'JetBrains Mono', monospace",
  borderRadius: 8,
  padding: 16,
  themeMode: 'dark',
}

const MOCK_PREVIEW_DATA = getMockGitHubData('Igorcbraz')

let cachedAsciiArt: { lines: string[]; colors?: string[][] } | null = null

interface WidgetDefaultPreviewProps {
  widgetId: string
  name: string
  className?: string
}

export function WidgetDefaultPreview({ widgetId, name, className }: WidgetDefaultPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)
  const [asciiArt, setAsciiArt] = useState(cachedAsciiArt)

  const catalogItem = useMemo(
    () => WIDGET_CATALOG.find((item) => item.id === widgetId) ?? null,
    [widgetId]
  )

  const size = useMemo(
    () => DEFAULT_SIZE_MAP[widgetId] || catalogItem?.defaultSize || { width: 800, height: 160 },
    [widgetId, catalogItem]
  )

  useEffect(() => {
    const node = containerRef.current
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: '250px' }
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!isVisible || widgetId !== WIDGET_IDS.ASCII_ART || asciiArt) return

    let active = true
    const avatarUrl = MOCK_PREVIEW_DATA.user.avatar_url || EXTERNAL_LINKS.DEFAULT_GITHUB_AVATAR
    convertImageToAsciiCanvas(avatarUrl, {
      charset: 'dense',
      cols: 45,
      colorMode: 'monochrome',
    })
      .then((result) => {
        const next = { lines: result.lines, colors: result.colorMatrix }
        cachedAsciiArt = next
        if (active) setAsciiArt(next)
      })
      .catch(() => {})

    return () => {
      active = false
    }
  }, [isVisible, widgetId, asciiArt])

  const svgContent = useMemo(() => {
    if (!isVisible) return ''

    const instance: WidgetInstance = {
      instanceId: `gallery_preview_${widgetId}`,
      widgetId,
      name,
      position: { x: 0, y: 0 },
      size,
      config: {
        ...(widgetId === 'avatar' ||
        widgetId === 'ascii-art' ||
        widgetId.startsWith('premium-ascii-')
          ? { lockAspectRatio: true }
          : {}),
        ...(catalogItem?.category === 'controlplane' ? { layoutType: 'hero' } : {}),
        ...(widgetId === WIDGET_IDS.ASCII_ART && asciiArt
          ? {
              asciiText: asciiArt.lines,
              asciiColors: asciiArt.colors,
            }
          : {}),
        ...(widgetId === WIDGET_IDS.POKEMON_CARD
          ? {
              imageUrl: DEFAULT_POKEMON_CARD_IMAGE,
              rotateX: -8,
              rotateY: 12,
              glareX: 45,
              glareY: 35,
              intensity: 1.2,
            }
          : {}),
        ...(widgetId === WIDGET_IDS.GITFUT_CARD
          ? {
              username: MOCK_PREVIEW_DATA.user.login || 'Igorcbraz',
              rotateX: -6,
              rotateY: 10,
              glareX: 45,
              glareY: 35,
              intensity: 1.1,
            }
          : {}),
      },
      locked: false,
      visible: true,
      zIndex: 1,
    }

    return renderWidgetSvg(instance, MOCK_PREVIEW_DATA, DEFAULT_GLOBAL_STYLES)
  }, [isVisible, widgetId, name, size, catalogItem?.category, asciiArt])

  return (
    <div
      ref={containerRef}
      className={
        className ??
        'flex w-full min-h-28 items-center justify-center overflow-hidden border border-graphite/80 bg-void-black p-2'
      }
      aria-label={name}
    >
      {isVisible ? (
        <svg
          viewBox={`0 0 ${size.width} ${size.height}`}
          className="h-auto max-h-48 w-full object-contain"
          role="img"
          aria-label={name}
          dangerouslySetInnerHTML={{ __html: svgContent }}
          onErrorCapture={handleSvgImageError}
        />
      ) : (
        <div className="h-24 w-full animate-pulse bg-graphite/20" aria-hidden="true" />
      )}
    </div>
  )
}
