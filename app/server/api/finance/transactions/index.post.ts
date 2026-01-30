import { Transaction } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

// 创建交易记录
export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)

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

  if (!type || !['income', 'expense'].includes(type)) {
    throw createError({
      statusCode: 400,
      message: '请选择收入或支出类型'
    })
  }

  if (!amount || amount <= 0) {
    throw createError({
      statusCode: 400,
      message: '请输入有效金额'
    })
  }

  if (!category) {
    throw createError({
      statusCode: 400,
      message: '请选择分类'
    })
  }

  const transaction = await Transaction.create({
    userId: user.id,
    type,
    amount: Number.parseFloat(amount),
    category,
    account: account || '默认账户',
    description: description || '',
    tags: tags || [],
    date: date ? new Date(date) : new Date(),
    isTemplate: isTemplate || false,
    templateName: templateName || '',
    templateFolder: templateFolder || ''
  })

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
