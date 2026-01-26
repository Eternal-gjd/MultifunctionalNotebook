import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { installNitroTestGlobals, createMockEvent } from '../../utils/testHelpers'

installNitroTestGlobals()

const mocks = vi.hoisted(() => {
  return {
    Todo: {
      find: vi.fn(),
      distinct: vi.fn(),
      create: vi.fn(),
      findOne: vi.fn(),
      findOneAndDelete: vi.fn(),
      deleteMany: vi.fn(),
      updateMany: vi.fn()
    },
    requireAuth: vi
      .fn()
      .mockResolvedValue({ id: 'user1', email: 'test@test.com', role: 'user', name: 'Test' })
  }
})

vi.mock('~/server/models', () => ({ Todo: mocks.Todo }))
vi.mock('~/server/utils/auth', () => ({ requireAuth: mocks.requireAuth }))

function chainFind<T>(rows: T[]) {
  return {
    sort: vi.fn().mockReturnThis(),
    lean: vi.fn().mockResolvedValue(rows)
  }
}

describe('API: /api/todos', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-01-01T00:00:00.000Z'))
    vi.clearAllMocks()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('GET filters and returns todos', async () => {
    const now = new Date('2026-01-01T00:00:00.000Z')
    mocks.Todo.find.mockReturnValue(
      chainFind([
        {
          _id: { toString: () => 't1' },
          title: 'A',
          description: '',
          category: 'Work',
          status: 'pending',
          priority: 'high',
          dueDate: null,
          completedAt: null,
          createdAt: now,
          updatedAt: now
        }
      ])
    )
    mocks.Todo.distinct.mockResolvedValue(['Work', '', null])

    const { default: handler } = await import('~/server/api/todos/index.get')
    const event = createMockEvent(
      undefined,
      {},
      { category: 'Work', status: 'pending', priority: 'high', search: 'A' }
    )
    const result = await handler(event)

    expect(mocks.Todo.find).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'user1',
        category: 'Work',
        status: 'pending',
        priority: 'high',
        $or: [
          { title: { $regex: 'A', $options: 'i' } },
          { description: { $regex: 'A', $options: 'i' } }
        ]
      })
    )
    expect(result.todos[0]).toMatchObject({ id: 't1', title: 'A' })
    expect(result.categories).toEqual(['全部', 'Work'])
  })

  it('POST validates title and parses dueDate', async () => {
    const { default: handler } = await import('~/server/api/todos/index.post')

    await expect(handler(createMockEvent({}))).rejects.toMatchObject({ statusCode: 400 })

    mocks.Todo.create.mockResolvedValue({
      _id: { toString: () => 't2' },
      title: 'Task',
      description: '',
      category: '默认',
      status: 'pending',
      priority: 'medium',
      dueDate: new Date('2026-02-01T00:00:00.000Z'),
      createdAt: new Date(),
      updatedAt: new Date()
    })

    await handler(createMockEvent({ title: 'Task', dueDate: '2026-02-01T00:00:00.000Z' }))
    expect(mocks.Todo.create).toHaveBeenCalledWith(
      expect.objectContaining({ dueDate: new Date('2026-02-01T00:00:00.000Z') })
    )
  })

  it('PUT toggles status and completedAt', async () => {
    const { default: handler } = await import('~/server/api/todos/[id].put')

    mocks.Todo.findOne.mockResolvedValue(null)
    await expect(
      handler(createMockEvent({ status: 'completed' }, { id: 'missing' }))
    ).rejects.toMatchObject({ statusCode: 404 })

    const todo: any = {
      _id: { toString: () => 't3' },
      title: 'A',
      description: '',
      category: '默认',
      status: 'pending',
      priority: 'medium',
      completedAt: undefined,
      dueDate: undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
      save: vi.fn().mockResolvedValue(undefined)
    }
    mocks.Todo.findOne.mockResolvedValue(todo)

    const completed = await handler(createMockEvent({ status: 'completed' }, { id: 't3' }))
    expect(todo.status).toBe('completed')
    expect(todo.completedAt).toBeInstanceOf(Date)
    expect(completed.status).toBe('completed')

    const pending = await handler(createMockEvent({ status: 'pending' }, { id: 't3' }))
    expect(todo.status).toBe('pending')
    expect(todo.completedAt).toBeUndefined()
    expect(pending.status).toBe('pending')
  })

  it('BATCH validates input and performs delete/complete', async () => {
    const { default: handler } = await import('~/server/api/todos/batch.post')

    await expect(handler(createMockEvent({ ids: [], action: 'delete' }))).rejects.toMatchObject({
      statusCode: 400
    })
    await expect(handler(createMockEvent({ ids: ['t1'], action: 'nope' }))).rejects.toMatchObject({
      statusCode: 400
    })

    mocks.Todo.deleteMany.mockResolvedValue({ deletedCount: 2 })
    const del = await handler(createMockEvent({ ids: ['t1', 't2'], action: 'delete' }))
    expect(del).toEqual({ success: true, count: 2 })

    mocks.Todo.updateMany.mockResolvedValue({ modifiedCount: 3 })
    const comp = await handler(createMockEvent({ ids: ['t1', 't2', 't3'], action: 'complete' }))
    expect(comp).toEqual({ success: true, count: 3 })
  })

  it('DELETE removes todo and 404s when missing', async () => {
    const { default: handler } = await import('~/server/api/todos/[id].delete')

    mocks.Todo.findOneAndDelete.mockResolvedValue(null)
    await expect(handler(createMockEvent(undefined, { id: 'missing' }))).rejects.toMatchObject({
      statusCode: 404
    })

    mocks.Todo.findOneAndDelete.mockResolvedValue({ _id: { toString: () => 't1' } })
    await expect(handler(createMockEvent(undefined, { id: 't1' }))).resolves.toEqual({
      success: true
    })
  })
})
