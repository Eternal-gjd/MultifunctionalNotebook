import { Account } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

// 获取账户列表
export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)

  const accounts = await Account.find({ userId: user.id }).sort({ createdAt: -1 }).lean()

  return {
    accounts: accounts.map((a) => ({
      id: a._id.toString(),
      name: a.name,
      type: a.type,
      balance: a.balance,
      currency: a.currency,
      color: a.color,
      icon: a.icon,
      isActive: a.isActive,
      createdAt: a.createdAt,
      updatedAt: a.updatedAt
    }))
  }
})
