import { randomBytes } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { isSafeHttpUrl } from './research'
import type { AgentEnv, ImageService, SourcedImage } from './types'

type OpenverseResult = {
  id?: string
  title?: string
  url?: string
  foreign_landing_url?: string
  creator?: string | null
  provider?: string
  source?: string
  license?: string
  license_version?: string
  filetype?: string
  width?: number
  height?: number
}

type OpenverseResponse = { results?: OpenverseResult[] }

const USER_AGENT = 'GracewoodContentAgent/1.0 (+https://gracewoodindustry.in)'
const ACCEPTED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}
const LIBRARY_MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
}
const DEFAULT_LIBRARY_DIR = ['public', 'cnc', 'real-photos']

function licenseLabel(license: string | undefined, version: string | undefined): string {
  const code = (license || '').toLowerCase()
  const ver = (version || '').trim()
  if (code === 'cc0') return `CC0${ver ? ` ${ver}` : ''}`
  if (code === 'pdm') return 'Public Domain Mark'
  if (!code) return 'Unknown license'
  return `${code.toUpperCase()}${ver ? ` ${ver}` : ''}`
}

function filenameFor(query: string, mimeType: string, prefix = 'agent'): string {
  const stem = query
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32)
  const ext = EXTENSIONS[mimeType] || 'jpg'
  return `${prefix}-${stem || 'image'}-${randomBytes(4).toString('hex')}.${ext}`
}

export function createNoopImageService(): ImageService {
  return { findImage: async () => null }
}

/* ------------------------------------------------------------------ */
/* Gracewood photo library (public/cnc/real-photos + manifest.json)   */
/* ------------------------------------------------------------------ */

type LibraryManifestPhoto = {
  file?: string
  sourcePage?: string
  directUrl?: string
  photographer?: string
  license?: string
  subject?: string
  suggestedSlugs?: string[]
}

type LibraryPhoto = {
  file: string
  filePath: string
  mimeType: string
  sourceUrl: string
  directUrl: string
  credit: string
  license: string
  subject: string
  words: Set<string>
}

/**
 * Concept clusters let the image service match a written query like
 * "CNC nesting machine cutting plywood sheets" to a photo whose caption says
 * "worker at the control console of a long woodworking panel machine".
 */
const CONCEPT_WORDS: Record<string, string[]> = {
  cnc: ['cnc', 'machine', 'machining', 'router', 'console', 'control', 'panel', 'production', 'line'],
  nesting: ['nesting', 'nest', 'cut', 'cutting', 'plywood', 'sheet', 'sheets', 'panel', 'panels', 'board', 'boards'],
  edge: ['edge', 'edging', 'banding', 'banded', 'trim', 'trimming', 'shavings', 'router'],
  press: ['press', 'laminate', 'laminated', 'lamination', 'bonding', 'glue', 'adhesive', 'sheet'],
  boring: ['boring', 'bore', 'drill', 'drilling', 'hinge', 'hinges', 'hole', 'holes', 'fixing', 'screw', 'gloved'],
  workshop: ['workshop', 'factory', 'workbench', 'shop', 'production', 'plant', 'carpenter', 'craftsman', 'worker'],
  stack: ['stack', 'stacked', 'pile', 'storage', 'sample', 'samples', 'swatches', 'boards', 'panels', 'plywood', 'sheets'],
  quality: ['quality', 'control', 'examine', 'examining', 'inspection', 'check', 'inspect', 'worker', 'uniform'],
  cutlist: ['cutlist', 'cut-list', 'list', 'plan', 'plans', 'sketch', 'sketches', 'drawing', 'drawings', 'notebook', 'laptop', 'reviewing', 'review'],
  wardrobe: ['wardrobe', 'shelves', 'shelf', 'drawer', 'drawers', 'hanging', 'closet', 'shutter', 'shutters'],
  kitchen: ['kitchen', 'cabinet', 'cabinets', 'counter'],
  feature: ['fluted', 'ribbed', 'slats', 'slat', 'panelling', 'paneling', 'lattice', 'jaali', 'carved', 'carving', 'geometric', 'wall'],
  moisture: ['moisture', 'water', 'plywood', 'layers', 'humidity', 'bathroom', 'marine', 'bwp'],
  finishing: ['finish', 'finishing', 'sanding', 'sanded', 'veneer', 'laminate', 'lamination'],
  furniture: ['furniture', 'table', 'desk', 'bed', 'headboard', 'tv', 'peninsula', 'mandir', 'pooja'],
}

