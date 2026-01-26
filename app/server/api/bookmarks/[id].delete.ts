import { Bookmark } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id')

  const bookmark = await Bookmark.findOneAndDelete({ _id: id, userId: user.id })

  if (!bookmark) {
    throw createError({
      statusCode: 404,
      message: '书签不存在'
    })
  }

  return { success: true }
})
