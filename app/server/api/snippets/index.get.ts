import { Snippet } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const query = getQuery(event)

  const category = query.category as string | undefined
  const search = query.search as string | undefined
  const sortBy = query.sortBy as string | undefined

  const filter: Record<string, unknown> = { userId: user.id }

  if (category && category !== '全部') {
    filter.category = category
  }

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { content: { $regex: search, $options: 'i' } }
    ]
  }

  const sortOption =
    sortBy === 'copyCount'
      ? { copyCount: -1 as const, createdAt: -1 as const }
      : { createdAt: -1 as const }

  const snippets = await Snippet.find(filter).sort(sortOption).lean()

  const categories = await Snippet.distinct('category', { userId: user.id })

  return {
    snippets: snippets.map((s) => ({
      id: s._id.toString(),
      title: s.title,
      content: s.content,
      category: s.category,
      copyCount: s.copyCount,
      lastCopiedAt: s.lastCopiedAt,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt
    })),
    categories: ['全部', ...categories.filter(Boolean)]
  }
})
