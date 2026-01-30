import mongoose from 'mongoose'
import { Transaction } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

// 获取交易记录列表
export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const userObjectId = new mongoose.Types.ObjectId(user.id)
  const query = getQuery(event)

  const {
    type,
    category,
    account,
    startDate,
    endDate,
    isTemplate,
    sortBy,
    page = '1',
    limit = '50'
  } = query

  const filter: Record<string, unknown> = { userId: user.id }

  if (type && type !== 'all') {
    filter.type = type
  }

  if (category) {
    filter.category = category
  }

  if (account) {
    filter.account = account
  }

  if (isTemplate === 'true') {
    filter.isTemplate = true
  } else {
    filter.isTemplate = false
  }

  if (startDate || endDate) {
    filter.date = {}
    if (startDate) {
      ;(filter.date as Record<string, Date>).$gte = new Date(startDate as string)
    }
    if (endDate) {
      ;(filter.date as Record<string, Date>).$lte = new Date(endDate as string)
    }
  }

  const pageNum = Number.parseInt(page as string) || 1
  const limitNum = Number.parseInt(limit as string) || 50
  const skip = (pageNum - 1) * limitNum

  // 确定排序方式
  let sortCriteria: Record<string, 1 | -1> = { date: -1, createdAt: -1 }
  if (isTemplate === 'true' && sortBy === 'useCount') {
    sortCriteria = { useCount: -1 }
  }

  const [transactions, total] = await Promise.all([
    Transaction.find(filter).sort(sortCriteria).skip(skip).limit(limitNum).lean(),
    Transaction.countDocuments(filter)
  ])

  // 获取统计数据
  const stats = await Transaction.aggregate([
    { $match: { userId: userObjectId, isTemplate: false } },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' }
      }
    }
  ])

  const income = stats.find((s) => s._id === 'income')?.total || 0
  const expense = stats.find((s) => s._id === 'expense')?.total || 0

  return {
    transactions: transactions.map((t) => ({
      id: t._id.toString(),
      type: t.type,
      amount: t.amount,
      category: t.category,
      account: t.account,
      description: t.description,
      tags: t.tags,
      date: t.date,
      isTemplate: t.isTemplate,
      templateName: t.templateName,
      templateFolder: t.templateFolder,
      createdAt: t.createdAt,
      updatedAt: t.updatedAt
    })),
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum)
    },
    stats: {
      income,
      expense,
      balance: income - expense
    }
  }
})
