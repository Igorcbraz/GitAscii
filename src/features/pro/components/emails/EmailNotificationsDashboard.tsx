'use client'

import { Bell, Mail, RefreshCw, Send } from 'lucide-react'
import React, { useCallback, useEffect, useMemo, useState } from 'react'

import { useI18n } from '@/i18n'
import { API_ENDPOINTS } from '@/services/endpoints'

import type { ProEmailLogRecord } from '../../types'
import { ProHeader } from '../ProHeader'
import { EmailDetailModal } from './EmailDetailModal'
import { EmailLogsTable } from './EmailLogsTable'
import { EmailNotificationsDashboardSkeleton } from './EmailNotificationsSkeleton'
import { EmailPreferencesSection } from './EmailPreferencesSection'

export type EmailSectionId = 'logs' | 'alerts-config'

export const EmailNotificationsDashboard: React.FC = () => {
  const { t } = useI18n()
  const [activeSection, setActiveSection] = useState<EmailSectionId>('logs')
  const [emails, setEmails] = useState<ProEmailLogRecord[]>([])
  const [canSendTest, setCanSendTest] = useState<boolean>(false)
  const [recipientEmail, setRecipientEmail] = useState<string>('')
  const [emailProviderAvailable, setEmailProviderAvailable] = useState(false)
  const [recipientSuppressed, setRecipientSuppressed] = useState(false)
  const [testDigestCount, setTestDigestCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [sendingTest, setSendingTest] = useState(false)
  const [selectedEmail, setSelectedEmail] = useState<ProEmailLogRecord | null>(null)

  const [emailAlertsEnabled, setEmailAlertsEnabled] = useState(true)
  const [alertEmail, setAlertEmail] = useState('')
  const [savingAlerts, setSavingAlerts] = useState(false)
  const [alertSaveSuccess, setAlertSaveSuccess] = useState(false)
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null)

  const applyDashboard = useCallback(
    (data: {
      emails: ProEmailLogRecord[]
      canSendTest: boolean
      recipientEmail: string | null
      providerAvailable: boolean
      suppressed: boolean
      testDigestCount: number
    }) => {
      setEmails(data.emails)
      setCanSendTest(data.canSendTest)
      setRecipientEmail(data.recipientEmail || '')
      setEmailProviderAvailable(data.providerAvailable)
      setRecipientSuppressed(data.suppressed)
      setTestDigestCount(data.testDigestCount)
    },
    []
  )
  const fetchEmails = useCallback(async () => {
    try {
      setRefreshing(true)
      const res = await fetch(API_ENDPOINTS.PRO.EMAILS)
      if (!res.ok) throw new Error(t('pro.emails.fetch_error', 'Failed to fetch email logs'))
      const data = await res.json()
      applyDashboard(data)
      setAlertEmail(data.customAlertEmail || '')
      setEmailAlertsEnabled(data.emailAlertsEnabled)
    } catch (err) {
      setNotice({
        text: err instanceof Error ? err.message : 'Email settings could not be loaded.',
        error: true,
      })
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [applyDashboard, t])

  useEffect(() => {
    void fetchEmails()
  }, [fetchEmails])

  const handleSendTest = async () => {
    try {
      setNotice(null)
      setSendingTest(true)
      const res = await fetch(API_ENDPOINTS.PRO.EMAILS, {
        method: 'POST',
      })
      const data = await res.json()
      if (Array.isArray(data.emails)) applyDashboard(data)
      if (!res.ok) throw new Error(data.error)
      setNotice({ text: t('pro.emails.test_accepted', 'Resend accepted the test digest.') })
    } catch (err) {
      setNotice({
        text: err instanceof Error ? err.message : 'Test digest could not be sent.',
        error: true,
      })
    } finally {
      setSendingTest(false)
    }
  }

  const handleSaveSettings = async () => {
    try {
      setNotice(null)
      setAlertSaveSuccess(false)
      setSavingAlerts(true)
      const res = await fetch(API_ENDPOINTS.PRO.EMAILS, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailAlertsEnabled, alertEmailAddress: alertEmail }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      applyDashboard(data)
      setAlertEmail(data.customAlertEmail || '')
      setEmailAlertsEnabled(data.emailAlertsEnabled)
      setAlertSaveSuccess(true)
    } catch (err) {
      setNotice({
        text: err instanceof Error ? err.message : 'Preferences could not be saved.',
        error: true,
      })
    } finally {
      setSavingAlerts(false)
    }
  }

  const acceptedCount = emails.filter((e) => e.status === 'sent' || e.status === 'delivered').length

  const sections = useMemo(() => {
    return [
      {
        id: 'logs' as const,
        label: t('pro.emails.tab_logs', 'History & Sent Logs'),
        icon: <Mail className="w-4 h-4" />,
        badge: emails.length > 0 ? String(emails.length) : undefined,
      },
      {
        id: 'alerts-config' as const,
        label: t('pro.emails.tab_config', 'Incident Alerts Settings'),
        icon: <Bell className="w-4 h-4" />,
      },
    ]
  }, [t, emails.length])

  if (loading) {
    return <EmailNotificationsDashboardSkeleton />
  }

  return (
    <div className="flex-1 flex h-screen overflow-hidden bg-ink max-w-full">
      <aside className="w-52 lg:w-56 flex-shrink-0 hidden md:flex flex-col justify-between h-screen bg-pitch border-r border-white/[0.06] select-none p-3 space-y-4">
        <div className="space-y-4">
          <div className="space-y-0.5 pt-1">
            <span className="text-micro font-mono uppercase tracking-wider text-flint px-1 pb-1 block">
              {t('pro.emails.sections', 'E-mail Management')}
            </span>
            <nav className="space-y-0.5">
              {sections.map((sec) => {
                const isActive = activeSection === sec.id
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setActiveSection(sec.id)}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-xs transition-colors text-left cursor-pointer ${
                      isActive
                        ? 'bg-white/[0.07] text-white font-medium'
                        : 'text-pewter hover:text-[#bbb] hover:bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={isActive ? 'text-signal-lime' : 'text-flint'}>
                        {sec.icon}
                      </span>
                      <span>{sec.label}</span>
                    </div>
                    {sec.badge !== undefined && (
                      <span className="px-1.5 py-px rounded text-micro font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 font-bold">
                        {sec.badge}
                      </span>
                    )}
                  </button>
                )
              })}
            </nav>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col h-screen overflow-y-auto overflow-x-hidden min-w-0 max-w-full bg-ink">
        <ProHeader
          title={t('pro.emails.title', 'Email Notifications & Dispatch Logs')}
          subtitle={t(
            'pro.emails.dispatch_subtitle',
            'Manage widget failure alerts and send a test digest.'
          )}
          actions={
            <div className="flex items-center gap-2">
              {canSendTest && activeSection === 'logs' && (
                <button
                  type="button"
                  onClick={handleSendTest}
                  disabled={sendingTest}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-black bg-signal-lime hover:bg-signal-lime-hover rounded transition-all shadow-[0_0_10px_rgba(197,255,74,0.15)] cursor-pointer"
                  title={
                    recipientEmail
                      ? t('pro.emails.send_to', 'Sends to {email}', { email: recipientEmail })
                      : undefined
                  }
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {sendingTest
                      ? t('pro.emails.sending', 'Sending...')
                      : t('pro.emails.send_test_btn', 'Send Test Digest')}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={fetchEmails}
                disabled={refreshing}
                className="p-2 rounded bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-ash hover:text-white transition-all cursor-pointer"
                title={t('pro.emails.refresh_title', 'Refresh logs')}
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-signal-lime' : ''}`}
                />
              </button>
            </div>
          }
        />

        <div className="md:hidden flex items-center gap-1 px-4 py-2.5 border-b border-white/[0.06] overflow-x-auto">
          {sections.map((sec) => (
            <button
              type="button"
              key={sec.id}
              onClick={() => setActiveSection(sec.id)}
              className={`px-3 py-1 rounded text-xs font-medium whitespace-nowrap flex items-center gap-1.5 transition-all cursor-pointer ${
                activeSection === sec.id
                  ? 'bg-signal-lime text-black font-bold'
                  : 'text-steel hover:text-white'
              }`}
            >
              {sec.label}
              {sec.badge !== undefined && (
                <span className="px-1 py-px rounded text-micro bg-emerald-500 text-black font-mono font-bold">
                  {sec.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="flex-1 p-5 xl:p-7 space-y-5">
          {notice && (
            <p
              role={notice.error ? 'alert' : 'status'}
              className={notice.error ? 'text-sm text-red-400' : 'text-sm text-emerald-400'}
            >
              {notice.text}
            </p>
          )}
          {activeSection === 'logs' ? (
            <EmailLogsTable
              emails={emails}
              canSendTest={canSendTest}
              recipientEmail={recipientEmail}
              emailProviderAvailable={emailProviderAvailable}
              recipientSuppressed={recipientSuppressed}
              acceptedCount={acceptedCount}
              testDigestCount={testDigestCount}
              onSendTest={handleSendTest}
              onSelectEmail={setSelectedEmail}
            />
          ) : (
            <EmailPreferencesSection
              emailAlertsEnabled={emailAlertsEnabled}
              setEmailAlertsEnabled={setEmailAlertsEnabled}
              alertEmail={alertEmail}
              setAlertEmail={setAlertEmail}
              savingAlerts={savingAlerts}
              alertSaveSuccess={alertSaveSuccess}
              onSaveSettings={handleSaveSettings}
            />
          )}
        </div>
      </div>

      {selectedEmail && (
        <EmailDetailModal email={selectedEmail} onClose={() => setSelectedEmail(null)} />
      )}
    </div>
  )
}
