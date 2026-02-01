import { describe, it, expect, vi, beforeEach } from 'vitest'

import { installNitroTestGlobals, createMockEvent } from '../../utils/testHelpers'
import mongoose from 'mongoose'

// Valid 24-char hex strings for ObjectIds
const USER1_ID = '65a6f6f6f6f6f6f6f6f6f6f1'
const USER2_ID = '65a6f6f6f6f6f6f6f6f6f6f2'

const mocks = {
  Todo: { find: vi.fn(), distinct: vi.fn() },
  Note: { find: vi.fn(), distinct: vi.fn() },
  Bookmark: { find: vi.fn(), distinct: vi.fn() },
  Snippet: { find: vi.fn(), distinct: vi.fn() },
  Transaction: { find: vi.fn(), countDocuments: vi.fn(), aggregate: vi.fn() },
  Password: { find: vi.fn(), distinct: vi.fn() },
  Team: { findOne: vi.fn() },
  User: { find: vi.fn(), findById: vi.fn() },
  requireAuth: vi.fn()
}

vi.mock('~/server/models', () => ({
  Todo: mocks.Todo,
  Note: mocks.Note,
  Bookmark: mocks.Bookmark,
  Snippet: mocks.Snippet,
  Transaction: mocks.Transaction,
  Password: mocks.Password,
  Team: mocks.Team,
  User: mocks.User,
  Category: { find: vi.fn() },
  Account: { find: vi.fn() },
  SystemConfig: { find: vi.fn() },
  AuditLog: { find: vi.fn() }
}))

vi.mock('~/server/utils/auth', () => ({
  requireAuth: mocks.requireAuth,
  requireAdmin: vi.fn()
}))

installNitroTestGlobals()

// Setup mongoose models for handlers that use mongoose.model() directly
mongoose.models.Snippet = mocks.Snippet as any
mongoose.models.Todo = mocks.Todo as any
mongoose.models.Note = mocks.Note as any
mongoose.models.Bookmark = mocks.Bookmark as any
mongoose.models.Transaction = mocks.Transaction as any
mongoose.models.Password = mocks.Password as any

function chainQuery(data: any) {
  return {
    sort: vi.fn().mockReturnThis(),
    skip: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    lean: vi.fn().mockResolvedValue(data)
  }
}

