import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockSnippet = {
  find: vi.fn(),
  distinct: vi.fn(),
  create: vi.fn(),
  findOne: vi.fn(),
  findOneAndDelete: vi.fn()
}
const mockRequireAuth = vi.fn().mockResolvedValue({
  id: 'user1',
  email: 'test@test.com',
  role: 'user',
  name: 'Test'
})

vi.mock('~/server/models', () => ({
  Snippet: mockSnippet,
  User: { find: vi.fn(), findById: vi.fn(), countDocuments: vi.fn() },
  Password: { find: vi.fn(), countDocuments: vi.fn() },
  Transaction: { find: vi.fn(), countDocuments: vi.fn(), aggregate: vi.fn() },
  Category: { find: vi.fn() },
  Account: { find: vi.fn() },
  Bookmark: { find: vi.fn() },
  Todo: { find: vi.fn() },
  Note: { find: vi.fn() },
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

describe('API: /api/snippets', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('GET supports sorting by copyCount', async () => {
    const { default: handler } = await import('~/server/api/snippets/index.get')
    const sortSpy = vi.fn().mockReturnThis()
    mockSnippet.find.mockReturnValue({ sort: sortSpy, lean: vi.fn().mockResolvedValue([]) })
    mockSnippet.distinct.mockResolvedValue([])

    await handler(createMockEvent(undefined, {}, { sortBy: 'copyCount' }))
    expect(sortSpy).toHaveBeenCalledWith({ copyCount: -1, createdAt: -1 })
  })

  it('POST validates title/content and creates snippet', async () => {
    const { default: handler } = await import('~/server/api/snippets/index.post')
    await expect(handler(createMockEvent({ content: 'x' }))).rejects.toMatchObject({
      statusCode: 400
    })
    await expect(handler(createMockEvent({ title: 'x' }))).rejects.toMatchObject({
      statusCode: 400
    })

    mockSnippet.create.mockResolvedValue({
      _id: { toString: () => 's1' },
      title: 'T',
      content: 'C',
      category: '默认',
      copyCount: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    })

    const created = await handler(createMockEvent({ title: 'T', content: 'C' }))
    expect(created).toMatchObject({ id: 's1', copyCount: 0 })
  })

  it('PUT updates and increments copy count when copied=true', async () => {
    const { default: handler } = await import('~/server/api/snippets/[id].put')

    mockSnippet.findOne.mockResolvedValue(null)
    await expect(handler(createMockEvent({}, { id: 'missing' }))).rejects.toMatchObject({
      statusCode: 404
    })

    const snippet: any = {
      _id: { toString: () => 's2' },
      title: 'Old',
      content: 'Old',
      category: '默认',
      copyCount: 1,
      lastCopiedAt: undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
      save: vi.fn().mockResolvedValue(undefined)
    }
    mockSnippet.findOne.mockResolvedValue(snippet)

    const updated = await handler(createMockEvent({ title: 'New', copied: true }, { id: 's2' }))
    expect(snippet.title).toBe('New')
    expect(snippet.copyCount).toBe(2)
    expect(snippet.lastCopiedAt).toBeInstanceOf(Date)
    expect(updated.copyCount).toBe(2)
  })

  it('DELETE removes snippet and 404s when missing', async () => {
    const { default: handler } = await import('~/server/api/snippets/[id].delete')

    mockSnippet.findOneAndDelete.mockResolvedValue(null)
    await expect(handler(createMockEvent(undefined, { id: 'missing' }))).rejects.toMatchObject({
      statusCode: 404
    })

    mockSnippet.findOneAndDelete.mockResolvedValue({ _id: { toString: () => 's1' } })
    await expect(handler(createMockEvent(undefined, { id: 's1' }))).resolves.toEqual({
      success: true
    })
  })
})
