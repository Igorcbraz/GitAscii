import crypto from 'crypto'
import { NextResponse } from 'next/server'

import { emailService } from '@/lib/email/service'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_TIMESTAMP_DRIFT_SECONDS = 5 * 60

function verifyResendSignature(params: {
  rawBody: string
  svixId: string | null
  svixTimestamp: string | null
  svixSignature: string | null
  secret: string
}): boolean {
  const { rawBody, svixId, svixTimestamp, svixSignature, secret } = params
  if (!svixId || !svixTimestamp || !svixSignature) return false

  const ts = Number(svixTimestamp)
  if (!Number.isFinite(ts)) return false
  const nowSeconds = Math.floor(Date.now() / 1000)
  if (Math.abs(nowSeconds - ts) > MAX_TIMESTAMP_DRIFT_SECONDS) return false

  const rawSecret = secret.startsWith('whsec_') ? secret.slice('whsec_'.length) : secret
  const key = Buffer.from(rawSecret, 'base64')
  const signedContent = `${svixId}.${svixTimestamp}.${rawBody}`
  const expected = crypto.createHmac('sha256', key).update(signedContent).digest('base64')
  const expectedBuf = Buffer.from(expected, 'utf8')

  const signatures = svixSignature.split(' ').filter(Boolean)
  for (const sig of signatures) {
    const [version, value] = sig.split(',', 2)
    if (version !== 'v1' || !value) continue
    const actualBuf = Buffer.from(value, 'utf8')
    if (actualBuf.length === expectedBuf.length && crypto.timingSafeEqual(actualBuf, expectedBuf)) {
      return true
    }
  }
  return false
}

interface ResendWebhookPayload {
  type?: string
  data?: {
    to?: string[] | string
    email?: string
  }
}

function normalizeAddress(raw: string): string | null {
  const angleMatch = raw.match(/<([^>]+)>/)
  const candidate = (angleMatch ? angleMatch[1] : raw).trim().toLowerCase()
  return candidate.includes('@') ? candidate : null
}

function extractRecipients(data?: ResendWebhookPayload['data']): string[] {
  if (!data) return []
  const list: string[] = []
  if (Array.isArray(data.to)) {
    for (const addr of data.to) {
      if (typeof addr === 'string') {
        const normalized = normalizeAddress(addr)
        if (normalized) list.push(normalized)
      }
    }
  } else if (typeof data.to === 'string') {
    const normalized = normalizeAddress(data.to)
    if (normalized) list.push(normalized)
  }
  if (typeof data.email === 'string') {
    const normalized = normalizeAddress(data.email)
    if (normalized) list.push(normalized)
  }
  return [...new Set(list)]
}

/**
 * Resend webhook handler for delivery feedback (`email.bounced`, `email.complained`).
 * Automatically adds hard-bounced and complained recipients to `email_suppressions`
 * to protect gitascii.com sender reputation.
 */
export async function POST(request: Request) {
  const secret = process.env.RESEND_WEBHOOK_SECRET?.trim()
  if (!secret) {
    return NextResponse.json({ error: 'Resend webhook secret not configured' }, { status: 503 })
  }

  const rawBody = await request.text()
  const isValid = verifyResendSignature({
    rawBody,
    svixId: request.headers.get('svix-id'),
    svixTimestamp: request.headers.get('svix-timestamp'),
    svixSignature: request.headers.get('svix-signature'),
    secret,
  })

  if (!isValid) {
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 })
  }

  let payload: ResendWebhookPayload
  try {
    payload = JSON.parse(rawBody) as ResendWebhookPayload
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 })
  }

  const eventType = payload.type || ''
  if (eventType === 'email.bounced' || eventType === 'email.complained') {
    const recipients = extractRecipients(payload.data)
    await Promise.all(recipients.map((email) => emailService.unsubscribeFromDelivery(email, '')))
    return NextResponse.json({
      received: true,
      event: eventType,
      suppressed: recipients.length,
    })
  }

  return NextResponse.json({ received: true, event: eventType, suppressed: 0 })
}
