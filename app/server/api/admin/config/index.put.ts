import { SystemConfig } from '~/server/models/SystemConfig'
import { requireAdmin } from '~/server/utils/auth'
import { logAction } from '~/server/utils/auditLog'

// 更新系统配置
export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  const body = await readBody(event)

  const { key, value, description } = body

  if (!key) {
    throw createError({
      statusCode: 400,
      message: '缺少配置项 key'
    })
  }

  // 获取旧值用于日志记录
  const existingConfig = await SystemConfig.findOne({ key })
  const oldValue = existingConfig?.value

  const config = await SystemConfig.findOneAndUpdate(
    { key },
    {
      value,
      description: description || '',
      updatedBy: admin.email
    },
    { upsert: true, new: true }
  )

  // 记录审计日志
  await logAction(event, admin.id, admin.email, 'config.update', 'config', key, {
    oldValue,
    newValue: value
  })

  return {
    success: true,
    config: {
      key: config.key,
      value: config.value,
      description: config.description,
      updatedAt: config.updatedAt,
      updatedBy: config.updatedBy
    }
  }
})
