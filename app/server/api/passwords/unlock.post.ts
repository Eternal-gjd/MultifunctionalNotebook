import bcrypt from 'bcryptjs'
import { User } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

// 解锁密码保险箱
export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)

  const { masterPassword } = body

  if (!masterPassword) {
    throw createError({
      statusCode: 400,
      message: '请输入主密码'
    })
  }

  const dbUser = await User.findById(user.id)

  if (!dbUser) {
    throw createError({
      statusCode: 404,
      message: '用户不存在'
    })
  }

  if (!dbUser.masterPasswordHash) {
    throw createError({
      statusCode: 400,
      message: '请先设置主密码'
    })
  }

  const isValid = await bcrypt.compare(masterPassword, dbUser.masterPasswordHash)

  if (!isValid) {
    throw createError({
      statusCode: 401,
      message: '主密码错误'
    })
  }

  // 更新解锁时间
  await User.findByIdAndUpdate(user.id, {
    vaultUnlockedAt: new Date()
  })

  return {
    success: true,
    message: '解锁成功',
    unlockedAt: new Date().toISOString()
  }
})
