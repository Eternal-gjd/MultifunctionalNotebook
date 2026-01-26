import { Todo } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id')

  const todo = await Todo.findOneAndDelete({ _id: id, userId: user.id })

  if (!todo) {
    throw createError({
      statusCode: 404,
      message: '任务不存在'
    })
  }

  return { success: true }
})
