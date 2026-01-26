import { Category } from '~/server/models/Category'
import { Transaction } from '~/server/models/Transaction'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  if (!body.name) {
    throw createError({
      statusCode: 400,
      message: 'Category name is required'
    })
  }

  // Get original category to check name change
  const originalCategory = await Category.findOne({ _id: id, userId: user.id })

  if (!originalCategory) {
    throw createError({
      statusCode: 404,
      message: 'Category not found'
    })
  }

  // Update transactions if name changed
  if (originalCategory.name !== body.name) {
    await Transaction.updateMany(
      { userId: user.id, category: originalCategory.name },
      { category: body.name }
    )
  }

  const category = await Category.findOneAndUpdate(
    { _id: id, userId: user.id },
    {
      name: body.name,
      type: body.type,
      color: body.color,
      icon: body.icon
    },
    { new: true }
  )

  return {
    id: category._id.toString(),
    name: category.name,
    type: category.type,
    color: category.color,
    icon: category.icon
  }
})
