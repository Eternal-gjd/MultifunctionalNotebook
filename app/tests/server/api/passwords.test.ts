import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockUser = {
  findById: vi.fn(),
  findByIdAndUpdate: vi.fn()
}
const mockPassword = {
  find: vi.fn(),
  distinct: vi.fn(),
  create: vi.fn(),
  findOneAndUpdate: vi.fn(),
  findOneAndDelete: vi.fn(),
  deleteMany: vi.fn()
}
const mockRequireAuth = vi
  .fn()
  .mockResolvedValue({ id: 'user1', email: 'test@test.com', role: 'user', name: 'Test' })

vi.mock('~/server/models', () => ({
  User: mockUser,
  Password: mockPassword,
  Transaction: { find: vi.fn(), countDocuments: vi.fn(), aggregate: vi.fn() },
  Category: { find: vi.fn() },
  Account: { find: vi.fn() },
  Bookmark: { find: vi.fn() },
  Todo: { find: vi.fn() },
  Note: { find: vi.fn() },
  Snippet: { find: vi.fn() },
  SystemConfig: { find: vi.fn() },
  AuditLog: { find: vi.fn() },
  Team: { findOne: vi.fn() }
}))
vi.mock('~/server/utils/auth', () => ({
  requireAuth: mockRequireAuth,
  requireAdmin: vi.fn()
}))
vi.mock('~/server/utils/secureRandom', () => ({
  generateRecoveryCode: vi.fn().mockReturnValue({
    code: 'ABCDEFGHJKLMNPQR',
    formatted: 'ABCD-EFGH-JKLM-NPQR'
  })
}))

const bcryptMocks = {
  genSalt: vi.fn(),
  hash: vi.fn(),
  compare: vi.fn()
}

vi.mock('bcryptjs', () => ({
  default: bcryptMocks
}))

import { installNitroTestGlobals, createMockEvent } from '../../utils/testHelpers'

installNitroTestGlobals()

function chainSelect<T extends object>(doc: T | null) {
  return {
    select: vi.fn().mockResolvedValue(doc)
  }
}

function chainFind<T>(rows: T[]) {
  return {
    sort: vi.fn().mockReturnThis(),
    lean: vi.fn().mockResolvedValue(rows)
  }
}

