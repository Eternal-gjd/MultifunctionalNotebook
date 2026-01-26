import type { Document } from 'mongoose'
import mongoose, { Schema } from 'mongoose'

export interface IBookmark extends Document {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  url: string
  title: string
  description?: string
  favicon?: string
  image?: string
  category?: string
  notes?: string
  visitCount: number
  lastVisitedAt?: Date
  createdAt: Date
  updatedAt: Date
}

const BookmarkSchema = new Schema<IBookmark>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    url: {
      type: String,
      required: true
    },
    title: {
      type: String,
      required: true
    },
    description: String,
    favicon: String,
    image: String,
    category: {
      type: String,
      default: '默认'
    },
    notes: String,
    visitCount: {
      type: Number,
      default: 0
    },
    lastVisitedAt: Date
  },
  {
    timestamps: true
  }
)

BookmarkSchema.index({ userId: 1, category: 1 })
BookmarkSchema.index({ userId: 1, createdAt: -1 })
BookmarkSchema.index({ userId: 1, title: 'text', description: 'text', url: 'text' })

export const Bookmark =
  mongoose.models.Bookmark || mongoose.model<IBookmark>('Bookmark', BookmarkSchema)
