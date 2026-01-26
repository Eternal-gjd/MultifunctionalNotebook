import { Password, User } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

// 获取所有密码记录
export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const query = getQuery(event)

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

  const category = query.category as string | undefined

  const filter: Record<string, unknown> = { userId: user.id }
  if (category && category !== '全部') {
    filter.category = category
  }

  const passwords = await Password.find(filter).sort({ updatedAt: -1 }).lean()

  // 获取所有分类
  const categories = await Password.distinct('category', { userId: user.id })

  return {
    passwords: passwords.map((p) => ({
      id: p._id.toString(),
      encryptedData: p.encryptedData,
      iv: p.iv,
      salt: p.salt,
      category: p.category,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt
    })),
    categories: ['全部', ...categories]
  }
})
