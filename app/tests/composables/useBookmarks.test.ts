import { Window } from 'happy-dom'
const window = new Window()
Object.assign(globalThis, {
  window,
  document: window.document,
  navigator: window.navigator,
  Node: window.Node,
  Element: window.Element,
  HTMLElement: window.HTMLElement,
  SVGElement: (window as any).SVGElement || window.Element
})

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useBookmarks } from '~/composables/useBookmarks'
import { createMockFetch } from '../utils/testHelpers'

// Mock $fetch
const fetchMock = createMockFetch()
global.$fetch = fetchMock as any

describe('useBookmarks', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
  })

  it('fetchBookmarks builds query and updates state', async () => {
    const mockData = {
      bookmarks: [
        {
          id: '1',
          url: 'u',
          title: 't',
          category: 'Work',
          visitCount: 0,
          createdAt: '2026-01-01',
          updatedAt: '2026-01-01'
        }
      ],
      categories: ['全部', 'Work']
    }
    fetchMock.mockResolvedValueOnce(mockData as any)

    const { bookmarks, fetchBookmarks } = useBookmarks()
    const res = await fetchBookmarks({ category: 'Work', search: 'x' })
    expect(res).toEqual(mockData)
    expect(bookmarks.value).toEqual(mockData.bookmarks as any)
    expect($fetch).toHaveBeenCalledWith('/api/bookmarks?category=Work&search=x')
  })

  it('fetchMeta posts to fetch-meta endpoint', async () => {
    fetchMock.mockResolvedValueOnce({ url: 'u', title: 't' } as any)
    const { fetchMeta } = useBookmarks()
    await fetchMeta('u')
    expect($fetch).toHaveBeenCalledWith('/api/bookmarks/fetch-meta', {
      method: 'POST',
      body: { url: 'u' }
    })
  })

  it('create/update/delete update local state', async () => {
    fetchMock
      .mockResolvedValueOnce({
        id: 'b2',
        url: 'u',
        title: 't',
        category: '默认',
        visitCount: 0,
        createdAt: '',
        updatedAt: ''
      } as any)
      .mockResolvedValueOnce({} as any)
      .mockResolvedValueOnce({} as any)

    const { bookmarks, createBookmark, updateBookmark, deleteBookmark } = useBookmarks()
    await createBookmark({ url: 'u', title: 't' })
    expect($fetch).toHaveBeenCalledWith('/api/bookmarks', {
      method: 'POST',
      body: expect.objectContaining({ url: 'u', title: 't', category: '默认' })
    })

    bookmarks.value = [
      {
        id: '1',
        url: 'u',
        title: 'old',
        category: '默认',
        visitCount: 0,
        createdAt: '',
        updatedAt: ''
      } as any
    ]
    await updateBookmark('1', { title: 'new' } as any)
    expect(bookmarks.value[0].title).toBe('new')

    await deleteBookmark('1')
    expect(bookmarks.value).toEqual([])
  })

  it('visitBookmark increments count and sets lastVisitedAt', async () => {
    fetchMock.mockResolvedValueOnce({} as any)
    const { bookmarks, visitBookmark } = useBookmarks()
    bookmarks.value = [
      {
        id: '1',
        url: 'u',
        title: 't',
        category: '默认',
        visitCount: 1,
        createdAt: '2026-01-01',
        updatedAt: '2026-01-01'
      } as any
    ]

    await visitBookmark('1')
    expect(bookmarks.value[0].visitCount).toBe(2)
    expect(bookmarks.value[0].lastVisitedAt).toBeDefined()
  })

  it('computed categories/mostVisited/recentlyAdded', () => {
    const { bookmarks, categories, mostVisited, recentlyAdded } = useBookmarks()
    bookmarks.value = [
      {
        id: '1',
        category: 'A',
        visitCount: 5,
        createdAt: '2026-01-01',
        url: '',
        title: '',
        updatedAt: ''
      },
      {
        id: '2',
        category: 'B',
        visitCount: 10,
        createdAt: '2026-01-03',
        url: '',
        title: '',
        updatedAt: ''
      }
    ] as any

    expect(categories.value).toEqual(['全部', 'A', 'B'])
    expect(mostVisited.value[0].id).toBe('2')
    expect(recentlyAdded.value[0].id).toBe('2')
  })

  it('importBookmarks returns result and surfaces errors', async () => {
    fetchMock
      .mockResolvedValueOnce({ imported: 1, skipped: 0, errors: [] } as any)
      .mockRejectedValueOnce(new Error('bad'))

    const { importBookmarks, error } = useBookmarks()
    const res = await importBookmarks([{ url: 'u' }])
    expect(res.imported).toBe(1)
    expect($fetch).toHaveBeenCalledWith('/api/bookmarks/import', {
      method: 'POST',
      body: { bookmarks: [{ url: 'u' }] }
    })

    await expect(importBookmarks([{ url: 'u2' }])).rejects.toThrow('bad')
    expect(error.value).toBe('bad')
  })
})
