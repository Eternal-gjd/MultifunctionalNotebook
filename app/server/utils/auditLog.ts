import { AuditLog } from '~/server/models/AuditLog'
import type { H3Event } from 'h3'

export async function logAction(
  event: H3Event,
  userId: string,
  userEmail: string,
  action: string,
  target: string,
  targetId?: string,
  details?: any
) {
  const ip = getRequestIP(event) || 'unknown'
  await AuditLog.create({ userId, userEmail, action, target, targetId, details, ip })
}
