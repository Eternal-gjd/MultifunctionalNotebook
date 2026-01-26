import bcrypt from 'bcryptjs'
import { User } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'
import { generateRecoveryCode } from '~/server/utils/secureRandom'

// 设置主密码
export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)

  const { masterPassword, confirmPassword } = body

  if (!masterPassword || !confirmPassword) {
    throw createError({
      statusCode: 400,
      message: '请输入主密码和确认密码'
    })
  }

  if (masterPassword !== confirmPassword) {
    throw createError({
      statusCode: 400,
      message: '两次输入的密码不一致'
    })
  }

  if (masterPassword.length < 8) {
    throw createError({
      statusCode: 400,
      message: '主密码长度至少8位'
    })
  }

  const dbUser = await User.findById(user.id)

  if (!dbUser) {
    throw createError({
      statusCode: 404,
      message: '用户不存在'
    })
  }

  if (dbUser.masterPasswordHash) {
    throw createError({
      statusCode: 400,
      message: '主密码已设置，如需重置请使用恢复码'
    })
  }

  // 生成16字符恢复码 (使用加密安全的随机数)
  const { code: recoveryCode, formatted: formattedRecoveryCode } = generateRecoveryCode()

  // 生成 salt 并哈希主密码
  const salt = await bcrypt.genSalt(12)
  const masterPasswordHash = await bcrypt.hash(masterPassword, salt)

  // 哈希恢复码
  const recoveryCodeHash = await bcrypt.hash(recoveryCode, 12)

  // 更新用户
  await User.findByIdAndUpdate(user.id, {
    masterPasswordHash,
    masterPasswordSalt: salt,
    recoveryCodeHash,
    vaultUnlockedAt: new Date()
  })

  return {
    success: true,
    message: '主密码设置成功',
    recoveryCode: formattedRecoveryCode,
    warning: '请妥善保存恢复码，此码仅显示一次！'
  }
})
