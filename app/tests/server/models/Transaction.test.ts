import { describe, it, expect } from 'vitest'
import { Transaction } from '../../../server/models/Transaction'
import mongoose from 'mongoose'

describe('Transaction Model', () => {
  it('should have default useCount of 0', () => {
    const transaction = new Transaction({
      userId: new mongoose.Types.ObjectId(),
      type: 'expense',
      amount: 100,
      category: 'Food'
    })
    expect(transaction.useCount).toBe(0)
  })
})
