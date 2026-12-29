'use client'

import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Check,
  ChevronDown,
  Cpu,
  FileText,
  HelpCircle,
  Layers,
  Lock,
  Minus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import Link from 'next/link'
import React, { useEffect, useRef, useState } from 'react'

import { useI18n } from '@/i18n'
import { trackProOffer } from '@/lib/analytics/commerce'

import { PRO_PRICING_CONFIG, type ProFeatureItem } from '../constants/pricing'
import { useProPricing } from '../hooks/useProPricing'
import { ProPaywallArchitecture } from './paywall/ProPaywallArchitecture'
import { ProSocialProof } from './ProSocialProof'

export interface ProPaywallProps {
  username?: string
  isUpgrading: boolean
  upgradeSuccess: boolean
  checkoutPending?: boolean
  contextPath?: string
  onUpgrade: () => void
  proCustomers?: number
  proUsernames?: string[]
}

export const ProPaywall: React.FC<ProPaywallProps> = ({
  username,
  isUpgrading,
  upgradeSuccess,
  checkoutPending = false,
  contextPath,
  onUpgrade,
  proCustomers,
  proUsernames,
}) => {
  const { t, language } = useI18n()
  const pricing = useProPricing()
  const isPortuguese = language === 'pt'
  const previewHandle = username || (isPortuguese ? 'seu-perfil' : 'your-handle')
  const contextFeatureId =
    contextPath === '/pro/health' || contextPath === '/pro/errors'
      ? 'monitor'
      : contextPath?.split('/')[2]
  const contextFeature = pricing.features.find(
    ({ id }) => id === contextFeatureId && id !== 'reports'
  )
  const offerTracked = useRef(false)
  const [openFaq, setOpenFaq] = useState<string | null>(null)

  useEffect(() => {
    if (offerTracked.current) return
    offerTracked.current = true
    trackProOffer({ currency: pricing.currency, price: pricing.priceUsd })
  }, [pricing.currency, pricing.priceUsd])

  const toggleFaq = (id: string) => {
    setOpenFaq((prev) => (prev === id ? null : id))
  }

  const getFeatureIcon = (id: string) => {
    switch (id) {
      case 'analytics':
        return <BarChart3 className="w-4 h-4 text-signal-lime" />
      case 'monitor':
        return <AlertTriangle className="w-4 h-4 text-amber-400" />
      case 'profiles':
        return <Layers className="w-4 h-4 text-cyan-400" />
      case 'cdn':
        return <Cpu className="w-4 h-4 text-emerald-400" />
      case 'reports':
        return <FileText className="w-4 h-4 text-violet-400" />
      case 'updates':
      default:
        return <Sparkles className="w-4 h-4 text-signal-lime" />
    }
  }

  const renderCell = (value: string | boolean, isPro: boolean, key?: string) => {
    if (typeof value === 'boolean') {
      return value ? (
        <Check className={`w-4 h-4 mx-auto ${isPro ? 'text-signal-lime' : 'text-bone/70'}`} />
      ) : (
        <Minus className="w-4 h-4 mx-auto text-graphite" />
      )
    }
    const displayValue = key ? t(key, value) : value
    return (
      <span
        className={`font-inter-tight text-note sm:text-label ${
          isPro ? 'text-signal-lime font-medium' : 'text-ash'
        }`}
      >
        {displayValue}
      </span>
    )
  }

  return (
    <div className="w-full h-full overflow-y-auto bg-carbon text-chalk px-4 py-8 sm:px-8 sm:py-12 lg:px-12 xl:px-16 select-none">
      <div className="w-full max-w-[1480px] mx-auto space-y-12 sm:space-y-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative overflow-hidden border border-signal-lime/20 bg-gradient-to-b from-onyx via-carbon to-void-black shadow-[0_0_50px_rgba(0,0,0,0.8)]"
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-px bg-signal-lime shadow-[0_0_24px_rgba(197,255,74,0.6)]" />

          <div className="absolute -top-32 -right-32 w-72 h-72 bg-signal-lime/8 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-32 -left-32 w-56 h-56 bg-signal-lime/5 rounded-full blur-3xl pointer-events-none" />

          <div className="relative flex items-center justify-between px-5 sm:px-8 py-3 border-b border-signal-lime/15 bg-void-black/70">
            <div className="flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-signal-lime" />
              <span className="font-jetbrains-mono text-caption sm:text-eyebrow uppercase tracking-stamp text-signal-lime font-medium">
                {t('pro.pricing.badge', PRO_PRICING_CONFIG.badge)}
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-signal-lime animate-pulse shadow-[0_0_8px_rgba(197,255,74,0.8)]" />
              <span className="font-jetbrains-mono text-micro uppercase tracking-widest text-ash">
                {t('landing.pricing.status', 'AVAILABLE NOW · LIFETIME ACCESS')}
              </span>
            </div>
          </div>

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-0">
            <div className="lg:col-span-7 px-6 sm:px-10 lg:px-12 py-10 sm:py-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-graphite/30">
              <div className="space-y-5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-signal-lime/10 border border-signal-lime/30 text-eyebrow font-jetbrains-mono text-signal-lime tracking-wider uppercase">
                  <Terminal className="w-3 h-3 text-signal-lime" />
                  <span>
                    {t('pro.pricing.tier_name', 'GITASCII PRO · TREAT YOUR README LIKE A PRODUCT')}
                  </span>
                </div>

                <h1 className="font-pt-serif font-light text-3xl sm:text-4xl lg:text-[44px] leading-[1.02] tracking-[-0.02em] text-chalk">
                  {contextFeature ? (
                    t(contextFeature.titleKey, contextFeature.titleDefault)
                  ) : (
                    <>
                      {t('pro.pricing.hero_title_part1', 'Manage your GitHub profiles ')}
                      <em className="italic text-signal-lime">
                        {t('pro.pricing.hero_title_part2', 'with GitAscii Pro.')}
                      </em>
                    </>
                  )}
                </h1>

                <p className="font-inter-tight text-body text-bone/80 leading-relaxed max-w-xl sm:text-[15px]">
                  {contextFeature
                    ? t(contextFeature.descKey, contextFeature.descDefault)
                    : t(
                        'pro.pricing.hero_desc_extended',
                        'Track requests to your analytics badge, review publication health from GitHub Actions, and create up to 10 profiles. Pay once for lifetime access.'
                      )}
                </p>

                {/* Visual Telemetry & Capability Badges Preview */}
                <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-4 bg-onyx/30 rounded-sm space-y-2 relative overflow-hidden">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 font-jetbrains-mono text-caption text-signal-lime uppercase tracking-wider font-semibold">
                        <BarChart3 className="w-3.5 h-3.5 text-signal-lime" />
                        {t('pro.pricing.pill_telemetry', 'Analytics')}
                      </span>
                      <span className="w-1.5 h-1.5 rounded-full bg-signal-lime animate-pulse" />
                    </div>
                    <div>
                      <div className="font-jetbrains-mono text-xl font-bold text-chalk tracking-tight">
                        {t('pro.pricing.bullet1_title', 'Badge Requests')}
                      </div>
                      <p className="font-inter-tight text-eyebrow text-ash">
                        {t(
                          'pro.pricing.bullet1_desc',
                          'Track requests to your separate analytics badge.'
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 bg-onyx/30 rounded-sm space-y-2 relative overflow-hidden">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 font-jetbrains-mono text-caption text-amber-400 uppercase tracking-wider font-semibold">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                        {t('pro.pricing.pill_sentinel', 'Health')}
                      </span>
                    </div>
                    <div>
                      <div className="font-jetbrains-mono text-xl font-bold text-chalk tracking-tight">
                        {t('pro.pricing.bullet2_title', 'Publication Health')}
                      </div>
                      <p className="font-inter-tight text-eyebrow text-ash">
                        {t('pro.pricing.bullet2_desc', 'Review GitHub Actions run results.')}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 bg-onyx/30 rounded-sm space-y-2 relative overflow-hidden">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 font-jetbrains-mono text-caption text-cyan-400 uppercase tracking-wider font-semibold">
                        <Layers className="w-3.5 h-3.5 text-cyan-400" />
                        {t('pro.pricing.pill_profiles', 'Profiles')}
                      </span>
                    </div>
                    <div>
                      <div className="font-jetbrains-mono text-xl font-bold text-chalk tracking-tight">
                        /work <span className="text-caption font-normal text-ash">· /oss</span>
                      </div>
                      <p className="font-inter-tight text-eyebrow text-ash">
                        {t('pro.pricing.bullet3_desc', 'Give each profile its own URL.')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-8 mt-6 border-t border-graphite/30 flex flex-wrap items-center gap-x-5 gap-y-2">
                <span className="inline-flex items-center gap-1.5 font-jetbrains-mono text-caption uppercase tracking-wider text-ash">
                  <ShieldCheck className="w-3.5 h-3.5 text-signal-lime/80" />
                  {t('pro.pricing.guarantee_text', '{days}-Day Money-Back Guarantee', {
                    days: String(PRO_PRICING_CONFIG.guaranteeDays),
                  })}
                </span>
                <span className="inline-flex items-center gap-1.5 font-jetbrains-mono text-caption uppercase tracking-wider text-ash">
                  <Sparkles className="w-3.5 h-3.5 text-signal-lime/80" />
                  {t('landing.pricing.lifetime', 'Lifetime Updates Included')}
                </span>
                <span className="inline-flex items-center gap-1.5 font-jetbrains-mono text-caption uppercase tracking-wider text-ash">
                  <Check className="w-3.5 h-3.5 text-signal-lime/80" />
                  {t('landing.pricing.no_recurring', '$0/month Forever')}
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 px-6 sm:px-10 lg:px-10 py-10 sm:py-12 flex flex-col items-center justify-center text-center bg-onyx/30 relative">
              <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-signal-lime/30 to-transparent lg:hidden" />

              <div className="inline-flex items-center gap-1.5 px-3 py-1 mb-5 bg-signal-lime text-carbon font-jetbrains-mono text-caption uppercase font-bold tracking-widest shadow-[0_0_12px_rgba(197,255,74,0.4)]">
                <Zap className="w-3 h-3 fill-carbon" />
                <span>
                  {t('pro.pricing.discount_badge', 'SPECIAL OFFER — {pct}% OFF', {
                    pct: String(pricing.discountPercentage),
                  })}
                </span>
              </div>

              <div className="flex items-baseline justify-center gap-2 mb-1">
                <span className="text-ash line-through font-inter-tight text-xl">
                  {pricing.originalPriceFormatted}
                </span>
                <span className="text-chalk font-inter-tight text-6xl sm:text-7xl font-bold tracking-tight leading-none">
                  {pricing.priceFormatted}
                </span>
                <span className="text-xs font-jetbrains-mono uppercase text-signal-lime font-bold bg-signal-lime/10 px-2 py-0.5 rounded-sm">
                  {pricing.currency}
                </span>
              </div>

              <p className="font-jetbrains-mono text-eyebrow text-ash uppercase tracking-wider mb-6">
                {t('pro.pricing.one_time_label', 'One-time payment · Own it forever')}
              </p>

              <div className="w-full max-w-sm space-y-3">
                <button
                  data-strobi-pro="pricing"
                  type="button"
                  onClick={onUpgrade}
                  disabled={isUpgrading || upgradeSuccess || checkoutPending}
                  className="w-full inline-flex items-center justify-center gap-2.5 py-4 px-6 bg-signal-lime text-carbon font-inter-tight font-semibold text-[15px] rounded-sm transition-all duration-300 shadow-[0_0_14px_rgba(197,255,74,0.45)] hover:shadow-[0_0_24px_rgba(197,255,74,0.65)] hover:brightness-110 active:scale-98 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed group"
                >
                  {upgradeSuccess ? (
                    <>
                      <Sparkles className="w-4 h-4 text-carbon animate-spin" />
                      <span>
                        {t('pro.guard.paywall.success', 'Pro Plan Activated! Loading...')}
                      </span>
                    </>
                  ) : isUpgrading ? (
                    <>
                      <RefreshCw className="w-4 h-4 text-carbon animate-spin" />
                      <span>{t('pro.guard.paywall.processing', 'Processing Upgrade...')}</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-3.5 h-3.5 fill-carbon shrink-0" />
                      <span>{t('pro.pricing.cta_button', 'Unlock My Profile Analytics')}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-2 text-eyebrow font-inter-tight text-ash">
                  <Lock className="w-3 h-3 text-signal-lime/70" />
                  <span>
                    {username
                      ? t(
                          'pro.pricing.cta_footer_note',
                          'Instant access for @{username} · Pay once, no subscriptions.',
                          { username }
                        )
                      : t(
                          'landing.pricing.cta_note',
                          'GitHub login required · No recurring fees, ever.'
                        )}
                  </span>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-graphite/30 flex justify-center">
                <ProSocialProof
                  count={proCustomers ?? 0}
                  usernames={proUsernames ?? []}
                  variant="hero"
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Personalized blurred dashboard preview (Endowment Effect) */}
        <div className="relative overflow-hidden border border-graphite/50 bg-obsidian">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-graphite/40 bg-void-black/70 px-5 py-3">
            <div className="flex items-center gap-2 font-jetbrains-mono text-caption uppercase tracking-eyebrow text-signal-lime">
              <BarChart3 className="w-3.5 h-3.5 text-signal-lime" />
              <span>
                {isPortuguese
                  ? `PRÉVIA DO PAINEL PRO · @${previewHandle}`
                  : `PRO WORKSPACE PREVIEW · @${previewHandle}`}
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-xs border border-signal-lime/25 bg-signal-lime/10 px-2 py-0.5 font-jetbrains-mono text-micro uppercase tracking-wider text-signal-lime">
              <Lock className="w-2.5 h-2.5" />
              <span>{isPortuguese ? 'BLOQUEADO NO FREE' : 'LOCKED ON FREE'}</span>
            </span>
          </div>

          <div className="relative p-5 sm:p-7">
            <div
              aria-hidden="true"
              className="grid grid-cols-1 sm:grid-cols-3 gap-4 select-none opacity-45 blur-xs pointer-events-none"
            >
              <div className="rounded-sm border border-graphite/40 bg-onyx/60 p-4 space-y-2">
                <div className="font-jetbrains-mono text-caption uppercase text-ash">
                  {isPortuguese ? 'Solicitações (30d)' : 'Badge Fetches (30d)'}
                </div>
                <div className="font-jetbrains-mono text-heading-sm font-bold text-chalk">
                  1,482
                </div>
                <div className="flex items-end gap-1 h-10 pt-1">
                  {[35, 52, 44, 68, 61, 84, 79, 95, 88, 100].map((bar, idx) => (
                    <span
                      key={idx}
                      className="flex-1 rounded-xs bg-signal-lime/70"
                      style={{ height: `${bar}%` }}
                    />
                  ))}
                </div>
              </div>

              <div className="rounded-sm border border-graphite/40 bg-onyx/60 p-4 space-y-2">
                <div className="font-jetbrains-mono text-caption uppercase text-ash">
                  {isPortuguese ? 'Saúde da Publicação' : 'Publication Health'}
                </div>
                <div className="font-jetbrains-mono text-heading-sm font-bold text-signal-lime">
                  99.4%
                </div>
                <p className="font-inter-tight text-note text-bone/80">
                  {isPortuguese
                    ? 'Atualização automática a cada 60 min · 0 widgets quebrados'
                    : 'Auto-refreshing every 60 min · 0 broken widgets'}
                </p>
              </div>

              <div className="rounded-sm border border-graphite/40 bg-onyx/60 p-4 space-y-2">
                <div className="font-jetbrains-mono text-caption uppercase text-ash">
                  {isPortuguese ? 'Perfis Dedicados' : 'Dedicated Profiles'}
                </div>
                <div className="font-jetbrains-mono text-note text-chalk space-y-1">
                  <div>/{previewHandle}</div>
                  <div className="text-signal-lime">/{previewHandle}/work</div>
                  <div className="text-bone/80">/{previewHandle}/oss</div>
                </div>
              </div>
            </div>

            <div className="absolute inset-0 flex flex-col items-center justify-center bg-void-black/55 px-4 text-center">
              <p className="font-inter-tight text-body font-semibold text-chalk mb-1">
                {isPortuguese
                  ? `Desbloqueie as métricas e alertas de @${previewHandle}`
                  : `Unlock live analytics & health alerts for @${previewHandle}`}
              </p>
              <p className="font-inter-tight text-note text-bone/80 mb-4 max-w-md">
                {isPortuguese
                  ? `Pagamento único de ${pricing.priceFormatted} · Ativação instantânea · Garantia de 14 dias.`
                  : `One-time ${pricing.priceFormatted} payment · Instant activation · 14-day refund guarantee.`}
              </p>
              <button
                type="button"
                onClick={onUpgrade}
                disabled={isUpgrading || upgradeSuccess || checkoutPending}
                className="inline-flex items-center gap-2 rounded-sm bg-signal-lime px-5 py-2.5 font-inter-tight text-label font-semibold text-carbon transition-all hover:brightness-110 active:scale-98 cursor-pointer disabled:opacity-75"
              >
                <Zap className="w-3.5 h-3.5 fill-carbon" />
                <span>
                  {isPortuguese
                    ? `Desbloquear Pro agora · ${pricing.priceFormatted}`
                    : `Unlock Pro Now · ${pricing.priceFormatted}`}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2 border-b border-graphite/30">
            <div>
              <div className="inline-flex items-center gap-1.5 font-jetbrains-mono text-caption uppercase tracking-[0.2em] text-signal-lime mb-1">
                <Sparkles className="w-3 h-3 text-signal-lime" />
                <span>{t('pro.pricing.feat_badge', '[ COMPLETE SOLUTION ]')}</span>
              </div>
              <h2 className="font-pt-serif font-light text-2xl sm:text-3xl text-chalk tracking-tight">
                {t(
                  'pro.pricing.benefits_title',
                  'Everything you get to turn your README into an active asset'
                )}
              </h2>
            </div>
            <p className="font-inter-tight text-ash text-xs sm:text-sm max-w-md">
              {t(
                'pro.pricing.benefits_subtitle',
                'See badge request trends, review publication results, and manage dedicated profiles.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {PRO_PRICING_CONFIG.features.map((feat: ProFeatureItem) => (
              <div
                key={feat.id}
                className="p-6 rounded-none bg-onyx/30 flex flex-col justify-between space-y-4 relative overflow-hidden"
              >
                <div className="space-y-3.5 relative z-10">
                  <div className="flex items-center justify-between">
                    <div className="p-2.5 rounded-sm bg-void-black/80 border border-graphite/40">
                      {getFeatureIcon(feat.id)}
                    </div>
                    {feat.tag && (
                      <span className="font-jetbrains-mono text-micro uppercase tracking-widest text-ash/80">
                        {feat.tagKey ? t(feat.tagKey, feat.tag) : feat.tag}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-inter-tight font-semibold text-[15px] sm:text-base text-chalk mb-1.5 leading-snug">
                      {t(feat.titleKey, feat.titleDefault)}
                    </h3>
                    <p className="font-inter-tight text-note text-ash leading-relaxed">
                      {t(feat.descKey, feat.descDefault)}
                    </p>
                  </div>

                  {feat.specs && feat.specs.length > 0 && (
                    <div className="pt-3 border-t border-graphite/30 space-y-1.5">
                      {feat.specs.map((spec, sIdx) => {
                        const specKey = feat.specKeys?.[sIdx]
                        const specText = specKey ? t(specKey, spec) : spec
                        return (
                          <div
                            key={sIdx}
                            className="flex items-center gap-2 text-eyebrow font-jetbrains-mono text-bone/80"
                          >
                            <span className="w-1 h-1 rounded-full bg-signal-lime/70 shrink-0" />
                            <span className="truncate">{specText}</span>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-graphite/30 flex items-center justify-between relative z-10">
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-xs bg-signal-lime/10 border border-signal-lime/25 font-jetbrains-mono text-caption uppercase tracking-wider text-signal-lime font-medium">
                    <Zap className="w-2.5 h-2.5 fill-signal-lime" />
                    {feat.badgeKey ? t(feat.badgeKey, feat.badge || '') : feat.badge}
                  </span>
                  <span className="font-jetbrains-mono text-micro uppercase tracking-widest text-ash/60">
                    {t('pro.pricing.pro_tier_only', 'PRO TIER ONLY')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          data-strobi-pro="compare"
          className="relative overflow-hidden border border-graphite/40 bg-gradient-to-b from-onyx/40 via-carbon to-void-black"
        >
          <div className="flex items-center gap-3 px-6 sm:px-8 py-4 bg-void-black/60 border-b border-graphite/30">
            <span className="font-jetbrains-mono text-caption uppercase tracking-stamp text-signal-lime font-medium">
              {t('landing.pricing.table_badge', '[ FREE VS PRO PLAN COMPARISON ]')}
            </span>
            <span className="flex-1 h-px bg-graphite/30" />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[620px]">
              <thead>
                <tr className="border-b border-graphite/40 bg-void-black/40">
                  <th className="py-3.5 px-6 sm:px-8 font-jetbrains-mono text-caption uppercase tracking-[0.18em] text-ash w-1/2">
                    {t('pro.pricing.table_feature', 'Capability / Feature')}
                  </th>
                  <th className="py-3.5 px-4 sm:px-6 font-jetbrains-mono text-caption uppercase tracking-[0.18em] text-bone text-center w-1/4">
                    {t('pro.pricing.table_free', 'Free Tier')}
                  </th>
                  <th className="py-3.5 px-4 sm:px-6 font-jetbrains-mono text-caption uppercase tracking-[0.18em] text-signal-lime text-center w-1/4 bg-signal-lime/[0.03]">
                    {t('pro.pricing.table_pro', 'GitAscii Pro (Lifetime · {price})', {
                      price: pricing.priceFormatted,
                    })}
                  </th>
                </tr>
              </thead>
              <tbody>
                {pricing.comparison.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-graphite/20 hover:bg-onyx/30 transition-colors"
                  >
                    <td className="py-3.5 px-6 sm:px-8 font-inter-tight text-label text-bone/90">
                      {t(row.featureKey, row.featureDefault)}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-center">
                      {renderCell(row.free, false, row.freeKey)}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-center bg-signal-lime/[0.03]">
                      {renderCell(row.pro, true, row.proKey)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div data-strobi-pro="faq" className="space-y-6">
          <div className="flex items-center gap-3 pb-2 border-b border-graphite/30">
            <HelpCircle className="w-4 h-4 text-signal-lime" />
            <span className="font-jetbrains-mono text-caption uppercase tracking-[0.2em] text-signal-lime font-medium">
              {t('pro.pricing.faq_badge', '[ FREQUENTLY ASKED QUESTIONS ]')}
            </span>
            <span className="flex-1 h-px bg-graphite/30" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {pricing.faqs.map((faq) => {
              const isOpen = openFaq === faq.id
              return (
                <div
                  key={faq.id}
                  className="border border-graphite/40 bg-onyx/20 hover:border-graphite/60 transition-all overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(faq.id)}
                    className="w-full flex items-center justify-between p-4 sm:p-5 text-left text-label sm:text-body font-inter-tight font-semibold text-chalk hover:text-signal-lime transition-colors cursor-pointer"
                  >
                    <span>{t(faq.questionKey, faq.questionDefault)}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-ash transition-transform duration-200 shrink-0 ml-4 ${
                        isOpen ? 'rotate-180 text-signal-lime' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-5 sm:px-5 sm:pb-5 pt-0 text-note sm:text-label text-ash font-inter-tight leading-relaxed border-t border-graphite/20">
                          {t(faq.answerKey, faq.answerDefault)}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        </div>

        <ProPaywallArchitecture />

        <div className="border-t border-graphite/30 pt-8 pb-12 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3 text-left">
            <div className="w-8 h-8 rounded-sm bg-signal-lime/10 border border-signal-lime/30 flex items-center justify-center text-signal-lime shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <p className="font-inter-tight font-semibold text-label text-chalk">
                {t(
                  'pro.pricing.guarantee_title',
                  "Try it for 14 days. If you don't learn something new about who sees your profile, we refund everything."
                )}
              </p>
              <p className="font-inter-tight text-eyebrow text-ash">
                {t(
                  'pro.pricing.guarantee_desc',
                  "Open Pro, explore your analytics, and if you haven't discovered anything interesting in 14 days — email us for a full refund. No questions, no hoops."
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href={username ? `/${username}` : '/'}
              className="font-jetbrains-mono text-eyebrow uppercase tracking-wider text-ash hover:text-chalk transition-colors underline-offset-4 hover:underline"
            >
              {username
                ? t('pro.guard.paywall.back_editor', '← Return to Editor')
                : t('pro.guard.paywall.back_home', '← Return to Home')}
            </Link>

            <button
              type="button"
              onClick={onUpgrade}
              disabled={isUpgrading || upgradeSuccess || checkoutPending}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-signal-lime text-carbon font-inter-tight font-semibold text-label rounded-sm transition-all duration-300 shadow-[0_0_10px_rgba(197,255,74,0.4)] hover:shadow-[0_0_20px_rgba(197,255,74,0.6)] hover:brightness-110 active:scale-98 cursor-pointer shrink-0"
            >
              <Zap className="w-3.5 h-3.5 fill-carbon" />
              <span>
                {t('pro.pricing.cta_button_short', 'Get Lifetime Access · {price}', {
                  price: pricing.priceFormatted,
                })}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
