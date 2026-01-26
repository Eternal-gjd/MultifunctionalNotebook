import { describe, it, expect, vi, beforeEach } from 'vitest'
import { installNitroTestGlobals, createMockEvent } from '../../utils/testHelpers'

installNitroTestGlobals()

const mocks = vi.hoisted(() => {
  return {
    requireAdmin: vi
      .fn()
      .mockResolvedValue({ id: 'admin1', email: 'admin@test.com', role: 'admin', name: 'Admin' }),
    logAction: vi.fn().mockResolvedValue(undefined),
    User: {
      countDocuments: vi.fn(),
      find: vi.fn(),
      findByIdAndUpdate: vi.fn()
    },
    Transaction: { countDocuments: vi.fn(), find: vi.fn() },
    Note: { countDocuments: vi.fn(), find: vi.fn() },
    Todo: { countDocuments: vi.fn(), find: vi.fn() },
    Bookmark: { countDocuments: vi.fn(), find: vi.fn() },
    Snippet: { countDocuments: vi.fn(), find: vi.fn() },
    Password: { countDocuments: vi.fn() },
    Category: { find: vi.fn() },
    Account: { find: vi.fn() },
    AuditLog: { find: vi.fn(), countDocuments: vi.fn() },
    SystemConfig: {
      find: vi.fn(),
      findOne: vi.fn(),
      findOneAndUpdate: vi.fn()
    }
  }
})

vi.mock('~/server/utils/auth', () => ({ requireAdmin: mocks.requireAdmin }))
vi.mock('~/server/utils/auditLog', () => ({ logAction: mocks.logAction }))
vi.mock('~/server/models', () => ({
  User: mocks.User,
  Transaction: mocks.Transaction,
  Note: mocks.Note,
  Todo: mocks.Todo,
  Bookmark: mocks.Bookmark,
  Snippet: mocks.Snippet,
  Password: mocks.Password,
  Category: mocks.Category,
  Account: mocks.Account
}))
vi.mock('~/server/models/SystemConfig', () => ({ SystemConfig: mocks.SystemConfig }))
vi.mock('~/server/models/AuditLog', () => ({ AuditLog: mocks.AuditLog }))

