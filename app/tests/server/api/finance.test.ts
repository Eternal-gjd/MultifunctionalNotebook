import { describe, it, expect, vi, beforeEach } from 'vitest'
import { installNitroTestGlobals, createMockEvent } from '../../utils/testHelpers'

installNitroTestGlobals()

const mocks = vi.hoisted(() => {
  return {
    Transaction: {
      find: vi.fn(),
      create: vi.fn(),
      countDocuments: vi.fn(),
      aggregate: vi.fn(),
      findOneAndUpdate: vi.fn(),
      findOneAndDelete: vi.fn(),
      updateMany: vi.fn(),
      exists: vi.fn()
    },
    Account: {
      find: vi.fn(),
      create: vi.fn(),
      findOneAndUpdate: vi.fn(),
      findOneAndDelete: vi.fn()
    },
    Category: {
      find: vi.fn(),
      findOne: vi.fn(),
      create: vi.fn(),
      findOneAndUpdate: vi.fn(),
      deleteOne: vi.fn()
    },
    requireAuth: vi
      .fn()
      .mockResolvedValue({
        id: '000000000000000000000001',
        email: 'test@test.com',
        role: 'user',
        name: 'Test'
      })
  }
})

vi.mock('~/server/utils/auth', () => ({ requireAuth: mocks.requireAuth }))

