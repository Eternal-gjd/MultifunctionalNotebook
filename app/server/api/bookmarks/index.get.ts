import { Bookmark } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const query = getQuery(event)

  const category = query.category as string | undefined
  const search = query.search as string | undefined

  const filter: Record<string, unknown> = { userId: user.id }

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

  const bookmarks = await Bookmark.find(filter).sort({ createdAt: -1 }).lean()

  const categories = await Bookmark.distinct('category', { userId: user.id })

  return {
    bookmarks: bookmarks.map((b) => ({
      id: b._id.toString(),
      url: b.url,
      title: b.title,
      description: b.description,
      favicon: b.favicon,
      image: b.image,
      category: b.category,
      notes: b.notes,
      visitCount: b.visitCount,
      lastVisitedAt: b.lastVisitedAt,
      createdAt: b.createdAt,
      updatedAt: b.updatedAt
    })),
    categories: ['全部', ...categories.filter(Boolean)]
  }
})
