import { Todo } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)

  const { ids, action } = body

  if (!Array.isArray(ids) || ids.length === 0) {
    throw createError({
      statusCode: 400,
      message: '请选择至少一项任务'
    })
  }

  if (!['delete', 'complete'].includes(action)) {
    throw createError({
      statusCode: 400,
      message: '无效的操作'
    })
  }

  let result

  if (action === 'delete') {
    result = await Todo.deleteMany({
      _id: { $in: ids },
      userId: user.id
    })
  } else if (action === 'complete') {
    result = await Todo.updateMany(
      {
        _id: { $in: ids },
        userId: user.id
      },
      {
        $set: {
          status: 'completed',
          completedAt: new Date()
        }
      }
    )
  }

  return {
    success: true,
    count: result?.modifiedCount || result?.deletedCount || 0
  }
})
