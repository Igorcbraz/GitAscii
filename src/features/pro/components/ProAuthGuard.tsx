'use client'

import { usePathname } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'

import { useToast } from '@/components/ui/toast'
import { PRO_PLAN_TIERS } from '@/constants'
import { ProMascot } from '@/features/mascot/ProMascot'
import { useI18n } from '@/i18n'
import { analytics } from '@/lib/analytics'
import { getGAIdentifiers, trackCheckoutIntent } from '@/lib/analytics/commerce'
import { API_ENDPOINTS } from '@/services/endpoints'

import { useProPricing } from '../hooks/useProPricing'
import { checkoutPath } from '../utils/checkoutPath'
import { CheckoutFeedback } from './CheckoutFeedback'
import { ProPaywall } from './ProPaywall'
import { ProPaywallSkeleton } from './ProSkeleton'

export interface ProAuthGuardProps {
  children: React.ReactNode
  loadingFallback?: React.ReactNode
}

interface UserSessionState {
  username?: string
  githubId?: number
  email?: string
  name?: string
  isPro?: boolean
  tier?: (typeof PRO_PLAN_TIERS)[keyof typeof PRO_PLAN_TIERS]
}

interface SocialProofState {
  count: number
  usernames: string[]
}

function hasProAccess(session: UserSessionState | null) {
  return Boolean(
    session?.username && (session.isPro || (session.tier && session.tier !== PRO_PLAN_TIERS.FREE))
  )
}

async function loadSession(signal?: AbortSignal, sync = false): Promise<UserSessionState | null> {
  try {
    const url = sync ? `${API_ENDPOINTS.AUTH.SESSION}?sync=1` : API_ENDPOINTS.AUTH.SESSION
    const response = await fetch(url, { cache: 'no-store', signal })
    if (!response.ok) return null
    const data = await response.json()
    return data.session ?? null
  } catch {
    return null
  }
}

