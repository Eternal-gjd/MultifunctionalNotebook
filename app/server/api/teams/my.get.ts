import { Team, User } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)

  // 查询用户所属团队
  const team = await (Team as any)
    .findOne({
      members: { $elemMatch: { userId: user.id } }
    })
    .lean()

  if (!team) {
    return null
  }

  // 获取所有成员的 userId 列表
  const memberIds = team.members.map((m: any) => m.userId)

  // 批量查询用户信息
  const users = await (User as any).find({ _id: { $in: memberIds } }, 'name email').lean()

  // 构建 userId -> { name, email } 映射
  const userMap = (users as any[]).reduce((acc: any, u: any) => {
    acc[u._id.toString()] = {
      name: u.name,
      email: u.email
    }
    return acc
  }, {})

  // 在返回的 members 中添加 userName 和 userEmail 字段
  const members = team.members.map((m: any) => {
    const userIdStr = m.userId.toString()
    const userInfo = userMap[userIdStr]
    return {
      userId: userIdStr,
      role: m.role,
      joinedAt: m.joinedAt,
      userName: userInfo?.name || '未知用户',
      userEmail: userInfo?.email || ''
    }
  })

  return {
    id: (team as any)._id.toString(),
    name: team.name,
    inviteCode: team.inviteCode,
    inviteCodeExpiresAt: team.inviteCodeExpiresAt,
    members,
    modulePermissions: team.modulePermissions,
    createdAt: team.createdAt,
    updatedAt: team.updatedAt
  }
})