describe('API: /api/admin', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('stats endpoint is admin-only and computes rates', async () => {
    mocks.User.countDocuments
      .mockResolvedValueOnce(10) // totalUsers
      .mockResolvedValueOnce(7) // activeUsers
      .mockResolvedValueOnce(2) // recentUsers
    mocks.Transaction.countDocuments.mockResolvedValue(100)
    mocks.Note.countDocuments.mockResolvedValue(50)
    mocks.Todo.countDocuments
      .mockResolvedValueOnce(20) // total
      .mockResolvedValueOnce(5) // completed
    mocks.Bookmark.countDocuments.mockResolvedValue(3)
    mocks.Snippet.countDocuments.mockResolvedValue(4)
    mocks.Password.countDocuments.mockResolvedValue(6)

    const { default: handler } = await import('~/server/api/admin/stats.get')
    const res = await handler(createMockEvent())

    expect(mocks.requireAdmin).toHaveBeenCalled()
    expect(res.users).toMatchObject({ total: 10, active: 7, inactive: 3, recentWeek: 2 })
    expect(res.todos).toMatchObject({ total: 20, completed: 5, pending: 15, completionRate: 25 })
    expect(res.totals).toMatchObject({ transactions: 100, notes: 50, todos: 20 })
    expect(res.modules).toHaveLength(6)
  })

  it('non-admin access is rejected (example: users list)', async () => {
    mocks.requireAdmin.mockRejectedValueOnce(
      (globalThis as any).createError({ statusCode: 403, message: 'forbidden' })
    )
    const { default: handler } = await import('~/server/api/admin/users/index.get')
    await expect(handler(createMockEvent())).rejects.toMatchObject({ statusCode: 403 })
  })

  it('users list returns mapped users with pagination', async () => {
    mocks.requireAdmin.mockResolvedValueOnce({
      id: 'admin1',
      email: 'admin@test.com',
      role: 'admin',
      name: 'Admin'
    })
    const users = [
      {
        _id: { toString: () => 'u1' },
        email: 'a@test.com',
        name: 'A',
        role: 'user',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]
    mocks.User.find.mockReturnValue({
      select: vi.fn().mockReturnThis(),
      sort: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue(users)
    })
    mocks.User.countDocuments.mockResolvedValue(1)

    const { default: handler } = await import('~/server/api/admin/users/index.get')
    const res = await handler(createMockEvent(undefined, {}, { page: '1', limit: '20' }))

    expect(res.users[0]).toMatchObject({ id: 'u1', email: 'a@test.com' })
    expect(res.pagination).toMatchObject({ total: 1, totalPages: 1 })
  })

  it('user update validates id/self-update and logs changes', async () => {
    const { default: handler } = await import('~/server/api/admin/users/[id].put')

    await expect(handler(createMockEvent({ isActive: false }, { id: '' }))).rejects.toMatchObject({
      statusCode: 400
    })
    await expect(
      handler(createMockEvent({ isActive: false }, { id: 'admin1' }))
    ).rejects.toMatchObject({ statusCode: 400 })

    mocks.User.findByIdAndUpdate.mockReturnValue({ select: vi.fn().mockResolvedValue(null) })
    await expect(
      handler(createMockEvent({ isActive: false }, { id: 'missing' }))
    ).rejects.toMatchObject({ statusCode: 404 })

    const updatedUser = {
      _id: { toString: () => 'u2' },
      email: 'u2@test.com',
      name: 'U2',
      role: 'user',
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date()
    }
    mocks.User.findByIdAndUpdate.mockReturnValue({ select: vi.fn().mockResolvedValue(updatedUser) })
    const res = await handler(createMockEvent({ isActive: false, role: 'user' }, { id: 'u2' }))

    expect(res.success).toBe(true)
    expect(mocks.logAction).toHaveBeenCalledWith(
      expect.anything(),
      'admin1',
      'admin@test.com',
      'user.update',
      'user',
      'u2',
      { changes: { isActive: false, role: 'user' } }
    )
  })

  it('config get/put works and requires key', async () => {
    mocks.SystemConfig.find.mockReturnValue({
      sort: vi
        .fn()
        .mockResolvedValue([
          { key: 'k', value: 'v', description: 'd', updatedAt: new Date(), updatedBy: 'x' }
        ])
    })
    const { default: getHandler } = await import('~/server/api/admin/config/index.get')
    const got = await getHandler(createMockEvent())
    expect(got[0]).toMatchObject({ key: 'k', value: 'v' })

    const { default: putHandler } = await import('~/server/api/admin/config/index.put')
    await expect(putHandler(createMockEvent({ value: 'v' }))).rejects.toMatchObject({
      statusCode: 400
    })

    mocks.SystemConfig.findOne.mockResolvedValue({ value: 'old' })
    mocks.SystemConfig.findOneAndUpdate.mockResolvedValue({
      key: 'k',
      value: 'v2',
      description: 'd2',
      updatedAt: new Date(),
      updatedBy: 'admin@test.com'
    })

    const res = await putHandler(createMockEvent({ key: 'k', value: 'v2', description: 'd2' }))
    expect(res.success).toBe(true)
    expect(mocks.logAction).toHaveBeenCalledWith(
      expect.anything(),
      'admin1',
      'admin@test.com',
      'config.update',
      'config',
      'k',
      { oldValue: 'old', newValue: 'v2' }
    )
  })

  it('backup endpoint exports data and sets download headers', async () => {
    const { default: handler } = await import('~/server/api/admin/backup.get')

    mocks.User.find.mockReturnValue({
      select: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue([{ id: 1 }])
    })
    mocks.Transaction.find.mockReturnValue({
      lean: vi.fn().mockResolvedValue([{ id: 1 }, { id: 2 }])
    })
    mocks.Note.find.mockReturnValue({ lean: vi.fn().mockResolvedValue([]) })
    mocks.Todo.find.mockReturnValue({ lean: vi.fn().mockResolvedValue([{ id: 1 }]) })
    mocks.Bookmark.find.mockReturnValue({ lean: vi.fn().mockResolvedValue([]) })
    mocks.Snippet.find.mockReturnValue({ lean: vi.fn().mockResolvedValue([]) })
    mocks.Category.find.mockReturnValue({ lean: vi.fn().mockResolvedValue([{ id: 1 }]) })
    mocks.Account.find.mockReturnValue({
      lean: vi.fn().mockResolvedValue([{ id: 1 }, { id: 2 }, { id: 3 }])
    })

    const event = createMockEvent()
    const res = await handler(event)

    expect(res.exportedBy).toBe('admin@test.com')
    expect(res.data.users).toHaveLength(1)
    expect(res.data.transactions).toHaveLength(2)
    expect(event.__headers).toMatchObject({ 'Content-Type': 'application/json' })
    expect(mocks.logAction).toHaveBeenCalledWith(
      expect.anything(),
      'admin1',
      'admin@test.com',
      'system.backup',
      'system',
      undefined,
      expect.objectContaining({ userCount: 1, transactionCount: 2, accountCount: 3 })
    )
  })

  it('logs endpoint paginates and filters by action', async () => {
    const { default: handler } = await import('~/server/api/admin/logs/index.get')

    const logDocs = [
      {
        _id: { toString: () => 'l1' },
        userId: 'u',
        userEmail: 'u@test.com',
        action: 'a',
        target: 't',
        targetId: 'x',
        details: {},
        ip: '127.0.0.1',
        createdAt: new Date()
      }
    ]

    mocks.AuditLog.find.mockReturnValue({
      sort: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue(logDocs)
    })
    mocks.AuditLog.countDocuments.mockResolvedValue(1)

    const res = await handler(
      createMockEvent(undefined, {}, { page: '0', limit: '999', action: 'a' })
    )
    expect(mocks.AuditLog.find).toHaveBeenCalledWith({ action: 'a' })
    expect(res.logs[0]).toMatchObject({ id: 'l1', action: 'a' })
    expect(res.pagination).toMatchObject({ page: 1, limit: 100, total: 1, totalPages: 1 })
  })
})
