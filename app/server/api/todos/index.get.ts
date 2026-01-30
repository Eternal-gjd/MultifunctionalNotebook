import mongoose from 'mongoose'
import { Todo, Team, User } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const query = getQuery(event)
  const teamMode = query.teamMode === 'true'

  const category = query.category as string | undefined
  const status = query.status as string | undefined
  const priority = query.priority as string | undefined
  const search = query.search as string | undefined

  const filter: any = { userId: user.id }
  let userMap: Record<string, string> = { [user.id]: user.name }

  if (teamMode) {
    const team = await (Team as any)
      .findOne({
        members: { $elemMatch: { userId: user.id } }
      })
      .lean()

    if (team && team.modulePermissions.includes('todos')) {
      const memberIds = team.members.map((m: any) => m.userId.toString())
      filter.userId = { $in: memberIds }

      const memberObjectIds = memberIds.map((id: string) => new mongoose.Types.ObjectId(id))

      // 批量查询用户信息
      const users = await (User as any).find({ _id: { $in: memberObjectIds } }, 'name').lean()

      userMap = (users as any[]).reduce((acc: any, u: any) => {
        acc[u._id.toString()] = u.name
        return acc
      }, {})
    }
  }

  if (category && category !== '全部') {
    filter.category = category
  }

  if (status && status !== '全部') {
    filter.status = status
  }

  if (priority && priority !== '全部') {
    filter.priority = priority
  }

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ]
  }

  const todos = await (Todo as any)
    .find(filter)
    .sort({ status: 1, priority: -1, dueDate: 1, createdAt: -1 })
    .lean()

  const categories = await (Todo as any).distinct('category', { userId: filter.userId })

  return {
    todos: todos.map((t: any) => ({
      id: t._id.toString(),
      title: t.title,
      description: t.description,
      category: t.category,
      status: t.status,
      priority: t.priority,
      dueDate: t.dueDate,
      completedAt: t.completedAt,
      createdAt: t.createdAt,
      updatedAt: t.updatedAt,
      ...(teamMode && {
        ownerId: t.userId.toString(),
        ownerName: userMap[t.userId.toString()] || '未知用户'
      })
    })),
    categories: ['全部', ...categories.filter(Boolean)]
  }
})
