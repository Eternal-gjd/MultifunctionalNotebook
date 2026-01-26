import { Todo } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)

  if (!body.title) {
    throw createError({
      statusCode: 400,
      message: '请输入任务标题'
    })
  }

  const todo = await Todo.create({
    userId: user.id,
    title: body.title,
    description: body.description || '',
    category: body.category || '默认',
    status: body.status || 'pending',
    priority: body.priority || 'medium',
    dueDate: body.dueDate ? new Date(body.dueDate) : undefined
  })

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
