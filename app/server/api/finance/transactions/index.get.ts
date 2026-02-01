import mongoose from 'mongoose'
import { Transaction, Team, User, type ITransaction } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

// 获取交易记录列表
export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const userObjectId = new mongoose.Types.ObjectId(user.id)
  const query = getQuery(event)
  const teamMode = query.teamMode === 'true'
  const filterByUserId = query.filterByUserId as string | undefined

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

  const filter: any = { userId: user.id }
  let userMap: Record<string, string> = { [user.id]: user.name }
  let statsUserMatch: any = userObjectId

  if (teamMode) {
    const team = await (Team as any)
      .findOne({
        members: { $elemMatch: { userId: user.id } }
      })
      .lean()

    if (team && team.modulePermissions.includes('finance')) {
      const memberIds = team.members.map((m: any) => m.userId.toString())
      // 预先转换 ObjectId，避免重复转换
      const memberObjectIds = memberIds.map((id: string) => new mongoose.Types.ObjectId(id))

      // 支持按特定成员筛选
      if (filterByUserId) {
        // ObjectId 格式验证
        if (!mongoose.Types.ObjectId.isValid(filterByUserId)) {
          throw createError({
            statusCode: 400,
            message: '无效的用户 ID 格式'
          })
        }
        // 安全验证: 确保 filterByUserId 是团队成员
        if (!memberIds.includes(filterByUserId)) {
          throw createError({
            statusCode: 403,
            message: '无权查看该用户的数据'
          })
        }
        filter.userId = filterByUserId
        statsUserMatch = new mongoose.Types.ObjectId(filterByUserId)
      } else {
        filter.userId = { $in: memberIds }
        statsUserMatch = { $in: memberObjectIds }
      }

      // 批量查询用户信息（复用 memberObjectIds）
      const users = await (User as any).find({ _id: { $in: memberObjectIds } }, 'name').lean()

      userMap = (users as any[]).reduce((acc: any, u: any) => {
        acc[u._id.toString()] = u.name
        return acc
      }, {})
    }
  }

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

  const [rawData, total] = (await Promise.all([
    (Transaction as any).find(filter).sort(sortCriteria).skip(skip).limit(limitNum).lean(),
    (Transaction as any).countDocuments(filter)
  ])) as [any[], number]

  // 获取统计数据
  const stats = await Transaction.aggregate([
    { $match: { userId: statsUserMatch, isTemplate: false } },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' }
      }
    }
  ])

  const income = stats.find((s: any) => s._id === 'income')?.total || 0
  const expense = stats.find((s: any) => s._id === 'expense')?.total || 0

  return {
    transactions: rawData.map((t: any) => ({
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
      useCount: t.useCount,
      createdAt: t.createdAt,
      updatedAt: t.updatedAt,
      ...(teamMode && {
        ownerId: t.userId.toString(),
        ownerName: userMap[t.userId.toString()] || '未知用户'
      })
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
