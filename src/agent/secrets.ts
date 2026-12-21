import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto'

const PREFIX = 'enc:v1:'
const IV_BYTES = 12
const TAG_BYTES = 16

/**
 * API keys saved from the admin settings are encrypted at rest with AES-256-GCM,
 * using a key derived from PAYLOAD_SECRET. The plaintext key never reaches the
 * browser after saving and is never stored in the database.
 */
export function isEncryptedSecret(value: unknown): value is string {
  return typeof value === 'string' && value.startsWith(PREFIX)
}

function deriveKey(secret: string | undefined): Buffer {
  if (!secret) {
    throw new Error('PAYLOAD_SECRET is required to encrypt or decrypt the saved LLM API key.')
  }
  return createHash('sha256').update(`gracewood:agent-settings:api-key:${secret}`).digest()
}

export function encryptSecret(plaintext: string, secret: string | undefined = process.env.PAYLOAD_SECRET): string {
  if (!plaintext) return ''
  const key = deriveKey(secret)
  const iv = randomBytes(IV_BYTES)
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return `${PREFIX}${iv.toString('base64')}:${tag.toString('base64')}:${encrypted.toString('base64')}`
}

export function decryptSecret(stored: string, secret: string | undefined = process.env.PAYLOAD_SECRET): string {
  if (!stored) return ''
  if (!isEncryptedSecret(stored)) return stored
  const parts = stored.slice(PREFIX.length).split(':')
  if (parts.length !== 3) throw new Error('Saved API key is malformed.')
  const [ivB64, tagB64, dataB64] = parts
  const key = deriveKey(secret)
  const iv = Buffer.from(ivB64, 'base64')
  const tag = Buffer.from(tagB64, 'base64')
  const data = Buffer.from(dataB64, 'base64')
  if (iv.length !== IV_BYTES || tag.length !== TAG_BYTES) {
    throw new Error('Saved API key is malformed.')
  }
  const decipher = createDecipheriv('aes-256-gcm', key, iv)
  decipher.setAuthTag(tag)
  return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8')
}
