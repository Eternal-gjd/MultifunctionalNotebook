import { describe, it, expect, vi, beforeEach } from 'vitest'
import { installNitroTestGlobals, createMockEvent } from '../../utils/testHelpers'

installNitroTestGlobals()

const mocks = vi.hoisted(() => {
  return {
    Bookmark: {
      find: vi.fn(),
      distinct: vi.fn(),
      create: vi.fn(),
      findOne: vi.fn(),
      findOneAndDelete: vi.fn(),
      findOneAndUpdate: vi.fn(),
      deleteOne: vi.fn()
    },
    requireAuth: vi
      .fn()
      .mockResolvedValue({ id: 'user1', email: 'test@test.com', role: 'user', name: 'Test' })
  }
})

vi.mock('~/server/models', () => ({ Bookmark: mocks.Bookmark }))
vi.mock('~/server/utils/auth', () => ({ requireAuth: mocks.requireAuth }))

function chainFind<T>(rows: T[]) {
  return {
    sort: vi.fn().mockReturnThis(),
    lean: vi.fn().mockResolvedValue(rows)
  }
}

describe('API: /api/bookmarks', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('GET returns bookmarks with filters', async () => {
    mocks.Bookmark.find.mockReturnValue(
      chainFind([
        {
          _id: { toString: () => 'b1' },
          url: 'https://example.com',
          title: 'Example',
          description: 'Desc',
          favicon: '',
          image: '',
          category: 'Work',
          notes: '',
          visitCount: 0,
          lastVisitedAt: null,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ])
    )
    mocks.Bookmark.distinct.mockResolvedValue(['Work', '', null])

    const { default: handler } = await import('~/server/api/bookmarks/index.get')
    const result = await handler(
      createMockEvent(undefined, {}, { category: 'Work', search: 'exa' })
    )

    expect(mocks.Bookmark.find).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'user1',
        category: 'Work',
        $or: [
          { title: { $regex: 'exa', $options: 'i' } },
          { description: { $regex: 'exa', $options: 'i' } },
          { url: { $regex: 'exa', $options: 'i' } }
        ]
      })
    )
    expect(result.categories).toEqual(['全部', 'Work'])
    expect(result.bookmarks[0]).toMatchObject({ id: 'b1', url: 'https://example.com' })
  })

  it('POST /fetch-meta validates url and parses basic HTML metadata', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      text: async () =>
        [
          '<html><head>',
          '<title>My Site</title>',
          '<meta name="description" content="Hello" />',
          '<link rel="icon" href="/favicon.png" />',
          '<meta property="og:image" content="/og.png" />',
          '</head></html>'
        ].join('')
    })
    ;(globalThis as any).fetch = fetchMock

    const { default: handler } = await import('~/server/api/bookmarks/fetch-meta.post')

    await expect(handler(createMockEvent({}))).rejects.toMatchObject({ statusCode: 400 })

    const result = await handler(createMockEvent({ url: 'example.com' }))
    expect(fetchMock).toHaveBeenCalled()
    expect(result).toMatchObject({
      url: 'https://example.com',
      title: 'My Site',
      description: 'Hello',
      favicon: 'https://example.com/favicon.png',
      image: 'https://example.com/og.png'
    })
  })

  it('POST /fetch-meta falls back when fetch is not ok / throws', async () => {
    ;(globalThis as any).fetch = vi.fn().mockResolvedValue({ ok: false, text: async () => '' })
    const { default: handler } = await import('~/server/api/bookmarks/fetch-meta.post')
    const r1 = await handler(createMockEvent({ url: 'https://example.com' }))
    expect(r1).toMatchObject({ title: 'https://example.com', description: '' })
    ;(globalThis as any).fetch = vi.fn().mockRejectedValue(new Error('net'))
    const r2 = await handler(createMockEvent({ url: 'https://example.com' }))
    expect(r2).toMatchObject({ title: 'https://example.com', description: '' })
  })

  it('POST /import imports unique valid bookmarks and reports errors', async () => {
    // Existing URLs contains one duplicate.
    mocks.Bookmark.find.mockReturnValue({
      lean: vi.fn().mockResolvedValue([{ url: 'https://dupe.com' }])
    })
    mocks.Bookmark.create.mockResolvedValue({})

    const { default: handler } = await import('~/server/api/bookmarks/import.post')

    await expect(handler(createMockEvent({ bookmarks: 'nope' }))).rejects.toMatchObject({
      statusCode: 400
    })

    const result = await handler(
      createMockEvent({
        bookmarks: [
          { url: '' },
          { url: 'not-a-url' },
          { url: 'https://dupe.com', title: 'Dupe' },
          { url: 'https://ok.com', title: 'Ok' },
          { url: 'https://ok.com', title: 'DupeInBatch' }
        ]
      })
    )

    expect(mocks.Bookmark.create).toHaveBeenCalledTimes(1)
    expect(result).toMatchObject({ imported: 1, skipped: 2 })
    expect(result.errors.length).toBe(2)
  })

  it('POST creates bookmark and validates url', async () => {
    const { default: handler } = await import('~/server/api/bookmarks/index.post')
    await expect(handler(createMockEvent({}))).rejects.toMatchObject({ statusCode: 400 })

    const now = new Date('2026-01-01T00:00:00.000Z')
    mocks.Bookmark.create.mockResolvedValue({
      _id: { toString: () => 'b2' },
      url: 'https://x.com',
      title: 'X',
      description: '',
      favicon: '',
      image: '',
      category: '默认',
      notes: '',
      visitCount: 0,
      createdAt: now,
      updatedAt: now
    })

    const res = await handler(createMockEvent({ url: 'https://x.com', title: 'X' }))
    expect(res).toMatchObject({ id: 'b2', url: 'https://x.com' })
  })

  it('PUT updates bookmark and increments visitCount when visited', async () => {
    const { default: handler } = await import('~/server/api/bookmarks/[id].put')

    mocks.Bookmark.findOne.mockResolvedValue(null)
    await expect(handler(createMockEvent({ title: 'T' }, { id: 'missing' }))).rejects.toMatchObject(
      { statusCode: 404 }
    )

    const bookmark: any = {
      _id: { toString: () => 'b3' },
      url: 'https://a.com',
      title: 'Old',
      description: '',
      favicon: '',
      image: '',
      category: '默认',
      notes: '',
      visitCount: 1,
      lastVisitedAt: undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
      save: vi.fn().mockResolvedValue(undefined)
    }
    mocks.Bookmark.findOne.mockResolvedValue(bookmark)

    const res = await handler(createMockEvent({ title: 'New', visited: true }, { id: 'b3' }))
    expect(bookmark.title).toBe('New')
    expect(bookmark.visitCount).toBe(2)
    expect(bookmark.lastVisitedAt).toBeInstanceOf(Date)
    expect(res).toMatchObject({ id: 'b3', title: 'New', visitCount: 2 })
  })

  it('DELETE removes bookmark and 404s when missing', async () => {
    const { default: handler } = await import('~/server/api/bookmarks/[id].delete')

    mocks.Bookmark.findOneAndDelete.mockResolvedValue(null)
    await expect(handler(createMockEvent(undefined, { id: 'missing' }))).rejects.toMatchObject({
      statusCode: 404
    })

    mocks.Bookmark.findOneAndDelete.mockResolvedValue({ _id: { toString: () => 'b1' } })
    await expect(handler(createMockEvent(undefined, { id: 'b1' }))).resolves.toEqual({
      success: true
    })
  })
})
