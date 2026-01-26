import { Account } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

// 删除账户
export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id')

  if (!id) {
    throw createError({
      statusCode: 400,
      message: '缺少账户ID'
    })
  }

  const account = await Account.findOneAndDelete({ _id: id, userId: user.id })

  if (!account) {
    throw createError({
      statusCode: 404,
      message: '账户不存在'
    })
  }

  return {
    success: true,
    message: '删除成功'
  }
})
