import { User } from '~/server/models'
import { requireAdmin } from '~/server/utils/auth'
import { logAction } from '~/server/utils/auditLog'

// 更新用户状态（启用/禁用）
export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  if (!id) {
    throw createError({
      statusCode: 400,
      message: '缺少用户ID'
    })
  }

  // 不能禁用自己
  if (id === admin.id) {
    throw createError({
      statusCode: 400,
      message: '不能修改自己的账户状态'
    })
  }

  const { isActive, role } = body

  const updateData: Record<string, unknown> = {}
  if (typeof isActive === 'boolean') {
    updateData.isActive = isActive
  }
  if (role && ['user', 'admin'].includes(role)) {
    updateData.role = role
  }

  const user = await User.findByIdAndUpdate(id, updateData, { new: true }).select(
    '-password -masterPasswordHash -masterPasswordSalt -recoveryCodeHash'
  )

  if (!user) {
    throw createError({
      statusCode: 404,
      message: '用户不存在'
    })
  }

  // 记录审计日志
  await logAction(event, admin.id, admin.email, 'user.update', 'user', id, { changes: updateData })

  return {
    success: true,
    user: {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    }
  }
})
