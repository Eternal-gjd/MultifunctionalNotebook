import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockTransaction = {
  find: vi.fn(),
  create: vi.fn(),
  countDocuments: vi.fn(),
  aggregate: vi.fn(),
  findOneAndUpdate: vi.fn(),
  findOneAndDelete: vi.fn(),
  updateMany: vi.fn(),
  exists: vi.fn()
}
const mockAccount = {
  find: vi.fn(),
  create: vi.fn(),
  findOneAndUpdate: vi.fn(),
  findOneAndDelete: vi.fn()
}
const mockCategory = {
  find: vi.fn(),
  findOne: vi.fn(),
  create: vi.fn(),
  findOneAndUpdate: vi.fn(),
  deleteOne: vi.fn()
}
const mockRequireAuth = vi.fn().mockResolvedValue({
  id: '000000000000000000000001',
  email: 'test@test.com',
  role: 'user',
  name: 'Test'
})

vi.mock('~/server/models', () => ({
  Transaction: mockTransaction,
  Account: mockAccount,
  Category: mockCategory,
  User: { find: vi.fn(), findById: vi.fn(), countDocuments: vi.fn() },
  Password: { find: vi.fn(), countDocuments: vi.fn() },
  Note: { find: vi.fn() },
  Todo: { find: vi.fn() },
  Bookmark: { find: vi.fn() },
  Snippet: { find: vi.fn() },
  SystemConfig: { find: vi.fn() },
  AuditLog: { find: vi.fn() },
  Team: { findOne: vi.fn() }
}))
vi.mock('~/server/models/Category', () => ({ Category: mockCategory }))
vi.mock('~/server/models/Transaction', () => ({ Transaction: mockTransaction }))
vi.mock('~/server/utils/auth', () => ({
  requireAuth: mockRequireAuth,
  requireAdmin: vi.fn()
}))

import { installNitroTestGlobals, createMockEvent } from '../../utils/testHelpers'

installNitroTestGlobals()

function chainFind<T>(rows: T[]) {
  return {
    sort: vi.fn().mockReturnThis(),
    skip: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    lean: vi.fn().mockResolvedValue(rows)
  }
}

