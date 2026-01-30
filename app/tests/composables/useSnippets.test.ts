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
import { useSnippets } from '~/composables/useSnippets'
import { createMockFetch } from '../utils/testHelpers'

// Mock $fetch
const fetchMock = createMockFetch()
global.$fetch = fetchMock as any

describe('useSnippets', () => {
  beforeEach(() => {
    const nav: any = (globalThis as any).navigator
    // happy-dom provides navigator with a read-only clipboard getter.
    Object.defineProperty(nav, 'clipboard', {
      value: { writeText: vi.fn() },
      configurable: true
    })
    vi.clearAllMocks()
  })

  afterEach(() => {
  })

  it('fetchSnippets builds query and updates state', async () => {
    const mockData = {
      snippets: [
        {
          id: '1',
          title: 't',
          content: 'c',
          category: '默认',
          copyCount: 0,
          createdAt: '',
          updatedAt: ''
        }
      ],
      categories: ['全部']
    }
    fetchMock.mockResolvedValueOnce(mockData as any)
    const { snippets, fetchSnippets } = useSnippets()

    await fetchSnippets({ sortBy: 'copyCount', search: 'x' })
    expect(snippets.value).toEqual(mockData.snippets as any)
    expect($fetch).toHaveBeenCalledWith('/api/snippets?sortBy=copyCount&search=x')
  })

  it('create/update/delete update local state', async () => {
    fetchMock
      .mockResolvedValueOnce({ id: 's1' } as any)
      .mockResolvedValueOnce({} as any)
      .mockResolvedValueOnce({} as any)

    const { snippets, createSnippet, updateSnippet, deleteSnippet } = useSnippets()
    await createSnippet({ title: 't', content: 'c' })
    expect($fetch).toHaveBeenCalledWith('/api/snippets', {
      method: 'POST',
      body: { title: 't', content: 'c', category: '默认' }
    })

    snippets.value = [
      {
        id: '1',
        title: 'old',
        content: 'c',
        category: '默认',
        copyCount: 0,
        createdAt: '',
        updatedAt: ''
      } as any
    ]
    await updateSnippet('1', { title: 'new' } as any)
    expect(snippets.value[0].title).toBe('new')

    await deleteSnippet('1')
    expect(snippets.value).toEqual([])
  })

  it('copySnippet writes to clipboard and tracks copy count', async () => {
    fetchMock.mockResolvedValueOnce({} as any)
    const { snippets, copySnippet } = useSnippets()
    snippets.value = [
      {
        id: '1',
        title: 't',
        content: 'hello',
        category: '默认',
        copyCount: 1,
        createdAt: '',
        updatedAt: ''
      } as any
    ]

    const ok = await copySnippet('1')
    expect(ok).toBe(true)
    expect((navigator as any).clipboard.writeText).toHaveBeenCalledWith('hello')
    expect($fetch).toHaveBeenCalledWith('/api/snippets/1', {
      method: 'PUT',
      body: { copied: true }
    })
    expect(snippets.value[0].copyCount).toBe(2)
    expect(snippets.value[0].lastCopiedAt).toBeDefined()
  })

  it('computed categories/mostUsed/recentlyCreated', () => {
    const { snippets, categories, mostUsed, recentlyCreated } = useSnippets()
    snippets.value = [
      {
        id: '1',
        category: 'A',
        copyCount: 5,
        createdAt: '2026-01-01',
        title: '',
        content: '',
        updatedAt: ''
      },
      {
        id: '2',
        category: 'B',
        copyCount: 10,
        createdAt: '2026-01-03',
        title: '',
        content: '',
        updatedAt: ''
      }
    ] as any

    expect(categories.value).toEqual(['全部', 'A', 'B'])
    expect(mostUsed.value[0].id).toBe('2')
    expect(recentlyCreated.value[0].id).toBe('2')
  })
})
