import { Password, User } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

// 删除密码记录
export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id')

  if (!id) {
    throw createError({
      statusCode: 400,
      message: '缺少密码ID'
    })
  }

  // 检查保险箱是否解锁
  const dbUser = await User.findById(user.id).select('vaultUnlockedAt')
  if (!dbUser?.vaultUnlockedAt) {
    throw createError({
      statusCode: 403,
      message: '请先解锁密码保险箱'
    })
  }

  const unlockTime = new Date(dbUser.vaultUnlockedAt).getTime()
  const now = Date.now()
  const fiveMinutes = 5 * 60 * 1000
  if (now - unlockTime >= fiveMinutes) {
    throw createError({
      statusCode: 403,
      message: '密码保险箱已锁定，请重新解锁'
    })
  }

  // 确保用户只能删除自己的密码
  const password = await Password.findOneAndDelete({ _id: id, userId: user.id })

  if (!password) {
    throw createError({
      statusCode: 404,
      message: '密码记录不存在'
    })
  }

  return {
    success: true,
    message: '删除成功'
  }
})
