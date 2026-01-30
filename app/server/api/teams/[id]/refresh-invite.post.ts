import { Team } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'
import { generateSecureCode } from '~/server/utils/secureRandom'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id')

  const team = await Team.findById(id)

  if (!team) {
    throw createError({
      statusCode: 404,
      message: '团队不存在'
    })
  }

  // 权限检查：只有 owner 可以刷新邀请码
  const isOwner = team.members.some(
    (m: any) => m.userId.toString() === user.id && m.role === 'owner'
  )

  if (!isOwner) {
    throw createError({
      statusCode: 403,
      message: '只有团队拥有者可以刷新邀请码'
    })
  }

  // 生成新邀请码: 6位
  const inviteCode = generateSecureCode(6)
  // 设置新过期时间: 24小时后
  const inviteCodeExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000)

  // 更新团队
  await Team.findByIdAndUpdate(id, {
    inviteCode,
    inviteCodeExpiresAt
  })

  return {
    inviteCode,
    inviteCodeExpiresAt
  }
})
