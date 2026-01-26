import { Bookmark } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  const bookmark = await Bookmark.findOne({ _id: id, userId: user.id })

  if (!bookmark) {
    throw createError({
      statusCode: 404,
      message: '书签不存在'
    })
  }

  if (body.url !== undefined) bookmark.url = body.url
  if (body.title !== undefined) bookmark.title = body.title
  if (body.description !== undefined) bookmark.description = body.description
  if (body.favicon !== undefined) bookmark.favicon = body.favicon
  if (body.image !== undefined) bookmark.image = body.image
  if (body.category !== undefined) bookmark.category = body.category
  if (body.notes !== undefined) bookmark.notes = body.notes

  // Track visit
  if (body.visited) {
    bookmark.visitCount = (bookmark.visitCount || 0) + 1
    bookmark.lastVisitedAt = new Date()
  }

  await bookmark.save()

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
    lastVisitedAt: bookmark.lastVisitedAt,
    createdAt: bookmark.createdAt,
    updatedAt: bookmark.updatedAt
  }
})
