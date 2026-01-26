import { Note } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)

  if (!body.title) {
    throw createError({
      statusCode: 400,
      message: '请输入笔记标题'
    })
  }

  const note = await Note.create({
    userId: user.id,
    title: body.title,
    content: body.content || '',
    category: body.category || '默认',
    tags: body.tags || [],
    isFavorite: body.isFavorite || false
  })

  return {
    id: note._id.toString(),
    title: note.title,
    content: note.content,
    category: note.category,
    tags: note.tags,
    isFavorite: note.isFavorite,
    createdAt: note.createdAt,
    updatedAt: note.updatedAt
  }
})
