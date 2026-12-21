/**
 * Replaces seeded placeholder media with real photographs and generated output sizes.
 *
 *   npx tsx src/scripts/refresh-cnc-media.ts
 *
 * Real photographs live in:
 *   - public/cnc/real-photos   (Pexels Free License photos; manifest.json records credits)
 *   - public/cnc/reviews       (licensed stock portraits for seeded sample reviews; manifest.json)
 *   - public/cnc and extra     (existing Gracewood machine photos and real CC0 reference textures)
 *
 * Every photo is a real photograph. No AI imagery, SVG art or programmatically illustrated product plates are used.
 */
import 'dotenv/config'
import { existsSync, readFileSync } from 'fs'
import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import sharp from 'sharp'
import { getPayload } from 'payload'
import config from '../payload.config'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(dirname, '../..')
const srcDir = path.join(root, 'public/cnc')
const realDir = path.join(srcDir, 'real-photos')
const reviewsDir = path.join(srcDir, 'reviews')
const mediaDir = path.join(root, 'media')
const ogPath = path.join(root, 'public/og/gracewood-og.jpg')

const SRC = {
  press: 'cold-press.jpg',
  nest: 'nesting.jpg',
  edge: 'edge-banding.jpg',
  bore: 'side-boring.jpg',
  woodDark: 'wood-grain-dark.jpg',
  woodOak: 'wood-grain-oak.jpg',
  woodWeathered: 'wood-grain-weathered.jpg',
  woodSamples: 'extra/wood-samples.jpg',
  plywoodTexture: 'extra/plywood-texture.jpg',
  woodLight: 'extra/wood-light.jpg',
  fakeWood: 'extra/fake-wood.jpg',
  pineGrain: 'extra/pine-grain.jpg',
  sawHood: 'extra/sawhood.jpg',
  oldTools: 'extra/old-tools.jpg',
} as const

type Pick = { src?: keyof typeof SRC; file?: string; position?: string; brightness?: number; saturation?: number }
type PhotoInfo = {
  file: string
  sourcePage?: string
  directUrl?: string
  photographer?: string
  license?: string
  subject?: string
}

let photoIndex = new Map<string, PhotoInfo>()

function loadPhotoIndex() {
  photoIndex = new Map()
  const files = [
    path.join(realDir, 'manifest.json'),
    path.join(reviewsDir, 'manifest.json'),
  ]
  for (const manifestPath of files) {
    if (!existsSync(manifestPath)) continue
    try {
      const parsed = JSON.parse(readFileSync(manifestPath, 'utf8')) as {
        photos?: PhotoInfo[]
        portraits?: (PhotoInfo & { file: string })[]
        people?: (PhotoInfo & { file: string })[]
      }
      for (const entry of [...(parsed.photos || []), ...(parsed.portraits || []), ...(parsed.people || [])]) {
        if (!entry?.file) continue
        const rel = manifestPath.includes(`${path.sep}real-photos${path.sep}`)
          ? `real-photos/${entry.file}`
          : `reviews/${entry.file}`
        photoIndex.set(rel, entry)
      }
    } catch (err) {
      console.warn('Could not read photo manifest', manifestPath, err)
    }
  }
}

function single(src: keyof typeof SRC, position = 'centre'): Pick {
  return { src, position }
}

function real(name: string, position = 'attention'): Pick | null {
  const rel = `real-photos/${name}`
  return existsSync(path.join(srcDir, rel)) ? { file: rel, position } : null
}

function reviewPortrait(name: string): Pick | null {
  const rel = `reviews/${name}`
  return existsSync(path.join(srcDir, rel)) ? { file: rel, position: 'attention' } : null
}

function pickOr(fallback: keyof typeof SRC, candidate: Pick | null): Pick {
  return candidate ?? single(fallback)
}

function photoFor(pick: Pick): PhotoInfo | undefined {
  return pick.file ? photoIndex.get(pick.file) : undefined
}

function sourcePathFor(pick: Pick): string {
  if (pick.file) return path.join(srcDir, pick.file)
  if (pick.src) return path.join(srcDir, SRC[pick.src])
  throw new Error(`Invalid media source pick: ${JSON.stringify(pick)}`)
}

