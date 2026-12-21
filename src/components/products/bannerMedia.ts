import { getGalleryAlbums, one } from '@/lib/data'
import type { Media } from '@/lib/types'

function hashString(value: string) {
  let h = 0
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) | 0
  return Math.abs(h)
}

/** Component and workshop photos from active gallery albums, used as deterministic banner/editorial art. */
export async function getInteriorMediaPool(): Promise<Media[]> {
  try {
    const albums = await getGalleryAlbums()
    const photosFor = (list: typeof albums) =>
      list
        .flatMap((a) =>
          (a.images || [])
            .filter((item) => (item.style || '').toLowerCase() !== 'material')
            .map((item) => one(item.image)),
        )
        .filter((m): m is Media => Boolean(m))
    const component = photosFor(albums.filter((a) => a.albumType !== 'factory'))
    if (component.length) return component
    return photosFor(albums)
  } catch {
    return []
  }
}

export function pickMedia(pool: Media[], seed: string, offset = 0): Media | null {
  if (!pool.length) return null
  return pool[(hashString(seed) + offset) % pool.length] ?? pool[0]
}
