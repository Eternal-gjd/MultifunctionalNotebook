import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

import { installNitroTestGlobals, createMockEvent } from '../../utils/testHelpers'
import mongoose from 'mongoose'

const mockTeam = {
  findOne: vi.fn(),
  findById: vi.fn(),
  create: vi.fn(),
  findOneAndUpdate: vi.fn(),
  findOneAndDelete: vi.fn(),
  findByIdAndUpdate: vi.fn()
}
const mockUser = {
  find: vi.fn()
}
const mockRequireAuth = vi.fn().mockResolvedValue({
  id: '507f1f77bcf86cd799439011',
  email: 'test@test.com',
  role: 'user',
  name: 'Test'
})

vi.mock('~/server/models', () => ({
  Team: mockTeam,
  User: mockUser,
  Password: { find: vi.fn() },
  Transaction: { find: vi.fn() },
  Category: { find: vi.fn() },
  Account: { find: vi.fn() },
  Note: { find: vi.fn() },
  Todo: { find: vi.fn() },
  Bookmark: { find: vi.fn() },
  Snippet: { find: vi.fn() },
  SystemConfig: { find: vi.fn() },
  AuditLog: { find: vi.fn() }
}))
vi.mock('~/server/utils/auth', () => ({
  requireAuth: mockRequireAuth,
  requireAdmin: vi.fn()
}))

installNitroTestGlobals()

