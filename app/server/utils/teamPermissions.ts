import { Team } from '~/server/models'

export interface ModuleAccessResult {
  canAccess: boolean
  team: any | null
  memberIds: string[]
  isOwner: boolean
}

/**
 * 检查用户是否有权限访问指定模块
 * @param userId - 用户ID
 * @param moduleId - 模块ID (finance, notes, todos, bookmarks, snippets)
 * @returns 权限检查结果
 */
export async function checkModuleAccess(
  userId: string,
  moduleId: string
): Promise<ModuleAccessResult> {
  const team = await (Team as any)
    .findOne({ 'members.userId': userId })
    .lean()

  if (!team) {
    return { canAccess: false, team: null, memberIds: [], isOwner: false }
  }

  const memberIds = team.members.map((m: any) => m.userId.toString())
  const isOwner = team.members.some(
    (m: any) => m.userId.toString() === userId && m.role === 'owner'
  )

  let canAccess = false
  if (Array.isArray(team.modulePermissions)) {
    // 旧格式：检查模块名是否在数组中
    canAccess = team.modulePermissions.includes(moduleId)
  } else {
    // 新格式：检查模块是否启用且（用户在members列表中或是创建者）
    const perm = team.modulePermissions?.[moduleId]
    canAccess = perm?.enabled === true && (isOwner || perm?.members?.includes(userId))
  }

  return { canAccess, team, memberIds, isOwner }
}

/**
 * 要求模块访问权限，如果没有权限则抛出错误
 * @param event - Nitro事件对象
 * @param moduleId - 模块ID
 * @param userId - 用户ID（可选，默认从event中获取）
 */
export async function requireModuleAccess(
  event: any,
  moduleId: string,
  userId?: string
): Promise<ModuleAccessResult> {
  // 如果不是团队模式，直接返回有权限
  const query = getQuery(event)
  if (query.teamMode !== 'true') {
    return { canAccess: true, team: null, memberIds: [], isOwner: false }
  }

  const uid = userId || (await requireAuth(event)).id
  const result = await checkModuleAccess(uid, moduleId)

  if (!result.canAccess) {
    throw createError({
      statusCode: 403,
      message: `没有权限访问${getModuleName(moduleId)}模块`
    })
  }

  return result
}

/**
 * 获取模块中文名称
 */
function getModuleName(moduleId: string): string {
  const names: Record<string, string> = {
    finance: '财务记录',
    notes: '笔记',
    todos: '待办事项',
    bookmarks: '书签',
    snippets: '文本片段'
  }
  return names[moduleId] || moduleId
}

// 导入依赖
import { requireAuth } from './auth'
import { getQuery, createError } from 'h3'
