'use client'

import { useReportWebVitals } from 'next/web-vitals'

import { analytics } from './index'
import { analyticsRoute } from './route-context'

const report: Parameters<typeof useReportWebVitals>[0] = (metric) => {
  const name = metric.name
  if (
    name !== 'CLS' &&
    name !== 'FCP' &&
    name !== 'INP' &&
    name !== 'FID' &&
    name !== 'LCP' &&
    name !== 'TTFB'
  )
    return
  let rating: 'good' | 'needs-improvement' | 'poor' = 'good'

  switch (metric.name) {
    case 'CLS':
      if (metric.value > 0.25) rating = 'poor'
      else if (metric.value > 0.1) rating = 'needs-improvement'
      break
    case 'FCP':
      if (metric.value > 3000) rating = 'poor'
      else if (metric.value > 1800) rating = 'needs-improvement'
      break
    case 'LCP':
      if (metric.value > 4000) rating = 'poor'
      else if (metric.value > 2500) rating = 'needs-improvement'
      break
    case 'TTFB':
      if (metric.value > 1800) rating = 'poor'
      else if (metric.value > 800) rating = 'needs-improvement'
      break
    case 'INP':
      if (metric.value > 500) rating = 'poor'
      else if (metric.value > 200) rating = 'needs-improvement'
      break
  }

  analytics.track('web_vitals', {
    id: metric.id,
    name,
    value: metric.value,
    delta: metric.delta,
    rating,
    route_group: analyticsRoute(window.location.pathname).path.split('/')[1] || 'home',
    viewport_group:
      window.innerWidth < 768 ? 'small' : window.innerWidth < 1024 ? 'medium' : 'large',
  })
}

export function WebVitalsReporter() {
  useReportWebVitals(report)
  return null
}
export default WebVitalsReporter