describe('API: /api/passwords', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('setup.post creates master password and returns recovery code', async () => {
    const { default: handler } = await import('~/server/api/passwords/setup.post')

    await expect(
      handler(createMockEvent({ masterPassword: 'x', confirmPassword: 'y' }))
    ).rejects.toMatchObject({ statusCode: 400 })
    await expect(
      handler(createMockEvent({ masterPassword: 'short', confirmPassword: 'short' }))
    ).rejects.toMatchObject({ statusCode: 400 })

    mockUser.findById.mockResolvedValue({ _id: 'user1', masterPasswordHash: null })
    bcryptMocks.genSalt.mockResolvedValue('salt')
    bcryptMocks.hash.mockResolvedValueOnce('masterHash').mockResolvedValueOnce('recoveryHash')
    mockUser.findByIdAndUpdate.mockResolvedValue({})

    const res = await handler(
      createMockEvent({ masterPassword: 'password123', confirmPassword: 'password123' })
    )
    expect(res).toMatchObject({ success: true, recoveryCode: 'ABCD-EFGH-JKLM-NPQR' })
    expect(mockUser.findByIdAndUpdate).toHaveBeenCalledWith(
      'user1',
      expect.objectContaining({
        masterPasswordHash: 'masterHash',
        masterPasswordSalt: 'salt',
        recoveryCodeHash: 'recoveryHash',
        vaultUnlockedAt: expect.any(Date)
      })
    )
  })

  it('unlock.post validates password and updates vaultUnlockedAt', async () => {
    const { default: handler } = await import('~/server/api/passwords/unlock.post')

    await expect(handler(createMockEvent({}))).rejects.toMatchObject({ statusCode: 400 })

    mockUser.findById.mockResolvedValue(null)
    await expect(handler(createMockEvent({ masterPassword: 'x' }))).rejects.toMatchObject({
      statusCode: 404
    })

    mockUser.findById.mockResolvedValue({ _id: 'user1', masterPasswordHash: null })
    await expect(handler(createMockEvent({ masterPassword: 'x' }))).rejects.toMatchObject({
      statusCode: 400
    })

    mockUser.findById.mockResolvedValue({ _id: 'user1', masterPasswordHash: 'hash' })
    bcryptMocks.compare.mockResolvedValue(false)
    await expect(handler(createMockEvent({ masterPassword: 'bad' }))).rejects.toMatchObject({
      statusCode: 401
    })

    bcryptMocks.compare.mockResolvedValue(true)
    mockUser.findByIdAndUpdate.mockResolvedValue({})
    const res = await handler(createMockEvent({ masterPassword: 'ok' }))
    expect(res).toMatchObject({ success: true })
    expect(mockUser.findByIdAndUpdate).toHaveBeenCalledWith('user1', {
      vaultUnlockedAt: expect.any(Date)
    })
  })

  it('status.get reports hasMasterPassword and isUnlocked', async () => {
    const { default: handler } = await import('~/server/api/passwords/status.get')

    mockUser.findById.mockReturnValue(chainSelect(null) as any)
    await expect(handler(createMockEvent())).rejects.toMatchObject({ statusCode: 404 })

    // Unlocked within 5 minutes.
    mockUser.findById.mockReturnValue(
      chainSelect({
        masterPasswordHash: 'hash',
        vaultUnlockedAt: new Date(Date.now() - 2 * 60 * 1000)
      }) as any
    )
    const res = await handler(createMockEvent())
    expect(res).toMatchObject({ hasMasterPassword: true, isUnlocked: true })
  })

  it('CRUD requires vault unlock + enforces 5 minute timeout', async () => {
    const unlockedAt = new Date(Date.now() - 60 * 1000)
    mockUser.findById.mockReturnValue(chainSelect({ vaultUnlockedAt: unlockedAt }) as any)

    mockPassword.find.mockReturnValue(
      chainFind([
        {
          _id: { toString: () => 'p1' },
          encryptedData: 'ed',
          iv: 'iv',
          salt: 'salt',
          category: '默认',
          createdAt: unlockedAt,
          updatedAt: unlockedAt
        }
      ])
    )
    mockPassword.distinct.mockResolvedValue(['默认'])

    const { default: list } = await import('~/server/api/passwords/index.get')
    const listRes = await list(createMockEvent(undefined, {}, { category: '全部' }))
    expect(listRes.passwords[0]).toMatchObject({ id: 'p1' })

    const { default: create } = await import('~/server/api/passwords/index.post')
    await expect(create(createMockEvent({}))).rejects.toMatchObject({ statusCode: 400 })
    mockPassword.create.mockResolvedValue({
      _id: { toString: () => 'p2' },
      encryptedData: 'ed',
      iv: 'iv',
      salt: 's',
      category: '默认',
      createdAt: unlockedAt,
      updatedAt: unlockedAt
    })
    await create(createMockEvent({ encryptedData: 'ed', iv: 'iv', salt: 's' }))

    const { default: update } = await import('~/server/api/passwords/[id].put')
    await expect(
      update(createMockEvent({ encryptedData: 'ed', iv: 'iv', salt: 's' }, { id: '' }))
    ).rejects.toMatchObject({ statusCode: 400 })
    mockPassword.findOneAndUpdate.mockResolvedValue(null)
    await expect(
      update(createMockEvent({ encryptedData: 'ed', iv: 'iv', salt: 's' }, { id: 'missing' }))
    ).rejects.toMatchObject({ statusCode: 404 })
    mockPassword.findOneAndUpdate.mockResolvedValue({
      _id: { toString: () => 'p1' },
      encryptedData: 'ed',
      iv: 'iv',
      salt: 's',
      category: '默认',
      createdAt: unlockedAt,
      updatedAt: unlockedAt
    })
    const upRes = await update(
      createMockEvent({ encryptedData: 'ed', iv: 'iv', salt: 's' }, { id: 'p1' })
    )
    expect(upRes.success).toBe(true)

    const { default: del } = await import('~/server/api/passwords/[id].delete')
    await expect(del(createMockEvent(undefined, { id: '' }))).rejects.toMatchObject({
      statusCode: 400
    })
    mockPassword.findOneAndDelete.mockResolvedValue(null)
    await expect(del(createMockEvent(undefined, { id: 'missing' }))).rejects.toMatchObject({
      statusCode: 404
    })
    mockPassword.findOneAndDelete.mockResolvedValue({ _id: { toString: () => 'p1' } })
    await expect(del(createMockEvent(undefined, { id: 'p1' }))).resolves.toMatchObject({
      success: true
    })

    // Expired vault.
    mockUser.findById.mockReturnValue(
      chainSelect({ vaultUnlockedAt: new Date(Date.now() - 6 * 60 * 1000) }) as any
    )
    await expect(list(createMockEvent())).rejects.toMatchObject({ statusCode: 403 })
  })

  it('reset.post validates recovery code, deletes old passwords, and rotates recovery code', async () => {
    const { default: handler } = await import('~/server/api/passwords/reset.post')

    await expect(handler(createMockEvent({}))).rejects.toMatchObject({ statusCode: 400 })
    await expect(
      handler(createMockEvent({ recoveryCode: 'x', newMasterPassword: 'a', confirmPassword: 'b' }))
    ).rejects.toMatchObject({ statusCode: 400 })
    await expect(
      handler(
        createMockEvent({ recoveryCode: 'x', newMasterPassword: 'short', confirmPassword: 'short' })
      )
    ).rejects.toMatchObject({ statusCode: 400 })

    mockUser.findById.mockResolvedValue({ _id: 'user1', recoveryCodeHash: 'rch' })
    bcryptMocks.compare.mockResolvedValue(false)
    await expect(
      handler(
        createMockEvent({
          recoveryCode: 'ABCD-EFGH',
          newMasterPassword: 'password123',
          confirmPassword: 'password123'
        })
      )
    ).rejects.toMatchObject({ statusCode: 401 })

    bcryptMocks.compare.mockResolvedValue(true)
    mockPassword.deleteMany.mockResolvedValue({ deletedCount: 2 })
    bcryptMocks.genSalt.mockResolvedValue('salt')
    bcryptMocks.hash.mockResolvedValueOnce('newMasterHash').mockResolvedValueOnce('newRecoveryHash')
    mockUser.findByIdAndUpdate.mockResolvedValue({})

    const res = await handler(
      createMockEvent({
        recoveryCode: 'ABCD-EFGH-JKLM-NPQR',
        newMasterPassword: 'password123',
        confirmPassword: 'password123'
      })
    )
    expect(mockPassword.deleteMany).toHaveBeenCalledWith({ userId: 'user1' })
    expect(res).toMatchObject({ success: true, recoveryCode: 'ABCD-EFGH-JKLM-NPQR' })
  })
})
