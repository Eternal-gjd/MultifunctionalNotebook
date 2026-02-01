import mongoose from 'mongoose'
import { Transaction, Team, User } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

// 获取财务统计数据
export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const query = getQuery(event)

  // Convert string user.id to ObjectId for aggregation pipelines
  const userObjectId = new mongoose.Types.ObjectId(user.id)

  const { year, month, startDate, endDate, teamMode, filterByUserId, groupByMember } = query

  // 处理团队模式：获取要统计的用户ID列表
  let userMatch: any = userObjectId
  let memberInfoMap: Map<string, { name: string; email: string }> = new Map()
  let isTeamMode = false

  if (teamMode === 'true') {
    const team = await (Team as any)
      .findOne({
        members: { $elemMatch: { userId: user.id } }
      })
      .lean()

    if (team && team.modulePermissions.includes('finance')) {
      isTeamMode = true
      const memberIds = team.members.map((m: any) => m.userId.toString())

      // 获取成员信息（用于按成员分组时显示名称）
      if (groupByMember === 'true') {
        const memberObjectIds = memberIds.map((id: string) => new mongoose.Types.ObjectId(id))
        const users = await (User as any).find({ _id: { $in: memberObjectIds } }).lean()
        users.forEach((u: any) => {
          memberInfoMap.set(u._id.toString(), { name: u.name || u.email, email: u.email })
        })
      }

      // 支持按特定成员筛选
      if (filterByUserId) {
        // ObjectId 格式验证
        if (!mongoose.Types.ObjectId.isValid(filterByUserId as string)) {
          throw createError({
            statusCode: 400,
            message: '无效的用户 ID 格式'
          })
        }
        // 安全验证: 确保 filterByUserId 是团队成员
        if (!memberIds.includes(filterByUserId as string)) {
          throw createError({
            statusCode: 403,
            message: '无权查看该用户的数据'
          })
        }
        userMatch = new mongoose.Types.ObjectId(filterByUserId as string)
      } else {
        const memberObjectIds = memberIds.map((id: string) => new mongoose.Types.ObjectId(id))
        userMatch = { $in: memberObjectIds }
      }
    }
  }

  let currentYear: number
  let currentMonth: number
  let startPeriod: Date
  let endPeriod: Date

  if (startDate && endDate) {
    startPeriod = new Date(startDate as string)
    endPeriod = new Date(endDate as string)
    currentYear = startPeriod.getFullYear()
    currentMonth = startPeriod.getMonth() + 1
  } else if (year && !month) {
    // 只传了 year，没传 month：统计全年数据
    currentYear = Number.parseInt(year as string)
    currentMonth = 0 // 0 表示全年
    startPeriod = new Date(currentYear, 0, 1)
    endPeriod = new Date(currentYear, 11, 31, 23, 59, 59, 999)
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
        userId: userMatch,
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
        userId: userMatch,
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
        userId: userMatch,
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

  // 按成员分组的统计数据（仅团队模式下可用）
  let memberStats: any = null
  let memberTrend: any = null

  if (isTeamMode && groupByMember === 'true') {
    // 按成员统计收支（用于饼图）
    const memberPeriodStats = await Transaction.aggregate([
      {
        $match: {
          userId: userMatch,
          isTemplate: false,
          date: { $gte: startPeriod, $lte: endPeriod }
        }
      },
      {
        $group: {
          _id: { userId: '$userId', type: '$type' },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { total: -1 }
      }
    ])

    // 处理成员统计数据
    const incomeByMember = memberPeriodStats
      .filter((s) => s._id.type === 'income')
      .map((s) => {
        const memberId = s._id.userId.toString()
        const memberInfo = memberInfoMap.get(memberId) || { name: '未知用户', email: '' }
        return {
          memberId,
          memberName: memberInfo.name,
          total: s.total,
          count: s.count
        }
      })

    const expenseByMember = memberPeriodStats
      .filter((s) => s._id.type === 'expense')
      .map((s) => {
        const memberId = s._id.userId.toString()
        const memberInfo = memberInfoMap.get(memberId) || { name: '未知用户', email: '' }
        return {
          memberId,
          memberName: memberInfo.name,
          total: s.total,
          count: s.count
        }
      })

    memberStats = {
      income: incomeByMember,
      expense: expenseByMember
    }

    // 按成员的月度趋势（用于趋势图）
    const memberMonthlyTrend = await Transaction.aggregate([
      {
        $match: {
          userId: userMatch,
          isTemplate: false,
          date: { $gte: startOfYear, $lte: endOfYear }
        }
      },
      {
        $group: {
          _id: {
            userId: '$userId',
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

    // 构建按成员的趋势数据
    const memberTrendMap: Map<string, any[]> = new Map()

    memberMonthlyTrend.forEach((item) => {
      const memberId = item._id.userId.toString()
      if (!memberTrendMap.has(memberId)) {
        const memberInfo = memberInfoMap.get(memberId) || { name: '未知用户', email: '' }
        memberTrendMap.set(memberId, Array.from({ length: 12 }, (_, i) => ({
          month: i + 1,
          income: 0,
          expense: 0,
          memberId,
          memberName: memberInfo.name
        })))
      }
      const trend = memberTrendMap.get(memberId)!
      const monthIndex = item._id.month - 1
      if (item._id.type === 'income') {
        trend[monthIndex].income = item.total
      } else {
        trend[monthIndex].expense = item.total
      }
    })

    memberTrend = Array.from(memberTrendMap.entries()).map(([memberId, data]) => ({
      memberId,
      memberName: memberInfoMap.get(memberId)?.name || '未知用户',
      data
    }))
  }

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
    trend: trendData,
    // 按成员分组的数据（仅团队模式下返回）
    memberStats,
    memberTrend
  }
})
