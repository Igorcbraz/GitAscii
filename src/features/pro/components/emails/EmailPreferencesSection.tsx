'use client'

import { Bell, CheckCircle2 } from 'lucide-react'
import React from 'react'

import { useI18n } from '@/i18n'

interface EmailPreferencesSectionProps {
  emailAlertsEnabled: boolean
  setEmailAlertsEnabled: (val: boolean) => void
  alertEmail: string
  setAlertEmail: (val: string) => void
  savingAlerts: boolean
  alertSaveSuccess: boolean
  onSaveSettings: () => void
}

export const EmailPreferencesSection: React.FC<EmailPreferencesSectionProps> = ({
  emailAlertsEnabled,
  setEmailAlertsEnabled,
  alertEmail,
  setAlertEmail,
  savingAlerts,
  alertSaveSuccess,
  onSaveSettings,
}) => {
  const { t } = useI18n()

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center gap-2 pb-3 border-b border-white/[0.06]">
        <Bell className="w-3.5 h-3.5 text-signal-lime" />
        <h3 className="text-xs font-bold text-white">
          {t('pro.health.alert_settings_title', 'Incident & Failure Email Alerts')}
        </h3>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="space-y-0.5">
          <label htmlFor="email-alerts-enabled" className="text-xs font-semibold text-white">
            {t('pro.health.enable_alerts', 'Instant Failure Alerts')}
          </label>
          <p className="text-eyebrow text-[#5a5a5a]">
            {t(
              'pro.emails.widget_alerts_desc',
              'Send an email when a GitHub Actions publication reports a widget failure.'
            )}
          </p>
        </div>
        <input
          type="checkbox"
          id="email-alerts-enabled"
          checked={emailAlertsEnabled}
          onChange={(e) => setEmailAlertsEnabled(e.target.checked)}
          className="w-4 h-4 rounded text-signal-lime accent-signal-lime cursor-pointer shrink-0"
        />
      </div>

      <div className="border-t border-white/[0.05]" />

      <div className="flex items-center justify-between gap-4">
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-white">
            {t('pro.emails.scheduled_digest', 'Scheduled digests')}
          </p>
          <p className="text-eyebrow text-[#5a5a5a]">
            {t(
              'pro.emails.scheduled_digest_unavailable',
              'Scheduled delivery is unavailable. You can send a test digest from the history tab.'
            )}
          </p>
        </div>
      </div>

      <div className="border-t border-white/[0.05]" />

      <div className="space-y-1.5">
        <label htmlFor="alert-email" className="text-eyebrow font-medium text-ash">
          {t('pro.health.recipient_email', 'Alert Recipient Email')}
        </label>
        <input
          type="email"
          id="alert-email"
          value={alertEmail}
          onChange={(e) => setAlertEmail(e.target.value)}
          placeholder={t('pro.emails.email_placeholder', 'developer@example.com')}
          className="w-full px-3 py-2 rounded bg-white/[0.04] border border-white/[0.08] text-white font-mono text-xs focus:border-signal-lime/60 focus:outline-none transition-colors"
        />
        <p className="text-eyebrow text-ash">
          {t('pro.emails.account_email_default', 'Leave blank to use your GitHub account email.')}
        </p>
      </div>

      <p className="text-eyebrow text-[#5a5a5a] leading-relaxed">
        <span className="text-ash font-semibold">
          {t('pro.emails.antispam_title', 'Anti-Spam Rate Limiting:')}{' '}
        </span>
        {t(
          'pro.emails.antispam_desc',
          'Alerts are strictly deduplicated with a 1-hour cooldown per widget to prevent inbox spam during transient network outages.'
        )}
      </p>

      <div className="flex items-center justify-end gap-3 pt-1">
        {alertSaveSuccess && (
          <span className="text-emerald-400 font-mono text-xs flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {t('pro.emails.save_success', 'Preferences saved successfully!')}
          </span>
        )}
        <button
          type="button"
          onClick={onSaveSettings}
          disabled={savingAlerts}
          className="px-4 py-1.5 text-xs font-semibold text-black bg-signal-lime hover:bg-signal-lime-hover rounded cursor-pointer transition-colors"
        >
          {savingAlerts
            ? t('pro.common.saving', 'Saving...')
            : t('pro.common.save', 'Save Preferences')}
        </button>
      </div>
    </div>
  )
}
