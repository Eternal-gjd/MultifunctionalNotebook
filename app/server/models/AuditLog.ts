import type { Document } from 'mongoose'
import mongoose, { Schema } from 'mongoose'

export interface IAuditLog extends Document {
  userId: string
  userEmail: string
  action: string
  target: string
  targetId?: string
  details?: any
  ip?: string
  createdAt: Date
}

const AuditLogSchema = new Schema(
  {
    userId: { type: String, required: true },
    userEmail: { type: String, required: true },
    action: { type: String, required: true }, // 'user.disable', 'config.update', etc.
    target: { type: String, required: true }, // 'user', 'config', 'system'
    targetId: { type: String },
    details: { type: Schema.Types.Mixed },
    ip: { type: String }
  },
  { timestamps: true }
)

AuditLogSchema.index({ createdAt: -1 })
AuditLogSchema.index({ action: 1 })

export const AuditLog =
  mongoose.models.AuditLog || mongoose.model<IAuditLog>('AuditLog', AuditLogSchema)
