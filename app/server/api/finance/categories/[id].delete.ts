import { Category } from '~/server/models/Category'
import { Transaction } from '~/server/models/Transaction'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id')

  const category = await Category.findOne({ _id: id, userId: user.id })

  if (!category) {
    throw createError({
      statusCode: 404,
      message: 'Category not found'
    })
  }

  // Check for linked transactions using the category name
  const linkedTransactions = await Transaction.exists({
    userId: user.id,
    category: category.name
  })

  if (linkedTransactions) {
    throw createError({
      statusCode: 400,
      message: 'Cannot delete category with associated transactions'
    })
  }

  await Category.deleteOne({ _id: id, userId: user.id })

  return { success: true }
})
