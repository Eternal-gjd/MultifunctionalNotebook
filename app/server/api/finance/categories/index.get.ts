import { Category } from '~/server/models/Category'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)

  const categories = await Category.find({ userId: user.id }).sort({ type: 1, name: 1 }).lean()

  return {
    categories: categories.map((c) => ({
      id: c._id.toString(),
      name: c.name,
      type: c.type,
      color: c.color,
      icon: c.icon,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt
    }))
  }
})
