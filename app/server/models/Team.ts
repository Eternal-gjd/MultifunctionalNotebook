import type { Document } from 'mongoose'
import mongoose, { Schema } from 'mongoose'

export interface ITeamMember {
  userId: mongoose.Types.ObjectId
  role: 'owner' | 'member'
  joinedAt: Date
}

export interface IModulePermission {
  enabled: boolean
  members: string[]
}

export interface ITeam extends Document {
  _id: mongoose.Types.ObjectId
  name: string
  inviteCode: string
  inviteCodeExpiresAt: Date
  members: ITeamMember[]
  modulePermissions: Record<string, IModulePermission>
  createdAt: Date
  updatedAt: Date
}

const TeamMemberSchema = new Schema<ITeamMember>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    role: {
      type: String,
      enum: ['owner', 'member'],
      required: true
    },
    joinedAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
)

const TeamSchema = new Schema<ITeam>(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    inviteCode: {
      type: String,
      required: true
    },
    inviteCodeExpiresAt: {
      type: Date,
      required: true
    },
    members: [TeamMemberSchema],
    modulePermissions: {
      type: Schema.Types.Mixed,
      default: {}
    }
  },
  {
    timestamps: true
  }
)

// 索引
TeamSchema.index({ inviteCode: 1 }, { unique: true })
TeamSchema.index({ 'members.userId': 1 })

export const Team = mongoose.models.Team || mongoose.model<ITeam>('Team', TeamSchema)
