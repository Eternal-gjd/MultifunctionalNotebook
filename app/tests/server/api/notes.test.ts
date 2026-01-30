import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockNote = {
  find: vi.fn(),
  distinct: vi.fn(),
  create: vi.fn(),
  findOne: vi.fn(),
  findOneAndDelete: vi.fn()
}

const mockRequireAuth = vi
  .fn()
  .mockResolvedValue({ id: 'user1', email: 'test@test.com', role: 'user', name: 'Test' })

vi.mock('~/server/models', () => ({
  Note: mockNote,
  User: { find: vi.fn(), findById: vi.fn(), countDocuments: vi.fn() },
  Password: { find: vi.fn(), countDocuments: vi.fn() },
  Transaction: { find: vi.fn(), countDocuments: vi.fn(), aggregate: vi.fn() },
  Category: { find: vi.fn() },
  Account: { find: vi.fn() },
  Bookmark: { find: vi.fn() },
  Todo: { find: vi.fn() },
  Snippet: { find: vi.fn() },
  SystemConfig: { find: vi.fn() },
  AuditLog: { find: vi.fn() },
  Team: { findOne: vi.fn() }
}))
vi.mock('~/server/utils/auth', () => ({
  requireAuth: mockRequireAuth,
  requireAdmin: vi.fn()
}))

import { installNitroTestGlobals, createMockEvent } from '../../utils/testHelpers'

installNitroTestGlobals()

function chainFind<T>(rows: T[]) {
  return {
    sort: vi.fn().mockReturnThis(),
    lean: vi.fn().mockResolvedValue(rows)
  }
}

describe('API: /api/notes', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('GET returns notes for authenticated user with filters (search/favorite/category)', async () => {
    const { default: handler } = await import('~/server/api/notes/index.get')
    const now = new Date('2026-01-01T00:00:00.000Z')
    mockNote.find.mockReturnValue(
      chainFind([
        {
          _id: { toString: () => 'n1' },
          title: 'Hello',
          content: 'World',
          category: 'Work',
          tags: ['a'],
          isFavorite: true,
          createdAt: now,
          updatedAt: now
        }
      ])
    )
    mockNote.distinct.mockResolvedValue(['Work', '', null])

    const event = createMockEvent(
      undefined,
      {},
      { category: 'Work', search: 'hello', favorite: 'true' }
    )
    const result = await handler(event)

    expect(mockNote.find).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'user1',
        category: 'Work',
        isFavorite: true,
        $or: [
          { title: { $regex: 'hello', $options: 'i' } },
          { content: { $regex: 'hello', $options: 'i' } }
        ]
      })
    )
    expect(result.categories).toEqual(['全部', 'Work'])
    expect(result.notes[0]).toMatchObject({ id: 'n1', title: 'Hello', isFavorite: true })
  })

  it('POST creates note and validates title', async () => {
    const { default: handler } = await import('~/server/api/notes/index.post')

    await expect(handler(createMockEvent({}))).rejects.toMatchObject({ statusCode: 400 })

    const now = new Date('2026-01-01T00:00:00.000Z')
    mockNote.create.mockResolvedValue({
      _id: { toString: () => 'n2' },
      title: 'T',
      content: '',
      category: '默认',
      tags: [],
      isFavorite: false,
      createdAt: now,
      updatedAt: now
    })

    const created = await handler(createMockEvent({ title: 'T' }))
    expect(mockNote.create).toHaveBeenCalledWith(
      expect.objectContaining({ userId: 'user1', title: 'T', category: '默认', content: '' })
    )
    expect(created).toMatchObject({ id: 'n2', title: 'T' })
  })

  it('PUT updates fields and 404s when missing', async () => {
    const { default: handler } = await import('~/server/api/notes/[id].put')

    mockNote.findOne.mockResolvedValue(null)
    await expect(handler(createMockEvent({ title: 'X' }, { id: 'missing' }))).rejects.toMatchObject(
      { statusCode: 404 }
    )

    const note: any = {
      _id: { toString: () => 'n3' },
      title: 'Old',
      content: 'C',
      category: '默认',
      tags: [],
      isFavorite: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      save: vi.fn().mockResolvedValue(undefined)
    }
    mockNote.findOne.mockResolvedValue(note)

    const updated = await handler(createMockEvent({ title: 'New', isFavorite: true }, { id: 'n3' }))
    expect(note.title).toBe('New')
    expect(note.isFavorite).toBe(true)
    expect(note.save).toHaveBeenCalled()
    expect(updated).toMatchObject({ id: 'n3', title: 'New', isFavorite: true })
  })

  it('DELETE removes note and 404s when missing', async () => {
    const { default: handler } = await import('~/server/api/notes/[id].delete')

    mockNote.findOneAndDelete.mockResolvedValue(null)
    await expect(handler(createMockEvent(undefined, { id: 'missing' }))).rejects.toMatchObject({
      statusCode: 404
    })

    mockNote.findOneAndDelete.mockResolvedValue({ _id: { toString: () => 'n1' } })
    await expect(handler(createMockEvent(undefined, { id: 'n1' }))).resolves.toEqual({
      success: true
    })
  })
})
