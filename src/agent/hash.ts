import { createHash } from 'node:crypto'

/** Stable SHA-256 fingerprint for downloaded image bytes (used to prevent repeated images). */
export function hashImageBytes(buffer: Buffer): string {
  return createHash('sha256').update(buffer).digest('hex')
}