describe('API: /api/finance', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('accounts CRUD basics', async () => {
    const { default: list } = await import('~/server/api/finance/accounts/index.get')
    const { default: create } = await import('~/server/api/finance/accounts/index.post')
    const { default: update } = await import('~/server/api/finance/accounts/[id].put')
    const { default: del } = await import('~/server/api/finance/accounts/[id].delete')

    const now = new Date('2026-01-01T00:00:00.000Z')
    mockAccount.find.mockReturnValue({
      sort: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue([
        {
          _id: { toString: () => 'a1' },
          name: 'Cash',
          type: 'cash',
          balance: 0,
          currency: 'CNY',
          color: '#fff',
          icon: '',
          isActive: true,
          createdAt: now,
          updatedAt: now
        }
      ])
    })

    const listRes = await list(createMockEvent())
    expect(listRes.accounts[0]).toMatchObject({ id: 'a1', name: 'Cash' })

    await expect(create(createMockEvent({}))).rejects.toMatchObject({ statusCode: 400 })

    mockAccount.create.mockResolvedValue({
      _id: { toString: () => 'a2' },
      name: 'Bank',
      type: 'cash',
      balance: 0,
      currency: 'CNY',
      color: '#3b82f6',
      icon: '',
      isActive: true,
      createdAt: now,
      updatedAt: now
    })
    const created = await create(createMockEvent({ name: 'Bank' }))
    expect(created.success).toBe(true)
    expect(created.account.id).toBe('a2')

    await expect(update(createMockEvent({ name: 'X' }, { id: '' }))).rejects.toMatchObject({
      statusCode: 400
    })
    mockAccount.findOneAndUpdate.mockResolvedValue(null)
    await expect(update(createMockEvent({ name: 'X' }, { id: 'missing' }))).rejects.toMatchObject({
      statusCode: 404
    })
    mockAccount.findOneAndUpdate.mockResolvedValue({
      _id: { toString: () => 'a1' },
      name: 'Updated',
      type: 'cash',
      balance: 1,
      currency: 'CNY',
      color: '#fff',
      icon: '',
      isActive: false,
      createdAt: now,
      updatedAt: now
    })
    const updatedRes = await update(
      createMockEvent({ name: 'Updated', isActive: false }, { id: 'a1' })
    )
    expect(updatedRes.account).toMatchObject({ id: 'a1', name: 'Updated', isActive: false })

    await expect(del(createMockEvent(undefined, { id: '' }))).rejects.toMatchObject({
      statusCode: 400
    })
    mockAccount.findOneAndDelete.mockResolvedValue(null)
    await expect(del(createMockEvent(undefined, { id: 'missing' }))).rejects.toMatchObject({
      statusCode: 404
    })
    mockAccount.findOneAndDelete.mockResolvedValue({ _id: { toString: () => 'a1' } })
    await expect(del(createMockEvent(undefined, { id: 'a1' }))).resolves.toMatchObject({
      success: true
    })
  })

  it('category CRUD basics (conflict, rename updates transactions, delete guard)', async () => {
    const { default: list } = await import('~/server/api/finance/categories/index.get')
    const { default: create } = await import('~/server/api/finance/categories/index.post')
    const { default: update } = await import('~/server/api/finance/categories/[id].put')
    const { default: del } = await import('~/server/api/finance/categories/[id].delete')

    const now = new Date('2026-01-01T00:00:00.000Z')
    mockCategory.find.mockReturnValue({
      sort: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue([
        {
          _id: { toString: () => 'c1' },
          name: 'Food',
          type: 'expense',
          color: '#f00',
          icon: '',
          createdAt: now,
          updatedAt: now
        }
      ])
    })

    const listRes = await list(createMockEvent())
    expect(listRes.categories[0]).toMatchObject({ id: 'c1', name: 'Food' })

    await expect(create(createMockEvent({}))).rejects.toMatchObject({ statusCode: 400 })
    mockCategory.findOne.mockResolvedValue({ _id: 'exists' })
    await expect(create(createMockEvent({ name: 'Food', type: 'expense' }))).rejects.toMatchObject({
      statusCode: 409
    })

    mockCategory.findOne.mockResolvedValue(null)
    mockCategory.create.mockResolvedValue({
      _id: { toString: () => 'c2' },
      name: 'Rent',
      type: 'expense',
      color: '#3b82f6',
      icon: 'home'
    })
    const created = await create(createMockEvent({ name: 'Rent', icon: 'home' }))
    expect(created).toMatchObject({ id: 'c2', name: 'Rent' })

    mockCategory.findOne.mockResolvedValue(null)
    await expect(update(createMockEvent({ name: 'X' }, { id: 'missing' }))).rejects.toMatchObject({
      statusCode: 404
    })

    mockCategory.findOne.mockResolvedValue({ _id: 'c1', name: 'Food' })
    mockCategory.findOneAndUpdate.mockResolvedValue({
      _id: { toString: () => 'c1' },
      name: 'Food2',
      type: 'expense',
      color: '#f00',
      icon: ''
    })
    await update(createMockEvent({ name: 'Food2', type: 'expense' }, { id: 'c1' }))
    expect(mockTransaction.updateMany).toHaveBeenCalledWith(
      { userId: '000000000000000000000001', category: 'Food' },
      { category: 'Food2' }
    )

    mockCategory.findOne.mockResolvedValue(null)
    await expect(del(createMockEvent(undefined, { id: 'missing' }))).rejects.toMatchObject({
      statusCode: 404
    })
    mockCategory.findOne.mockResolvedValue({ _id: 'c1', name: 'Food' })
    mockTransaction.exists.mockResolvedValue(true)
    await expect(del(createMockEvent(undefined, { id: 'c1' }))).rejects.toMatchObject({
      statusCode: 400
    })
    mockTransaction.exists.mockResolvedValue(false)
    await expect(del(createMockEvent(undefined, { id: 'c1' }))).resolves.toEqual({ success: true })
    expect(mockCategory.deleteOne).toHaveBeenCalled()
  })

  it('transactions list builds filter and returns pagination + stats', async () => {
    const { default: handler } = await import('~/server/api/finance/transactions/index.get')
    mockTransaction.find.mockReturnValue(
      chainFind([
        {
          _id: { toString: () => 'tx1' },
          type: 'expense',
          amount: 10,
          category: 'Food',
          account: 'Cash',
          description: '',
          tags: [],
          date: new Date('2026-01-01'),
          isTemplate: false,
          templateName: '',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ])
    )
    mockTransaction.countDocuments.mockResolvedValue(1)
    mockTransaction.aggregate.mockResolvedValue([{ _id: 'expense', total: 10 }])

    const result = await handler(
      createMockEvent(
        undefined,
        {},
        {
          type: 'expense',
          isTemplate: 'false',
          page: '1',
          limit: '50',
          startDate: '2026-01-01',
          endDate: '2026-01-31'
        }
      )
    )

    expect(mockTransaction.find).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: '000000000000000000000001',
        type: 'expense',
        isTemplate: false,
        date: expect.objectContaining({
          $gte: new Date('2026-01-01'),
          $lte: new Date('2026-01-31')
        })
      })
    )
    expect(result.pagination).toMatchObject({ total: 1, totalPages: 1 })
    expect(result.stats).toMatchObject({ expense: 10, income: 0, balance: -10 })
  })

  it('templates can be sorted by useCount', async () => {
    const { default: handler } = await import('~/server/api/finance/transactions/index.get')
    mockTransaction.find.mockReturnValue(
      chainFind([
        {
          _id: { toString: () => 't1' },
          type: 'expense',
          amount: 10,
          category: 'Food',
          useCount: 10,
          isTemplate: true,
          templateName: 'T1'
        },
        {
          _id: { toString: () => 't2' },
          type: 'expense',
          amount: 20,
          category: 'Rent',
          useCount: 5,
          isTemplate: true,
          templateName: 'T2'
        }
      ])
    )
    mockTransaction.countDocuments.mockResolvedValue(2)

    const result = await handler(
      createMockEvent(undefined, {}, { isTemplate: 'true', sortBy: 'useCount', limit: '8' })
    )

    expect(mockTransaction.find().sort).toHaveBeenCalledWith({ useCount: -1 })
    expect(result.transactions).toHaveLength(2)
    expect(result.pagination.limit).toBe(8)
  })

  it('transaction CRUD basics', async () => {
    const { default: create } = await import('~/server/api/finance/transactions/index.post')
    const { default: update } = await import('~/server/api/finance/transactions/[id].put')
    const { default: del } = await import('~/server/api/finance/transactions/[id].delete')

    const now = new Date('2026-01-01T00:00:00.000Z')

    await expect(
      create(createMockEvent({ type: 'nope', amount: 1, category: 'C' }))
    ).rejects.toMatchObject({ statusCode: 400 })
    await expect(
      create(createMockEvent({ type: 'income', amount: 0, category: 'C' }))
    ).rejects.toMatchObject({ statusCode: 400 })
    await expect(create(createMockEvent({ type: 'income', amount: 1 }))).rejects.toMatchObject({
      statusCode: 400
    })

    mockTransaction.create.mockResolvedValue({
      _id: { toString: () => 'tx2' },
      type: 'income',
      amount: 1,
      category: 'C',
      account: '默认账户',
      description: '',
      tags: [],
      date: now,
      isTemplate: false,
      templateName: '',
      createdAt: now,
      updatedAt: now
    })
    const created = await create(createMockEvent({ type: 'income', amount: 1, category: 'C' }))
    expect(created.transaction.id).toBe('tx2')

    await expect(update(createMockEvent({ amount: 2 }, { id: '' }))).rejects.toMatchObject({
      statusCode: 400
    })
    mockTransaction.findOneAndUpdate.mockResolvedValue(null)
    await expect(update(createMockEvent({ amount: 2 }, { id: 'missing' }))).rejects.toMatchObject({
      statusCode: 404
    })
    mockTransaction.findOneAndUpdate.mockResolvedValue({
      _id: { toString: () => 'tx2' },
      type: 'income',
      amount: 2,
      category: 'C',
      account: 'A',
      description: '',
      tags: [],
      date: now,
      isTemplate: false,
      templateName: '',
      createdAt: now,
      updatedAt: now
    })
    const updatedRes = await update(createMockEvent({ amount: 2, account: 'A' }, { id: 'tx2' }))
    expect(updatedRes.transaction.amount).toBe(2)

    await expect(del(createMockEvent(undefined, { id: '' }))).rejects.toMatchObject({
      statusCode: 400
    })
    mockTransaction.findOneAndDelete.mockResolvedValue(null)
    await expect(del(createMockEvent(undefined, { id: 'missing' }))).rejects.toMatchObject({
      statusCode: 404
    })
    mockTransaction.findOneAndDelete.mockResolvedValue({ _id: { toString: () => 'tx2' } })
    await expect(del(createMockEvent(undefined, { id: 'tx2' }))).resolves.toMatchObject({
      success: true
    })
  })

  it('stats endpoint aggregates and computes balances/trend', async () => {
    const { default: handler } = await import('~/server/api/finance/stats.get')
    // stats.get calls aggregate 3 times.
    mockTransaction.aggregate
      .mockResolvedValueOnce([
        { _id: 'income', total: 100, count: 1 },
        { _id: 'expense', total: 40, count: 2 }
      ])
      .mockResolvedValueOnce([
        { _id: { type: 'income', category: 'Salary' }, total: 100, count: 1 },
        { _id: { type: 'expense', category: 'Food' }, total: 40, count: 2 }
      ])
      .mockResolvedValueOnce([
        { _id: { month: 1, type: 'income' }, total: 100 },
        { _id: { month: 1, type: 'expense' }, total: 40 }
      ])

    const res = await handler(createMockEvent(undefined, {}, { year: '2026', month: '1' }))

    expect(res.monthly).toMatchObject({ income: 100, expense: 40, balance: 60 })
    expect(res.categories.income[0]).toMatchObject({ category: 'Salary', total: 100 })
    expect(res.trend).toHaveLength(12)
    expect(res.trend[0]).toMatchObject({ month: 1, income: 100, expense: 40 })
  })
})
