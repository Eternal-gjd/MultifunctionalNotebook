import { Team } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)
  const modulePermissions = body.modulePermissions

  // 验证输入
  if (!Array.isArray(modulePermissions)) {
    throw createError({
      statusCode: 400,
      message: 'modulePermissions 必须是一个数组'
    })
  }

  const validModules = ['finance', 'notes', 'todos', 'bookmarks', 'snippets']
  const invalidModules = modulePermissions.filter((m: string) => !validModules.includes(m))

  if (invalidModules.length > 0) {
    throw createError({
      statusCode: 400,
      message: `无效的模块名称: ${invalidModules.join(', ')}`
    })
  }

  // 查找团队
  const team = await (Team as any).findOne({ _id: id })

  if (!team) {
    throw createError({
      statusCode: 404,
      message: '团队不存在'
    })
  }

  // 权限检查：只有 owner 可以修改权限
  const isOwner = team.members.some(
    (m: any) => m.userId.toString() === user.id && m.role === 'owner'
  )

  if (!isOwner) {
    throw createError({
      statusCode: 403,
      message: '只有团队所有者可以修改权限'
    })
  }

  // 更新团队
  await (Team as any).findOneAndUpdate({ _id: id }, { modulePermissions })

  return {
    success: true,
    modulePermissions
  }
})
