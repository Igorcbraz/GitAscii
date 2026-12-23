import { hasDbConfig } from '@/lib/db/client'
import {
  getProEmailLogsFromDb,
  getTestDigestCountFromDb,
  logSentEmailInDb,
  recordTestDigestSentInDb,
} from '@/lib/db/repositories/emailLogRepository'

import type { EmailStatus, ProEmailLogRecord } from '../types/emails'
import { REDIS_KEYS } from './analyticsStore'
import { getProRedisClient } from './redisClient'

export interface LogEmailParams {
  username: string
  recipientEmail: string
  templateName: string
  subject: string
  reason: string
  relatedWidget?: string | null
  relatedProfile?: string | null
  status?: EmailStatus
  errorMessage?: string | null
  messageId?: string | null
}

function classifyLegacyEmail(log: ProEmailLogRecord): ProEmailLogRecord {
  if (
    log.status === 'sent' &&
    (log.messageId?.startsWith('test-msg-') ||
      (log.templateName === 'WidgetErrorAlertEmail' && !log.messageId))
  ) {
    return { ...log, status: 'simulated' }
  }
  return log
}

export async function logSentEmail(params: LogEmailParams): Promise<void> {
  const username = params.username.toLowerCase().trim()
  const emailId = `eml_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
  const now = new Date().toISOString()
  const score = Date.now()

  const record: ProEmailLogRecord = {
    id: emailId,
    recipientEmail: params.recipientEmail,
    templateName: params.templateName,
    subject: params.subject,
    reason: params.reason,
    relatedWidget: params.relatedWidget || null,
    relatedProfile: params.relatedProfile || null,
    sentAt: now,
    status: params.status || 'sent',
    errorMessage: params.errorMessage || null,
    messageId: params.messageId || null,
  }

  await logSentEmailInDb(username, record)
  if (hasDbConfig()) return

  try {
    const redis = getProRedisClient()
    const itemKey = REDIS_KEYS.emailItem(username, emailId)
    const listKey = REDIS_KEYS.emailList(username)

    await redis.hset(itemKey, record as unknown as Record<string, any>)
    await redis.zadd(listKey, { score, member: emailId })

    await redis.expire(itemKey, 90 * 86400)
    await redis.expire(listKey, 90 * 86400)
  } catch (err) {
    console.warn('[EmailLogStore] Failed to cache sent email in Redis:', err)
  }
}

export async function getProEmailLogs(username: string): Promise<ProEmailLogRecord[]> {
  const redis = getProRedisClient()
  const u = username.toLowerCase().trim()
  const listKey = REDIS_KEYS.emailList(u)

  if (hasDbConfig()) {
    return (await getProEmailLogsFromDb(u, 50)).map(classifyLegacyEmail)
  }

  const emailIds = await redis.zrevrange<string[]>(listKey, 0, 50).catch(() => [])
  if (!emailIds || emailIds.length === 0) {
    try {
      const dbLogs = await getProEmailLogsFromDb(u, 50)
      if (dbLogs.length > 0) {
        const p = redis.pipeline()
        for (const log of dbLogs) {
          p.hset(REDIS_KEYS.emailItem(u, log.id), log as unknown as Record<string, any>)
          p.zadd(listKey, { score: new Date(log.sentAt).getTime(), member: log.id })
        }
        await p
          .exec()
          .catch((error) => console.warn('[EmailLogStore cache operation] Failed:', error))
        return dbLogs.map(classifyLegacyEmail)
      }
    } catch (dbErr) {
      console.warn('[EmailLogStore] PostgreSQL fallback error:', dbErr)
    }
    return []
  }

  const p = redis.pipeline()
  for (const id of emailIds) {
    p.hgetall(REDIS_KEYS.emailItem(u, id))
  }
  const results = await p.exec<any[]>().catch(() => [])

  const logs: ProEmailLogRecord[] = []
  for (const data of results) {
    if (data && data.id) {
      logs.push({
        id: data.id,
        recipientEmail: data.recipientEmail,
        templateName: data.templateName,
        subject: data.subject,
        reason: data.reason,
        relatedWidget: data.relatedWidget || null,
        relatedProfile: data.relatedProfile || null,
        sentAt: data.sentAt || new Date().toISOString(),
        status: (data.status as any) || 'sent',
        errorMessage: data.errorMessage || null,
        messageId: data.messageId || null,
      })
    }
  }

  return logs.map(classifyLegacyEmail)
}

export const MAX_TEST_DIGESTS = 3

export async function canSendTestDigest(username: string): Promise<boolean> {
  const u = username.toLowerCase().trim()

  if (hasDbConfig()) return (await getTestDigestCountFromDb(u)) < MAX_TEST_DIGESTS

  try {
    const redis = getProRedisClient()
    const count = Number((await redis.get(REDIS_KEYS.testDigestCooldown(u))) || 0)
    if (count >= MAX_TEST_DIGESTS) {
      return false
    }

    if (count === 0) {
      const dbCount = await getTestDigestCountFromDb(u)
      if (dbCount >= MAX_TEST_DIGESTS) {
        return false
      }
    }

    const logs = await getProEmailLogs(u)
    const digestCount = logs.filter(
      (l) =>
        l.templateName === 'ProDigestEmail' && (l.status === 'sent' || l.status === 'delivered')
    ).length
    return digestCount < MAX_TEST_DIGESTS
  } catch (err) {
    console.warn('[EmailLogStore] Error checking test digest eligibility:', err)
    return true
  }
}

export async function recordTestDigestSent(username: string): Promise<void> {
  const u = username.toLowerCase().trim()

  await recordTestDigestSentInDb(u)
  if (hasDbConfig()) return

  try {
    const redis = getProRedisClient()
    const key = REDIS_KEYS.testDigestCooldown(u)
    const current = Number((await redis.get(key)) || 0)
    await redis.set(key, String(current + 1), { ex: 90 * 86400 })
  } catch (err) {
    console.warn('[EmailLogStore] Error recording test digest cooldown in Redis:', err)
  }
}
