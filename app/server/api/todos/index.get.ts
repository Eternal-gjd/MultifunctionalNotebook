import { Todo } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const query = getQuery(event)

  const category = query.category as string | undefined
  const status = query.status as string | undefined
  const priority = query.priority as string | undefined
  const search = query.search as string | undefined

  const filter: Record<string, unknown> = { userId: user.id }

  if (category && category !== '全部') {
    filter.category = category
  }

  if (status && status !== '全部') {
    filter.status = status
  }

  if (priority && priority !== '全部') {
    filter.priority = priority
  }

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ]
  }

  const todos = await Todo.find(filter)
    .sort({ status: 1, priority: -1, dueDate: 1, createdAt: -1 })
    .lean()

  const categories = await Todo.distinct('category', { userId: user.id })

  return {
    todos: todos.map((t) => ({
      id: t._id.toString(),
      title: t.title,
      description: t.description,
      category: t.category,
      status: t.status,
      priority: t.priority,
      dueDate: t.dueDate,
      completedAt: t.completedAt,
      createdAt: t.createdAt,
      updatedAt: t.updatedAt
    })),
    categories: ['全部', ...categories.filter(Boolean)]
  }
})
