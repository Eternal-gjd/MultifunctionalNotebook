import mongoose from 'mongoose'
import { Bookmark, Team, User } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const query = getQuery(event)

  const category = query.category as string | undefined
  const search = query.search as string | undefined
  const teamMode = query.teamMode === 'true'
  const filterByUserId = query.filterByUserId as string | undefined

  const filter: any = { userId: user.id }
  let userMap: Record<string, string> = { [user.id]: user.name }

  if (teamMode) {
    const team = await (Team as any)
      .findOne({
        members: { $elemMatch: { userId: user.id } }
      })
      .lean()

    if (team && team.modulePermissions.includes('bookmarks')) {
      const memberIds = team.members.map((m: any) => m.userId.toString())
      filter.userId = { $in: memberIds }

      const memberObjectIds = memberIds.map((id: string) => new mongoose.Types.ObjectId(id))

      // 批量查询用户信息
      const users = await (User as any).find({ _id: { $in: memberObjectIds } }, 'name').lean()

      userMap = (users as any[]).reduce((acc: any, u: any) => {
        acc[u._id.toString()] = u.name
        return acc
      }, {})

      // 如果指定了筛选特定成员，验证该成员是否在团队中
      if (filterByUserId) {
        const isMemberInTeam = memberIds.includes(filterByUserId)
        if (isMemberInTeam) {
          filter.userId = filterByUserId
        } else {
          throw createError({ statusCode: 403, message: '该成员不在团队中' })
        }
      }
    }
  }

  if (category && category !== '全部') {
    filter.category = category
  }

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { url: { $regex: search, $options: 'i' } }
    ]
  }

  const bookmarks = await (Bookmark as any).find(filter).sort({ createdAt: -1 }).lean()

  const categories = await (Bookmark as any).distinct('category', { userId: filter.userId })

  return {
    bookmarks: (bookmarks as any[]).map((b) => ({
      id: b._id.toString(),
      url: b.url,
      title: b.title,
      description: b.description,
      favicon: b.favicon,
      image: b.image,
      category: b.category,
      notes: b.notes,
      visitCount: b.visitCount,
      createdAt: b.createdAt,
      updatedAt: b.updatedAt,
      ...(teamMode && {
        ownerId: b.userId.toString(),
        ownerName: userMap[b.userId.toString()] || '未知用户'
      })
    })),
    categories: ['全部', ...categories.filter(Boolean)]
  }
})
