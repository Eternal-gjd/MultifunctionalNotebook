import { Snippet } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  const snippet = await Snippet.findOne({ _id: id, userId: user.id })

  if (!snippet) {
    throw createError({
      statusCode: 404,
      message: '片段不存在'
    })
  }

  if (body.title !== undefined) snippet.title = body.title
  if (body.content !== undefined) snippet.content = body.content
  if (body.category !== undefined) snippet.category = body.category

  // Track copy
  if (body.copied) {
    snippet.copyCount = (snippet.copyCount || 0) + 1
    snippet.lastCopiedAt = new Date()
  }

  await snippet.save()

  return {
    id: snippet._id.toString(),
    title: snippet.title,
    content: snippet.content,
    category: snippet.category,
    copyCount: snippet.copyCount,
    lastCopiedAt: snippet.lastCopiedAt,
    createdAt: snippet.createdAt,
    updatedAt: snippet.updatedAt
  }
})
