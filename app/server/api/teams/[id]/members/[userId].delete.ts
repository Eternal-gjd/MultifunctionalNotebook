import { Team } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const teamId = getRouterParam(event, 'id')
  const targetUserId = getRouterParam(event, 'userId')

  // 检查不能移除自己
  if (targetUserId === user.id) {
    throw createError({
      statusCode: 400,
      message: '不能移除自己'
    })
  }

  const team = await Team.findById(teamId)

  if (!team) {
    throw createError({
      statusCode: 404,
      message: '团队不存在'
    })
  }

  // 权限检查：只有 owner 可以移除成员
  const isOwner = team.members.some(
    (m: any) => m.userId.toString() === user.id && m.role === 'owner'
  )

  if (!isOwner) {
    throw createError({
      statusCode: 403,
      message: '只有团队创建者可以移除成员'
    })
  }

  // 使用 $pull 移除成员
  await Team.findByIdAndUpdate(
    teamId,
    { $pull: { members: { userId: targetUserId } } }
  )

  return { success: true }
})
