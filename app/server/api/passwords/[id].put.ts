import { Password, User } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

// 更新密码记录
export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  if (!id) {
    throw createError({
      statusCode: 400,
      message: '缺少密码ID'
    })
  }

  const { encryptedData, iv, salt, category } = body

  if (!encryptedData || !iv || !salt) {
    throw createError({
      statusCode: 400,
      message: '缺少必要的加密数据'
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

  // 确保用户只能更新自己的密码
  const password = await Password.findOneAndUpdate(
    { _id: id, userId: user.id },
    {
      encryptedData,
      iv,
      salt,
      category: category || '默认'
    },
    { new: true }
  )

  if (!password) {
    throw createError({
      statusCode: 404,
      message: '密码记录不存在'
    })
  }

  return {
    success: true,
    password: {
      id: password._id.toString(),
      encryptedData: password.encryptedData,
      iv: password.iv,
      salt: password.salt,
      category: password.category,
      createdAt: password.createdAt,
      updatedAt: password.updatedAt
    }
  }
})
