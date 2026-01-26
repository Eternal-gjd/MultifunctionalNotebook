import { describe, it, expect, vi, beforeEach } from 'vitest'
import { installNitroTestGlobals, createMockEvent } from '../../utils/testHelpers'

installNitroTestGlobals()

const mocks = vi.hoisted(() => {
  return {
    AuditLog: {
      create: vi.fn()
    }
  }
})

vi.mock('~/server/models/AuditLog', () => ({ AuditLog: mocks.AuditLog }))

describe('server/utils/auditLog', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('logAction writes audit log with request IP', async () => {
    ;(globalThis as any).getRequestIP = () => '1.2.3.4'
    const { logAction } = await import('~/server/utils/auditLog')

    const event = createMockEvent()
    await logAction(event, 'u1', 'u@test.com', 'note.create', 'note', 'n1', { x: 1 })

    expect(mocks.AuditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'u1',
        userEmail: 'u@test.com',
        action: 'note.create',
        target: 'note',
        targetId: 'n1',
        details: { x: 1 },
        ip: '1.2.3.4'
      })
    )
  })
})
