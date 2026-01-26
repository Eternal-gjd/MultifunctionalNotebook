import type { Document } from 'mongoose'
import mongoose, { Schema } from 'mongoose'

export interface ISystemConfig extends Document {
  key: string
  value: any
  description: string
  updatedAt: Date
  updatedBy: string
}

const SystemConfigSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    value: { type: Schema.Types.Mixed, required: true },
    description: { type: String, default: '' },
    updatedBy: { type: String }
  },
  { timestamps: true }
)

export const SystemConfig =
  mongoose.models.SystemConfig || mongoose.model<ISystemConfig>('SystemConfig', SystemConfigSchema)
