import { describe, it, expect, vi, beforeEach } from 'vitest'
import { installNitroTestGlobals, createMockEvent } from '../../utils/testHelpers'

installNitroTestGlobals()

const mocks = vi.hoisted(() => {
  return {
    Transaction: {
      findOne: vi.fn(),
      findOneAndUpdate: vi.fn()
    },
    requireAuth: vi
      .fn()
      .mockResolvedValue({ id: 'user1', email: 'test@test.com', role: 'user', name: 'Test' })
  }
})

vi.mock('~/server/utils/auth', () => ({ requireAuth: mocks.requireAuth }))
vi.mock('~/server/models', () => ({ Transaction: mocks.Transaction }))
vi.mock('~/server/models/Transaction', () => ({ Transaction: mocks.Transaction }))

describe('API: PUT /api/finance/transactions/:id/use-count', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should increment useCount for a template', async () => {
    const mockTransaction = {
      _id: 'tx1',
      userId: 'user1',
      isTemplate: true,
      useCount: 5
    }

    mocks.Transaction.findOne.mockResolvedValue(mockTransaction)
    mocks.Transaction.findOneAndUpdate.mockResolvedValue({
      ...mockTransaction,
      useCount: 6
    })

    const { default: handler } =
      await import('~/server/api/finance/transactions/[id]/use-count.put')
    const event = createMockEvent({}, { id: 'tx1' })
    const result = await handler(event)

    expect(result).toEqual({ success: true, useCount: 6 })
    expect(mocks.Transaction.findOne).toHaveBeenCalledWith({ _id: 'tx1', userId: 'user1' })
    expect(mocks.Transaction.findOneAndUpdate).toHaveBeenCalledWith(
      { _id: 'tx1' },
      { $inc: { useCount: 1 } },
      { new: true }
    )
  })

  it('should return 400 if transaction is not a template', async () => {
    const mockTransaction = {
      _id: 'tx2',
      userId: 'user1',
      isTemplate: false
    }

    mocks.Transaction.findOne.mockResolvedValue(mockTransaction)

    const { default: handler } =
      await import('~/server/api/finance/transactions/[id]/use-count.put')
    const event = createMockEvent({}, { id: 'tx2' })

    await expect(handler(event)).rejects.toMatchObject({
      statusCode: 400,
      message: '该交易记录不是模板'
    })
  })

  it('should return 404 if transaction does not exist', async () => {
    mocks.Transaction.findOne.mockResolvedValue(null)

    const { default: handler } =
      await import('~/server/api/finance/transactions/[id]/use-count.put')
    const event = createMockEvent({}, { id: 'missing' })

    await expect(handler(event)).rejects.toMatchObject({
      statusCode: 404,
      message: '交易记录不存在'
    })
  })
})
