import mongoose from 'mongoose'
import { Team } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)
  const inviteCode = body.inviteCode

  if (!inviteCode) {
    throw createError({
      statusCode: 400,
      message: '请输入邀请码'
    })
  }

  // 1. 检查用户是否已在任何团队
  const existingTeam = await Team.findOne({ 'members.userId': user.id })
  if (existingTeam) {
    throw createError({
      statusCode: 400,
      message: '您已加入了一个团队，无法加入新团队'
    })
  }

  // 2. 查找团队并验证邀请码
  const team = await Team.findOne({ inviteCode })
  if (!team) {
    throw createError({
      statusCode: 404,
      message: '无效的邀请码'
    })
  }

  // 验证邀请码是否过期
  if (new Date() > team.inviteCodeExpiresAt) {
    throw createError({
      statusCode: 400,
      message: '邀请码已过期'
    })
  }

  // 3. 使用 $addToSet 原子地将用户添加到成员列表中（幂等操作）
  await Team.findOneAndUpdate(
    { _id: team._id },
    {
      $addToSet: {
        members: {
          userId: new mongoose.Types.ObjectId(user.id),
          role: 'member',
          joinedAt: new Date()
        }
      }
    }
  )

  return {
    success: true,
    team: {
      id: team._id.toString(),
      name: team.name
    }
  }
})
