import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useNotes } from '~/composables/useNotes'
import { createMockFetch } from '../utils/testHelpers'

// Mock $fetch
const fetchMock = createMockFetch()
global.$fetch = fetchMock as any

describe('useNotes', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('fetchNotes', () => {
    it('should fetch notes successfully', async () => {
      const mockData = {
        notes: [
          {
            id: '1',
            title: 'Test Note',
            content: 'Test content',
            category: '工作',
            tags: ['test'],
            isFavorite: false,
            createdAt: '2024-01-01',
            updatedAt: '2024-01-01'
          }
        ],
        categories: ['全部', '工作']
      }

      fetchMock.mockResolvedValueOnce(mockData)

      const { notes, loading, error, fetchNotes } = useNotes()

      expect(loading.value).toBe(false)

      await fetchNotes()

      expect(loading.value).toBe(false)
      expect(error.value).toBeNull()
      expect(notes.value).toEqual(mockData.notes)
      expect($fetch).toHaveBeenCalledWith('/api/notes?')
    })

    it('should fetch notes with search params', async () => {
      const mockData = {
        notes: [],
        categories: ['全部']
      }

      fetchMock.mockResolvedValueOnce(mockData)

      const { fetchNotes } = useNotes()

      await fetchNotes({ search: 'test', category: '工作', favorite: true })

      expect($fetch).toHaveBeenCalledWith(
        '/api/notes?search=test&category=%E5%B7%A5%E4%BD%9C&favorite=true'
      )
    })

    it('should handle fetch error', async () => {
      const mockError = new Error('Network error')
      fetchMock.mockRejectedValueOnce(mockError)

      const { error, fetchNotes } = useNotes()

      await expect(fetchNotes()).rejects.toThrow('Network error')
      expect(error.value).toBe('Network error')
    })
  })

  describe('createNote', () => {
    it('should create a note successfully', async () => {
      const newNote = {
        id: '2',
        title: 'New Note',
        content: 'New content',
        category: '学习',
        tags: [],
        isFavorite: false,
        createdAt: '2024-01-02',
        updatedAt: '2024-01-02'
      }

      fetchMock.mockResolvedValueOnce(newNote)

      const { createNote } = useNotes()

      const result = await createNote({
        title: 'New Note',
        content: 'New content',
        category: '学习'
      })

      expect(result).toEqual(newNote)
      expect($fetch).toHaveBeenCalledWith('/api/notes', {
        method: 'POST',
        body: {
          title: 'New Note',
          content: 'New content',
          category: '学习',
          tags: []
        }
      })
    })

    it('should use default category if not provided', async () => {
      fetchMock.mockResolvedValueOnce({})

      const { createNote } = useNotes()

      await createNote({
        title: 'Test',
        content: 'Content'
      })

      expect($fetch).toHaveBeenCalledWith('/api/notes', {
        method: 'POST',
        body: {
          title: 'Test',
          content: 'Content',
          category: '默认',
          tags: []
        }
      })
    })
  })

  describe('updateNote', () => {
    it('should update a note successfully', async () => {
      const updatedNote = {
        id: '1',
        title: 'Updated',
        content: 'Updated content',
        category: '工作',
        tags: [],
        isFavorite: true,
        createdAt: '2024-01-01',
        updatedAt: '2024-01-02'
      }

      fetchMock.mockResolvedValueOnce(updatedNote)

      const { updateNote } = useNotes()

      const result = await updateNote('1', { title: 'Updated', isFavorite: true })

      expect(result).toEqual(updatedNote)
      expect($fetch).toHaveBeenCalledWith('/api/notes/1', {
        method: 'PUT',
        body: { title: 'Updated', isFavorite: true }
      })
    })
  })

  describe('deleteNote', () => {
    it('should delete a note successfully', async () => {
      fetchMock.mockResolvedValueOnce({})

      const { notes, deleteNote } = useNotes()

      // Add a note to state
      notes.value = [
        {
          id: '1',
          title: 'Test',
          content: 'Content',
          category: '工作',
          tags: [],
          isFavorite: false,
          createdAt: '2024-01-01',
          updatedAt: '2024-01-01'
        }
      ]

      await deleteNote('1')

      expect(notes.value).toEqual([])
      expect($fetch).toHaveBeenCalledWith('/api/notes/1', { method: 'DELETE' })
    })
  })

  describe('computed properties', () => {
    it('should compute categories correctly', () => {
      const { notes, categories } = useNotes()

      notes.value = [
        {
          id: '1',
          category: '工作',
          title: '',
          content: '',
          tags: [],
          isFavorite: false,
          createdAt: '',
          updatedAt: ''
        },
        {
          id: '2',
          category: '学习',
          title: '',
          content: '',
          tags: [],
          isFavorite: false,
          createdAt: '',
          updatedAt: ''
        },
        {
          id: '3',
          category: '工作',
          title: '',
          content: '',
          tags: [],
          isFavorite: false,
          createdAt: '',
          updatedAt: ''
        }
      ]

      expect(categories.value).toEqual(['全部', '工作', '学习'])
    })

    it('should compute tags correctly', () => {
      const { notes, tags } = useNotes()

      notes.value = [
        {
          id: '1',
          tags: ['vue', 'js'],
          category: '',
          title: '',
          content: '',
          isFavorite: false,
          createdAt: '',
          updatedAt: ''
        },
        {
          id: '2',
          tags: ['vue', 'ts'],
          category: '',
          title: '',
          content: '',
          isFavorite: false,
          createdAt: '',
          updatedAt: ''
        }
      ]

      expect(tags.value).toEqual(['全部', 'vue', 'js', 'ts'])
    })
  })
})