const FURNITURE_WORDS = ['furniture', 'table', 'desk', 'bed', 'headboard', 'tv', 'peninsula', 'mandir', 'pooja']
const CONCEPT_TRIGGERS: Record<string, string[]> = {
  cnc: ['cnc', 'machine', 'machining', 'router', 'console'],
  nesting: ['nesting', 'nest', 'cutting', 'plywood', 'sheet', 'sheets'],
  edge: ['edge', 'edging', 'banding', 'banded', 'trim', 'trimming'],
  press: ['press', 'laminate', 'laminated', 'lamination', 'bonding', 'glue', 'adhesive'],
  boring: ['boring', 'bore', 'drilling', 'drill', 'hinge', 'hinges', 'hole', 'holes'],
  workshop: ['workshop', 'factory', 'workbench', 'shop', 'production', 'plant'],
  stack: ['stack', 'stacked', 'pile', 'storage', 'sample', 'samples', 'swatches'],
  quality: ['quality', 'inspection', 'inspect', 'check', 'examining'],
  cutlist: ['cutlist', 'cut-list', 'sketch', 'sketches', 'drawing', 'drawings', 'plan', 'plans', 'notebook', 'laptop'],
  wardrobe: ['wardrobe', 'shelf', 'shelves', 'drawer', 'drawers', 'hanging', 'closet'],
  kitchen: ['kitchen', 'cabinet', 'cabinets', 'counter'],
  feature: ['fluted', 'ribbed', 'slats', 'slat', 'panelling', 'paneling', 'lattice', 'jaali', 'carved', 'carving', 'geometric'],
  moisture: ['moisture', 'humidity', 'bathroom', 'marine', 'water'],
  finishing: ['finish', 'finishing', 'sanding', 'sanded', 'veneer'],
  furniture: FURNITURE_WORDS,
}

const WORD_ALIASES: Record<string, string[]> = {
  cutting: ['cut'],
  drilling: ['drill'],
  trimming: ['trim'],
  banding: ['band', 'banded'],
  edging: ['edge'],
  boring: ['bore'],
  nesting: ['nest'],
  sanding: ['sanded', 'sand'],
  panelling: ['paneling', 'panel'],
  labelling: ['label', 'labelled'],
  finished: ['finish'],
  finishing: ['finish'],
  stacking: ['stack', 'stacked'],
  polishing: ['polish'],
}

const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'at', 'by', 'for', 'from', 'in', 'into', 'is', 'of', 'on', 'or', 'the', 'to', 'with',
  'photo', 'photos', 'image', 'images', 'realistic', 'close', 'closeup', 'detail', 'details', 'view', 'shot',
])

const MACHINE_QUERY_HINTS = ['cnc', 'machine', 'nesting', 'cutting', 'boring', 'drilling', 'banding', 'factory', 'workshop', 'plywood', 'panel', 'laminate', 'production', 'console']
const INTERIOR_SUBJECT_WORDS = ['kitchen with', 'bedroom', 'bathroom', 'walk-in wardrobe', 'lobby', 'living room', 'tv unit', 'study desk', 'vanity', 'dining']

function tokenize(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .map((word) => (word.length > 3 && word.endsWith('s') ? word.slice(0, -1) : word))
    .filter((word) => word.length > 2 && !STOPWORDS.has(word))
}

function queryConcepts(words: string[], raw: string): Set<string> {
  const lower = raw.toLowerCase()
  const hits = new Set<string>()
  for (const [concept, terms] of Object.entries(CONCEPT_TRIGGERS)) {
    if (terms.some((term) => lower.includes(term) || words.includes(term))) hits.add(concept)
  }
  return hits
}

function scorePhoto(photo: LibraryPhoto, query: string, concepts: Set<string>, idf: (word: string) => number): number {
  const baseWords = Array.from(new Set(tokenize(query)))
  if (!baseWords.length) return 0
  const qWords = new Set(baseWords)
  for (const word of baseWords) for (const alias of WORD_ALIASES[word] ?? []) qWords.add(alias)
  let score = 0

  for (const word of qWords) {
    const weight = idf(word)
    if (photo.words.has(word)) score += 4 * weight
    else if (photo.subject.toLowerCase().includes(word)) score += 2 * weight
  }

  for (const concept of concepts) {
    const terms = CONCEPT_TRIGGERS[concept] || []
    const matchTerms = CONCEPT_WORDS[concept] || []
    if (terms.some((term) => photo.words.has(term)) || matchTerms.some((term) => photo.words.has(term))) score += 2
  }

  const lowerQuery = query.toLowerCase()
  const subject = photo.subject.toLowerCase()
  if (MACHINE_QUERY_HINTS.some((hint) => lowerQuery.includes(hint))) {
    if (INTERIOR_SUBJECT_WORDS.some((word) => subject.includes(word))) score -= 4
  }
  if (/control panel|display screen|keypad/.test(subject) && !/control|screen|keypad|display|console/.test(lowerQuery)) {
    score -= 4
  }
  if (/sketches|notebook|laptop|plans|drawing|blueprint/.test(subject) && !/cut.?list|plan|drawing|sketch|blueprint|notebook|laptop|review/.test(lowerQuery)) {
    score -= 4
  }

  return score
}

