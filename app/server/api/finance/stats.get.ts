import mongoose from 'mongoose'
import { Transaction } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

// 获取财务统计数据
export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const query = getQuery(event)

  // Convert string user.id to ObjectId for aggregation pipelines
  const userObjectId = new mongoose.Types.ObjectId(user.id)

  const { year, month, startDate, endDate } = query

  let currentYear: number
  let currentMonth: number
  let startPeriod: Date
  let endPeriod: Date

  if (startDate && endDate) {
    startPeriod = new Date(startDate as string)
    endPeriod = new Date(endDate as string)
    currentYear = startPeriod.getFullYear()
    currentMonth = startPeriod.getMonth() + 1
  } else {
    currentYear = year ? Number.parseInt(year as string) : new Date().getFullYear()
    currentMonth = month ? Number.parseInt(month as string) : new Date().getMonth() + 1

    startPeriod = new Date(currentYear, currentMonth - 1, 1)
    endPeriod = new Date(currentYear, currentMonth, 0, 23, 59, 59, 999)
  }

  // Period Statistics (Monthly or Custom Range)
  const periodStats = await Transaction.aggregate([
    {
      $match: {
        userId: userObjectId,
        isTemplate: false,
        date: { $gte: startPeriod, $lte: endPeriod }
      }
    },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    }
  ])

  // Category Statistics
  const categoryStats = await Transaction.aggregate([
    {
      $match: {
        userId: userObjectId,
        isTemplate: false,
        date: { $gte: startPeriod, $lte: endPeriod }
      }
    },
    {
      $group: {
        _id: { type: '$type', category: '$category' },
        total: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    },
    {
      $sort: { total: -1 }
    }
  ])

  // Trend (Annual based on start year)
  const startOfYear = new Date(currentYear, 0, 1)
  const endOfYear = new Date(currentYear, 11, 31, 23, 59, 59, 999)

  const monthlyTrend = await Transaction.aggregate([
    {
      $match: {
        userId: userObjectId,
        isTemplate: false,
        date: { $gte: startOfYear, $lte: endOfYear }
      }
    },
    {
      $group: {
        _id: {
          month: { $month: '$date' },
          type: '$type'
        },
        total: { $sum: '$amount' }
      }
    },
    {
      $sort: { '_id.month': 1 }
    }
  ])

  // Process Data
  const periodIncome = periodStats.find((s) => s._id === 'income')?.total || 0
  const periodExpense = periodStats.find((s) => s._id === 'expense')?.total || 0

  const incomeCategories = categoryStats
    .filter((s) => s._id.type === 'income')
    .map((s) => ({
      category: s._id.category,
      total: s.total,
      count: s.count
    }))

  const expenseCategories = categoryStats
    .filter((s) => s._id.type === 'expense')
    .map((s) => ({
      category: s._id.category,
      total: s.total,
      count: s.count
    }))

  // Build trend data
  const trendData = Array.from({ length: 12 }, (_, i) => {
    const month = i + 1
    const incomeData = monthlyTrend.find((t) => t._id.month === month && t._id.type === 'income')
    const expenseData = monthlyTrend.find((t) => t._id.month === month && t._id.type === 'expense')
    return {
      month,
      income: incomeData?.total || 0,
      expense: expenseData?.total || 0
    }
  })

  return {
    year: currentYear,
    month: currentMonth,
    monthly: {
      income: periodIncome,
      expense: periodExpense,
      balance: periodIncome - periodExpense
    },
    categories: {
      income: incomeCategories,
      expense: expenseCategories
    },
    trend: trendData
  }
})
