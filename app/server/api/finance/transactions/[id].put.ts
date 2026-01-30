import { Transaction } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

// 更新交易记录
export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  if (!id) {
    throw createError({
      statusCode: 400,
      message: '缺少交易ID'
    })
  }

  const {
    type,
    amount,
    category,
    account,
    description,
    tags,
    date,
    isTemplate,
    templateName,
    templateFolder
  } = body

  const updateData: Record<string, unknown> = {}

  if (type) updateData.type = type
  if (amount !== undefined) updateData.amount = Number.parseFloat(amount)
  if (category) updateData.category = category
  if (account) updateData.account = account
  if (description !== undefined) updateData.description = description
  if (tags) updateData.tags = tags
  if (date) updateData.date = new Date(date)
  if (isTemplate !== undefined) updateData.isTemplate = isTemplate
  if (templateName !== undefined) updateData.templateName = templateName
  if (templateFolder !== undefined) updateData.templateFolder = templateFolder

  const transaction = await Transaction.findOneAndUpdate({ _id: id, userId: user.id }, updateData, {
    new: true
  })

  if (!transaction) {
    throw createError({
      statusCode: 404,
      message: '交易记录不存在'
    })
  }

  return {
    success: true,
    transaction: {
      id: transaction._id.toString(),
      type: transaction.type,
      amount: transaction.amount,
      category: transaction.category,
      account: transaction.account,
      description: transaction.description,
      tags: transaction.tags,
      date: transaction.date,
      isTemplate: transaction.isTemplate,
      templateName: transaction.templateName,
      templateFolder: transaction.templateFolder,
      createdAt: transaction.createdAt,
      updatedAt: transaction.updatedAt
    }
  }
})
