import { Note, Team, User } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const query = getQuery(event)
  const teamMode = query.teamMode === 'true'

  const category = query.category as string | undefined
  const search = query.search as string | undefined
  const favorite = query.favorite === 'true'

  const filter: any = { userId: user.id }
  let userMap: Record<string, string> = { [user.id]: user.name }
  let categoryFilter: any = { userId: user.id }

  if (teamMode) {
    const team = await (Team as any)
      .findOne({
        members: { $elemMatch: { userId: user.id } }
      })
      .lean()

    if (team && team.modulePermissions.includes('notes')) {
      const memberIds = team.members.map((m: any) => m.userId.toString())
      filter.userId = { $in: memberIds }
      categoryFilter = { userId: { $in: memberIds } }

      // 批量查询用户信息
      const users = await (User as any).find({ _id: { $in: memberIds } }, 'name').lean()

      userMap = (users as any[]).reduce((acc: any, u: any) => {
        acc[u._id.toString()] = u.name
        return acc
      }, {})
    }
  }

  if (category && category !== '全部') {
    filter.category = category
  }

  if (favorite) {
    filter.isFavorite = true
  }

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { content: { $regex: search, $options: 'i' } }
    ]
  }

  const notes = await (Note as any).find(filter).sort({ updatedAt: -1 }).lean()

  const categories = await (Note as any).distinct('category', categoryFilter)

  return {
    notes: notes.map((n) => ({
      id: n._id.toString(),
      title: n.title,
      content: n.content,
      category: n.category,
      tags: n.tags,
      isFavorite: n.isFavorite,
      createdAt: n.createdAt,
      updatedAt: n.updatedAt,
      ...(teamMode && {
        ownerId: (n as any).userId.toString(),
        ownerName: userMap[(n as any).userId.toString()] || '未知用户'
      })
    })),
    categories: ['全部', ...categories.filter(Boolean)]
  }
})
