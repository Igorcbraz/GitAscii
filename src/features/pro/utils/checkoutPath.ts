const CHECKOUT_PATHS = new Set([
  '/pro',
  '/pro/analytics',
  '/pro/emails',
  '/pro/errors',
  '/pro/health',
  '/pro/profiles',
  '/pro/reports',
])

export function checkoutPath(value: unknown): string {
  return typeof value === 'string' && CHECKOUT_PATHS.has(value) ? value : '/pro'
}
