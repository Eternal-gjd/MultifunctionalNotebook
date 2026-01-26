import { randomBytes } from 'node:crypto'

export function generateSecureCode(
  length: number = 16,
  charset: string = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
): string {
  const bytes = randomBytes(length)
  let result = ''
  for (let i = 0; i < length; i++) {
    result += charset[bytes[i] % charset.length]
  }
  return result
}

export function generateRecoveryCode(): { code: string; formatted: string } {
  const code = generateSecureCode(16)
  const formatted = code.match(/.{1,4}/g)?.join('-') || code
  return { code, formatted }
}
