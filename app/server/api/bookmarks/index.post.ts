import { Bookmark } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)

  if (!body.url) {
    throw createError({
      statusCode: 400,
      message: '请输入网址'
    })
  }

  const bookmark = await Bookmark.create({
    userId: user.id,
    url: body.url,
    title: body.title || body.url,
    description: body.description || '',
    favicon: body.favicon || '',
    image: body.image || '',
    category: body.category || '默认',
    notes: body.notes || '',
    visitCount: 0
  })

  return {
    id: bookmark._id.toString(),
    url: bookmark.url,
    title: bookmark.title,
    description: bookmark.description,
    favicon: bookmark.favicon,
    image: bookmark.image,
    category: bookmark.category,
    notes: bookmark.notes,
    visitCount: bookmark.visitCount,
    createdAt: bookmark.createdAt,
    updatedAt: bookmark.updatedAt
  }
})