function sourceNamesFor(seed: string): Pick[] {
  // Seeded sample review portraits (licensed stock photos; replaced only in admin if real partner photos are collected)
  if (seed.startsWith('review-portrait-')) {
    const suffix = seed.slice('review-portrait-'.length)
    const candidate = reviewPortrait(`review-${suffix}.jpg`)
    if (candidate) return [candidate]
    return [single('nest')]
  }

  // Product categories (replaces generated category plates with real photo covers)
  if (seed.startsWith('room-')) {
    const slug = seed.slice('room-'.length)
    return [pickOr('nest', real(`category-${slug}.jpg`))]
  }

  // Products: two real reference photographs per component (cover + detail)
  if (seed.startsWith('product-')) {
    const isDetail = seed.endsWith('-2')
    const slug = seed.slice('product-'.length).replace(/-2$/, '')
    return [pickOr(isDetail ? 'plywoodTexture' : 'nest', real(`${slug}${isDetail ? '-2' : '-1'}.jpg`))]
  }

  // Packages
  const packages: Record<string, Pick> = {
    'package-cut-and-nest': single('nest'),
    'package-cut-and-nest-detail': pickOr('woodSamples', real('plywood-stack-real.jpg')),
    'package-complete-panel-kit': pickOr('press', real('factory-floor-wide.jpg')),
    'package-complete-panel-kit-detail': pickOr('edge', real('edge-banding-real.jpg')),
    'package-production-partner': pickOr('nest', real('workshop-team.jpg')),
    'package-production-partner-detail': pickOr('bore', real('cnc-screen-real.jpg')),
  }
  if (packages[seed]) return [packages[seed]]

  // Services
  const services: Record<string, Pick> = {
    'service-cnc-cutting': single('nest'),
    'service-cold-press-lamination': single('press'),
    'service-edge-banding': single('edge'),
    'service-side-boring': single('bore'),
    'service-panel-processing': pickOr('nest', real('workshop-team.jpg')),
    'service-quality-control': pickOr('bore', real('service-quality-control.jpg')),
  }
  if (services[seed]) return [services[seed]]

  // Locations and the single factory / pickup point
  const locations: Record<string, Pick> = {
    'location-nagercoil': pickOr('nest', real('factory-floor-wide.jpg')),
    'showroom-nagercoil': pickOr('nest', real('factory-floor-wide.jpg')),
    'showroom-nagercoil-2': pickOr('woodSamples', real('first-article-trial-panel-2.jpg')),
  }
  if (locations[seed]) return [locations[seed]]

  // Job-work case studies: real cabinetry, planning notes and process photos
  const projects: Record<string, Pick> = {
    'project-kitchen-batch-nagercoil': pickOr('press', real('pressed-kitchen-shutter-1.jpg')),
    'project-kitchen-batch-nagercoil-before': pickOr('woodDark', real('blog-cut-list.jpg')),
    'project-kitchen-batch-nagercoil-gallery-1': pickOr('nest', real('plywood-stack-real.jpg')),
    'project-kitchen-batch-nagercoil-gallery-2': pickOr('edge', real('edge-banding-real.jpg')),
    'project-wardrobe-batch-kanyakumari': pickOr('nest', real('pressed-wardrobe-shutter-2.jpg')),
    'project-wardrobe-batch-kanyakumari-before': pickOr('woodOak', real('blog-cut-list.jpg')),
    'project-wardrobe-batch-kanyakumari-gallery-1': pickOr('nest', real('wardrobe-back-partition-set-1.jpg')),
    'project-wardrobe-batch-kanyakumari-gallery-2': pickOr('bore', real('hinge-bored-wardrobe-side-1.jpg')),
    'project-shutter-batch-tirunelveli': pickOr('edge', real('category-shutters-doors.jpg')),
    'project-shutter-batch-tirunelveli-before': pickOr('woodWeathered', real('blog-cut-list.jpg')),
    'project-shutter-batch-tirunelveli-gallery-1': pickOr('edge', real('two-mm-edge-banded-shutter-2.jpg')),
    'project-shutter-batch-tirunelveli-gallery-2': pickOr('bore', real('hinge-bored-door-set-2.jpg')),
  }
  if (projects[seed]) return [projects[seed]]

  // Gallery albums: four real Gracewood machine photos first, then real component / workshop references
  if (seed.startsWith('gallery-machined-components-')) {
    const idx = Math.max(0, parseInt(seed.split('-').pop() || '1', 10) - 1)
    const fixed: Record<number, Pick> = {
      0: single('nest'),
      1: single('press'),
      2: single('edge'),
      3: single('bore'),
      4: single('plywoodTexture'),
      5: pickOr('woodSamples', real('first-article-trial-panel-2.jpg')),
      6: pickOr('fakeWood', real('laminate-shutter-blank-1.jpg')),
      7: single('sawHood'),
      8: single('woodLight'),
      9: single('pineGrain'),
      10: pickOr('nest', real('workshop-team.jpg')),
      11: pickOr('bore', real('hinge-bored-wardrobe-side-1.jpg')),
    }
    return [fixed[idx] ?? single('nest')]
  }
  if (seed.startsWith('gallery-inside-the-job-work-factory-')) {
    const idx = Math.max(0, parseInt(seed.split('-').pop() || '1', 10) - 1)
    const fixed: Record<number, Pick> = {
      0: single('press'),
      1: single('nest'),
      2: single('edge'),
      3: single('bore'),
      4: pickOr('nest', real('factory-floor-wide.jpg')),
      5: single('nest', 'north'),
    }
    return [fixed[idx] ?? single('press')]
  }

  // Blog covers
  const blogMap: Record<string, Pick> = {
    'blog-cnc-job-work-rates-nagercoil-2026': pickOr('nest', real('factory-floor-wide.jpg')),
    'blog-how-to-prepare-cut-list-cnc': pickOr('oldTools', real('blog-cut-list.jpg')),
    'blog-plywood-grades-mr-bwr-bwp-trade-guide': pickOr('plywoodTexture', real('bwp-moisture-resistant-shutter-2.jpg')),
    'blog-cold-press-vs-hot-press-lamination': single('press'),
    'blog-inside-gracewood-cnc-job-work': pickOr('nest', real('workshop-team.jpg')),
  }
  if (blogMap[seed]) return [blogMap[seed]]

  // CMS pages
  const pages: Record<string, Pick> = {
    'page-about': pickOr('nest', real('workshop-craftsman.jpg')),
    'page-privacy-policy': single('woodDark'),
    'page-terms': single('woodDark'),
    'page-referrals': pickOr('edge', real('workshop-team.jpg')),
  }
  if (pages[seed]) return [pages[seed]]

  // Fallback: cycle real Gracewood machine photos deterministically
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0
  const fallback: (keyof typeof SRC)[] = ['nest', 'press', 'edge', 'bore']
  return [single(fallback[Math.abs(h) % fallback.length], 'centre')]
}

