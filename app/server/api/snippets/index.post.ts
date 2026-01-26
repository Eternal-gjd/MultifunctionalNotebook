import { Snippet } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)

  if (!body.title) {
    throw createError({
      statusCode: 400,
      message: '请输入片段标题'
    })
  }

  if (!body.content) {
    throw createError({
      statusCode: 400,
      message: '请输入片段内容'
    })
  }

  const snippet = await Snippet.create({
    userId: user.id,
    title: body.title,
    content: body.content,
    category: body.category || '默认',
    copyCount: 0
  })

  return {
    id: snippet._id.toString(),
    title: snippet.title,
    content: snippet.content,
    category: snippet.category,
    copyCount: snippet.copyCount,
    createdAt: snippet.createdAt,
    updatedAt: snippet.updatedAt
  }
})
