import { ref } from 'vue'

export interface User {
  id: string
  email: string
  name: string
  role: 'user' | 'admin'
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface AdminStats {
  users: {
    total: number
    active: number
    inactive: number
    recentWeek: number
  }
  todos: {
    total: number
    completed: number
    pending: number
    completionRate: number
  }
  modules: Array<{ name: string; count: number; icon: string }>
  totals: {
    transactions: number
    notes: number
    todos: number
    bookmarks: number
    snippets: number
    passwords: number
  }
}

export interface UsersPagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export function useAdmin() {
  // Helper to avoid TS2321 excessive stack depth on typed routes
  // Force cast to break literal type inference that causes recursion
  const apiFetch = <T>(url: string, opts?: any) => {
    if (opts === undefined) return $fetch<T>(url as any)
    return $fetch<T>(url as any, opts)
  }

  const stats = ref<AdminStats | null>(null)
  const users = ref<User[]>([])
  const pagination = ref<UsersPagination>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0
  })
  const loading = ref(false)
  const error = ref<string | null>(null)

  const fetchStats = async () => {
    loading.value = true
    error.value = null
    try {
      const data = await apiFetch<AdminStats>('/api/admin/stats')
      stats.value = data
      return data
    } catch (e: any) {
      error.value = e.message || '获取统计失败'
      throw e
    } finally {
      loading.value = false
    }
  }

  const fetchUsers = async (params?: { page?: number; limit?: number }) => {
    loading.value = true
    error.value = null
    try {
      const query = new URLSearchParams()
      if (params?.page) query.set('page', params.page.toString())
      if (params?.limit) query.set('limit', params.limit.toString())

      const data = await apiFetch<{
        users: User[]
        pagination: UsersPagination
      }>(`/api/admin/users?${query}`)

      users.value = data.users
      pagination.value = data.pagination
      return data
    } catch (e: any) {
      error.value = e.message || '获取用户列表失败'
      throw e
    } finally {
      loading.value = false
    }
  }

  const updateUser = async (id: string, data: Partial<User>) => {
    try {
      await apiFetch(`/api/admin/users/${id}`, {
        method: 'PUT',
        body: data
      })

      // Update local user
      const index = users.value.findIndex((u) => u.id === id)
      if (index !== -1) {
        users.value[index] = { ...users.value[index], ...data } as User
      }
    } catch (e: any) {
      error.value = e.message || '更新用户失败'
      throw e
    }
  }

  const toggleUserStatus = async (id: string, isActive: boolean) => {
    return await updateUser(id, { isActive })
  }

  const deleteUser = async (id: string) => {
    try {
      await apiFetch(`/api/admin/users/${id}`, {
        method: 'PUT',
        body: { deleted: true }
      })

      // Remove from local state
      users.value = users.value.filter((u) => u.id !== id)
    } catch (e: any) {
      error.value = e.message || '删除用户失败'
      throw e
    }
  }

  return {
    stats,
    users,
    pagination,
    loading,
    error,
    fetchStats,
    fetchUsers,
    updateUser,
    toggleUserStatus,
    deleteUser
  }
}
