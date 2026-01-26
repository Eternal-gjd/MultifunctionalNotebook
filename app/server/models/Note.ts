import type { Document } from 'mongoose'
import mongoose, { Schema } from 'mongoose'

export interface INote extends Document {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  title: string
  content: string
  category?: string
  tags: string[]
  isFavorite: boolean
  createdAt: Date
  updatedAt: Date
}

const NoteSchema = new Schema<INote>(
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
      default: ''
    },
    category: {
      type: String,
      default: '默认'
    },
    tags: {
      type: [String],
      default: []
    },
    isFavorite: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
)

NoteSchema.index({ userId: 1, updatedAt: -1 })
NoteSchema.index({ userId: 1, category: 1 })
NoteSchema.index({ userId: 1, isFavorite: 1 })
NoteSchema.index({ userId: 1, title: 'text', content: 'text' })

export const Note = mongoose.models.Note || mongoose.model<INote>('Note', NoteSchema)
