import { Note } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id')

  const note = await Note.findOneAndDelete({ _id: id, userId: user.id })

  if (!note) {
    throw createError({
      statusCode: 404,
      message: '笔记不存在'
    })
  }

  return { success: true }
})
