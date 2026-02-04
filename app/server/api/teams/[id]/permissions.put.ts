import { Team } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

interface ModulePermission {
  enabled: boolean
  members: string[]
}

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)
  const modulePermissions = body.modulePermissions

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

  const validModules = ['finance', 'notes', 'todos', 'bookmarks', 'snippets']

  // 验证输入格式
  let validatedPermissions: Record<string, ModulePermission>

  if (Array.isArray(modulePermissions)) {
    // 旧格式：数组转换为新格式对象
    validatedPermissions = {}
    for (const moduleId of modulePermissions) {
      if (!validModules.includes(moduleId)) {
        throw createError({
          statusCode: 400,
          message: `无效的模块名称: ${moduleId}`
        })
      }
      validatedPermissions[moduleId] = {
        enabled: true,
        members: team.members.map((m: any) => m.userId.toString())
      }
    }
  } else if (typeof modulePermissions === 'object' && modulePermissions !== null) {
    // 新格式：对象格式
    validatedPermissions = {}

    for (const [moduleId, perm] of Object.entries(modulePermissions)) {
      if (!validModules.includes(moduleId)) {
        throw createError({
          statusCode: 400,
          message: `无效的模块名称: ${moduleId}`
        })
      }

      const permission = perm as ModulePermission

      // 验证权限对象结构
      if (typeof permission.enabled !== 'boolean') {
        throw createError({
          statusCode: 400,
          message: `模块 ${moduleId} 的 enabled 必须是布尔值`
        })
      }

      if (!Array.isArray(permission.members)) {
        throw createError({
          statusCode: 400,
          message: `模块 ${moduleId} 的 members 必须是数组`
        })
      }

      // 验证成员ID是否都是团队中的有效成员
      const teamMemberIds = team.members.map((m: any) => m.userId.toString())
      const invalidMembers = permission.members.filter((m: string) => !teamMemberIds.includes(m))

      if (invalidMembers.length > 0) {
        throw createError({
          statusCode: 400,
          message: `无效的成员ID: ${invalidMembers.join(', ')}`
        })
      }

      validatedPermissions[moduleId] = {
        enabled: permission.enabled,
        members: permission.members
      }
    }
  } else {
    throw createError({
      statusCode: 400,
      message: 'modulePermissions 必须是数组或对象'
    })
  }

  // 更新团队
  await (Team as any).findOneAndUpdate({ _id: id }, { modulePermissions: validatedPermissions })

  return {
    success: true,
    modulePermissions: validatedPermissions
  }
})
