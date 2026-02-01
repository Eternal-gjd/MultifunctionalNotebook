import { describe, it, expect, vi, beforeEach } from 'vitest'

import { installNitroTestGlobals, createMockEvent } from '../../utils/testHelpers'

const mockTransaction = {
  findOne: vi.fn(),
  findOneAndUpdate: vi.fn()
}

const mockRequireAuth = vi
  .fn()
  .mockResolvedValue({ id: 'user1', email: 'test@test.com', role: 'user', name: 'Test' })

vi.mock('~/server/models', () => ({
  Transaction: mockTransaction,
  User: { find: vi.fn(), findById: vi.fn(), countDocuments: vi.fn() },
  Password: { find: vi.fn(), countDocuments: vi.fn() },
  Category: { find: vi.fn() },
  Account: { find: vi.fn() },
  Bookmark: { find: vi.fn() },
  Todo: { find: vi.fn() },
  Note: { find: vi.fn() },
  Snippet: { find: vi.fn() },
  SystemConfig: { find: vi.fn() },
  AuditLog: { find: vi.fn() },
  Team: { findOne: vi.fn() }
}))
vi.mock('~/server/models/Transaction', () => ({ Transaction: mockTransaction }))
vi.mock('~/server/utils/auth', () => ({
  requireAuth: mockRequireAuth,
  requireAdmin: vi.fn()
}))

installNitroTestGlobals()

describe('API: PUT /api/finance/transactions/:id/use-count', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should increment useCount for a template', async () => {
    const { default: handler } =
      await import('~/server/api/finance/transactions/[id]/use-count.put')
    const txData = {
      _id: 'tx1',
      userId: 'user1',
      isTemplate: true,
      useCount: 5
    }

    mockTransaction.findOne.mockResolvedValue(txData)
    mockTransaction.findOneAndUpdate.mockResolvedValue({
      ...txData,
      useCount: 6
    })

    const event = createMockEvent({}, { id: 'tx1' })
    const result = await handler(event)

    expect(result).toEqual({ success: true, useCount: 6 })
    expect(mockTransaction.findOne).toHaveBeenCalledWith({ _id: 'tx1', userId: 'user1' })
    expect(mockTransaction.findOneAndUpdate).toHaveBeenCalledWith(
      { _id: 'tx1' },
      { $inc: { useCount: 1 } },
      { new: true }
    )
  })

  it('should return 400 if transaction is not a template', async () => {
    const { default: handler } =
      await import('~/server/api/finance/transactions/[id]/use-count.put')
    const txData = {
      _id: 'tx2',
      userId: 'user1',
      isTemplate: false
    }

    mockTransaction.findOne.mockResolvedValue(txData)

    const event = createMockEvent({}, { id: 'tx2' })

    await expect(handler(event)).rejects.toMatchObject({
      statusCode: 400,
      message: '该交易记录不是模板'
    })
  })

  it('should return 404 if transaction does not exist', async () => {
    const { default: handler } =
      await import('~/server/api/finance/transactions/[id]/use-count.put')
    mockTransaction.findOne.mockResolvedValue(null)

    const event = createMockEvent({}, { id: 'missing' })

    await expect(handler(event)).rejects.toMatchObject({
      statusCode: 404,
      message: '交易记录不存在'
    })
  })
})
