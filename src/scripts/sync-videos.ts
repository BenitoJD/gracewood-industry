/**
 * Syncs the Videos collection with the curated catalogue in `seed-data.ts`.
 * Safe to re-run: creates/updates the real Gracewood reels and removes legacy demo videos.
 *
 *   npx tsx src/scripts/sync-videos.ts
 */
import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'
import { syncVideos } from './video-sync'

async function main() {
  const payload = await getPayload({ config })
  const result = await syncVideos(payload)
  console.log(
    `🎬 Videos synced: ${result.total} active (${result.created} created, ${result.updated} updated, ${result.deleted} removed)`,
  )
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
