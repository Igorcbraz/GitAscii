import { TEMPLATES_COUNT, WIDGETS_COUNT } from '@/constants/metrics'

import {
  type ProCheckoutCurrency,
  resolveCurrencyFromCountry,
  resolveCurrencyFromLocale,
} from './currency'

export interface ProFeatureItem {
  id: string
  titleKey: string
  titleDefault: string
  descKey: string
  descDefault: string
  badge?: string
  badgeKey?: string
  tag?: string
  tagKey?: string
  specs?: string[]
  specKeys?: string[]
}

export interface ProPlanComparisonItem {
  id: string
  featureKey: string
  featureDefault: string
  free: string | boolean
  pro: string | boolean
  freeKey?: string
  proKey?: string
}

export interface ProFaqItem {
  id: string
  questionKey: string
  questionDefault: string
  answerKey: string
  answerDefault: string
}

export interface ProPricingConfig {
  planId: string
  planName: string
  billingModel: 'lifetime'
  priceUsd: number
  priceFormatted: string
  originalPriceUsd: number
  originalPriceFormatted: string
  discountPercentage: number
  currency: string
  currencySymbol: string
  guaranteeDays: number
  badge: string
  features: ProFeatureItem[]
  comparison: ProPlanComparisonItem[]
  faqs: ProFaqItem[]
}

const CURRENCY_OFFERS: Record<
  ProCheckoutCurrency,
  {
    priceUsd: number
    priceFormatted: string
    originalPriceUsd: number
    originalPriceFormatted: string
    discountPercentage: number
    currency: string
    currencySymbol: string
  }
> = {
  brl: {
    priceUsd: 29.9,
    priceFormatted: 'R$ 29,90',
    originalPriceUsd: 69.9,
    originalPriceFormatted: 'R$ 69,90',
    discountPercentage: 57,
    currency: 'BRL',
    currencySymbol: 'R$',
  },
  eur: {
    priceUsd: 3.0,
    priceFormatted: '3 €',
    originalPriceUsd: 19.0,
    originalPriceFormatted: '19 €',
    discountPercentage: 84,
    currency: 'EUR',
    currencySymbol: '€',
  },
  gbp: {
    priceUsd: 2.7,
    priceFormatted: '£2.70',
    originalPriceUsd: 15.0,
    originalPriceFormatted: '£15',
    discountPercentage: 82,
    currency: 'GBP',
    currencySymbol: '£',
  },
  jpy: {
    priceUsd: 470,
    priceFormatted: '¥470',
    originalPriceUsd: 3000,
    originalPriceFormatted: '¥3,000',
    discountPercentage: 84,
    currency: 'JPY',
    currencySymbol: '¥',
  },
  inr: {
    priceUsd: 233,
    priceFormatted: '₹233',
    originalPriceUsd: 1499,
    originalPriceFormatted: '₹1,499',
    discountPercentage: 84,
    currency: 'INR',
    currencySymbol: '₹',
  },
  cad: {
    priceUsd: 4.0,
    priceFormatted: 'CA$4',
    originalPriceUsd: 25.0,
    originalPriceFormatted: 'CA$25',
    discountPercentage: 84,
    currency: 'CAD',
    currencySymbol: 'CA$',
  },
  aud: {
    priceUsd: 4.7,
    priceFormatted: 'A$4.70',
    originalPriceUsd: 29.0,
    originalPriceFormatted: 'A$29',
    discountPercentage: 84,
    currency: 'AUD',
    currencySymbol: 'A$',
  },
  usd: {
    priceUsd: 3.0,
    priceFormatted: '$3',
    originalPriceUsd: 19.0,
    originalPriceFormatted: '$19',
    discountPercentage: 84,
    currency: 'USD',
    currencySymbol: '$',
  },
}

export function getProPricing(lang?: string, country?: string | null): ProPricingConfig {
  const resolvedCurrency = resolveCurrencyFromCountry(country) ?? resolveCurrencyFromLocale(lang)
  return {
    ...PRO_PRICING_CONFIG,
    ...CURRENCY_OFFERS[resolvedCurrency],
  }
}