describe('API Team Mode Queries', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.requireAuth.mockResolvedValue({ id: USER1_ID, name: 'User 1' })
  })

  describe('Todos Team Mode', () => {
    it('returns team todos when teamMode=true and has permission', async () => {
      mocks.Team.findOne.mockReturnValue({
        lean: vi.fn().mockResolvedValue({
          members: [{ userId: USER1_ID }, { userId: USER2_ID }],
          modulePermissions: ['todos']
        })
      })
      mocks.User.find.mockReturnValue({
        lean: vi.fn().mockResolvedValue([
          { _id: new mongoose.Types.ObjectId(USER1_ID), name: 'User 1' },
          { _id: new mongoose.Types.ObjectId(USER2_ID), name: 'User 2' }
        ])
      })
      mocks.Todo.find.mockReturnValue(
        chainQuery([
          { _id: 't1', title: 'User 1 Task', userId: USER1_ID },
          { _id: 't2', title: 'User 2 Task', userId: USER2_ID }
        ])
      )
      mocks.Todo.distinct.mockResolvedValue(['Work'])

      const { default: handler } = await import('~/server/api/todos/index.get')
      const event = createMockEvent(undefined, {}, { teamMode: 'true' })
      const result = await handler(event)

      expect(mocks.Todo.find).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: { $in: [USER1_ID, USER2_ID] }
        })
      )
      expect(result.todos).toHaveLength(2)
      expect(result.todos[0]).toMatchObject({ ownerName: 'User 1', ownerId: USER1_ID })
      expect(result.todos[1]).toMatchObject({ ownerName: 'User 2', ownerId: USER2_ID })
    })

    it('returns only personal todos when teamMode=true but NO permission', async () => {
      mocks.Team.findOne.mockReturnValue({
        lean: vi.fn().mockResolvedValue({
          members: [{ userId: USER1_ID }, { userId: USER2_ID }],
          modulePermissions: [] // No todos permission
        })
      })
      mocks.Todo.find.mockReturnValue(
        chainQuery([{ _id: 't1', title: 'User 1 Task', userId: USER1_ID }])
      )
      mocks.Todo.distinct.mockResolvedValue(['Work'])

      const { default: handler } = await import('~/server/api/todos/index.get')
      const event = createMockEvent(undefined, {}, { teamMode: 'true' })
      const result = await handler(event)

      expect(mocks.Todo.find).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: USER1_ID
        })
      )
      expect(result.todos).toHaveLength(1)
    })

    it('returns only personal todos when user has NO team', async () => {
      mocks.Team.findOne.mockReturnValue({
        lean: vi.fn().mockResolvedValue(null)
      })
      mocks.Todo.find.mockReturnValue(
        chainQuery([{ _id: 't1', title: 'User 1 Task', userId: USER1_ID }])
      )
      mocks.Todo.distinct.mockResolvedValue(['Work'])

      const { default: handler } = await import('~/server/api/todos/index.get')
      const event = createMockEvent(undefined, {}, { teamMode: 'true' })
      const result = await handler(event)

      expect(mocks.Todo.find).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: USER1_ID
        })
      )
      expect(result.todos).toHaveLength(1)
    })
  })

  describe('Finance Team Mode', () => {
    it('returns team transactions when teamMode=true and has permission', async () => {
      mocks.Team.findOne.mockReturnValue({
        lean: vi.fn().mockResolvedValue({
          members: [{ userId: USER1_ID }, { userId: USER2_ID }],
          modulePermissions: ['finance']
        })
      })
      mocks.User.find.mockReturnValue({
        lean: vi.fn().mockResolvedValue([
          { _id: new mongoose.Types.ObjectId(USER1_ID), name: 'User 1' },
          { _id: new mongoose.Types.ObjectId(USER2_ID), name: 'User 2' }
        ])
      })
      mocks.Transaction.find.mockReturnValue(
        chainQuery([
          { _id: 'f1', amount: 100, userId: USER1_ID, type: 'income' },
          { _id: 'f2', amount: 50, userId: USER2_ID, type: 'expense' }
        ])
      )
      mocks.Transaction.countDocuments.mockResolvedValue(2)
      mocks.Transaction.aggregate.mockResolvedValue([
        { _id: 'income', total: 100 },
        { _id: 'expense', total: 50 }
      ])

      const { default: handler } = await import('~/server/api/finance/transactions/index.get')
      const event = createMockEvent(undefined, {}, { teamMode: 'true' })
      const result = await handler(event)

      expect(mocks.Transaction.find).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: { $in: [USER1_ID, USER2_ID] }
        })
      )
      expect(result.transactions).toHaveLength(2)
      expect(result.transactions[1]).toMatchObject({ ownerName: 'User 2', ownerId: USER2_ID })
      expect(result.stats.balance).toBe(50)
    })
  })

  describe('Notes Team Mode', () => {
    it('returns team notes when teamMode=true and has permission', async () => {
      mocks.Team.findOne.mockReturnValue({
        lean: vi.fn().mockResolvedValue({
          members: [{ userId: USER1_ID }, { userId: USER2_ID }],
          modulePermissions: ['notes']
        })
      })
      mocks.User.find.mockReturnValue({
        lean: vi.fn().mockResolvedValue([
          { _id: new mongoose.Types.ObjectId(USER1_ID), name: 'User 1' },
          { _id: new mongoose.Types.ObjectId(USER2_ID), name: 'User 2' }
        ])
      })
      mocks.Note.find.mockReturnValue(
        chainQuery([
          { _id: 'n1', title: 'Note 1', userId: USER1_ID },
          { _id: 'n2', title: 'Note 2', userId: USER2_ID }
        ])
      )
      mocks.Note.distinct.mockResolvedValue(['Study'])

      const { default: handler } = await import('~/server/api/notes/index.get')
      const event = createMockEvent(undefined, {}, { teamMode: 'true' })
      const result = await handler(event)

      expect(mocks.Note.find).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: { $in: [USER1_ID, USER2_ID] }
        })
      )
      expect(result.notes).toHaveLength(2)
      expect(result.notes[1]).toMatchObject({ ownerName: 'User 2', ownerId: USER2_ID })
    })
  })

  describe('Password Security (No Team Mode)', () => {
    it('always returns only personal passwords even if teamMode=true', async () => {
      // Mock vault unlocked
      mocks.User.findById.mockReturnValue({
        select: vi.fn().mockResolvedValue({ vaultUnlockedAt: new Date() })
      })

      mocks.Password.find.mockReturnValue(
        chainQuery([{ _id: 'p1', encryptedData: 'data', userId: USER1_ID }])
      )
      mocks.Password.distinct.mockResolvedValue(['Web'])

      const { default: handler } = await import('~/server/api/passwords/index.get')
      const event = createMockEvent(undefined, {}, { teamMode: 'true' })
      const result = await handler(event)

      // Password handler should NOT check for team
      expect(mocks.Password.find).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: USER1_ID
        })
      )
      expect(result.passwords).toHaveLength(1)
    })
  })

  describe('Other Modules (Bookmarks & Snippets)', () => {
    it('bookmarks support team mode', async () => {
      mocks.Team.findOne.mockReturnValue({
        lean: vi.fn().mockResolvedValue({
          members: [{ userId: USER1_ID }, { userId: USER2_ID }],
          modulePermissions: ['bookmarks']
        })
      })
      mocks.User.find.mockReturnValue({
        lean: vi.fn().mockResolvedValue([
          { _id: new mongoose.Types.ObjectId(USER1_ID), name: 'User 1' },
          { _id: new mongoose.Types.ObjectId(USER2_ID), name: 'User 2' }
        ])
      })
      mocks.Bookmark.find.mockReturnValue(
        chainQuery([
          { _id: 'b1', title: 'B1', userId: USER1_ID },
          { _id: 'b2', title: 'B2', userId: USER2_ID }
        ])
      )
      mocks.Bookmark.distinct.mockResolvedValue([])

      const { default: handler } = await import('~/server/api/bookmarks/index.get')
      const event = createMockEvent(undefined, {}, { teamMode: 'true' })
      const result = await handler(event)

      expect(mocks.Bookmark.find).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: { $in: [USER1_ID, USER2_ID] }
        })
      )
      expect(result.bookmarks).toHaveLength(2)
    })

    it('snippets support team mode', async () => {
      mocks.Team.findOne.mockReturnValue({
        lean: vi.fn().mockResolvedValue({
          members: [{ userId: USER1_ID }, { userId: USER2_ID }],
          modulePermissions: ['snippets']
        })
      })
      mocks.User.find.mockReturnValue({
        lean: vi.fn().mockResolvedValue([
          { _id: new mongoose.Types.ObjectId(USER1_ID), name: 'User 1' },
          { _id: new mongoose.Types.ObjectId(USER2_ID), name: 'User 2' }
        ])
      })
      mocks.Snippet.find.mockReturnValue(
        chainQuery([
          { _id: 's1', title: 'S1', userId: USER1_ID },
          { _id: 's2', title: 'S2', userId: USER2_ID }
        ])
      )
      mocks.Snippet.distinct.mockResolvedValue([])

      const { default: handler } = await import('~/server/api/snippets/index.get')
      const event = createMockEvent(undefined, {}, { teamMode: 'true' })
      const result = await handler(event)

      expect(mocks.Snippet.find).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: { $in: [USER1_ID, USER2_ID] }
        })
      )
      expect(result.snippets).toHaveLength(2)
    })
  })
})
