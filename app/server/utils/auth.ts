import { getServerSession } from '#auth'
import type { H3Event } from 'h3'

export interface SessionUser {
  id: string
  email: string
  name: string
  role: 'user' | 'admin'
}

export async function requireAuth(event: H3Event): Promise<SessionUser> {
  const session = await getServerSession(event)

  if (!session?.user) {
    throw createError({
      statusCode: 401,
      message: '请先登录'
    })
  }

  const user = session.user as SessionUser

  if (!user.id) {
    throw createError({
      statusCode: 401,
      message: '会话无效，请重新登录'
    })
  }

  return user
}

export async function requireAdmin(event: H3Event): Promise<SessionUser> {
  const user = await requireAuth(event)

  if (user.role !== 'admin') {
    throw createError({
      statusCode: 403,
      message: '需要管理员权限'
    })
  }

  return user
}