export const PRO_PRICING_CONFIG: ProPricingConfig = {
  planId: 'gitascii-pro-lifetime',
  planName: 'GitAscii Pro Lifetime',
  billingModel: 'lifetime',
  priceUsd: 29.9,
  priceFormatted: 'R$ 29,90',
  originalPriceUsd: 69.9,
  originalPriceFormatted: 'R$ 69,90',
  discountPercentage: 57,
  currency: 'BRL',
  currencySymbol: 'R$',
  guaranteeDays: 14,
  badge: '[ GITASCII PRO · LIFETIME UPGRADE ]',

  features: [
    {
      id: 'analytics',
      titleKey: 'pro.pricing.feat.analytics.title',
      titleDefault: 'README Activity Analytics',
      descKey: 'pro.pricing.feat.analytics.desc',
      descDefault:
        'Track when your GitHub profile gains momentum over up to 90 days, compare performance across layouts, and see which profile setup gets the most attention.',
      badge: 'Up to 90 Days',
      badgeKey: 'pro.pricing.feat.analytics.badge',
      tag: '// 01 · ANALYTICS',
      tagKey: 'pro.pricing.feat.analytics.tag',
      specs: ['Up to 90 days of profile activity trends', 'Performance breakdown by profile'],
      specKeys: ['pro.pricing.feat.analytics.spec_1', 'pro.pricing.feat.analytics.spec_2'],
    },
    {
      id: 'monitor',
      titleKey: 'pro.pricing.feat.monitor.title',
      titleDefault: 'GitHub Actions Publication Health',
      descKey: 'pro.pricing.feat.monitor.desc',
      descDefault:
        'Review authenticated reports from your GitHub Actions publishing workflow, including run status, duration, and external assets that failed to load during rendering.',
      badge: 'Workflow Reports',
      badgeKey: 'pro.pricing.feat.monitor.badge',
      tag: '// 02 · HEALTH',
      tagKey: 'pro.pricing.feat.monitor.tag',
      specs: ['Publication run status and duration', 'Reported external asset failures'],
      specKeys: ['pro.pricing.feat.monitor.spec_1', 'pro.pricing.feat.monitor.spec_2'],
    },
    {
      id: 'profiles',
      titleKey: 'pro.pricing.feat.profiles.title',
      titleDefault: 'Tailor Your README for Events, Talks & Launches',
      descKey: 'pro.pricing.feat.profiles.desc',
      descDefault:
        'Create up to 10 profiles with their own URLs, themes, and widget configurations for work, talks, or open-source projects.',
      badge: 'Up to 10 Profiles',
      badgeKey: 'pro.pricing.feat.profiles.badge',
      tag: '// 03 · CONTEXTS',
      tagKey: 'pro.pricing.feat.profiles.tag',
      specs: [
        'Dedicated profiles for work, talks, or OSS',
        'Badge request totals by profile',
        'Switch active layout in one click',
      ],
      specKeys: [
        'pro.pricing.feat.profiles.spec_1',
        'pro.pricing.feat.profiles.spec_2',
        'pro.pricing.feat.profiles.spec_3',
      ],
    },
    {
      id: 'cdn',
      titleKey: 'pro.pricing.feat.cdn.title',
      titleDefault: 'Scheduled GitHub Publishing',
      descKey: 'pro.pricing.feat.cdn.desc',
      descDefault:
        'GitHub Actions refreshes the published SVGs in your profile repository according to your refresh settings.',
      badge: 'Scheduled Refresh',
      badgeKey: 'pro.pricing.feat.cdn.badge',
      tag: '// 04 · PUBLISHING',
      tagKey: 'pro.pricing.feat.cdn.tag',
      specs: ['Hourly Pro workflow schedule', 'Published dark and light SVGs'],
      specKeys: ['pro.pricing.feat.cdn.spec_1', 'pro.pricing.feat.cdn.spec_2'],
    },
    {
      id: 'reports',
      titleKey: 'pro.pricing.feat.reports.title',
      titleDefault: 'Badge Request Reports',
      descKey: 'pro.pricing.feat.reports.desc',
      descDefault: 'Export badge request data for a selected period or generate an image to share.',
      badge: 'Exports',
      badgeKey: 'pro.pricing.feat.reports.badge',
      tag: '// 05 · REPORTS',
      tagKey: 'pro.pricing.feat.reports.tag',
      specs: ['CSV and JSON exports', 'Shareable report images'],
      specKeys: ['pro.pricing.feat.reports.spec_1', 'pro.pricing.feat.reports.spec_2'],
    },
    {
      id: 'updates',
      titleKey: 'pro.pricing.feat.updates.title',
      titleDefault: 'Pay $3 Once. Keep Every Feature Forever.',
      descKey: 'pro.pricing.feat.updates.desc',
      descDefault:
        'No monthly subscriptions draining your wallet. Pay once and get full lifetime access, plus every future widget, template, and feature we ever build, delivered automatically at no extra charge.',
      badge: 'Lifetime Access',
      badgeKey: 'pro.pricing.feat.updates.badge',
      tag: '// 06 · OWNERSHIP',
      tagKey: 'pro.pricing.feat.updates.tag',
      specs: [
        'Zero monthly or annual subscriptions ($0/mo)',
        'All future widgets & pro features included',
        'Direct priority support from the creator',
        '14-day 100% money-back guarantee',
      ],
      specKeys: [
        'pro.pricing.feat.updates.spec_1',
        'pro.pricing.feat.updates.spec_2',
        'pro.pricing.feat.updates.spec_3',
        'pro.pricing.feat.updates.spec_4',
      ],
    },
  ],

  comparison: [
    {
      id: 'editor_templates',
      featureKey: 'pro.pricing.comp.editor_templates',
      featureDefault: `Visual Editor & ${TEMPLATES_COUNT}+ Designer Presets`,
      free: true,
      pro: true,
    },
    {
      id: 'dynamic_widgets',
      featureKey: 'pro.pricing.comp.dynamic_widgets',
      featureDefault: `Dynamic Live Widgets (${WIDGETS_COUNT}+)`,
      free: true,
      pro: true,
    },
    {
      id: 'ascii_engine',
      featureKey: 'pro.pricing.comp.ascii_engine',
      featureDefault: 'Terminal ASCII Art Engine',
      free: true,
      pro: true,
    },
    {
      id: 'profiles_count',
      featureKey: 'pro.pricing.comp.profiles',
      featureDefault: 'Custom Profiles (Work, Talks, OSS Launch)',
      free: '1 Profile',
      pro: 'Up to 10 Profiles',
      freeKey: 'landing.pricing.cell.1_profile',
      proKey: 'landing.pricing.cell.up_to_10_profiles',
    },
    {
      id: 'retention',
      featureKey: 'pro.pricing.comp.retention',
      featureDefault: 'Badge Request History',
      free: 'No Tracking',
      pro: 'Up to 90 Days',
      freeKey: 'pro.pricing.comp.free_no_tracking',
      proKey: 'pro.pricing.comp.pro_90_days_history',
    },
    {
      id: 'publication_health',
      featureKey: 'pro.pricing.comp.widget_alerts',
      featureDefault: 'GitHub Actions Publication Health',
      free: false,
      pro: true,
    },
    {
      id: 'workflow_schedule',
      featureKey: 'pro.pricing.comp.workflow_schedule',
      featureDefault: 'GitHub Actions Workflow Schedule',
      free: 'Daily',
      pro: 'Hourly',
      freeKey: 'pro.pricing.comp.workflow_daily',
      proKey: 'pro.pricing.comp.workflow_hourly',
    },
    {
      id: 'export_reports',
      featureKey: 'pro.pricing.comp.export_reports',
      featureDefault: 'Badge Request Exports (CSV, JSON, Images)',
      free: false,
      pro: true,
    },
    {
      id: 'future_updates',
      featureKey: 'pro.pricing.comp.future_updates',
      featureDefault: 'Every Future Pro Widget & Update Included',
      free: false,
      pro: true,
    },
    {
      id: 'recurring_fees',
      featureKey: 'pro.pricing.comp.recurring_fees',
      featureDefault: 'Monthly Subscriptions',
      free: '$0',
      pro: '$0/mo (Pay $3 Once, Own Forever)',
      freeKey: 'landing.pricing.cell.free_0',
      proKey: 'pro.pricing.comp.pro_recurring_val',
    },
  ],

  faqs: [
    {
      id: 'faq_lifetime',
      questionKey: 'pro.pricing.faq.lifetime_q',
      questionDefault: 'Is it truly a one-time payment with no subscriptions?',
      answerKey: 'pro.pricing.faq.lifetime_a',
      answerDefault:
        "Yes — $3 once, yours forever. No monthly billing, no annual renewals, no price increases. We're building a tool we'd want to use ourselves, and that means no subscription traps.",
    },
    {
      id: 'faq_camo',
      questionKey: 'pro.pricing.faq.camo_q',
      questionDefault: 'Why does my profile sometimes show an old version even after I update it?',
      answerKey: 'pro.pricing.faq.camo_a',
      answerDefault:
        'When you publish, the updated SVG files go to your GitHub repository. GitHub may continue to serve a cached copy until its image proxy refreshes it.',
    },
    {
      id: 'faq_profiles',
      questionKey: 'pro.pricing.faq.profiles_q',
      questionDefault: 'How do multiple profiles work in practice?',
      answerKey: 'pro.pricing.faq.profiles_a',
      answerDefault:
        'Create up to 10 profiles for different contexts. Each has its own URL, design, and badge request analytics.',
    },
    {
      id: 'faq_telemetry',
      questionKey: 'pro.pricing.faq.telemetry_q',
      questionDefault: 'What do badge requests measure?',
      answerKey: 'pro.pricing.faq.telemetry_a',
      answerDefault:
        'GitAscii counts requests it receives for the separate analytics badge, often from GitHub’s image proxy. Those requests can show general activity trends. The proxy hides individual viewer identity, location, and referral sources.',
    },
    {
      id: 'faq_future',
      questionKey: 'pro.pricing.faq.future_q',
      questionDefault: 'Do I get new features as they ship?',
      answerKey: 'pro.pricing.faq.future_a',
      answerDefault:
        'Yes — everything we build for Pro is included in your lifetime license at no extra cost. New widgets, new analytics views, new export formats — all yours, automatically, the day they ship.',
    },
    {
      id: 'faq_guarantee',
      questionKey: 'pro.pricing.faq.guarantee_q',
      questionDefault: 'What if I try Pro and it\u2019s not for me?',
      answerKey: 'pro.pricing.faq.guarantee_a',
      answerDefault: 'If Pro does not meet your needs, email us within 14 days for a full refund.',
    },
  ],
}
export const PRO_ARCHITECTURE_NODES = [
  {
    num: 'pro.pricing.arch_1_num',
    title: 'pro.pricing.arch_1_title',
    desc: 'pro.pricing.arch_1_desc',
    defaultNum: '01 / DELIVERY',
    defaultTitle: 'GitHub-Hosted SVGs',
    defaultDesc:
      'Your published SVG artifacts are served directly by GitHub, without requiring GitAscii to render every README request.',
    iconId: 'zap',
  },
  {
    num: 'pro.pricing.arch_2_num',
    title: 'pro.pricing.arch_2_title',
    desc: 'pro.pricing.arch_2_desc',
    defaultNum: '02 / ANALYTICS',
    defaultTitle: 'Separate Analytics Badge',
    defaultDesc:
      'GitAscii records badge fetches separately from how GitHub serves your profile SVGs.',
    iconId: 'shield',
  },
  {
    num: 'pro.pricing.arch_3_num',
    title: 'pro.pricing.arch_3_title',
    desc: 'pro.pricing.arch_3_desc',
    defaultNum: '03 / HEALTH',
    defaultTitle: 'Authenticated Run Reports',
    defaultDesc:
      'Pro GitHub Actions can report publication status, duration, and rendering failures.',
    iconId: 'terminal',
  },
  {
    num: 'pro.pricing.arch_4_num',
    title: 'pro.pricing.arch_4_title',
    desc: 'pro.pricing.arch_4_desc',
    defaultNum: '04 / REFRESH',
    defaultTitle: 'Scheduled Updates',
    defaultDesc:
      'The repository workflow renders fresh SVGs on schedule. GitHub manages its image cache.',
    iconId: 'refresh',
  },
] as const
