import { Heading, Hr, Link, Section, Text } from '@react-email/components'
import React from 'react'

import { getAppBaseUrl } from '../client'
import { getEmailTranslator } from '../i18n'
import type { ProUpsellEmailPayload } from '../types'
import { EmailButton } from './components/EmailButton'
import { RocketIcon, SparklesIcon } from './components/EmailIcons'
import { EmailLayout } from './components/EmailLayout'

export function ProUpsellEmail({
  username,
  name,
  email,
  proUrl,
  editorUrl,
  locale = 'en',
}: ProUpsellEmailPayload) {
  const t = getEmailTranslator(locale)
  const baseUrl = getAppBaseUrl()
  const displayName = name || username
  const targetProUrl = proUrl || `${baseUrl}/pro`
  const targetEditorUrl = editorUrl || `${baseUrl}/${encodeURIComponent(username)}`

  return (
    <EmailLayout
      previewText={t(
        'email.pro_upsell.preview',
        'See who is viewing your GitHub profile README with GitAscii Pro.'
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
          {t('email.pro_upsell.badge', '[ GITASCII PRO · ONE-TIME PAYMENT ]')}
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
        {t('email.pro_upsell.headline', 'Stop guessing if anyone sees your README,')}{' '}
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
          'email.pro_upsell.intro',
          'Hi {displayName}, your dynamic GitHub profile is live! Upgrade once to GitAscii Pro to unlock analytics, multiple profile layouts, and automatic widget health alerts — no recurring subscription ever.',
          { displayName }
        )}
      </Text>

      <Section style={{ margin: '0 0 24px 0' }}>
        <div
          style={{
            backgroundColor: '#18181c',
            border: '1px solid #27272a',
            borderRadius: '4px',
            padding: '14px 16px',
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
                  {t('email.pro_upsell.feat1_title', '90-day Analytics & Health Monitoring')}
                </Text>
                <Text
                  style={{ margin: '0', fontSize: '12px', color: '#a1a1aa', lineHeight: '1.5' }}
                >
                  {t(
                    'email.pro_upsell.feat1_desc',
                    'Track profile badge traffic over time and get alerted immediately if a widget fails to render.'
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
            padding: '14px 16px',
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
                  {t('email.pro_upsell.feat2_title', 'Up to 10 Layouts + Hourly Auto-Refresh')}
                </Text>
                <Text
                  style={{ margin: '0', fontSize: '12px', color: '#a1a1aa', lineHeight: '1.5' }}
                >
                  {t(
                    'email.pro_upsell.feat2_desc',
                    'Switch between job-search, open-source, or event READMEs in one click — lifetime access with a 14-day refund guarantee.'
                  )}
                </Text>
              </td>
            </tr>
          </table>
        </div>
      </Section>

      <Section style={{ textAlign: 'center', margin: '28px 0 16px 0' }}>
        <EmailButton href={targetProUrl}>
          {t('email.pro_upsell.cta', 'Unlock Lifetime Pro →')}
        </EmailButton>
      </Section>

      <Section style={{ textAlign: 'center', margin: '0 0 20px 0' }}>
        <Link
          href={targetEditorUrl}
          style={{ fontSize: '12px', color: '#a1a1aa', textDecoration: 'underline' }}
        >
          {t('email.pro_upsell.editor_link', 'Or keep editing your free profile')}
        </Link>
      </Section>

      <Hr style={{ borderColor: '#27272a', margin: '20px 0' }} />
    </EmailLayout>
  )
}

ProUpsellEmail.PreviewProps = {
  username: 'octocat',
  name: 'Mona Lisa',
  email: 'octocat@github.com',
} satisfies ProUpsellEmailPayload

export default ProUpsellEmail
