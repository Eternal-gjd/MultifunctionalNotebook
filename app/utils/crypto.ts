/**
 * 加密工具模块 - 用于密码保险箱的端到端加密
 * 使用 Web Crypto API 实现 AES-256-GCM 加密
 * 密钥派生使用 PBKDF2
 */

const ALGORITHM = 'AES-GCM'
const KEY_LENGTH = 256
const IV_LENGTH = 12
const SALT_LENGTH = 16
const PBKDF2_ITERATIONS = 100000

/**
 * 生成随机字节
 */
export function generateRandomBytes(length: number): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(length))
}

/**
 * 将 ArrayBuffer 转换为 Base64 字符串
 */
export function arrayBufferToBase64(buffer: ArrayBufferLike): string {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary)
}

/**
 * 将 Base64 字符串转换为 ArrayBuffer
 */
export function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes.buffer as ArrayBuffer
}

/**
 * 从主密码派生加密密钥
 * 使用 PBKDF2 算法，100000 次迭代
 */
export async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const encoder = new TextEncoder()
  const passwordBuffer = encoder.encode(password)

  const keyMaterial = await crypto.subtle.importKey('raw', passwordBuffer, 'PBKDF2', false, [
    'deriveBits',
    'deriveKey'
  ])

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt.buffer as ArrayBuffer,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: ALGORITHM, length: KEY_LENGTH },
    false,
    ['encrypt', 'decrypt']
  )
}

/**
 * 加密数据
 * 返回: { encryptedData: string, iv: string, salt: string }
 */
export async function encrypt(
  plaintext: string,
  password: string
): Promise<{ encryptedData: string; iv: string; salt: string }> {
  const encoder = new TextEncoder()
  const plaintextBuffer = encoder.encode(plaintext)

  const salt = generateRandomBytes(SALT_LENGTH)
  const iv = generateRandomBytes(IV_LENGTH)
  const key = await deriveKey(password, salt)

  const encryptedBuffer = await crypto.subtle.encrypt(
    { name: ALGORITHM, iv: iv.buffer as ArrayBuffer },
    key,
    plaintextBuffer
  )

  return {
    encryptedData: arrayBufferToBase64(encryptedBuffer),
    iv: arrayBufferToBase64(iv.buffer as ArrayBuffer),
    salt: arrayBufferToBase64(salt.buffer as ArrayBuffer)
  }
}

/**
 * 解密数据
 */
export async function decrypt(
  encryptedData: string,
  iv: string,
  salt: string,
  password: string
): Promise<string> {
  const encryptedBuffer = base64ToArrayBuffer(encryptedData)
  const ivBuffer = new Uint8Array(base64ToArrayBuffer(iv))
  const saltBuffer = new Uint8Array(base64ToArrayBuffer(salt))

  const key = await deriveKey(password, saltBuffer)

  const decryptedBuffer = await crypto.subtle.decrypt(
    { name: ALGORITHM, iv: ivBuffer.buffer as ArrayBuffer },
    key,
    encryptedBuffer
  )

  const decoder = new TextDecoder()
  return decoder.decode(decryptedBuffer)
}

/**
 * 生成恢复码 - 16字符随机字符串
 */
export function generateRecoveryCode(): string {
  // 排除容易混淆的字符: 0, O, I, L, 1
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  const bytes = generateRandomBytes(16)
  let code = ''
  for (let i = 0; i < 16; i++) {
    code += chars[bytes[i] % chars.length]
  }
  return code
}

/**
 * 哈希密码/恢复码用于验证
 */
export async function hashForVerification(input: string, salt: Uint8Array): Promise<string> {
  const encoder = new TextEncoder()
  const inputBuffer = encoder.encode(input)

  const keyMaterial = await crypto.subtle.importKey('raw', inputBuffer, 'PBKDF2', false, [
    'deriveBits'
  ])

  const hashBuffer = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: salt.buffer as ArrayBuffer,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256'
    },
    keyMaterial,
    256
  )

  return arrayBufferToBase64(hashBuffer)
}

/**
 * 检查 Web Crypto API 是否可用
 */
export function isCryptoAvailable(): boolean {
  return typeof crypto !== 'undefined' && crypto.subtle !== undefined
}
