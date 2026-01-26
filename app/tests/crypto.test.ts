/**
 * 加密模块单元测试
 * 测试覆盖: AES-256-GCM 加密/解密, PBKDF2 密钥派生, 恢复码生成
 */

import { describe, it, expect, beforeAll } from 'vitest'
import {
  generateRandomBytes,
  arrayBufferToBase64,
  base64ToArrayBuffer,
  deriveKey,
  encrypt,
  decrypt,
  generateRecoveryCode,
  hashForVerification,
  isCryptoAvailable
} from '../utils/crypto'

describe('Crypto Module', () => {
  beforeAll(() => {
    // 确保 Web Crypto API 可用
    expect(isCryptoAvailable()).toBe(true)
  })

  describe('isCryptoAvailable', () => {
    it('should return true when crypto.subtle is available', () => {
      expect(isCryptoAvailable()).toBe(true)
    })
  })

  describe('generateRandomBytes', () => {
    it('should generate bytes of correct length', () => {
      const bytes16 = generateRandomBytes(16)
      const bytes32 = generateRandomBytes(32)

      expect(bytes16.length).toBe(16)
      expect(bytes32.length).toBe(32)
    })

    it('should generate different bytes each time', () => {
      const bytes1 = generateRandomBytes(16)
      const bytes2 = generateRandomBytes(16)

      // 极小概率相同，但实际上不应该相同
      expect(arrayBufferToBase64(bytes1.buffer)).not.toBe(arrayBufferToBase64(bytes2.buffer))
    })

    it('should return Uint8Array', () => {
      const bytes = generateRandomBytes(16)
      expect(bytes).toBeInstanceOf(Uint8Array)
    })
  })

  describe('arrayBufferToBase64 / base64ToArrayBuffer', () => {
    it('should correctly convert ArrayBuffer to Base64 and back', () => {
      const original = new Uint8Array([0, 1, 2, 3, 255, 254, 253, 128, 64, 32])
      const base64 = arrayBufferToBase64(original.buffer)
      const restored = new Uint8Array(base64ToArrayBuffer(base64))

      expect(restored).toEqual(original)
    })

    it('should handle empty buffer', () => {
      const empty = new Uint8Array([])
      const base64 = arrayBufferToBase64(empty.buffer)
      const restored = new Uint8Array(base64ToArrayBuffer(base64))

      expect(restored.length).toBe(0)
    })

    it('should produce valid Base64 string', () => {
      const bytes = generateRandomBytes(32)
      const base64 = arrayBufferToBase64(bytes.buffer)

      // Base64 只包含 A-Z, a-z, 0-9, +, /, =
      expect(base64).toMatch(/^[A-Z0-9+/=]*$/i)
    })
  })

  describe('deriveKey', () => {
    it('should derive a CryptoKey from password and salt', async () => {
      const password = 'test-password-123'
      const salt = generateRandomBytes(16)

      const key = await deriveKey(password, salt)

      expect(key).toBeDefined()
      expect(key.type).toBe('secret')
      expect(key.extractable).toBe(false)
      expect(key.usages).toContain('encrypt')
      expect(key.usages).toContain('decrypt')
    })

    it('should derive same key for same password and salt', async () => {
      const password = 'same-password'
      const salt = generateRandomBytes(16)

      const key1 = await deriveKey(password, salt)
      const key2 = await deriveKey(password, salt)

      // 由于密钥不可导出，我们通过加密相同数据来验证
      const testData = new TextEncoder().encode('test')
      const iv = generateRandomBytes(12)

      const encrypted1 = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer },
        key1,
        testData
      )

      const decrypted = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer },
        key2,
        encrypted1
      )

      expect(new TextDecoder().decode(decrypted)).toBe('test')
    })

    it('should derive different keys for different passwords', async () => {
      const salt = generateRandomBytes(16)

      const key1 = await deriveKey('password1', salt)
      const key2 = await deriveKey('password2', salt)

      const testData = new TextEncoder().encode('test')
      const iv = generateRandomBytes(12)

      const encrypted = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer },
        key1,
        testData
      )

      // 使用不同密钥解密应该失败
      await expect(
        crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv.buffer as ArrayBuffer }, key2, encrypted)
      ).rejects.toThrow()
    })

    it('should derive different keys for different salts', async () => {
      const password = 'same-password'
      const salt1 = generateRandomBytes(16)
      const salt2 = generateRandomBytes(16)

      const key1 = await deriveKey(password, salt1)
      const key2 = await deriveKey(password, salt2)

      const testData = new TextEncoder().encode('test')
      const iv = generateRandomBytes(12)

      const encrypted = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer },
        key1,
        testData
      )

      await expect(
        crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv.buffer as ArrayBuffer }, key2, encrypted)
      ).rejects.toThrow()
    })
  })

  describe('encrypt / decrypt', () => {
    it('should encrypt and decrypt text correctly', async () => {
      const plaintext = 'Hello, 世界! 🔐 This is a secret message.'
      const password = 'super-secret-password'

      const encrypted = await encrypt(plaintext, password)

      expect(encrypted.encryptedData).toBeDefined()
      expect(encrypted.iv).toBeDefined()
      expect(encrypted.salt).toBeDefined()
      expect(encrypted.encryptedData).not.toBe(plaintext)

      const decrypted = await decrypt(
        encrypted.encryptedData,
        encrypted.iv,
        encrypted.salt,
        password
      )

      expect(decrypted).toBe(plaintext)
    })

    it('should produce different ciphertext for same plaintext (due to random IV/salt)', async () => {
      const plaintext = 'Same message'
      const password = 'same-password'

      const encrypted1 = await encrypt(plaintext, password)
      const encrypted2 = await encrypt(plaintext, password)

      expect(encrypted1.encryptedData).not.toBe(encrypted2.encryptedData)
      expect(encrypted1.iv).not.toBe(encrypted2.iv)
      expect(encrypted1.salt).not.toBe(encrypted2.salt)
    })

    it('should fail to decrypt with wrong password', async () => {
      const plaintext = 'Secret message'
      const correctPassword = 'correct-password'
      const wrongPassword = 'wrong-password'

      const encrypted = await encrypt(plaintext, correctPassword)

      await expect(
        decrypt(encrypted.encryptedData, encrypted.iv, encrypted.salt, wrongPassword)
      ).rejects.toThrow()
    })

    it('should handle empty string', async () => {
      const plaintext = ''
      const password = 'password'

      const encrypted = await encrypt(plaintext, password)
      const decrypted = await decrypt(
        encrypted.encryptedData,
        encrypted.iv,
        encrypted.salt,
        password
      )

      expect(decrypted).toBe('')
    })

    it('should handle long text', async () => {
      const plaintext = 'A'.repeat(10000) + '中文'.repeat(1000)
      const password = 'password'

      const encrypted = await encrypt(plaintext, password)
      const decrypted = await decrypt(
        encrypted.encryptedData,
        encrypted.iv,
        encrypted.salt,
        password
      )

      expect(decrypted).toBe(plaintext)
    })

    it('should handle special characters and unicode', async () => {
      const plaintext = '!@#$%^&*()_+-=[]{}|;:\'",.<>?/`~ 日本語 한국어 العربية 🎉🔒💾'
      const password = '密码123!@#'

      const encrypted = await encrypt(plaintext, password)
      const decrypted = await decrypt(
        encrypted.encryptedData,
        encrypted.iv,
        encrypted.salt,
        password
      )

      expect(decrypted).toBe(plaintext)
    })

    it('should handle JSON data', async () => {
      const data = {
        username: 'admin',
        password: 'secret123',
        notes: '备注信息',
        tags: ['work', '重要']
      }
      const plaintext = JSON.stringify(data)
      const password = 'master-password'

      const encrypted = await encrypt(plaintext, password)
      const decrypted = await decrypt(
        encrypted.encryptedData,
        encrypted.iv,
        encrypted.salt,
        password
      )

      expect(JSON.parse(decrypted)).toEqual(data)
    })
  })

  describe('generateRecoveryCode', () => {
    it('should generate 16-character recovery code', () => {
      const code = generateRecoveryCode()
      expect(code.length).toBe(16)
    })

    it('should only contain allowed characters (A-Z without I,O,L and 2-9)', () => {
      const allowedChars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

      for (let i = 0; i < 100; i++) {
        const code = generateRecoveryCode()
        for (const char of code) {
          expect(allowedChars).toContain(char)
        }
      }
    })

    it('should generate different codes each time', () => {
      const codes = new Set<string>()

      for (let i = 0; i < 100; i++) {
        codes.add(generateRecoveryCode())
      }

      // 100 个码应该都不同
      expect(codes.size).toBe(100)
    })

    it('should not contain ambiguous characters (0, O, I, L, 1)', () => {
      for (let i = 0; i < 100; i++) {
        const code = generateRecoveryCode()
        expect(code).not.toMatch(/[0OIL1]/)
      }
    })
  })

  describe('hashForVerification', () => {
    it('should produce consistent hash for same input and salt', async () => {
      const input = 'test-recovery-code'
      const salt = generateRandomBytes(16)

      const hash1 = await hashForVerification(input, salt)
      const hash2 = await hashForVerification(input, salt)

      expect(hash1).toBe(hash2)
    })

    it('should produce different hash for different inputs', async () => {
      const salt = generateRandomBytes(16)

      const hash1 = await hashForVerification('input1', salt)
      const hash2 = await hashForVerification('input2', salt)

      expect(hash1).not.toBe(hash2)
    })

    it('should produce different hash for different salts', async () => {
      const input = 'same-input'
      const salt1 = generateRandomBytes(16)
      const salt2 = generateRandomBytes(16)

      const hash1 = await hashForVerification(input, salt1)
      const hash2 = await hashForVerification(input, salt2)

      expect(hash1).not.toBe(hash2)
    })

    it('should produce Base64 encoded hash', async () => {
      const input = 'test'
      const salt = generateRandomBytes(16)

      const hash = await hashForVerification(input, salt)

      expect(hash).toMatch(/^[A-Z0-9+/=]*$/i)
    })
  })

  describe('Security Properties', () => {
    it('should use 256-bit keys (AES-256)', async () => {
      const password = 'test'
      const salt = generateRandomBytes(16)
      const key = await deriveKey(password, salt)

      expect(key.algorithm).toMatchObject({
        name: 'AES-GCM',
        length: 256
      })
    })

    it('should use 12-byte IV for AES-GCM', async () => {
      const encrypted = await encrypt('test', 'password')
      const ivBytes = new Uint8Array(base64ToArrayBuffer(encrypted.iv))

      expect(ivBytes.length).toBe(12)
    })

    it('should use 16-byte salt for PBKDF2', async () => {
      const encrypted = await encrypt('test', 'password')
      const saltBytes = new Uint8Array(base64ToArrayBuffer(encrypted.salt))

      expect(saltBytes.length).toBe(16)
    })

    it('encrypted data should be larger than plaintext (includes auth tag)', async () => {
      const plaintext = 'short'
      const encrypted = await encrypt(plaintext, 'password')
      const cipherBytes = new Uint8Array(base64ToArrayBuffer(encrypted.encryptedData))

      // AES-GCM 添加 16 字节的认证标签
      expect(cipherBytes.length).toBeGreaterThan(plaintext.length)
    })
  })
})
