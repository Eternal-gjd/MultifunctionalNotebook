import { Account } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

// 更新账户
export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  if (!id) {
    throw createError({
      statusCode: 400,
      message: '缺少账户ID'
    })
  }

  const { name, type, balance, currency, color, icon, isActive } = body

  const updateData: Record<string, unknown> = {}
  if (name) updateData.name = name
  if (type) updateData.type = type
  if (balance !== undefined) updateData.balance = balance
  if (currency) updateData.currency = currency
  if (color) updateData.color = color
  if (icon !== undefined) updateData.icon = icon
  if (typeof isActive === 'boolean') updateData.isActive = isActive

  const account = await Account.findOneAndUpdate({ _id: id, userId: user.id }, updateData, {
    new: true
  })

  if (!account) {
    throw createError({
      statusCode: 404,
      message: '账户不存在'
    })
  }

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
