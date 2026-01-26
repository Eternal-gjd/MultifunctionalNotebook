import type { Document } from 'mongoose'
import mongoose, { Schema } from 'mongoose'

export interface ISnippet extends Document {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  title: string
  content: string
  category?: string
  copyCount: number
  lastCopiedAt?: Date
  createdAt: Date
  updatedAt: Date
}

const SnippetSchema = new Schema<ISnippet>(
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
    content: {
      type: String,
      required: true
    },
    category: {
      type: String,
      default: '默认'
    },
    copyCount: {
      type: Number,
      default: 0
    },
    lastCopiedAt: Date
  },
  {
    timestamps: true
  }
)

SnippetSchema.index({ userId: 1, category: 1 })
SnippetSchema.index({ userId: 1, copyCount: -1 })
SnippetSchema.index({ userId: 1, title: 'text', content: 'text' })

export const Snippet = mongoose.models.Snippet || mongoose.model<ISnippet>('Snippet', SnippetSchema)
