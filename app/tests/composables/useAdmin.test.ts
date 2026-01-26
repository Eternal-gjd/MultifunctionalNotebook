import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useAdmin } from '~/composables/useAdmin'
import { createMockFetch } from '../utils/testHelpers'

// Mock $fetch
const fetchMock = createMockFetch()
global.$fetch = fetchMock as any

describe('useAdmin', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('fetchStats updates state and loading', async () => {
    const data = {
      users: { total: 1, active: 1, inactive: 0, recentWeek: 0 },
      todos: { total: 0, completed: 0, pending: 0, completionRate: 0 },
      modules: [],
      totals: { transactions: 0, notes: 0, todos: 0, bookmarks: 0, snippets: 0, passwords: 0 }
    }
    fetchMock.mockResolvedValueOnce(data as any)

    const { stats, loading, fetchStats } = useAdmin()
    expect(loading.value).toBe(false)
    await fetchStats()
    expect(stats.value).toEqual(data as any)
  })

  it('fetchUsers updates users and pagination', async () => {
    fetchMock.mockResolvedValueOnce({
      users: [{ id: 'u1' }],
      pagination: { page: 1, limit: 20, total: 1, totalPages: 1 }
    } as any)

    const { users, pagination, fetchUsers } = useAdmin()
    await fetchUsers({ page: 1, limit: 20 })
    expect($fetch).toHaveBeenCalledWith('/api/admin/users?page=1&limit=20')
    expect(users.value).toEqual([{ id: 'u1' }] as any)
    expect(pagination.value.total).toBe(1)
  })

  it('update/toggle/delete user updates local state', async () => {
    fetchMock
      .mockResolvedValueOnce({} as any)
      .mockResolvedValueOnce({} as any)
      .mockResolvedValueOnce({} as any)

    const { users, updateUser, toggleUserStatus, deleteUser } = useAdmin()
    users.value = [{ id: 'u1', isActive: true } as any]

    await updateUser('u1', { isActive: false } as any)
    expect(users.value[0].isActive).toBe(false)

    await toggleUserStatus('u1', true)
    expect(users.value[0].isActive).toBe(true)

    await deleteUser('u1')
    expect(users.value).toEqual([])
    expect($fetch).toHaveBeenCalledWith('/api/admin/users/u1', {
      method: 'PUT',
      body: { deleted: true }
    })
  })
})
