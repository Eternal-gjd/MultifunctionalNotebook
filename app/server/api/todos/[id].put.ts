import { Todo } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  const todo = await Todo.findOne({ _id: id, userId: user.id })

  if (!todo) {
    throw createError({
      statusCode: 404,
      message: '任务不存在'
    })
  }

  if (body.title !== undefined) todo.title = body.title
  if (body.description !== undefined) todo.description = body.description
  if (body.category !== undefined) todo.category = body.category
  if (body.priority !== undefined) todo.priority = body.priority
  if (body.dueDate !== undefined) todo.dueDate = body.dueDate ? new Date(body.dueDate) : undefined

  if (body.status !== undefined) {
    todo.status = body.status
    if (body.status === 'completed' && !todo.completedAt) {
      todo.completedAt = new Date()
    } else if (body.status === 'pending') {
      todo.completedAt = undefined
    }
  }

  await todo.save()

  return {
    id: todo._id.toString(),
    title: todo.title,
    description: todo.description,
    category: todo.category,
    status: todo.status,
    priority: todo.priority,
    dueDate: todo.dueDate,
    completedAt: todo.completedAt,
    createdAt: todo.createdAt,
    updatedAt: todo.updatedAt
  }
})
