import { getGalleryAlbums, one } from '@/lib/data'
import type { Media } from '@/lib/types'

function hashString(value: string) {
  let h = 0
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) | 0
  return Math.abs(h)
}

/** Interior photos from active gallery albums, used as deterministic banner/editorial art. */
export async function getInteriorMediaPool(): Promise<Media[]> {
  try {
    const albums = await getGalleryAlbums()
    const interior = albums
      .filter((a) => a.albumType !== 'factory')
      .flatMap((a) => (a.images || []).map((i) => one(i.image)))
      .filter((m): m is Media => Boolean(m))
    if (interior.length) return interior
    return albums
      .flatMap((a) => (a.images || []).map((i) => one(i.image)))
      .filter((m): m is Media => Boolean(m))
  } catch {
    return []
  }
}

export function pickMedia(pool: Media[], seed: string, offset = 0): Media | null {
  if (!pool.length) return null
  return pool[(hashString(seed) + offset) % pool.length] ?? pool[0]
}
