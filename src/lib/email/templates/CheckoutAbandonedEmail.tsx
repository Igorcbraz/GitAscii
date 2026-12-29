import { Heading, Hr, Section, Text } from '@react-email/components'
import React from 'react'

import { getAppBaseUrl } from '../client'
import { getEmailTranslator } from '../i18n'
import type { CheckoutAbandonedEmailPayload } from '../types'
import { EmailButton } from './components/EmailButton'
import { RocketIcon, SparklesIcon } from './components/EmailIcons'
import { EmailLayout } from './components/EmailLayout'

export function CheckoutAbandonedEmail({
  username,
  name,
  email,
  proUrl,
  locale = 'en',
}: CheckoutAbandonedEmailPayload) {
  const t = getEmailTranslator(locale)
  const baseUrl = getAppBaseUrl()
  const displayName = name || username
  const targetUrl = proUrl || `${baseUrl}/pro`

  return (
    <EmailLayout
      previewText={t(
        'email.checkout_abandoned.preview',
        'Still thinking about GitAscii Pro? One-time payment, lifetime access.'
      )}
      email={email}
      username={username}
      locale={locale}
    >
      <div style={{ marginBottom: '12px' }}>
        <span
          style={{
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
            fontSize: '11px',
            fontWeight: '700',
            color: '#c5ff4a',
            letterSpacing: '0.8px',
            textTransform: 'uppercase',
          }}
        >
          {t('email.checkout_abandoned.badge', '[ GITASCII PRO · LIFETIME ACCESS ]')}
        </span>
      </div>

      <Heading
        as="h1"
        style={{
          fontSize: '22px',
          fontWeight: '400',
          color: '#ffffff',
          margin: '0 0 12px 0',
          lineHeight: '1.3',
          letterSpacing: '-0.3px',
        }}
      >
        {t('email.checkout_abandoned.headline', 'Your Pro upgrade is still waiting,')}{' '}
        <span style={{ color: '#c5ff4a', fontStyle: 'italic' }}>@{username}</span>
      </Heading>

      <Text
        style={{
          fontSize: '14px',
          lineHeight: '1.6',
          color: '#a1a1aa',
          margin: '0 0 24px 0',
        }}
      >
        {t(
          'email.checkout_abandoned.intro',
          'Hi {displayName}, we noticed you started upgrading to GitAscii Pro and did not finish checkout. If you had any questions, just reply directly to this email.',
          { displayName }
        )}
      </Text>

      <Section style={{ margin: '0 0 24px 0' }}>
        <div
          style={{
            backgroundColor: '#18181c',
            border: '1px solid #27272a',
            borderRadius: '4px',
            padding: '16px',
            marginBottom: '10px',
          }}
        >
          <table width="100%" border={0} cellPadding={0} cellSpacing={0} role="presentation">
            <tr>
              <td style={{ verticalAlign: 'top', width: '28px', paddingTop: '2px' }}>
                <RocketIcon color="#c5ff4a" />
              </td>
              <td style={{ paddingLeft: '10px' }}>
                <Text
                  style={{
                    margin: '0 0 4px 0',
                    fontWeight: '700',
                    fontSize: '13px',
                    color: '#ffffff',
                  }}
                >
                  {t('email.checkout_abandoned.perk1_title', 'Pay once, own it forever')}
                </Text>
                <Text
                  style={{ margin: '0', fontSize: '12px', color: '#a1a1aa', lineHeight: '1.5' }}
                >
                  {t(
                    'email.checkout_abandoned.perk1_desc',
                    'No monthly subscription. Includes up to 10 active profiles, 90-day badge analytics, hourly GitHub Actions sync, and widget failure alerts.'
                  )}
                </Text>
              </td>
            </tr>
          </table>
        </div>

        <div
          style={{
            backgroundColor: '#18181c',
            border: '1px solid #27272a',
            borderRadius: '4px',
            padding: '16px',
          }}
        >
          <table width="100%" border={0} cellPadding={0} cellSpacing={0} role="presentation">
            <tr>
              <td style={{ verticalAlign: 'top', width: '28px', paddingTop: '2px' }}>
                <SparklesIcon color="#c5ff4a" />
              </td>
              <td style={{ paddingLeft: '10px' }}>
                <Text
                  style={{
                    margin: '0 0 4px 0',
                    fontWeight: '700',
                    fontSize: '13px',
                    color: '#ffffff',
                  }}
                >
                  {t('email.checkout_abandoned.perk2_title', '14-day full refund guarantee')}
                </Text>
                <Text
                  style={{ margin: '0', fontSize: '12px', color: '#a1a1aa', lineHeight: '1.5' }}
                >
                  {t(
                    'email.checkout_abandoned.perk2_desc',
                    'Try Pro completely risk-free. If it is not the right fit, reply within 14 days for a 100% refund.'
                  )}
                </Text>
              </td>
            </tr>
          </table>
        </div>
      </Section>

      <div style={{ textAlign: 'center', margin: '32px 0 28px 0' }}>
        <EmailButton href={targetUrl}>
          {t('email.checkout_abandoned.cta', 'Complete Pro Upgrade →')}
        </EmailButton>
      </div>

      <Hr style={{ borderColor: '#27272a', margin: '24px 0' }} />
    </EmailLayout>
  )
}

CheckoutAbandonedEmail.PreviewProps = {
  username: 'octocat',
  name: 'Mona Lisa',
  email: 'octocat@github.com',
} satisfies CheckoutAbandonedEmailPayload

export default CheckoutAbandonedEmail
