import { one } from '@/lib/relations'
import type { GalleryAlbum, Media, Service } from '@/lib/types'

export const SERVICE_TILE_LABELS: Record<string, string> = {
  'cnc-cutting': 'CNC Cutting',
  'panel-processing': 'Panels',
  'furniture-manufacturing': 'Furniture',
  'kitchen-wardrobes': 'Wardrobes',
  assembly: 'Assembly',
  'quality-control': 'Quality',
}

export const SERVICE_TILE_ORDER = [
  'cnc-cutting',
  'panel-processing',
  'furniture-manufacturing',
  'kitchen-wardrobes',
  'assembly',
  'quality-control',
]

export const SERVICE_BANNER_LINES: Record<string, string> = {
  'cnc-cutting': 'Precision at Every Step',
  'panel-processing': 'Ready-to-Assemble Precision',
  'furniture-manufacturing': 'Built Around Your Design',
  'kitchen-wardrobes': 'Made to Measure for Your Home',
  assembly: 'Fitted Right, Finished Well',
  'quality-control': 'Checked at Every Stage',
}

export function serviceTileLabel(service: Pick<Service, 'name' | 'slug'> | null | undefined): string {
  if (!service) return 'Service'
  return SERVICE_TILE_LABELS[service.slug || ''] || (service.name || 'Service').toUpperCase()
}

export function collectGalleryPhotos(albums: GalleryAlbum[]): { factory: Media[]; interiors: Media[] } {
  const factory: Media[] = []
  const interiors: Media[] = []
  for (const album of albums) {
    const target = album.albumType === 'factory' ? factory : interiors
    for (const item of album.images ?? []) {
      const media = one((item as { image?: Media | number | null }).image)
      if (media) target.push(media)
    }
  }
  return { factory, interiors }
}

export function orderServicesForMosaic(services: Service[]): Service[] {
  const bySlug = new Map(services.map((s) => [s.slug, s]))
  const ordered: Service[] = []
  for (const slug of SERVICE_TILE_ORDER) {
    const found = bySlug.get(slug)
    if (found) {
      ordered.push(found)
      bySlug.delete(slug)
    }
  }
  for (const rest of bySlug.values()) ordered.push(rest)
  return ordered
}
