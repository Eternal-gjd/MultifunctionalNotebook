import mongoose from 'mongoose'
import { Team } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)

  // 查询用户所属团队
  const team = await Team.findOne({
    members: { $elemMatch: { userId: user.id } }
  })

  if (!team) {
    throw createError({
      statusCode: 404,
      message: '您尚未加入任何团队'
    })
  }

  // 检查用户角色
  const member = team.members.find((m: any) => m.userId.toString() === user.id)
  
  if (member?.role === 'owner') {
    throw createError({
      statusCode: 400,
      message: '创建者不能退出团队，请解散团队'
    })
  }

  // 使用 $pull 移除成员
  await Team.findOneAndUpdate(
    { _id: team._id },
    { $pull: { members: { userId: user.id } } }
  )

  return { success: true }
})