function loadLibrary(rootDir: string, maxBytes: number): LibraryPhoto[] {
  const manifestPath = path.join(rootDir, 'manifest.json')
  let raw: string
  try {
    raw = fs.readFileSync(manifestPath, 'utf8')
  } catch {
    return []
  }
  let parsed: { photos?: LibraryManifestPhoto[] }
  try {
    parsed = JSON.parse(raw) as { photos?: LibraryManifestPhoto[] }
  } catch {
    return []
  }
  const photos: LibraryPhoto[] = []
  for (const item of parsed.photos ?? []) {
    if (!item.file) continue
    const filePath = path.join(rootDir, item.file)
    const ext = path.extname(item.file).toLowerCase()
    const mimeType = LIBRARY_MIME[ext]
    if (!mimeType) continue
    try {
      const stat = fs.statSync(filePath)
      if (!stat.isFile() || stat.size < 1000 || stat.size > maxBytes) continue
    } catch {
      continue
    }
    const sourceUrl = item.sourcePage || item.directUrl || ''
    if (!sourceUrl) continue
    const subject = item.subject || item.file
    const photographer = (item.photographer || 'Gracewood photo library').trim()
    const license = (item.license || 'Pexels Free License').trim()
    const credit = /pexels/i.test(item.sourcePage || item.license || '') ? `${photographer} / Pexels` : photographer
    const searchable = `${item.file} ${subject} ${(item.suggestedSlugs ?? []).join(' ')}`
    photos.push({
      file: item.file,
      filePath,
      mimeType,
      sourceUrl,
      directUrl: item.directUrl || sourceUrl,
      credit,
      license,
      subject,
      words: new Set(tokenize(searchable)),
    })
  }
  return photos
}

/**
 * Curated Gracewood CNC/workshop photo library. These are the real photos shown across
 * the website (with photographer/license/source metadata in manifest.json), so drafts
 * always get relevant, licensed workshop imagery without depending on a rate-limited
 * third-party API. Falls back to Openverse when no local photo matches the query.
 */
export function createLibraryImageService(
  env: AgentEnv = process.env,
  deps: { rootDir?: string } = {},
): ImageService {
  const rootDir = deps.rootDir || env.AGENT_PHOTO_LIBRARY_DIR || path.resolve(process.cwd(), ...DEFAULT_LIBRARY_DIR)
  const maxBytes = Number(env.AGENT_IMAGE_MAX_BYTES || 8_000_000) || 8_000_000
  let cache: { photos: LibraryPhoto[]; df: Map<string, number> } | null = null
  const library = () => {
    if (cache) return cache
    const photos = loadLibrary(rootDir, maxBytes)
    const df = new Map<string, number>()
    for (const photo of photos) for (const word of photo.words) df.set(word, (df.get(word) ?? 0) + 1)
    cache = { photos, df }
    return cache
  }

  return {
    async findImage({ query, alt, caption, excludeUrls = [] }): Promise<SourcedImage | null> {
      const excluded = new Set(excludeUrls)
      const concepts = queryConcepts(tokenize(query), query)
      const { photos, df } = library()
      const total = Math.max(1, photos.length)
      const idf = (word: string) => 1 + Math.log(total / (df.get(word) ?? 1))
      const scored = photos
        .filter((photo) => !excluded.has(photo.sourceUrl) && !excluded.has(photo.directUrl))
        .map((photo) => ({ photo, score: scorePhoto(photo, query, concepts, idf) }))
        .filter((item) => item.score >= 3)
        .sort((a, b) => b.score - a.score)
      if (!scored.length) return null
      // Randomise among exact top-scoring photos so consecutive daily drafts do not
      // always reuse the exact same image while still staying tightly on-topic.
      const topScore = scored[0].score
      const band = scored.filter((item) => item.score === topScore).slice(0, 3)
      const picked = band[Math.floor(Math.random() * band.length)] ?? scored[0]
      const photo = picked.photo
      let buffer: Buffer
      try {
        buffer = fs.readFileSync(photo.filePath)
      } catch {
        return null
      }
      if (buffer.length < 1000 || buffer.length > maxBytes) return null
      const base = path.basename(photo.file, path.extname(photo.file)).replace(/[^a-z0-9]+/gi, '-').toLowerCase()
      return {
        buffer,
        filename: `agent-gracewood-${base.slice(0, 32)}-${randomBytes(4).toString('hex')}${path.extname(photo.file).toLowerCase()}`,
        mimeType: photo.mimeType,
        alt,
        caption,
        credit: photo.credit,
        sourceUrl: photo.sourceUrl,
        license: photo.license,
      }
    },
  }
}