export type SeedPhotoMetadata = {
  alt?: string
  credit?: string
  sourceUrl?: string
  license?: string
}

/**
 * Renders a seeded media entry from its real source photograph and returns the
 * metadata that should be stored on the Media record. Used by seed.ts so fresh
 * databases (including production) never start with generated placeholders.
 */
export async function renderSeedPhoto(
  seed: string,
  width: number,
  height: number,
): Promise<{ buffer: Buffer; metadata: SeedPhotoMetadata }> {
  loadPhotoIndex()
  const picks = sourceNamesFor(seed)
  const buffer = await renderSingle(seed, width, height, picks)
  const info = photoFor(picks[0])
  if (!info) return { buffer, metadata: {} }
  return {
    buffer,
    metadata: {
      alt: info.subject,
      credit: `Photo: ${info.photographer || 'Pexels contributor'} · ${info.license || 'Pexels Free License'}`,
      sourceUrl: info.sourcePage,
      license: info.license,
    },
  }
}

async function renderSingle(seed: string, width: number, height: number, picks: Pick[]) {
  const pick = picks[0]
  const source = sourcePathFor(pick)
  try {
    return await sharp(source)
      .rotate()
      .resize(width, height, { fit: 'cover', position: pick.position || 'attention' })
      .modulate({ brightness: pick.brightness ?? 1.01, saturation: pick.saturation ?? 0.98 })
      .png({ quality: 92, compressionLevel: 9 })
      .toBuffer()
  } catch (err) {
    console.error(`renderSingle failed for seed=${seed} source=${source}`, err)
    throw err
  }
}

