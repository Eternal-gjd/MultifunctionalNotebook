import bcrypt from 'bcryptjs'
import { User, Password } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'
import { generateRecoveryCode } from '~/server/utils/secureRandom'

// 使用恢复码重置主密码
export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)

  const { recoveryCode, newMasterPassword, confirmPassword } = body

  if (!recoveryCode || !newMasterPassword || !confirmPassword) {
    throw createError({
      statusCode: 400,
      message: '请填写所有必填字段'
    })
  }

  if (newMasterPassword !== confirmPassword) {
    throw createError({
      statusCode: 400,
      message: '两次输入的密码不一致'
    })
  }

  if (newMasterPassword.length < 8) {
    throw createError({
      statusCode: 400,
      message: '新主密码长度至少8位'
    })
  }

  const dbUser = await User.findById(user.id)

  if (!dbUser) {
    throw createError({
      statusCode: 404,
      message: '用户不存在'
    })
  }

  if (!dbUser.recoveryCodeHash) {
    throw createError({
      statusCode: 400,
      message: '未设置恢复码'
    })
  }

  // 验证恢复码 (移除格式化的连字符)
  const cleanRecoveryCode = recoveryCode.replace(/-/g, '').toUpperCase()
  const isValidRecovery = await bcrypt.compare(cleanRecoveryCode, dbUser.recoveryCodeHash)

  if (!isValidRecovery) {
    throw createError({
      statusCode: 401,
      message: '恢复码错误'
    })
  }

  // 警告：重置主密码会导致所有已存储的密码无法解密
  // 因为加密使用的是旧主密码派生的密钥
  // 这里我们删除所有旧密码数据
  await Password.deleteMany({ userId: user.id })

  // 生成新的恢复码 (使用加密安全的随机数)
  const { code: newRecoveryCode, formatted: formattedRecoveryCode } = generateRecoveryCode()

  // 生成新的 salt 并哈希新主密码
  const salt = await bcrypt.genSalt(12)
  const masterPasswordHash = await bcrypt.hash(newMasterPassword, salt)

  // 哈希新恢复码
  const recoveryCodeHash = await bcrypt.hash(newRecoveryCode, 12)

  // 更新用户
  await User.findByIdAndUpdate(user.id, {
    masterPasswordHash,
    masterPasswordSalt: salt,
    recoveryCodeHash,
    vaultUnlockedAt: new Date()
  })

  return {
    success: true,
    message: '主密码重置成功，所有旧密码数据已清除',
    recoveryCode: formattedRecoveryCode,
    warning: '请妥善保存新的恢复码，此码仅显示一次！旧的密码数据已被删除，因为无法用新密码解密。'
  }
})
