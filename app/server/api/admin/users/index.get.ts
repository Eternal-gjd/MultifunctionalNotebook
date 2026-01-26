import { User } from '~/server/models'
import { requireAdmin } from '~/server/utils/auth'

// 获取所有用户列表（仅管理员）
export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const query = getQuery(event)
  const page = Number.parseInt(query.page as string) || 1
  const limit = Number.parseInt(query.limit as string) || 20
  const skip = (page - 1) * limit

  const [users, total] = await Promise.all([
    User.find()
      .select('-password -masterPasswordHash -masterPasswordSalt -recoveryCodeHash')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments()
  ])

  return {
    users: users.map((u) => ({
      id: u._id.toString(),
      email: u.email,
      name: u.name,
      role: u.role,
      isActive: u.isActive,
      createdAt: u.createdAt,
      updatedAt: u.updatedAt
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  }
})
