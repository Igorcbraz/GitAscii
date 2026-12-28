import { Heading, Hr, Link, Section, Text } from '@react-email/components'
import React from 'react'

import { getAppBaseUrl } from '../client'
import { getEmailTranslator } from '../i18n'
import type { OnboardingNudgeEmailPayload } from '../types'
import { EmailButton } from './components/EmailButton'
import { LayersIcon, TerminalIcon } from './components/EmailIcons'
import { EmailLayout } from './components/EmailLayout'

export function OnboardingNudgeEmail({
  username,
  name,
  email,
  editorUrl,
  templatesUrl,
  locale = 'en',
}: OnboardingNudgeEmailPayload) {
  const t = getEmailTranslator(locale)
  const baseUrl = getAppBaseUrl()
  const displayName = name || username
  const targetEditorUrl = editorUrl || `${baseUrl}/${encodeURIComponent(username)}`
  const targetTemplatesUrl = templatesUrl || `${baseUrl}/templates`

  return (
    <EmailLayout
      previewText={t(
        'email.onboarding_nudge.preview',
        'Your GitHub profile README for @{username} is one click away.',
        { username }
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
          {t('email.onboarding_nudge.badge', '[ QUICK START · 60 SECONDS ]')}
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
        {t('email.onboarding_nudge.headline', 'Finish your GitHub README,')}{' '}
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
          'email.onboarding_nudge.intro',
          'Hi {displayName}, your GitAscii studio is ready, but you have not published your GitHub profile README yet. Pick a preset template and publish directly to {username}/{username} in under a minute.',
          { displayName, username }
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
              <td style={{ verticalAlign: 'top', width: '32px', paddingTop: '2px' }}>
                <TerminalIcon size={16} color="#c5ff4a" />
              </td>
              <td>
                <div style={{ fontSize: '13px', fontWeight: '600', color: '#ffffff' }}>
                  {t('email.onboarding_nudge.step1_title', '1. Pick a ready-made template')}
                </div>
                <div style={{ fontSize: '12px', color: '#a1a1aa', lineHeight: '1.5' }}>
                  {t(
                    'email.onboarding_nudge.step1_desc',
                    'Choose from 22+ developer layouts with live stats, languages, and ASCII art already configured.'
                  )}
                </div>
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
              <td style={{ verticalAlign: 'top', width: '32px', paddingTop: '2px' }}>
                <LayersIcon size={16} color="#c5ff4a" />
              </td>
              <td>
                <div style={{ fontSize: '13px', fontWeight: '600', color: '#ffffff' }}>
                  {t('email.onboarding_nudge.step2_title', '2. Publish with auto-updating SVGs')}
                </div>
                <div style={{ fontSize: '12px', color: '#a1a1aa', lineHeight: '1.5' }}>
                  {t(
                    'email.onboarding_nudge.step2_desc',
                    'GitHub Actions keeps your dark & light mode profile cards fresh automatically.'
                  )}
                </div>
              </td>
            </tr>
          </table>
        </div>
      </Section>

      <Section style={{ textAlign: 'center', margin: '28px 0 16px 0' }}>
        <EmailButton href={targetEditorUrl}>
          {t('email.onboarding_nudge.cta', 'Open Studio for @{username} →', { username })}
        </EmailButton>
      </Section>

      <Section style={{ textAlign: 'center', margin: '0 0 20px 0' }}>
        <Link
          href={targetTemplatesUrl}
          style={{ fontSize: '12px', color: '#a1a1aa', textDecoration: 'underline' }}
        >
          {t('email.onboarding_nudge.templates_link', 'Browse all templates first')}
        </Link>
      </Section>

      <Hr style={{ borderColor: '#27272a', margin: '20px 0' }} />
    </EmailLayout>
  )
}

OnboardingNudgeEmail.PreviewProps = {
  username: 'octocat',
  name: 'Mona Lisa',
  email: 'octocat@github.com',
} satisfies OnboardingNudgeEmailPayload

export default OnboardingNudgeEmail
