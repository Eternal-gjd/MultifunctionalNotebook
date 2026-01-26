import { describe, it, expect } from 'vitest'
import { generateSecureCode, generateRecoveryCode } from '~/server/utils/secureRandom'

describe('server/utils/secureRandom', () => {
  it('generateSecureCode produces correct length', () => {
    expect(generateSecureCode(1)).toHaveLength(1)
    expect(generateSecureCode(16)).toHaveLength(16)
    expect(generateSecureCode(64)).toHaveLength(64)
  })

  it('generateSecureCode uses only allowed characters', () => {
    const allowed = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    for (let i = 0; i < 50; i++) {
      const code = generateSecureCode(32, allowed)
      for (const ch of code) expect(allowed).toContain(ch)
    }
  })

  it('generateRecoveryCode returns formatted code (XXXX-XXXX-XXXX-XXXX)', () => {
    const { code, formatted } = generateRecoveryCode()
    expect(code).toHaveLength(16)
    expect(formatted).toMatch(/^[A-Z2-9]{4}(?:-[A-Z2-9]{4}){3}$/)
    expect(formatted.replaceAll('-', '')).toBe(code)
  })

  it('basic randomness distribution check', () => {
    // Not a statistical test; just guards against obviously broken RNG wiring.
    const codes = Array.from({ length: 200 }, () => generateSecureCode(16))
    expect(new Set(codes).size).toBeGreaterThan(180)

    const firstChars = new Set(codes.map((c) => c[0]))
    expect(firstChars.size).toBeGreaterThan(8)
  })
})
