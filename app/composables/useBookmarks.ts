import { ref, computed } from 'vue'

export interface Bookmark {
  id: string
  url: string
  title: string
  description?: string
  favicon?: string
  image?: string
  category: string
  notes?: string
  visitCount: number
  lastVisitedAt?: string
  createdAt: string
  updatedAt: string
  ownerName?: string
  ownerId?: string
}

export interface BookmarksParams {
  category?: string
  search?: string
  teamMode?: boolean
}

export interface BookmarkMeta {
  url: string
  title: string
  description?: string
  favicon?: string
  image?: string
}

export function useBookmarks() {
  // Helper to avoid TS2321 excessive stack depth on typed routes
  // Force cast to break literal type inference that causes recursion
  const apiFetch = <T>(url: string, opts?: any) =>
    opts !== undefined ? $fetch<T>(url as any, opts) : $fetch<T>(url as any)

  const bookmarks = ref<Bookmark[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const fetchBookmarks = async (params?: BookmarksParams) => {
    loading.value = true
    error.value = null
    try {
      const query = new URLSearchParams()
      if (params?.teamMode) query.set('teamMode', 'true')
      if (params?.category && params.category !== '全部') query.set('category', params.category)
      if (params?.search) query.set('search', params.search)

      const data = await apiFetch<{
        bookmarks: Bookmark[]
        categories: string[]
      }>(`/api/bookmarks?${query}`)
      bookmarks.value = data.bookmarks
      return data
    } catch (e: any) {
      error.value = e.message || '获取书签失败'
      throw e
    } finally {
      loading.value = false
    }
  }

  const fetchMeta = async (url: string) => {
    try {
      const data = await apiFetch<BookmarkMeta>('/api/bookmarks/fetch-meta', {
        method: 'POST',
        body: { url }
      })
      return data
    } catch (e: any) {
      error.value = e.message || '获取网页信息失败'
      throw e
    }
  }

  const createBookmark = async (data: {
    url: string
    title: string
    description?: string
    favicon?: string
    image?: string
    category?: string
    notes?: string
  }) => {
    try {
      const result = await apiFetch<Bookmark>('/api/bookmarks', {
        method: 'POST',
        body: {
          ...data,
          category: data.category || '默认'
        }
      })
      return result
    } catch (e: any) {
      error.value = e.message || '创建书签失败'
      throw e
    }
  }

  const updateBookmark = async (id: string, data: Partial<Bookmark>) => {
    try {
      const result = await apiFetch<Bookmark>(`/api/bookmarks/${id}`, {
        method: 'PUT',
        body: data
      })

      // Update local bookmark
      const index = bookmarks.value.findIndex((b) => b.id === id)
      if (index !== -1) {
        bookmarks.value[index] = { ...bookmarks.value[index], ...data } as Bookmark
      }

      return result
    } catch (e: any) {
      error.value = e.message || '更新书签失败'
      throw e
    }
  }

  const deleteBookmark = async (id: string) => {
    try {
      await apiFetch(`/api/bookmarks/${id}`, { method: 'DELETE' })

      // Remove from local state
      bookmarks.value = bookmarks.value.filter((b) => b.id !== id)
    } catch (e: any) {
      error.value = e.message || '删除书签失败'
      throw e
    }
  }

  const visitBookmark = async (id: string) => {
    try {
      await apiFetch(`/api/bookmarks/${id}`, {
        method: 'PUT',
        body: { visited: true }
      })

      // Update local bookmark
      const bookmark = bookmarks.value.find((b) => b.id === id)
      if (bookmark) {
        bookmark.visitCount++
        bookmark.lastVisitedAt = new Date().toISOString()
      }
    } catch (e: any) {
      error.value = e.message || '更新访问次数失败'
      throw e
    }
  }

  const importBookmarks = async (bookmarks: Array<Partial<Bookmark>>) => {
    try {
      const result = await apiFetch<{
        imported: number
        skipped: number
        errors: string[]
      }>('/api/bookmarks/import', {
        method: 'POST',
        body: { bookmarks }
      })
      return result
    } catch (e: any) {
      error.value = e.message || '导入书签失败'
      throw e
    }
  }

  const categories = computed(() => {
    const cats = new Set<string>()
    bookmarks.value.forEach((b) => {
      if (b.category) cats.add(b.category)
    })
    return ['全部', ...Array.from(cats)]
  })

  const mostVisited = computed(() => {
    return [...bookmarks.value].sort((a, b) => b.visitCount - a.visitCount).slice(0, 10)
  })

  const recentlyAdded = computed(() => {
    return [...bookmarks.value]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 10)
  })

  return {
    bookmarks,
    loading,
    error,
    fetchBookmarks,
    fetchMeta,
    createBookmark,
    updateBookmark,
    deleteBookmark,
    visitBookmark,
    importBookmarks,
    categories,
    mostVisited,
    recentlyAdded
  }
}
