import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useTodos } from '~/composables/useTodos'
import { createMockFetch } from '../utils/testHelpers'

// Mock $fetch
const fetchMock = createMockFetch()
global.$fetch = fetchMock as any

describe('useTodos', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-01-02T00:00:00.000Z'))
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('fetchTodos builds query and updates state', async () => {
    const mockData = {
      todos: [
        {
          id: '1',
          title: 'T',
          category: 'Work',
          status: 'pending',
          priority: 'high',
          createdAt: '',
          updatedAt: ''
        }
      ],
      categories: ['全部', 'Work']
    }
    fetchMock.mockResolvedValueOnce(mockData as any)

    const { todos, loading, fetchTodos } = useTodos()
    expect(loading.value).toBe(false)

    const res = await fetchTodos({ category: '全部', status: 'pending', search: 'x' })
    expect(res).toEqual(mockData)
    expect(todos.value).toEqual(mockData.todos as any)
    expect($fetch).toHaveBeenCalledWith('/api/todos?status=pending&search=x')
  })

  it('createTodo applies defaults', async () => {
    fetchMock.mockResolvedValueOnce({ id: '2' } as any)
    const { createTodo } = useTodos()

    await createTodo({ title: 'New' })
    expect($fetch).toHaveBeenCalledWith('/api/todos', {
      method: 'POST',
      body: expect.objectContaining({
        title: 'New',
        category: '默认',
        priority: 'medium',
        status: 'pending'
      })
    })
  })

  it('updateTodo updates local state', async () => {
    fetchMock.mockResolvedValueOnce({ ok: true } as any)
    const { todos, updateTodo } = useTodos()
    todos.value = [
      {
        id: '1',
        title: 'Old',
        category: '默认',
        status: 'pending',
        priority: 'medium',
        createdAt: '',
        updatedAt: ''
      } as any
    ]

    await updateTodo('1', { title: 'New' } as any)
    expect(todos.value[0].title).toBe('New')
    expect($fetch).toHaveBeenCalledWith('/api/todos/1', { method: 'PUT', body: { title: 'New' } })
  })

  it('deleteTodo removes from local state', async () => {
    fetchMock.mockResolvedValueOnce({} as any)
    const { todos, deleteTodo } = useTodos()
    todos.value = [{ id: '1' } as any, { id: '2' } as any]
    await deleteTodo('1')
    expect(todos.value.map((t) => t.id)).toEqual(['2'])
    expect($fetch).toHaveBeenCalledWith('/api/todos/1', { method: 'DELETE' })
  })

  it('toggleStatus flips status and sets completedAt', async () => {
    fetchMock.mockResolvedValue({} as any)
    const { todos, toggleStatus } = useTodos()
    todos.value = [
      {
        id: '1',
        status: 'pending',
        category: '默认',
        title: 'T',
        priority: 'medium',
        createdAt: '',
        updatedAt: ''
      } as any
    ]

    await toggleStatus('1')
    expect($fetch).toHaveBeenCalledWith('/api/todos/1', {
      method: 'PUT',
      body: expect.objectContaining({
        status: 'completed',
        completedAt: '2026-01-02T00:00:00.000Z'
      })
    })
  })

  it('computed stats and overdue/today lists', () => {
    const { todos, stats, overdueTasks, todayTasks } = useTodos()

    todos.value = [
      {
        id: '1',
        status: 'pending',
        dueDate: '2026-01-01T00:00:00.000Z',
        category: '默认',
        title: '',
        priority: 'medium',
        createdAt: '',
        updatedAt: ''
      },
      {
        id: '2',
        status: 'pending',
        dueDate: '2026-01-02T10:00:00.000Z',
        category: '默认',
        title: '',
        priority: 'medium',
        createdAt: '',
        updatedAt: ''
      },
      {
        id: '3',
        status: 'completed',
        dueDate: '2026-01-01T00:00:00.000Z',
        category: '默认',
        title: '',
        priority: 'medium',
        createdAt: '',
        updatedAt: ''
      }
    ] as any

    expect(stats.value).toMatchObject({
      total: 3,
      completed: 1,
      pending: 2,
      overdue: 1,
      completionRate: 33
    })
    expect(overdueTasks.value.map((t) => t.id)).toEqual(['1'])
    expect(todayTasks.value.map((t) => t.id)).toEqual(['2'])
  })

  it('handles errors and missing toggle target', async () => {
    const { error, fetchTodos, toggleStatus } = useTodos()

    fetchMock.mockRejectedValueOnce(new Error('nope'))
    await expect(fetchTodos()).rejects.toThrow('nope')
    expect(error.value).toBe('nope')

    // No todo in list -> no-op
    await expect(toggleStatus('missing')).resolves.toBeUndefined()
  })
})
