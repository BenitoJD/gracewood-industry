import { one } from '@/lib/relations'
import type { GalleryAlbum, Media, Service } from '@/lib/types'

export const SERVICE_TILE_LABELS: Record<string, string> = {
  'cnc-cutting': 'CNC Cutting',
  'cold-press-lamination': 'Cold Press',
  'edge-banding': 'Edge Banding',
  'side-boring': 'Side Boring',
  'panel-processing': 'Panel Kits',
  'quality-control': 'Quality',
}

export const SERVICE_TILE_ORDER = [
  'cnc-cutting',
  'cold-press-lamination',
  'edge-banding',
  'side-boring',
  'panel-processing',
  'quality-control',
]

export const SERVICE_BANNER_LINES: Record<string, string> = {
  'cnc-cutting': 'Nested and Cut to 0.1 mm',
  'cold-press-lamination': 'Flat, Even Lamination',
  'edge-banding': 'Clean Edges, Every Panel',
  'side-boring': 'Hinge & 32 mm Patterns',
  'panel-processing': 'One Bundle, Four Machines',
  'quality-control': 'Checked Before Packing',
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
