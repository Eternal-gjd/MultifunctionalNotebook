import { User } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

// 获取密码保险箱状态
export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)

  const dbUser = await User.findById(user.id).select('masterPasswordHash vaultUnlockedAt')

  if (!dbUser) {
    throw createError({
      statusCode: 404,
      message: '用户不存在'
    })
  }

  const hasMasterPassword = !!dbUser.masterPasswordHash
  const vaultUnlockedAt = dbUser.vaultUnlockedAt

  // 检查是否已过期 (5分钟)
  let isUnlocked = false
  if (vaultUnlockedAt) {
    const unlockTime = new Date(vaultUnlockedAt).getTime()
    const now = Date.now()
    const fiveMinutes = 5 * 60 * 1000
    isUnlocked = now - unlockTime < fiveMinutes
  }

  return {
    hasMasterPassword,
    isUnlocked,
    unlockedAt: vaultUnlockedAt?.toISOString() || null
  }
})