// Some finance routes import from '~/server/models', others import specific model files.
vi.mock('~/server/models', () => ({ Transaction: mocks.Transaction, Account: mocks.Account }))
vi.mock('~/server/models/Category', () => ({ Category: mocks.Category }))
vi.mock('~/server/models/Transaction', () => ({ Transaction: mocks.Transaction }))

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
    const now = new Date('2026-01-01T00:00:00.000Z')
    mocks.Account.find.mockReturnValue({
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

    const { default: list } = await import('~/server/api/finance/accounts/index.get')
    const listRes = await list(createMockEvent())
    expect(listRes.accounts[0]).toMatchObject({ id: 'a1', name: 'Cash' })

    const { default: create } = await import('~/server/api/finance/accounts/index.post')
    await expect(create(createMockEvent({}))).rejects.toMatchObject({ statusCode: 400 })

    mocks.Account.create.mockResolvedValue({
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

    const { default: update } = await import('~/server/api/finance/accounts/[id].put')
    await expect(update(createMockEvent({ name: 'X' }, { id: '' }))).rejects.toMatchObject({
      statusCode: 400
    })
    mocks.Account.findOneAndUpdate.mockResolvedValue(null)
    await expect(update(createMockEvent({ name: 'X' }, { id: 'missing' }))).rejects.toMatchObject({
      statusCode: 404
    })
    mocks.Account.findOneAndUpdate.mockResolvedValue({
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
    const updated = await update(
      createMockEvent({ name: 'Updated', isActive: false }, { id: 'a1' })
    )
    expect(updated.account).toMatchObject({ id: 'a1', name: 'Updated', isActive: false })

    const { default: del } = await import('~/server/api/finance/accounts/[id].delete')
    await expect(del(createMockEvent(undefined, { id: '' }))).rejects.toMatchObject({
      statusCode: 400
    })
    mocks.Account.findOneAndDelete.mockResolvedValue(null)
    await expect(del(createMockEvent(undefined, { id: 'missing' }))).rejects.toMatchObject({
      statusCode: 404
    })
    mocks.Account.findOneAndDelete.mockResolvedValue({ _id: { toString: () => 'a1' } })
    await expect(del(createMockEvent(undefined, { id: 'a1' }))).resolves.toMatchObject({
      success: true
    })
  })

  it('category CRUD basics (conflict, rename updates transactions, delete guard)', async () => {
    const now = new Date('2026-01-01T00:00:00.000Z')
    mocks.Category.find.mockReturnValue({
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

    const { default: list } = await import('~/server/api/finance/categories/index.get')
    const listRes = await list(createMockEvent())
    expect(listRes.categories[0]).toMatchObject({ id: 'c1', name: 'Food' })

    const { default: create } = await import('~/server/api/finance/categories/index.post')
    await expect(create(createMockEvent({}))).rejects.toMatchObject({ statusCode: 400 })
    mocks.Category.findOne.mockResolvedValue({ _id: 'exists' })
    await expect(create(createMockEvent({ name: 'Food', type: 'expense' }))).rejects.toMatchObject({
      statusCode: 409
    })

    mocks.Category.findOne.mockResolvedValue(null)
    mocks.Category.create.mockResolvedValue({
      _id: { toString: () => 'c2' },
      name: 'Rent',
      type: 'expense',
      color: '#3b82f6',
      icon: 'home'
    })
    const created = await create(createMockEvent({ name: 'Rent', icon: 'home' }))
    expect(created).toMatchObject({ id: 'c2', name: 'Rent' })

    const { default: update } = await import('~/server/api/finance/categories/[id].put')
    mocks.Category.findOne.mockResolvedValue(null)
    await expect(update(createMockEvent({ name: 'X' }, { id: 'missing' }))).rejects.toMatchObject({
      statusCode: 404
    })

    mocks.Category.findOne.mockResolvedValue({ _id: 'c1', name: 'Food' })
    mocks.Category.findOneAndUpdate.mockResolvedValue({
      _id: { toString: () => 'c1' },
      name: 'Food2',
      type: 'expense',
      color: '#f00',
      icon: ''
    })
    await update(createMockEvent({ name: 'Food2', type: 'expense' }, { id: 'c1' }))
    expect(mocks.Transaction.updateMany).toHaveBeenCalledWith(
      { userId: '000000000000000000000001', category: 'Food' },
      { category: 'Food2' }
    )

    const { default: del } = await import('~/server/api/finance/categories/[id].delete')
    mocks.Category.findOne.mockResolvedValue(null)
    await expect(del(createMockEvent(undefined, { id: 'missing' }))).rejects.toMatchObject({
      statusCode: 404
    })
    mocks.Category.findOne.mockResolvedValue({ _id: 'c1', name: 'Food' })
    mocks.Transaction.exists.mockResolvedValue(true)
    await expect(del(createMockEvent(undefined, { id: 'c1' }))).rejects.toMatchObject({
      statusCode: 400
    })
    mocks.Transaction.exists.mockResolvedValue(false)
    await expect(del(createMockEvent(undefined, { id: 'c1' }))).resolves.toEqual({ success: true })
    expect(mocks.Category.deleteOne).toHaveBeenCalled()
  })

  it('transactions list builds filter and returns pagination + stats', async () => {
    mocks.Transaction.find.mockReturnValue(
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
    mocks.Transaction.countDocuments.mockResolvedValue(1)
    mocks.Transaction.aggregate.mockResolvedValue([{ _id: 'expense', total: 10 }])

    const { default: handler } = await import('~/server/api/finance/transactions/index.get')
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

    expect(mocks.Transaction.find).toHaveBeenCalledWith(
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
    mocks.Transaction.find.mockReturnValue(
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
    mocks.Transaction.countDocuments.mockResolvedValue(2)

    const { default: handler } = await import('~/server/api/finance/transactions/index.get')
    const result = await handler(
      createMockEvent(undefined, {}, { isTemplate: 'true', sortBy: 'useCount', limit: '8' })
    )

    expect(mocks.Transaction.find().sort).toHaveBeenCalledWith({ useCount: -1 })
    expect(result.transactions).toHaveLength(2)
    expect(result.pagination.limit).toBe(8)
  })

  it('transaction CRUD basics', async () => {
    const now = new Date('2026-01-01T00:00:00.000Z')

    const { default: create } = await import('~/server/api/finance/transactions/index.post')
    await expect(
      create(createMockEvent({ type: 'nope', amount: 1, category: 'C' }))
    ).rejects.toMatchObject({ statusCode: 400 })
    await expect(
      create(createMockEvent({ type: 'income', amount: 0, category: 'C' }))
    ).rejects.toMatchObject({ statusCode: 400 })
    await expect(create(createMockEvent({ type: 'income', amount: 1 }))).rejects.toMatchObject({
      statusCode: 400
    })

    mocks.Transaction.create.mockResolvedValue({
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

    const { default: update } = await import('~/server/api/finance/transactions/[id].put')
    await expect(update(createMockEvent({ amount: 2 }, { id: '' }))).rejects.toMatchObject({
      statusCode: 400
    })
    mocks.Transaction.findOneAndUpdate.mockResolvedValue(null)
    await expect(update(createMockEvent({ amount: 2 }, { id: 'missing' }))).rejects.toMatchObject({
      statusCode: 404
    })
    mocks.Transaction.findOneAndUpdate.mockResolvedValue({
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
    const updated = await update(createMockEvent({ amount: 2, account: 'A' }, { id: 'tx2' }))
    expect(updated.transaction.amount).toBe(2)

    const { default: del } = await import('~/server/api/finance/transactions/[id].delete')
    await expect(del(createMockEvent(undefined, { id: '' }))).rejects.toMatchObject({
      statusCode: 400
    })
    mocks.Transaction.findOneAndDelete.mockResolvedValue(null)
    await expect(del(createMockEvent(undefined, { id: 'missing' }))).rejects.toMatchObject({
      statusCode: 404
    })
    mocks.Transaction.findOneAndDelete.mockResolvedValue({ _id: { toString: () => 'tx2' } })
    await expect(del(createMockEvent(undefined, { id: 'tx2' }))).resolves.toMatchObject({
      success: true
    })
  })

  it('stats endpoint aggregates and computes balances/trend', async () => {
    // stats.get calls aggregate 3 times.
    mocks.Transaction.aggregate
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

    const { default: handler } = await import('~/server/api/finance/stats.get')
    const res = await handler(createMockEvent(undefined, {}, { year: '2026', month: '1' }))

    expect(res.monthly).toMatchObject({ income: 100, expense: 40, balance: 60 })
    expect(res.categories.income[0]).toMatchObject({ category: 'Salary', total: 100 })
    expect(res.trend).toHaveLength(12)
    expect(res.trend[0]).toMatchObject({ month: 1, income: 100, expense: 40 })
  })
})