describe('API: /api/teams', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('POST /api/teams', () => {
    it('creates a team successfully', async () => {
      const { default: handler } = await import('~/server/api/teams/index.post')

      mockTeam.findOne.mockResolvedValue(null)
      mockTeam.create.mockResolvedValue({
        _id: new mongoose.Types.ObjectId('507f191e810c19729de860ea'),
        name: 'My Team',
        inviteCode: 'ABCDEF',
        inviteCodeExpiresAt: new Date('2026-01-02T00:00:00.000Z'),
        members: [
          {
            userId: new mongoose.Types.ObjectId('507f1f77bcf86cd799439011'),
            role: 'owner',
            joinedAt: new Date()
          }
        ],
        modulePermissions: ['finance', 'notes'],
        createdAt: new Date(),
        updatedAt: new Date()
      })

      const event = createMockEvent({ name: 'My Team' })
      const result = await handler(event)

      expect(result.name).toBe('My Team')
      expect(result.inviteCode).toBe('ABCDEF')
      expect(mockTeam.create).toHaveBeenCalled()
    })

    it('throws error if user is already in a team', async () => {
      const { default: handler } = await import('~/server/api/teams/index.post')
      mockTeam.findOne.mockResolvedValue({ _id: '507f191e810c19729de860ea' })

      const event = createMockEvent({ name: 'Another Team' })
      await expect(handler(event)).rejects.toMatchObject({
        statusCode: 400,
        statusMessage: '您已在团队中'
      })
    })
  })

  describe('GET /api/teams/my', () => {
    it('returns team info with member details', async () => {
      const { default: handler } = await import('~/server/api/teams/my.get')

      const teamData = {
        _id: new mongoose.Types.ObjectId('507f191e810c19729de860ea'),
        name: 'My Team',
        inviteCode: 'ABCDEF',
        inviteCodeExpiresAt: new Date(),
        members: [
          {
            userId: new mongoose.Types.ObjectId('507f1f77bcf86cd799439011'),
            role: 'owner',
            joinedAt: new Date()
          }
        ],
        modulePermissions: []
      }

      mockTeam.findOne.mockReturnValue({
        lean: vi.fn().mockResolvedValue(teamData)
      })
      mockUser.find.mockReturnValue({
        lean: vi.fn().mockResolvedValue([
          {
            _id: new mongoose.Types.ObjectId('507f1f77bcf86cd799439011'),
            name: 'Test User',
            email: 'test@test.com'
          }
        ])
      })

      const result = await handler(createMockEvent())
      expect(result.name).toBe('My Team')
      expect(result.members[0].userName).toBe('Test User')
    })

    it('returns null if not in a team', async () => {
      const { default: handler } = await import('~/server/api/teams/my.get')
      mockTeam.findOne.mockReturnValue({
        lean: vi.fn().mockResolvedValue(null)
      })

      const result = await handler(createMockEvent())
      expect(result).toBeNull()
    })
  })

  describe('POST /api/teams/join', () => {
    it('joins a team successfully with valid code', async () => {
      const { default: handler } = await import('~/server/api/teams/join.post')

      mockTeam.findOne.mockResolvedValueOnce(null) // Not in team check
      mockTeam.findOne.mockResolvedValueOnce({
        _id: new mongoose.Types.ObjectId('507f191e810c19729de860eb'),
        inviteCode: 'VALID1',
        inviteCodeExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours from now
      })

      const result = await handler(createMockEvent({ inviteCode: 'VALID1' }))
      expect(result.success).toBe(true)
      expect(mockTeam.findOneAndUpdate).toHaveBeenCalled()
    })

    it('throws error if user already in a team when joining', async () => {
      const { default: handler } = await import('~/server/api/teams/join.post')

      mockTeam.findOne.mockResolvedValueOnce({ _id: 'existing_team' })

      await expect(handler(createMockEvent({ inviteCode: 'CODE1' }))).rejects.toMatchObject({
        statusCode: 400,
        statusMessage: '您已加入了一个团队，无法加入新团队'
      })
    })

    it('throws error for expired code', async () => {
      const { default: handler } = await import('~/server/api/teams/join.post')

      mockTeam.findOne.mockResolvedValueOnce(null)
      mockTeam.findOne.mockResolvedValueOnce({
        _id: '507f191e810c19729de860eb',
        inviteCode: 'OLD123',
        inviteCodeExpiresAt: new Date('2025-12-31T23:59:59.000Z')
      })

      await expect(handler(createMockEvent({ inviteCode: 'OLD123' }))).rejects.toMatchObject({
        statusCode: 400,
        statusMessage: '邀请码已过期'
      })
    })
  })

  describe('POST /api/teams/leave', () => {
    it('allows a member to leave', async () => {
      const { default: handler } = await import('~/server/api/teams/leave.post')

      mockTeam.findOne.mockResolvedValue({
        _id: '507f191e810c19729de860ea',
        members: [{ userId: { toString: () => '507f1f77bcf86cd799439011' }, role: 'member' }]
      })

      const result = await handler(createMockEvent())
      expect(result.success).toBe(true)
      expect(mockTeam.findOneAndUpdate).toHaveBeenCalled()
    })

    it('prevents owner from leaving', async () => {
      const { default: handler } = await import('~/server/api/teams/leave.post')

      mockTeam.findOne.mockResolvedValue({
        _id: '507f191e810c19729de860ea',
        members: [{ userId: { toString: () => '507f1f77bcf86cd799439011' }, role: 'owner' }]
      })

      await expect(handler(createMockEvent())).rejects.toMatchObject({
        statusCode: 400,
        statusMessage: '创建者不能退出团队，请解散团队'
      })
    })
  })

  describe('DELETE /api/teams/:id', () => {
    it('allows owner to delete', async () => {
      const { default: handler } = await import('~/server/api/teams/[id].delete')

      mockTeam.findOne.mockResolvedValue({
        _id: '507f191e810c19729de860ea',
        members: [{ userId: { toString: () => '507f1f77bcf86cd799439011' }, role: 'owner' }]
      })

      const result = await handler(createMockEvent(undefined, { id: '507f191e810c19729de860ea' }))
      expect(result.success).toBe(true)
      expect(mockTeam.findOneAndDelete).toHaveBeenCalled()
    })

    it('prevents member from deleting', async () => {
      const { default: handler } = await import('~/server/api/teams/[id].delete')

      mockTeam.findOne.mockResolvedValue({
        _id: '507f191e810c19729de860ea',
        members: [{ userId: { toString: () => '507f1f77bcf86cd799439011' }, role: 'member' }]
      })

      await expect(
        handler(createMockEvent(undefined, { id: '507f191e810c19729de860ea' }))
      ).rejects.toMatchObject({ statusCode: 403 })
    })
  })

  describe('POST /api/teams/:id/refresh-invite', () => {
    it('allows owner to refresh', async () => {
      const { default: handler } = await import('~/server/api/teams/[id]/refresh-invite.post')

      mockTeam.findById.mockResolvedValue({
        _id: '507f191e810c19729de860ea',
        members: [{ userId: { toString: () => '507f1f77bcf86cd799439011' }, role: 'owner' }]
      })

      const result = await handler(createMockEvent(undefined, { id: '507f191e810c19729de860ea' }))
      expect(result.inviteCode).toBeDefined()
      expect(mockTeam.findByIdAndUpdate).toHaveBeenCalled()
    })

    it('prevents member from refreshing', async () => {
      const { default: handler } = await import('~/server/api/teams/[id]/refresh-invite.post')

      mockTeam.findById.mockResolvedValue({
        _id: '507f191e810c19729de860ea',
        members: [{ userId: { toString: () => '507f1f77bcf86cd799439011' }, role: 'member' }]
      })

      await expect(
        handler(createMockEvent(undefined, { id: '507f191e810c19729de860ea' }))
      ).rejects.toMatchObject({ statusCode: 403 })
    })
  })
})
