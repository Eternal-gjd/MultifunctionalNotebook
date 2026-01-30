import type { Document } from 'mongoose'
import mongoose, { Schema } from 'mongoose'

export interface ITransaction extends Document {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  type: 'income' | 'expense'
  amount: number
  category: string
  account?: string
  description?: string
  tags: string[]
  date: Date
  isTemplate: boolean
  templateName?: string
  templateFolder?: string
  useCount?: number
  createdAt: Date
  updatedAt: Date
}

const TransactionSchema = new Schema<ITransaction>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    type: {
      type: String,
      enum: ['income', 'expense'],
      required: true
    },
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    category: {
      type: String,
      required: true
    },
    account: {
      type: String,
      default: '默认账户'
    },
    description: String,
    tags: {
      type: [String],
      default: []
    },
    date: {
      type: Date,
      default: Date.now
    },
    isTemplate: {
      type: Boolean,
      default: false
    },
    templateName: String,
    templateFolder: String,
    useCount: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
)

TransactionSchema.index({ userId: 1, date: -1 })
TransactionSchema.index({ userId: 1, category: 1 })
TransactionSchema.index({ userId: 1, type: 1 })
TransactionSchema.index({ userId: 1, isTemplate: 1 })

export const Transaction =
  mongoose.models.Transaction || mongoose.model<ITransaction>('Transaction', TransactionSchema)