export const ProAuthGuard: React.FC<ProAuthGuardProps> = ({ children, loadingFallback }) => {
  const pathname = checkoutPath(usePathname())
  const [loading, setLoading] = useState(true)
  const [session, setSession] = useState<UserSessionState | null>(null)
  const [isUpgrading, setIsUpgrading] = useState(false)
  const [showCheckoutFeedback, setShowCheckoutFeedback] = useState(false)
  const [confirmationPending, setConfirmationPending] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [confirmationAttempt, setConfirmationAttempt] = useState(0)
  const checkoutInFlight = useRef(false)
  const handledCancellation = useRef(false)
  const autoCheckoutTriggered = useRef(false)
  const { t, language } = useI18n()
  const pricing = useProPricing()
  const isPortuguese = language === 'pt'
  const { error: showError } = useToast()
  const [socialProof, setSocialProof] = useState<SocialProofState>({ count: 0, usernames: [] })

  useEffect(() => {
    const controller = new AbortController()
    let retry: number | undefined
    const checkoutReturn = new URLSearchParams(window.location.search).get('checkout')
    const confirmAccess = checkoutReturn === 'success'
    setConfirmationPending(confirmAccess)
    setConfirming(confirmAccess)

    const check = async (attempt = 0) => {
      const next = await loadSession(controller.signal, confirmAccess)
      if (controller.signal.aborted) return
      setSession(next)
      setLoading(false)
      if (next?.username) {
        analytics.setUserProperties({
          plan: hasProAccess(next) ? 'pro' : 'free',
        })
      }
      if (!confirmAccess) return
      if (hasProAccess(next)) {
        setConfirmationPending(false)
        setConfirming(false)
        const location = new URL(window.location.href)
        location.searchParams.delete('checkout')
        window.history.replaceState(null, '', location)
        window.dispatchEvent(new Event('gitascii:pro-upgrade'))
      } else if (attempt < 7 && next?.username) {
        retry = window.setTimeout(() => void check(attempt + 1), 1500)
      } else {
        setConfirming(false)
      }
    }
    void check()
    return () => {
      controller.abort()
      window.clearTimeout(retry)
    }
  }, [pathname, confirmationAttempt])

  useEffect(() => {
    const location = new URL(window.location.href)
    if (location.searchParams.get('checkout') === 'cancelled' && !handledCancellation.current) {
      handledCancellation.current = true
      location.searchParams.delete('checkout')
      window.history.replaceState(null, '', location)
      analytics.track('checkout_cancelled', { checkout_provider: 'stripe', entry_point: pathname })
      setShowCheckoutFeedback(true)
    }
  }, [pathname])

  useEffect(() => {
    fetch('/api/pro/social-proof')
      .then((r) => r.json())
      .then((d: SocialProofState) => setSocialProof(d))
      .catch(() => {})
  }, [])

  const handleUpgradeToPro = async () => {
    if (checkoutInFlight.current || confirmationPending) return
    if (!session?.username) {
      checkoutInFlight.current = true
      setIsUpgrading(true)
      await analytics.trackBeforeNavigation('cta_clicked', {
        location: 'pro_paywall_login_redirect',
        destination: '/api/auth/login',
      })
      window.location.href = API_ENDPOINTS.AUTH.LOGIN(`${pathname}?autocheckout=1`)
      return
    }

    checkoutInFlight.current = true
    setIsUpgrading(true)
    trackCheckoutIntent({ currency: pricing.currency, price: pricing.priceUsd })

    let redirecting = false
    let stage: 'create_session' | 'redirect' = 'create_session'
    try {
      const identifiers = await getGAIdentifiers()
      const res = await fetch(API_ENDPOINTS.PRO.SUBSCRIBE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...identifiers, return_path: pathname, locale: language }),
        signal: AbortSignal.timeout(30000),
      })
      const data = await res.json().catch(() => null)

      if (res.status === 401) {
        window.location.href = API_ENDPOINTS.AUTH.LOGIN(pathname)
        redirecting = true
        return
      }
      if (res.status === 409 && data?.code === 'already_pro') {
        const next = await loadSession()
        if (hasProAccess(next)) {
          setSession(next)
          window.dispatchEvent(new Event('gitascii:pro-upgrade'))
          return
        }
      }

      if (res.ok && typeof data?.checkoutUrl === 'string') {
        stage = 'redirect'
        const checkoutUrl = new URL(data.checkoutUrl)
        if (checkoutUrl.protocol !== 'https:' || checkoutUrl.username || checkoutUrl.password) {
          throw new Error('Invalid checkout URL')
        }
        const provider = data.checkoutProvider === 'stripe' ? 'stripe' : 'external'
        await analytics.trackBeforeNavigation('checkout_opened', {
          checkout_provider: provider,
          entry_point: pathname,
        })
        window.location.href = checkoutUrl.href
        redirecting = true
        return
      }

      analytics.track('checkout_error', { stage: 'create_session', status_code: res.status })
      showError(t('pro.checkout.error', 'Unable to open checkout. Please try again.'))
    } catch (err) {
      console.error('Upgrade error:', err)
      analytics.track('checkout_error', { stage })
      showError(t('pro.checkout.error', 'Unable to open checkout. Please try again.'))
    } finally {
      if (!redirecting) {
        checkoutInFlight.current = false
        setIsUpgrading(false)
      }
    }
  }

  useEffect(() => {
    if (loading || !session?.username || hasProAccess(session) || confirmationPending) return
    if (autoCheckoutTriggered.current) return
    const location = new URL(window.location.href)
    if (location.searchParams.get('autocheckout') !== '1') return
    autoCheckoutTriggered.current = true
    location.searchParams.delete('autocheckout')
    window.history.replaceState(null, '', location)
    void handleUpgradeToPro()
  })

  if (loading) {
    return <>{loadingFallback ?? <ProPaywallSkeleton />}</>
  }

  if (!hasProAccess(session)) {
    return (
      <>
        {confirmationPending && (
          <div
            role="status"
            className="flex shrink-0 flex-wrap items-center gap-3 border-b border-graphite bg-onyx px-4 py-3 text-note text-pearl"
          >
            <span>
              {confirming
                ? isPortuguese
                  ? 'Confirmando acesso ao Pro…'
                  : 'Confirming Pro access…'
                : isPortuguese
                  ? 'O acesso ao Pro ainda está pendente.'
                  : 'Pro access is still pending.'}
            </span>
            {!confirming && (
              <button
                type="button"
                onClick={() => {
                  if (!session?.username) {
                    window.location.href = API_ENDPOINTS.AUTH.LOGIN(`${pathname}?checkout=success`)
                    return
                  }
                  setConfirmationAttempt((attempt) => attempt + 1)
                }}
                className="cursor-pointer text-signal-lime underline underline-offset-2"
              >
                {session?.username
                  ? t('pro.overview.retry', 'Retry')
                  : t('pro.guard.connect_github', 'Connect with GitHub')}
              </button>
            )}
          </div>
        )}
        <ProPaywall
          username={session?.username}
          isUpgrading={isUpgrading}
          upgradeSuccess={false}
          checkoutPending={confirmationPending}
          contextPath={pathname}
          onUpgrade={handleUpgradeToPro}
          proCustomers={socialProof.count}
          proUsernames={socialProof.usernames}
        />
        <ProMascot isPro={false} />
        {showCheckoutFeedback && (
          <CheckoutFeedback onClose={() => setShowCheckoutFeedback(false)} />
        )}
      </>
    )
  }

  return (
    <>
      {children}
      <ProMascot isPro />
    </>
  )
}
