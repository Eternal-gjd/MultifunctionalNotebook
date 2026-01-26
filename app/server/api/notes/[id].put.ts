import { Note } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  const note = await Note.findOne({ _id: id, userId: user.id })

  if (!note) {
    throw createError({
      statusCode: 404,
      message: '笔记不存在'
    })
  }

  if (body.title !== undefined) note.title = body.title
  if (body.content !== undefined) note.content = body.content
  if (body.category !== undefined) note.category = body.category
  if (body.tags !== undefined) note.tags = body.tags
  if (body.isFavorite !== undefined) note.isFavorite = body.isFavorite

  await note.save()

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
