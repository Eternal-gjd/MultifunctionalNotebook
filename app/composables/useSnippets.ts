import { ref, computed } from 'vue'

export interface Snippet {
  id: string
  title: string
  content: string
  category: string
  copyCount: number
  lastCopiedAt?: string
  createdAt: string
  updatedAt: string
  ownerName?: string
  ownerId?: string
}

export interface SnippetsParams {
  category?: string
  sortBy?: 'createdAt' | 'copyCount'
  search?: string
  teamMode?: boolean
}

export function useSnippets() {
  // Helper to avoid TS2321 excessive stack depth on typed routes
  // Force cast to break literal type inference that causes recursion
  const apiFetch = <T>(url: string, opts?: any) =>
    opts !== undefined ? $fetch<T>(url as any, opts) : $fetch<T>(url as any)

  const snippets = ref<Snippet[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const fetchSnippets = async (params?: SnippetsParams) => {
    loading.value = true
    error.value = null
    try {
      const query = new URLSearchParams()
      if (params?.teamMode) query.set('teamMode', 'true')
      if (params?.category && params.category !== '全部') query.set('category', params.category)
      if (params?.sortBy) query.set('sortBy', params.sortBy)
      if (params?.search) query.set('search', params.search)

      const data = await apiFetch<{
        snippets: Snippet[]
        categories: string[]
      }>(`/api/snippets?${query}`)
      snippets.value = data.snippets
      return data
    } catch (e: any) {
      error.value = e.message || '获取片段失败'
      throw e
    } finally {
      loading.value = false
    }
  }

  const createSnippet = async (data: { title: string; content: string; category?: string }) => {
    try {
      const result = await apiFetch<Snippet>('/api/snippets', {
        method: 'POST',
        body: {
          ...data,
          category: data.category || '默认'
        }
      })
      return result
    } catch (e: any) {
      error.value = e.message || '创建片段失败'
      throw e
    }
  }

  const updateSnippet = async (id: string, data: Partial<Snippet>) => {
    try {
      const result = await apiFetch<Snippet>(`/api/snippets/${id}`, {
        method: 'PUT',
        body: data
      })

      // Update local snippet
      const index = snippets.value.findIndex((s) => s.id === id)
      if (index !== -1) {
        snippets.value[index] = { ...snippets.value[index], ...data } as Snippet
      }

      return result
    } catch (e: any) {
      error.value = e.message || '更新片段失败'
      throw e
    }
  }

  const deleteSnippet = async (id: string) => {
    try {
      await apiFetch(`/api/snippets/${id}`, { method: 'DELETE' })

      // Remove from local state
      snippets.value = snippets.value.filter((s) => s.id !== id)
    } catch (e: any) {
      error.value = e.message || '删除片段失败'
      throw e
    }
  }

  const copySnippet = async (id: string) => {
    const snippet = snippets.value.find((s) => s.id === id)
    if (!snippet) return

    try {
      // Copy to clipboard
      await navigator.clipboard.writeText(snippet.content)

      // Track copy count
      await apiFetch(`/api/snippets/${id}`, {
        method: 'PUT',
        body: { copied: true }
      })

      // Update local snippet
      snippet.copyCount++
      snippet.lastCopiedAt = new Date().toISOString()

      return true
    } catch (e: any) {
      error.value = e.message || '复制失败'
      throw e
    }
  }

  const categories = computed(() => {
    const cats = new Set<string>()
    snippets.value.forEach((s) => {
      if (s.category) cats.add(s.category)
    })
    return ['全部', ...Array.from(cats)]
  })

  const mostUsed = computed(() => {
    return [...snippets.value].sort((a, b) => b.copyCount - a.copyCount).slice(0, 10)
  })

  const recentlyCreated = computed(() => {
    return [...snippets.value]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 10)
  })

  return {
    snippets,
    loading,
    error,
    fetchSnippets,
    createSnippet,
    updateSnippet,
    deleteSnippet,
    copySnippet,
    categories,
    mostUsed,
    recentlyCreated
  }
}
