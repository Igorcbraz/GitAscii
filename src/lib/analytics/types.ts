export type PlanType = 'free' | 'pro' | 'enterprise'

export interface UserProperties {
  language?: string
  country?: string
  theme?: 'light' | 'dark' | 'system'
  plan?: PlanType
  templates_created?: number
  widgets_used?: number
  userId?: string
}

export interface ConsentState {
  analytics_storage: 'granted' | 'denied'
  ad_storage: 'granted' | 'denied'
  ad_user_data: 'granted' | 'denied'
  ad_personalization: 'granted' | 'denied'
}

export interface ErrorPayload {
  message: string
  stack?: string
  endpoint?: string
  statusCode?: number
  widget?: string
  template?: string
  context?: string
}

export interface GenerateReadmeParams {
  template: string
  theme: string
  widgets_count: number
  generation_time_ms?: number
}

export interface PreviewTemplateParams {
  template: string
  category?: string
  source?: 'templates_gallery' | 'editor'
}

export interface TemplateSelectedParams {
  template: string
  category?: string
  source: 'templates_gallery' | 'editor' | 'onboarding'
}

export interface WidgetParams {
  widget_id: string
  category?: string
  total_widgets_used?: number
  source?: 'editor' | 'widgets_gallery'
}

export interface CopyParams {
  format: 'markdown' | 'svg'
  template: string
  widgets_count?: number
}

export interface DownloadParams {
  format: 'svg' | 'png'
  template: string
  theme?: string
}

export interface PublishProfileParams {
  widgets_count: number
  profile_type: 'default' | 'named'
  first_publication: boolean
}

export interface ShareProfileParams {
  platform: 'twitter' | 'linkedin' | 'whatsapp' | 'copy_link'
}

export interface OpenEditorParams {
  entryPoint: 'hero' | 'header' | 'templates_gallery' | 'direct'
}

export interface UsernameCheckedParams {
  exists: boolean
  responseTimeMs: number
}

export interface ApiRequestParams {
  endpoint: string
  method: string
}

export interface ApiSuccessParams {
  endpoint: string
  method: string
  responseTimeMs: number
}

export interface ApiErrorParams {
  endpoint: string
  method: string
  statusCode: number
  errorMessage: string
}

export interface AuthParams {
  method: 'github' | 'google' | 'email'
  userId?: string
}

export interface AutomaticEventParams {
  durationSeconds?: number
  interactionType?: string
  reason?: string
}

export interface AnalyticsEvents {
  cta_clicked: { location: string; destination: string }
  view_item: {
    currency?: string
    value?: number
    items: { item_id: string; item_name: string; price?: number; quantity: number }[]
  }
  begin_checkout: {
    currency?: string
    value?: number
    items: { item_id: string; item_name: string; price?: number; quantity: number }[]
  }
  checkout_opened: { checkout_provider: 'stripe' | 'external'; entry_point: string }
  checkout_cancelled: { checkout_provider: 'stripe'; entry_point: string }
  checkout_feedback: {
    reason: 'price' | 'payment_method' | 'trust' | 'timing' | 'technical_issue' | 'other'
    checkout_provider: 'stripe'
  }
  checkout_error: { stage: 'create_session' | 'redirect'; status_code?: number }
  generate_readme: GenerateReadmeParams
  preview_template: PreviewTemplateParams
  preview_widget: { widget_id: string; source: 'widgets_gallery' }
  template_selected: TemplateSelectedParams
  widget_added: WidgetParams
  widget_removed: WidgetParams
  copy_markdown: CopyParams
  copy_svg: CopyParams
  download_svg: DownloadParams
  download_png: DownloadParams
  publish_profile: PublishProfileParams
  publish_started: { profile_type: 'default' | 'named'; first_publication: boolean }
  publish_failed: {
    reason: 'sign_in_required' | 'github_app_required' | 'profile_limit' | 'request_failed'
  }
  share_profile: ShareProfileParams
  open_editor: OpenEditorParams
  editor_opened: { source: 'hero' | 'templates_gallery' | 'widgets_gallery' | 'direct' }
  editor_load_failed: { reason: 'profile_not_found' | 'request_failed' }
  editor_recovery: { action: 'retry' | 'blank' | 'search' }
  username_checked: UsernameCheckedParams
  api_request: ApiRequestParams
  api_success: ApiSuccessParams
  api_error: ApiErrorParams
  login: AuthParams
  signup: AuthParams

  generate_failed: ErrorPayload
  widget_error: ErrorPayload
  markdown_error: ErrorPayload
  render_error: ErrorPayload

  first_interaction: { action: string }
  editor_time: { duration_seconds: number }
  abandoned_generation: { stepReached: string; reason?: string }

  web_vitals: {
    route_group?: string
    viewport_group?: 'small' | 'medium' | 'large'
    id: string
    name: 'CLS' | 'FCP' | 'FID' | 'LCP' | 'TTFB' | 'INP'
    value: number
    delta: number
    rating: 'good' | 'needs-improvement' | 'poor'
  }
}
