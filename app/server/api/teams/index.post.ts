import mongoose from 'mongoose'
import { Team } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'
import { generateSecureCode } from '~/server/utils/secureRandom'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)

  if (!body.name) {
    throw createError({
      statusCode: 400,
      message: '请输入团队名称'
    })
  }

  // 检查用户是否已在团队中
  const existingTeam = await Team.findOne({
    members: {
      $elemMatch: { userId: user.id }
    }
  })
  if (existingTeam) {
    throw createError({
      statusCode: 400,
      message: '您已在团队中'
    })
  }

  // 生成6位邀请码
  const inviteCode = generateSecureCode(6)
  // 设置24小时过期时间
  const inviteCodeExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000)

  const team = await Team.create({
    name: body.name,
    inviteCode,
    inviteCodeExpiresAt,
    members: [
      {
        userId: new mongoose.Types.ObjectId(user.id),
        role: 'owner',
        joinedAt: new Date()
      }
    ]
  })

  return {
    id: team._id.toString(),
    name: team.name,
    inviteCode: team.inviteCode,
    inviteCodeExpiresAt: team.inviteCodeExpiresAt,
    members: team.members,
    modulePermissions: team.modulePermissions,
    createdAt: team.createdAt,
    updatedAt: team.updatedAt
  }
})
