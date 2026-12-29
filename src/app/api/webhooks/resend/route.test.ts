import crypto from 'crypto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  unsubscribeFromDelivery: vi.fn(),
}))

vi.mock('@/lib/email/service', () => ({
  emailService: {
    unsubscribeFromDelivery: mocks.unsubscribeFromDelivery,
  },
}))

function signSvix(rawBody: string, secret: string, id = 'msg_123', ts?: number) {
  const timestamp = String(ts ?? Math.floor(Date.now() / 1000))
  const key = Buffer.from(secret.replace(/^whsec_/, ''), 'base64')
  const sig = crypto
    .createHmac('sha256', key)
    .update(`${id}.${timestamp}.${rawBody}`)
    .digest('base64')
  return {
    'svix-id': id,
    'svix-timestamp': timestamp,
    'svix-signature': `v1,${sig}`,
  }
}

describe('POST /api/webhooks/resend', () => {
  const secret = `whsec_${Buffer.from('test-resend-webhook-signing-secret').toString('base64')}`

  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubEnv('RESEND_WEBHOOK_SECRET', secret)
    mocks.unsubscribeFromDelivery.mockResolvedValue(undefined)
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('rejects invalid signatures with 401', async () => {
    const { POST } = await import('./route')
    const res = await POST(
      new Request('https://gitascii.com/api/webhooks/resend', {
        method: 'POST',
        headers: {
          'svix-id': 'msg_1',
          'svix-timestamp': String(Math.floor(Date.now() / 1000)),
          'svix-signature': 'v1,invalid',
        },
        body: JSON.stringify({ type: 'email.bounced', data: { to: ['bad@example.com'] } }),
      })
    )
    expect(res.status).toBe(401)
    expect(mocks.unsubscribeFromDelivery).not.toHaveBeenCalled()
  })

  it('suppresses bounced and complained recipients on valid signature', async () => {
    const { POST } = await import('./route')
    const body = JSON.stringify({
      type: 'email.bounced',
      data: { to: ['Bounced User <bounced@example.com>', 'Bounced@Example.com'] },
    })
    const res = await POST(
      new Request('https://gitascii.com/api/webhooks/resend', {
        method: 'POST',
        headers: signSvix(body, secret),
        body,
      })
    )
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.suppressed).toBe(1)
    expect(mocks.unsubscribeFromDelivery).toHaveBeenCalledWith('bounced@example.com', '')
  })

  it('ignores non-suppression events like email.delivered', async () => {
    const { POST } = await import('./route')
    const body = JSON.stringify({
      type: 'email.delivered',
      data: { to: ['ok@example.com'] },
    })
    const res = await POST(
      new Request('https://gitascii.com/api/webhooks/resend', {
        method: 'POST',
        headers: signSvix(body, secret),
        body,
      })
    )
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.suppressed).toBe(0)
    expect(mocks.unsubscribeFromDelivery).not.toHaveBeenCalled()
  })
})
