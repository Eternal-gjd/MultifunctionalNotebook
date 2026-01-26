import type { Document } from 'mongoose'
import mongoose, { Schema } from 'mongoose'

export interface ITodo extends Document {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  title: string
  description?: string
  category?: string
  status: 'pending' | 'completed'
  priority: 'low' | 'medium' | 'high'
  dueDate?: Date
  completedAt?: Date
  createdAt: Date
  updatedAt: Date
}

const TodoSchema = new Schema<ITodo>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true
    },
    description: String,
    category: {
      type: String,
      default: '默认'
    },
    status: {
      type: String,
      enum: ['pending', 'completed'],
      default: 'pending'
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    },
    dueDate: Date,
    completedAt: Date
  },
  {
    timestamps: true
  }
)

TodoSchema.index({ userId: 1, status: 1 })
TodoSchema.index({ userId: 1, dueDate: 1 })
TodoSchema.index({ userId: 1, category: 1 })
TodoSchema.index({ userId: 1, priority: 1 })

export const Todo = mongoose.models.Todo || mongoose.model<ITodo>('Todo', TodoSchema)
