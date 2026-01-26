import type { Document } from 'mongoose'
import mongoose, { Schema } from 'mongoose'

export interface ICategory extends Document {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  name: string
  type: 'income' | 'expense' | 'both'
  color: string
  icon?: string
  createdAt: Date
  updatedAt: Date
}

const CategorySchema = new Schema<ICategory>(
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
      enum: ['income', 'expense', 'both'],
      default: 'both'
    },
    color: {
      type: String,
      default: '#3b82f6'
    },
    icon: String
  },
  {
    timestamps: true
  }
)

CategorySchema.index({ userId: 1, type: 1 })

export const Category =
  mongoose.models.Category || mongoose.model<ICategory>('Category', CategorySchema)
