import { ref } from 'vue'

export interface TeamMember {
  userId: string
  role: 'owner' | 'member'
  joinedAt: string
  userName?: string
  userEmail?: string
}

export interface ModulePermission {
  enabled: boolean
  members: string[]
}

export interface Team {
  id: string
  name: string
  inviteCode: string
  inviteCodeExpiresAt: string
  members: TeamMember[]
  modulePermissions: Record<string, ModulePermission>
  createdAt: string
  updatedAt: string
}

// 辅助函数：检查模块是否启用
export function isModuleEnabled(team: Team, moduleId: string): boolean {
  // 向后兼容：如果是旧格式数组
  if (Array.isArray(team.modulePermissions)) {
    return team.modulePermissions.includes(moduleId)
  }
  return team.modulePermissions[moduleId]?.enabled === true
}

// 辅助函数：检查用户是否有模块访问权限
export function canAccessModule(team: Team, moduleId: string, userId: string): boolean {
  // 向后兼容：如果是旧格式数组
  if (Array.isArray(team.modulePermissions)) {
    return team.modulePermissions.includes(moduleId)
  }
  const perm = team.modulePermissions[moduleId]
  return perm?.enabled === true && perm?.members?.includes(userId)
}

export function useTeam() {
  // Helper to avoid TS2321 excessive stack depth on typed routes
  // Force cast to break literal type inference that causes recursion
  const apiFetch = <T>(url: string, opts?: any) =>
    opts !== undefined ? $fetch<T>(url as any, opts) : $fetch<T>(url as any)

  const team = ref<Team | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  // 获取我的团队
  async function fetchMyTeam() {
    loading.value = true
    error.value = null
    try {
      const data = await apiFetch<Team>('/api/teams/my')
      team.value = data
      return data
    } catch (e: any) {
      // 404 means no team, which is fine
      if (e.statusCode === 404) {
        team.value = null
        return null
      }
      error.value = e.message || '获取团队信息失败'
      throw e
    } finally {
      loading.value = false
    }
  }

  // 创建团队
  async function createTeam(name: string) {
    loading.value = true
    error.value = null
    try {
      const data = await apiFetch<Team>('/api/teams', {
        method: 'POST',
        body: { name }
      })
      team.value = data
      return data
    } catch (e: any) {
      error.value = e.message || '创建团队失败'
      throw e
    } finally {
      loading.value = false
    }
  }

  // 加入团队
  async function joinTeam(inviteCode: string) {
    loading.value = true
    error.value = null
    try {
      const data = await apiFetch<Team>('/api/teams/join', {
        method: 'POST',
        body: { inviteCode }
      })
      team.value = data
      return data
    } catch (e: any) {
      error.value = e.message || '加入团队失败'
      throw e
    } finally {
      loading.value = false
    }
  }

  // 退出团队
  async function leaveTeam() {
    loading.value = true
    error.value = null
    try {
      await apiFetch('/api/teams/leave', {
        method: 'POST'
      })
      team.value = null
    } catch (e: any) {
      error.value = e.message || '退出团队失败'
      throw e
    } finally {
      loading.value = false
    }
  }

  // 解散团队
  async function dissolveTeam(teamId: string) {
    loading.value = true
    error.value = null
    try {
      await apiFetch(`/api/teams/${teamId}`, {
        method: 'DELETE'
      })
      team.value = null
    } catch (e: any) {
      error.value = e.message || '解散团队失败'
      throw e
    } finally {
      loading.value = false
    }
  }

  // 刷新邀请码
  async function refreshInviteCode(teamId: string) {
    loading.value = true
    error.value = null
    try {
      const result = await apiFetch<{ inviteCode: string; inviteCodeExpiresAt: string }>(
        `/api/teams/${teamId}/refresh-invite`,
        {
          method: 'POST'
        }
      )

      if (team.value) {
        team.value.inviteCode = result.inviteCode
        team.value.inviteCodeExpiresAt = result.inviteCodeExpiresAt
      }
      return result
    } catch (e: any) {
      error.value = e.message || '刷新邀请码失败'
      throw e
    } finally {
      loading.value = false
    }
  }

  // 更新模块权限（新格式：Record<string, ModulePermission>）
  async function updatePermissions(teamId: string, modulePermissions: Record<string, ModulePermission>) {
    loading.value = true
    error.value = null
    try {
      const result = await apiFetch<Team>(`/api/teams/${teamId}/permissions`, {
        method: 'PUT',
        body: { modulePermissions }
      })

      if (team.value) {
        team.value.modulePermissions = result.modulePermissions
      }
      return result
    } catch (e: any) {
      error.value = e.message || '更新权限失败'
      throw e
    } finally {
      loading.value = false
    }
  }

  // 移除成员
  async function removeMember(teamId: string, userId: string) {
    loading.value = true
    error.value = null
    try {
      await apiFetch(`/api/teams/${teamId}/members/${userId}`, {
        method: 'DELETE'
      })

      if (team.value) {
        team.value.members = team.value.members.filter((m) => m.userId !== userId)
      }
    } catch (e: any) {
      error.value = e.message || '移除成员失败'
      throw e
    } finally {
      loading.value = false
    }
  }

  return {
    team,
    loading,
    error,
    fetchMyTeam,
    createTeam,
    joinTeam,
    leaveTeam,
    dissolveTeam,
    refreshInviteCode,
    updatePermissions,
    removeMember,
    isModuleEnabled
  }
}
