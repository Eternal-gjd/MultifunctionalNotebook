import { Account } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

// 创建账户
export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)

  const { name, type, balance, currency, color, icon } = body

  if (!name) {
    throw createError({
      statusCode: 400,
      message: '请输入账户名称'
    })
  }

  const account = await Account.create({
    userId: user.id,
    name,
    type: type || 'cash',
    balance: balance || 0,
    currency: currency || 'CNY',
    color: color || '#3b82f6',
    icon: icon || '',
    isActive: true
  })

  return {
    success: true,
    account: {
      id: account._id.toString(),
      name: account.name,
      type: account.type,
      balance: account.balance,
      currency: account.currency,
      color: account.color,
      icon: account.icon,
      isActive: account.isActive,
      createdAt: account.createdAt,
      updatedAt: account.updatedAt
    }
  }
})
