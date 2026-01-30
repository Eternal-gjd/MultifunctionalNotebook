import { ref, computed } from 'vue'

export interface Todo {
  id: string
  title: string
  description?: string
  category: string
  status: 'pending' | 'completed'
  priority: 'low' | 'medium' | 'high'
  dueDate?: string
  completedAt?: string
  createdAt: string
  updatedAt: string
  ownerName?: string
  ownerId?: string
}

export interface TodosParams {
  category?: string
  status?: 'pending' | 'completed'
  priority?: 'low' | 'medium' | 'high'
  search?: string
  teamMode?: boolean
}

export interface TodoStats {
  total: number
  completed: number
  pending: number
  overdue: number
  completionRate: number
}

export function useTodos() {
  // Helper to avoid TS2321 excessive stack depth on typed routes
  // Force cast to break literal type inference that causes recursion
  const apiFetch = <T>(url: string, opts?: any) =>
    opts !== undefined ? $fetch<T>(url as any, opts) : $fetch<T>(url as any)

  const todos = ref<Todo[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const fetchTodos = async (params?: TodosParams) => {
    loading.value = true
    error.value = null
    try {
      const query = new URLSearchParams()
      if (params?.teamMode) query.set('teamMode', 'true')
      if (params?.category && params.category !== '全部') query.set('category', params.category)
      if (params?.status) query.set('status', params.status)
      if (params?.priority) query.set('priority', params.priority)
      if (params?.search) query.set('search', params.search)

      const data = await apiFetch<{ todos: Todo[]; categories: string[] }>(`/api/todos?${query}`)
      todos.value = data.todos
      return data
    } catch (e: any) {
      error.value = e.message || '获取任务失败'
      throw e
    } finally {
      loading.value = false
    }
  }

  const createTodo = async (data: {
    title: string
    description?: string
    category?: string
    priority?: 'low' | 'medium' | 'high'
    dueDate?: string
  }) => {
    try {
      const result = await apiFetch<Todo>('/api/todos', {
        method: 'POST',
        body: {
          ...data,
          category: data.category || '默认',
          priority: data.priority || 'medium',
          status: 'pending'
        }
      })
      return result
    } catch (e: any) {
      error.value = e.message || '创建任务失败'
      throw e
    }
  }

  const updateTodo = async (id: string, data: Partial<Todo>) => {
    try {
      const result = await apiFetch<Todo>(`/api/todos/${id}`, {
        method: 'PUT',
        body: data
      })

      // Update local todo
      const index = todos.value.findIndex((t) => t.id === id)
      if (index !== -1) {
        todos.value[index] = { ...todos.value[index], ...data } as Todo
      }

      return result
    } catch (e: any) {
      error.value = e.message || '更新任务失败'
      throw e
    }
  }

  const deleteTodo = async (id: string) => {
    try {
      await apiFetch(`/api/todos/${id}`, { method: 'DELETE' })

      // Remove from local state
      todos.value = todos.value.filter((t) => t.id !== id)
    } catch (e: any) {
      error.value = e.message || '删除任务失败'
      throw e
    }
  }

  const toggleStatus = async (id: string) => {
    const todo = todos.value.find((t) => t.id === id)
    if (!todo) return

    const newStatus = todo.status === 'completed' ? 'pending' : 'completed'
    const updateData: Partial<Todo> = { status: newStatus }

    if (newStatus === 'completed') {
      updateData.completedAt = new Date().toISOString()
    } else {
      updateData.completedAt = undefined
    }

    return await updateTodo(id, updateData)
  }

  const categories = computed(() => {
    const cats = new Set<string>()
    todos.value.forEach((t) => {
      if (t.category) cats.add(t.category)
    })
    return ['全部', ...Array.from(cats)]
  })

  const stats = computed<TodoStats>(() => {
    const total = todos.value.length
    const completed = todos.value.filter((t) => t.status === 'completed').length
    const pending = todos.value.filter((t) => t.status === 'pending').length

    const now = new Date()
    const overdue = todos.value.filter(
      (t) => t.status === 'pending' && t.dueDate && new Date(t.dueDate) < now
    ).length

    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0

    return {
      total,
      completed,
      pending,
      overdue,
      completionRate
    }
  })

  const todayTasks = computed(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    return todos.value.filter((t) => {
      if (t.status === 'completed' || !t.dueDate) return false
      const due = new Date(t.dueDate)
      return due >= today && due < tomorrow
    })
  })

  const overdueTasks = computed(() => {
    const now = new Date()
    return todos.value.filter(
      (t) => t.status === 'pending' && t.dueDate && new Date(t.dueDate) < now
    )
  })

  const pendingTasks = computed(() => todos.value.filter((t) => t.status === 'pending'))

  const completedTasks = computed(() => todos.value.filter((t) => t.status === 'completed'))

  return {
    todos,
    loading,
    error,
    fetchTodos,
    createTodo,
    updateTodo,
    deleteTodo,
    toggleStatus,
    categories,
    stats,
    todayTasks,
    overdueTasks,
    pendingTasks,
    completedTasks
  }
}
