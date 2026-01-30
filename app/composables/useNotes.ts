import { ref, computed } from 'vue'

export interface Note {
  id: string
  title: string
  content: string
  category: string
  tags: string[]
  isFavorite: boolean
  createdAt: string
  updatedAt: string
  ownerName?: string
  ownerId?: string
}

export interface NotesParams {
  search?: string
  category?: string
  favorite?: boolean
  teamMode?: boolean
}

export function useNotes() {
  // Helper to avoid TS2321 excessive stack depth on typed routes
  // Force cast to break literal type inference that causes recursion
  const apiFetch = <T>(url: string, opts?: any) =>
    opts !== undefined ? $fetch<T>(url as any, opts) : $fetch<T>(url as any)

  const notes = ref<Note[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const fetchNotes = async (params?: NotesParams) => {
    loading.value = true
    error.value = null
    try {
      const query = new URLSearchParams()
      if (params?.teamMode) query.set('teamMode', 'true')
      if (params?.search) query.set('search', params.search)
      if (params?.category && params.category !== '全部') query.set('category', params.category)
      if (params?.favorite) query.set('favorite', 'true')

      const data = await apiFetch<{ notes: Note[]; categories: string[] }>(`/api/notes?${query}`)
      notes.value = data.notes
      return data
    } catch (e: any) {
      error.value = e.message || '获取笔记失败'
      throw e
    } finally {
      loading.value = false
    }
  }

  const createNote = async (data: {
    title: string
    content: string
    category?: string
    tags?: string[]
  }) => {
    try {
      const result = await apiFetch<Note>('/api/notes', {
        method: 'POST',
        body: {
          ...data,
          category: data.category || '默认',
          tags: data.tags || []
        }
      })
      return result
    } catch (e: any) {
      error.value = e.message || '创建笔记失败'
      throw e
    }
  }

  const updateNote = async (
    id: string,
    data: Partial<{
      title: string
      content: string
      category: string
      tags: string[]
      isFavorite: boolean
    }>
  ) => {
    try {
      const result = await apiFetch<Note>(`/api/notes/${id}`, {
        method: 'PUT',
        body: data
      })

      // Update local note if it exists
      const noteIndex = notes.value.findIndex((n) => n.id === id)
      if (noteIndex !== -1) {
        notes.value[noteIndex] = { ...notes.value[noteIndex], ...data } as Note
      }

      return result
    } catch (e: any) {
      error.value = e.message || '更新笔记失败'
      throw e
    }
  }

  const deleteNote = async (id: string) => {
    try {
      await apiFetch(`/api/notes/${id}`, { method: 'DELETE' })

      // Remove from local state
      notes.value = notes.value.filter((n) => n.id !== id)
    } catch (e: any) {
      error.value = e.message || '删除笔记失败'
      throw e
    }
  }

  const categories = computed(() => {
    const cats = new Set<string>()
    notes.value.forEach((n) => {
      if (n.category) cats.add(n.category)
    })
    return ['全部', ...Array.from(cats)]
  })

  const tags = computed(() => {
    const allTags = new Set<string>()
    notes.value.forEach((n) => {
      n.tags?.forEach((tag) => allTags.add(tag))
    })
    return ['全部', ...Array.from(allTags)]
  })

  return {
    notes,
    loading,
    error,
    fetchNotes,
    createNote,
    updateNote,
    deleteNote,
    categories,
    tags
  }
}
