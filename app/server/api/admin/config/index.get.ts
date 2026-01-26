import { SystemConfig } from '~/server/models/SystemConfig'
import { requireAdmin } from '~/server/utils/auth'

// 获取所有系统配置
export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const configs = await SystemConfig.find().sort({ key: 1 })

  return configs.map((config) => ({
    key: config.key,
    value: config.value,
    description: config.description,
    updatedAt: config.updatedAt,
    updatedBy: config.updatedBy
  }))
})