/* ------------------------------------------------------------------ */
/* Openverse fallback (https://api.openverse.org, no API key needed)   */
/* ------------------------------------------------------------------ */

function createOpenverseImageService(env: AgentEnv, deps: { fetch?: typeof fetch }): ImageService {
  const fetchImpl = deps.fetch ?? fetch
  const apiUrl = env.AGENT_IMAGE_API_URL || 'https://api.openverse.org/v1/images/'
  const licenses = (env.AGENT_IMAGE_LICENSES || 'cc0,pdm')
    .split(',')
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean)
  const maxBytes = Number(env.AGENT_IMAGE_MAX_BYTES || 8_000_000) || 8_000_000

  return {
    async findImage({ query, alt, caption, excludeUrls = [] }): Promise<SourcedImage | null> {
      try {
        const params = new URLSearchParams({
          q: query,
          page_size: '12',
          license: licenses.join(','),
          aspect_ratio: 'wide',
          mature: 'false',
        })
        const res = await fetchImpl(`${apiUrl}?${params.toString()}`, {
          headers: { accept: 'application/json', 'user-agent': USER_AGENT },
          signal: AbortSignal.timeout(15_000),
        })
        if (!res.ok) return null
        const json = (await res.json()) as OpenverseResponse
        const excluded = new Set(excludeUrls)

        for (const result of json.results ?? []) {
          const licenseCode = (result.license || '').toLowerCase()
          if (!result.url || !licenses.includes(licenseCode)) continue
          if (!isSafeHttpUrl(result.url)) continue
          if (excluded.has(result.url) || (result.foreign_landing_url && excluded.has(result.foreign_landing_url))) continue
          if (result.width && result.width < 700) continue
          if (result.filetype && !['jpg', 'jpeg', 'png', 'webp'].includes(result.filetype.toLowerCase())) continue

          const imgRes = await fetchImpl(result.url, {
            headers: { 'user-agent': USER_AGENT, accept: 'image/*' },
            redirect: 'follow',
            signal: AbortSignal.timeout(20_000),
          })
          if (!imgRes.ok) continue
          if (!isSafeHttpUrl(imgRes.url || result.url)) continue
          const contentType = (imgRes.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
          if (!ACCEPTED_MIME_TYPES.has(contentType)) continue
          const declaredSize = Number(imgRes.headers.get('content-length') || 0)
          if (declaredSize > maxBytes) continue
          const buffer = Buffer.from(await imgRes.arrayBuffer())
          if (buffer.length < 1000 || buffer.length > maxBytes) continue

          const creator = (result.creator || '').trim()
          const via = (result.provider || result.source || 'Openverse').trim()
          const credit = creator ? `${creator} / ${via}` : via
          const sourceUrl = result.foreign_landing_url || result.url

          return {
            buffer,
            filename: filenameFor(query, contentType),
            mimeType: contentType,
            alt,
            caption,
            credit,
            sourceUrl,
            license: licenseLabel(result.license, result.license_version),
          }
        }
        return null
      } catch {
        return null
      }
    },
  }
}

/**
 * Image service factory.
 * - `AGENT_IMAGE_PROVIDER=gracewood` (default): Gracewood photo library first, then Openverse fallback.
 * - `openverse`: Openverse only (legacy behaviour).
 * - `local` / `library`: Gracewood library only.
 * - `none` / `off` / `false`: no images.
 */
export function createImageService(
  env: AgentEnv = process.env,
  deps: { fetch?: typeof fetch; rootDir?: string } = {},
): ImageService {
  const provider = (env.AGENT_IMAGE_PROVIDER || 'gracewood').toLowerCase()
  if (provider === 'none' || provider === 'off' || provider === 'false') return createNoopImageService()
  if (provider === 'openverse') return createOpenverseImageService(env, deps)
  const library = createLibraryImageService(env, deps)
  if (provider === 'local' || provider === 'library' || provider === 'gracewood-only') return library
  const openverse = createOpenverseImageService(env, deps)
  return {
    async findImage(input) {
      const local = await library.findImage(input)
      if (local) return local
      return openverse.findImage(input)
    },
  }
}
