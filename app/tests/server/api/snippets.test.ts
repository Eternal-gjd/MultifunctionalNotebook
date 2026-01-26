import { describe, it, expect, vi, beforeEach } from 'vitest'
import { installNitroTestGlobals, createMockEvent } from '../../utils/testHelpers'

installNitroTestGlobals()

const mocks = vi.hoisted(() => {
  return {
    Snippet: {
      find: vi.fn(),
      distinct: vi.fn(),
      create: vi.fn(),
      findOne: vi.fn(),
      findOneAndDelete: vi.fn()
    },
    requireAuth: vi
      .fn()
      .mockResolvedValue({ id: 'user1', email: 'test@test.com', role: 'user', name: 'Test' })
  }
})

vi.mock('~/server/models', () => ({ Snippet: mocks.Snippet }))
vi.mock('~/server/utils/auth', () => ({ requireAuth: mocks.requireAuth }))

describe('API: /api/snippets', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('GET supports sorting by copyCount', async () => {
    const sortSpy = vi.fn().mockReturnThis()
    mocks.Snippet.find.mockReturnValue({ sort: sortSpy, lean: vi.fn().mockResolvedValue([]) })
    mocks.Snippet.distinct.mockResolvedValue([])

    const { default: handler } = await import('~/server/api/snippets/index.get')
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

    mocks.Snippet.create.mockResolvedValue({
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

    mocks.Snippet.findOne.mockResolvedValue(null)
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
    mocks.Snippet.findOne.mockResolvedValue(snippet)

    const updated = await handler(createMockEvent({ title: 'New', copied: true }, { id: 's2' }))
    expect(snippet.title).toBe('New')
    expect(snippet.copyCount).toBe(2)
    expect(snippet.lastCopiedAt).toBeInstanceOf(Date)
    expect(updated.copyCount).toBe(2)
  })

  it('DELETE removes snippet and 404s when missing', async () => {
    const { default: handler } = await import('~/server/api/snippets/[id].delete')

    mocks.Snippet.findOneAndDelete.mockResolvedValue(null)
    await expect(handler(createMockEvent(undefined, { id: 'missing' }))).rejects.toMatchObject({
      statusCode: 404
    })

    mocks.Snippet.findOneAndDelete.mockResolvedValue({ _id: { toString: () => 's1' } })
    await expect(handler(createMockEvent(undefined, { id: 's1' }))).resolves.toEqual({
      success: true
    })
  })
})
