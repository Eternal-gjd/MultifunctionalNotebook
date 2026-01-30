import { Team } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id')

  const team = await Team.findOne({ _id: id })

  if (!team) {
    throw createError({
      statusCode: 404,
      message: '团队不存在'
    })
  }

  // 权限检查：只有 owner 可以解散团队
  const isOwner = team.members.some(
    (m: any) => m.userId.toString() === user.id && m.role === 'owner'
  )

  if (!isOwner) {
    throw createError({
      statusCode: 403,
      message: '只有团队创建者可以解散团队'
    })
  }

  await Team.findOneAndDelete({ _id: id })

  return { success: true }
})
