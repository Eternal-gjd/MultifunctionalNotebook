import type { Document } from 'mongoose'
import mongoose, { Schema } from 'mongoose'

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId
  email: string
  password: string
  name: string
  role: 'user' | 'admin'
  isActive: boolean
  masterPasswordHash?: string
  masterPasswordSalt?: string
  recoveryCodeHash?: string
  vaultUnlockedAt?: Date
  createdAt: Date
  updatedAt: Date
}

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user'
    },
    isActive: {
      type: Boolean,
      default: true
    },
    masterPasswordHash: String,
    masterPasswordSalt: String,
    recoveryCodeHash: String,
    vaultUnlockedAt: Date
  },
  {
    timestamps: true
  }
)

UserSchema.index({ role: 1 })

export const User = mongoose.models.User || mongoose.model<IUser>('User', UserSchema)