async function writeOgImage() {
  const width = 1200
  const height = 630
  const sourceCandidate = path.join(realDir, 'factory-floor-wide.jpg')
  const source = existsSync(sourceCandidate) ? sourceCandidate : path.join(srcDir, SRC.nest)
  await fs.mkdir(path.dirname(ogPath), { recursive: true })
  await sharp(source)
    .rotate()
    .resize(width, height, { fit: 'cover', position: 'attention' })
    .modulate({ brightness: 0.92, saturation: 1.0 })
    .jpeg({ quality: 90, mozjpeg: true })
    .toFile(ogPath)
}

type MediaSize = { filename?: string | null; width?: number | null; height?: number | null }

async function main() {
  loadPhotoIndex()
  await fs.mkdir(mediaDir, { recursive: true })
  await writeOgImage()
  console.log('✓ wrote', path.relative(root, ogPath))

  const payload = await getPayload({ config })
  const docs = await payload.find({ collection: 'media', limit: 1000, depth: 0, pagination: false })
  console.log(`Refreshing ${docs.docs.length} media documents and their size variants…`)

  let done = 0
  let variants = 0
  let metadataUpdates = 0
  for (const doc of docs.docs) {
    if (!doc.filename) continue
    const ext = path.extname(doc.filename)
    const seed = doc.filename.slice(0, -ext.length)
    const width = doc.width || 1400
    const height = doc.height || 900
    const picks = sourceNamesFor(seed)
    const buffer = await renderSingle(seed, width, height, picks)
    await fs.writeFile(path.join(mediaDir, doc.filename), buffer)
    done += 1

    const sizes = ((doc as unknown as { sizes?: Record<string, MediaSize | null> }).sizes || {}) as Record<
      string,
      MediaSize | null
    >
    for (const size of Object.values(sizes)) {
      if (!size?.filename) continue
      const vw = size.width || width
      const vh = size.height || height
      const variantBuffer = await renderSingle(seed, vw, vh, picks)
      await fs.writeFile(path.join(mediaDir, size.filename), variantBuffer)
      variants += 1
    }

    const info = photoFor(picks[0])
    if (info) {
      const credit = `Photo: ${info.photographer || 'Pexels contributor'} · ${info.license || 'Pexels Free License'}`
      const nextAlt = info.subject || (doc as unknown as { alt?: string }).alt || ''
      const current = doc as unknown as { alt?: string | null; credit?: string | null; sourceUrl?: string | null; license?: string | null }
      const patch: Record<string, string> = {}
      if (nextAlt && current.alt !== nextAlt) patch.alt = nextAlt
      if (current.credit !== credit) patch.credit = credit
      if (info.sourcePage && current.sourceUrl !== info.sourcePage) patch.sourceUrl = info.sourcePage
      if (info.license && current.license !== info.license) patch.license = info.license
      if (Object.keys(patch).length) {
        try {
          await payload.update({ collection: 'media', id: doc.id, data: patch as never })
          metadataUpdates += 1
        } catch (err) {
          console.warn(`Could not update credit metadata for ${doc.filename}`, err)
        }
      }
    }

    if (done % 10 === 0) console.log(`  · ${done}/${docs.docs.length} ${doc.filename}`)
  }
  console.log(`✅ Refreshed ${done} media files, ${variants} size variants and ${metadataUpdates} credit records.`)
  process.exit(0)
}

const invokedDirectly =
  typeof process.argv[1] === 'string' && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (invokedDirectly) {
  main().catch((err) => {
    console.error('refresh-cnc-media failed', err)
    process.exit(1)
  })
}
