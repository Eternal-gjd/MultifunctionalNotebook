import { Note } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const query = getQuery(event)

  const category = query.category as string | undefined
  const search = query.search as string | undefined
  const favorite = query.favorite === 'true'

  const filter: Record<string, unknown> = { userId: user.id }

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

  const notes = await Note.find(filter).sort({ updatedAt: -1 }).lean()

  const categories = await Note.distinct('category', { userId: user.id })

  return {
    notes: notes.map((n) => ({
      id: n._id.toString(),
      title: n.title,
      content: n.content,
      category: n.category,
      tags: n.tags,
      isFavorite: n.isFavorite,
      createdAt: n.createdAt,
      updatedAt: n.updatedAt
    })),
    categories: ['全部', ...categories.filter(Boolean)]
  }
})
