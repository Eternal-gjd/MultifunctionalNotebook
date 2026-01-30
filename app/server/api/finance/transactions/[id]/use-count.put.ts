import { Transaction } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id')

  if (!id) {
    throw createError({
      statusCode: 400,
      message: '缺少交易ID'
    })
  }

  // 1. 查找交易记录并验证所有权
  const transaction = await Transaction.findOne({
    _id: id,
    userId: user.id
  })

  if (!transaction) {
    throw createError({
      statusCode: 404,
      message: '交易记录不存在'
    })
  }

  // 2. 验证是否为模板
  if (!transaction.isTemplate) {
    throw createError({
      statusCode: 400,
      message: '该交易记录不是模板'
    })
  }

  // 3. 增加使用次数
  const updatedTransaction = await Transaction.findOneAndUpdate(
    { _id: id },
    { $inc: { useCount: 1 } },
    { new: true }
  )

  return {
    success: true,
    useCount: updatedTransaction?.useCount || 0
  }
})
