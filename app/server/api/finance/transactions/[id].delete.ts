import { Transaction } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

// 删除交易记录
export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id')

  if (!id) {
    throw createError({
      statusCode: 400,
      message: '缺少交易ID'
    })
  }

  const transaction = await Transaction.findOneAndDelete({ _id: id, userId: user.id })

  if (!transaction) {
    throw createError({
      statusCode: 404,
      message: '交易记录不存在'
    })
  }

  return {
    success: true,
    message: '删除成功'
  }
})
