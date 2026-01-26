import { describe, it, expect, vi, beforeEach } from 'vitest'
import { installNitroTestGlobals, createMockEvent } from '../../utils/testHelpers'

// Import after mocking '#auth'.
import { getServerSession } from '#auth'
import { requireAuth, requireAdmin } from '~/server/utils/auth'

installNitroTestGlobals()

vi.mock('#auth', () => ({ getServerSession: vi.fn() }))

describe('server/utils/auth', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('requireAuth returns user when session exists', async () => {
    ;(getServerSession as any).mockResolvedValue({
      user: { id: 'u1', email: 'test@test.com', name: 'Test', role: 'user' }
    })

    const user = await requireAuth(createMockEvent())
    expect(user).toMatchObject({ id: 'u1', email: 'test@test.com', role: 'user' })
  })

  it('requireAuth throws 401 when no session', async () => {
    ;(getServerSession as any).mockResolvedValue(null)
    await expect(requireAuth(createMockEvent())).rejects.toMatchObject({ statusCode: 401 })
  })

  it('requireAuth throws 401 when session user has no id', async () => {
    ;(getServerSession as any).mockResolvedValue({
      user: { email: 'test@test.com', name: 'Test', role: 'user' }
    })
    await expect(requireAuth(createMockEvent())).rejects.toMatchObject({ statusCode: 401 })
  })

  it('requireAdmin returns user when role is admin', async () => {
    ;(getServerSession as any).mockResolvedValue({
      user: { id: 'admin1', email: 'admin@test.com', name: 'Admin', role: 'admin' }
    })

    const user = await requireAdmin(createMockEvent())
    expect(user.role).toBe('admin')
  })

  it('requireAdmin throws 403 when role is not admin', async () => {
    ;(getServerSession as any).mockResolvedValue({
      user: { id: 'u1', email: 'test@test.com', name: 'Test', role: 'user' }
    })
    await expect(requireAdmin(createMockEvent())).rejects.toMatchObject({ statusCode: 403 })
  })
})
