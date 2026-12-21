import type { Payload } from 'payload'
import { VIDEOS } from './seed-data'

export type VideoSyncResult = {
  created: number
  updated: number
  deleted: number
  total: number
}

/** Seed scripts run outside a Next request: hooks skip cache revalidation in this context. */
export const SYNC_CONTEXT = { disableRevalidate: true }

/**
 * Reconcile the Videos collection with the curated catalogue in `seed-data.ts`.
 * Idempotent: creates missing reels, refreshes existing ones by slug, and removes
 * legacy/demo entries that are no longer part of the catalogue.
 */
export async function syncVideos(payload: Payload): Promise<VideoSyncResult> {
  const slugs = new Set<string>(VIDEOS.map((v) => v.slug))
  let created = 0
  let updated = 0
  let deleted = 0

  for (const v of VIDEOS) {
    const existing = await payload.find({
      collection: 'videos',
      where: { slug: { equals: v.slug } },
      limit: 1,
      depth: 0,
      pagination: false,
    })
    const data = { ...v, isActive: true } as never
    if (existing.docs[0]) {
      await payload.update({ collection: 'videos', id: existing.docs[0].id, data, context: SYNC_CONTEXT })
      updated += 1
    } else {
      await payload.create({ collection: 'videos', data, context: SYNC_CONTEXT })
      created += 1
    }
  }

  const all = await payload.find({ collection: 'videos', limit: 200, depth: 0, pagination: false })
  for (const doc of all.docs) {
    if (doc.slug && slugs.has(doc.slug)) continue
    await payload.delete({ collection: 'videos', id: doc.id, context: SYNC_CONTEXT })
    deleted += 1
  }

  return { created, updated, deleted, total: VIDEOS.length }
}
