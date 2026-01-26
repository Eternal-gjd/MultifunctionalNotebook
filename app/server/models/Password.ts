import type { Document } from 'mongoose'
import mongoose, { Schema } from 'mongoose'

export interface IPassword extends Document {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  encryptedData: string
  iv: string
  salt: string
  category?: string
  createdAt: Date
  updatedAt: Date
}

const PasswordSchema = new Schema<IPassword>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    encryptedData: {
      type: String,
      required: true
    },
    iv: {
      type: String,
      required: true
    },
    salt: {
      type: String,
      required: true
    },
    category: {
      type: String,
      default: '默认'
    }
  },
  {
    timestamps: true
  }
)

PasswordSchema.index({ userId: 1, category: 1 })

export const Password =
  mongoose.models.Password || mongoose.model<IPassword>('Password', PasswordSchema)
