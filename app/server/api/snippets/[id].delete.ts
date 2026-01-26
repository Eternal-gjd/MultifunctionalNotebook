import { Snippet } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id')

  const snippet = await Snippet.findOneAndDelete({ _id: id, userId: user.id })

  if (!snippet) {
    throw createError({
      statusCode: 404,
      message: '片段不存在'
    })
  }

  return { success: true }
})
