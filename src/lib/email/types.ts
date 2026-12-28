import type { AppLocale } from '@/i18n/locales'

export type EmailEventType =
  | 'welcome'
  | 'first_export'
  | 'reengagement'
  | 'app_disconnected'
  | 'star_thank_you'
  | 'request_star'
  | 'pro_welcome'
  | 'payment_failed'
  | 'subscription_cancelled'
  | 'widget_error_alert'
  | 'daily_digest'
  | 'checkout_abandoned'
  | 'onboarding_nudge'
  | 'pro_upsell'

export interface BaseEmailRecipient {
  email: string
  username: string
  name?: string
  locale?: AppLocale
}

export interface WelcomeEmailPayload extends BaseEmailRecipient {
  editorUrl?: string
  githubId?: number
}

export interface FirstExportEmailPayload extends BaseEmailRecipient {
  profileSlug?: string
  widgetCount?: number
  previewUrl?: string
  githubProfileUrl?: string
  editorUrl?: string
}

export interface ReengagementEmailPayload extends BaseEmailRecipient {
  inactiveDays?: number
  editorUrl?: string
  exploreUrl?: string
}

export interface AppDisconnectedEmailPayload extends BaseEmailRecipient {
  installUrl?: string
  repoName?: string
}

export interface StarThankYouEmailPayload extends BaseEmailRecipient {
  repoUrl?: string
  badgeSnippet?: string
}

export interface RequestStarEmailPayload extends BaseEmailRecipient {
  repoUrl?: string
  activeDays?: number
  editorUrl?: string
}

export interface ProWelcomeEmailPayload extends BaseEmailRecipient {
  dashboardUrl?: string
}

export interface PaymentFailedEmailPayload extends BaseEmailRecipient {
  billingUrl?: string
  amountDue?: string
}

export interface SubscriptionCancelledEmailPayload extends BaseEmailRecipient {
  feedbackUrl?: string
}

export interface WidgetErrorAlertEmailPayload extends BaseEmailRecipient {
  widgetName: string
  errorMessage: string
  profileSlug: string
  dashboardUrl?: string
}

export interface DailyDigestEmailPayload extends BaseEmailRecipient {
  totalViews: number
  uniqueVisitors: number
  topWidget?: string
  dashboardUrl?: string
  test?: boolean
}

export interface CheckoutAbandonedEmailPayload extends BaseEmailRecipient {
  proUrl?: string
}

export interface OnboardingNudgeEmailPayload extends BaseEmailRecipient {
  editorUrl?: string
  templatesUrl?: string
}

export interface ProUpsellEmailPayload extends BaseEmailRecipient {
  proUrl?: string
  editorUrl?: string
}

export interface SendEmailResult {
  success: boolean
  messageId?: string
  error?: string
  skipped?: boolean
  reason?: string
  rejected?: boolean
  subject?: string
}

export interface UnsubscribeTokenPayload {
  email: string
  username: string
  issuedAt: number
}

export interface EmailPreferences {
  email: string
  username: string
  marketingOptOut: boolean
  productUpdatesOptOut: boolean
  updatedAt: number
}
