import type { Document } from 'mongoose'
import mongoose, { Schema } from 'mongoose'

export interface IAccount extends Document {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  name: string
  type: 'cash' | 'bank' | 'credit' | 'investment' | 'other'
  balance: number
  currency: string
  color: string
  icon?: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

const AccountSchema = new Schema<IAccount>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    name: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ['cash', 'bank', 'credit', 'investment', 'other'],
      default: 'cash'
    },
    balance: {
      type: Number,
      default: 0
    },
    currency: {
      type: String,
      default: 'CNY'
    },
    color: {
      type: String,
      default: '#3b82f6'
    },
    icon: String,
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
)

AccountSchema.index({ userId: 1, isActive: 1 })

export const Account = mongoose.models.Account || mongoose.model<IAccount>('Account', AccountSchema)
