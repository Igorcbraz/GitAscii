'use client'

import { useSyncExternalStore } from 'react'

import { useI18n } from '@/i18n'

import { readClientCountryCookie } from '../constants/currency'
import { getProPricing, type ProPricingConfig } from '../constants/pricing'

const subscribe = () => () => {}

export function useProPricing(): ProPricingConfig {
  const { language } = useI18n()
  const country = useSyncExternalStore(
    subscribe,
    () => readClientCountryCookie(),
    () => null
  )
  return getProPricing(language, country)
}
