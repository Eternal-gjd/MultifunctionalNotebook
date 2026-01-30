import mongoose from 'mongoose'
import { Snippet, Team, User } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const query = getQuery(event)
  const teamMode = query.teamMode === 'true'

  const category = query.category as string | undefined
  const search = query.search as string | undefined
  const sortBy = query.sortBy as string | undefined

  const filter: any = { userId: user.id }
  let userMap: Record<string, string> = { [user.id]: user.name }

  if (teamMode) {
    const team = await (Team as any).findOne({
      members: { $elemMatch: { userId: user.id } }
    }).lean()

    if (team && team.modulePermissions.includes('snippets')) {
      const memberIds = team.members.map((m: any) => m.userId.toString())
      filter.userId = { $in: memberIds }

      const memberObjectIds = memberIds.map((id: string) => new mongoose.Types.ObjectId(id))

      const users = await (User as any).find(
        { _id: { $in: memberObjectIds } },
        'name'
      ).lean()

      userMap = (users as any[]).reduce((acc: any, u: any) => {
        acc[u._id.toString()] = u.name
        return acc
      }, {})
    }
  }

  if (category && category !== '全部') {
    filter.category = category
  }

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { content: { $regex: search, $options: 'i' } }
    ]
  }

  const sortOption: Record<string, any> = { createdAt: -1 }
  if (sortBy === 'copyCount') {
    sortOption.copyCount = -1
  }

  const snippets = await (Snippet as any).find(filter).sort(sortOption).lean()

  const categories = await (mongoose.model('Snippet') as any).distinct('category', { userId: filter.userId })

  return {
    snippets: snippets.map((s) => ({
      id: s._id.toString(),
      title: s.title,
      content: s.content,
      category: s.category,
      copyCount: s.copyCount,
      lastCopiedAt: s.lastCopiedAt,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
      ownerId: s.userId.toString(),
      ownerName: userMap[s.userId.toString()] || '未知用户'
    })),
    categories: ['全部', ...categories.filter(Boolean)]
  }
})
