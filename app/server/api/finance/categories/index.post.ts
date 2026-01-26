import { Category } from '~/server/models/Category'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)

  if (!body.name) {
    throw createError({
      statusCode: 400,
      message: 'Category name is required'
    })
  }

  // Check if category already exists
  const existing = await Category.findOne({
    userId: user.id,
    name: body.name,
    type: body.type || 'expense'
  })

  if (existing) {
    throw createError({
      statusCode: 409,
      message: 'Category already exists'
    })
  }

  const category = await Category.create({
    userId: user.id,
    name: body.name,
    type: body.type || 'expense',
    color: body.color || '#3b82f6', // blue-500 default
    icon: body.icon
  })

  return {
    id: category._id.toString(),
    name: category.name,
    type: category.type,
    color: category.color,
    icon: category.icon
  }
})
