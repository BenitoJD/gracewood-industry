/**
 * Regenerates all seeded media artwork from the editorial scene system (src/scripts/scene-art.ts)
 * and links the home hero visual in Site Settings.
 *
 *   npm run seed:art
 *
 * Existing media rows keep their filenames, so relationships stay intact.
 * Note: in production clear the Next.js image cache (or re-upload) after regenerating artwork.
 */
import 'dotenv/config'
import fs from 'fs/promises'
import os from 'os'
import path from 'path'
import { fileURLToPath } from 'url'
import { getPayload } from 'payload'
import config from '../payload.config'
import { renderArtForSeed } from './scene-art'
import * as D from './seed-data'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const mediaDir = path.resolve(dirname, '../../media')

type Job = { seed: string; width: number; height: number }

function jobs(): Job[] {
  const list: Job[] = []
  const push = (seed: string, width: number, height: number) => list.push({ seed, width, height })
  for (const p of D.PACKAGES) {
    push(`package-${p.slug}`, 1400, 900)
    push(`package-${p.slug}-detail`, 1400, 900)
  }
  for (const r of D.ROOMS) push(`room-${r.slug}`, 1000, 1250)
  for (const p of D.PRODUCTS) {
    push(`product-${p.slug}`, 1400, 1050)
    push(`product-${p.slug}-2`, 1400, 1050)
  }
  for (const s of D.SERVICES) push(`service-${s.slug}`, 1400, 900)
  for (const l of D.LOCATIONS) push(`location-${l.slug}`, 1400, 900)
  push('showroom-nagercoil', 1400, 900)
  push('showroom-nagercoil-2', 1400, 900)
  for (const p of D.PROJECTS) {
    push(`project-${p.slug}`, 1400, 1050)
    push(`project-${p.slug}-before`, 1400, 1050)
    push(`project-${p.slug}-gallery-1`, 1200, 900)
    push(`project-${p.slug}-gallery-2`, 1200, 900)
  }
  for (const album of D.GALLERY_ALBUMS) album.items.forEach((_, i) => push(`gallery-${album.slug}-${i + 1}`, 1200, 1500))
  for (const p of D.BLOG_POSTS) push(`blog-${p.slug}`, 1400, 900)
  for (const p of D.PAGES) push(`page-${p.slug}`, 1600, 800)
  push('hero-home', 1400, 1600)
  return list
}

async function main() {
  await fs.mkdir(mediaDir, { recursive: true })
  const all = jobs()
  console.log(`Rendering ${all.length} artworks…`)
  for (const [i, j] of all.entries()) {
    const buf = await renderArtForSeed({ seed: j.seed, width: j.width, height: j.height })
    await fs.writeFile(path.join(mediaDir, `${j.seed}.png`), buf)
    if (i % 12 === 0) console.log('  ·', j.seed)
  }
  console.log('Artwork files written to', mediaDir)

  // Upload hero-home.png into Media (if missing) and link it in Site Settings → Brand → heroImage
  const payload = await getPayload({ config })
  // Payload de-duplicates filenames (hero-home.png → hero-home-1.png), so match by prefix.
  let hero = (await payload.find({ collection: 'media', where: { filename: { like: 'hero-home' } }, limit: 1, depth: 0 })).docs[0]
  if (!hero) {
    const tmpDir = path.join(os.tmpdir(), 'gw-art')
    await fs.mkdir(tmpDir, { recursive: true })
    const filePath = path.join(tmpDir, 'hero-home.png')
    await fs.copyFile(path.join(mediaDir, 'hero-home.png'), filePath)
    hero = await payload.create({
      collection: 'media',
      data: { alt: 'Gracewood Industry living room interior — editorial illustration' },
      filePath,
      context: { disableRevalidate: true },
    })
    console.log('Uploaded hero-home.png as media #' + hero.id)
  }
  const current = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
  await payload.updateGlobal({
    slug: 'site-settings',
    context: { disableRevalidate: true },
    data: { brand: { ...current.brand, heroImage: hero.id } } as never,
  })
  console.log('Linked hero image in Site Settings')
  process.exit(0)
}

main().catch((err) => {
  console.error('refresh-seed-media failed', err)
  process.exit(1)
})
