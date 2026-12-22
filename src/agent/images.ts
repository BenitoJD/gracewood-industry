import { randomBytes } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { isSafeHttpUrl } from './research'
import type { AgentEnv, ImageService, SourcedImage } from './types'

type OpenverseTag = { name?: string | null } | string

type OpenverseResult = {
  id?: string
  title?: string
  description?: string | null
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
  tags?: OpenverseTag[] | null
  category?: string | null
}

type OpenverseResponse = { results?: OpenverseResult[] }

type WikimediaPage = {
  title?: string
  imageinfo?: {
    url?: string
    thumburl?: string
    descriptionurl?: string
    mime?: string
    width?: number
    height?: number
    extmetadata?: Record<string, { value?: string }>
  }[]
}

type WikimediaResponse = {
  query?: { pages?: Record<string, WikimediaPage> }
}

export const USER_AGENT = 'GracewoodContentAgent/1.0 (+https://gracewoodindustry.in)'
// Attribution-free licenses only: public photo captions do not display credits.
const DEFAULT_IMAGE_LICENSES = 'cc0,pdm'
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
  const code = (license || '').trim().toLowerCase()
  const ver = (version || '').trim()
  if (code === 'cc0') return `CC0${ver ? ` ${ver}` : ''}`
  if (code === 'pdm') return 'Public Domain Mark'
  if (code === 'by') return `BY${ver ? ` ${ver}` : ''}`
  if (code === 'by-sa') return `BY-SA${ver ? ` ${ver}` : ''}`
  if (!code) return 'Unknown license'
  return `${code.toUpperCase()}${ver ? ` ${ver}` : ''}`
}

export function filenameFor(query: string, mimeType: string, prefix = 'agent'): string {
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

function singularize(word: string): string {
  return word.length > 3 && word.endsWith('s') ? word.slice(0, -1) : word
}

function tokenize(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .map(singularize)
    .filter((word) => word.length > 2 && !STOPWORDS.has(word))
}

/**
 * Filler/location/brand words that hurt internet image search. Cleaned queries
 * keep the visual subject (e.g. "cnc nesting machine cutting plywood") and drop
 * local SEO terms such as "Nagercoil", "Kanyakumari", "Kerala" or "Gracewood".
 */
const QUERY_NOISE_WORDS = new Set([
  'nagercoil', 'kanyakumari', 'tirunelveli', 'chettikulam', 'kerala', 'tamil', 'nadu', 'tamilnadu',
  'india', 'indian', 'coimbatore', 'chennai', 'madurai', 'trivandrum', 'thiruvananthapuram',
  'bangalore', 'bengaluru', 'mumbai', 'delhi', 'gracewood', 'gracewoodindustry',
  'realistic', 'photorealistic', 'photo', 'photograph', 'photography', 'image', 'picture', 'pictures',
  'closeup', 'close', 'up', 'shot', 'view', 'stock', 'royalty', 'free', 'editorial',
  'high', 'quality', 'resolution', 'hd', '4k', 'cinematic', 'professional', 'stunning', 'beautiful',
  'detailed', 'detail', 'macro', 'angle', 'perspective',
])

function queryTerms(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map(singularize)
    .filter((word) => word.length > 1 && !STOPWORDS.has(word) && !QUERY_NOISE_WORDS.has(word))
}

export function buildOpenverseQueryVariants(query: string): string[] {
  const original = query.replace(/\s+/g, ' ').trim()
  const cleaned = queryTerms(original).join(' ').trim()
  const variants: string[] = []
  if (cleaned) variants.push(cleaned)
  if (original && !variants.some((variant) => variant.toLowerCase() === original.toLowerCase())) {
    variants.push(original)
  }
  return variants
}

function openverseResultText(result: OpenverseResult): string {
  const tags = Array.isArray(result.tags)
    ? result.tags
        .map((tag) => (typeof tag === 'string' ? tag : tag?.name || ''))
        .filter(Boolean)
        .join(' ')
    : ''
  return [result.title, result.description, tags, result.category].filter(Boolean).join(' ')
}

function openverseRelevance(result: OpenverseResult, terms: Set<string>): number {
  if (!terms.size) return 0
  const resultTerms = new Set(queryTerms(openverseResultText(result)))
  let overlap = 0
  for (const term of terms) if (resultTerms.has(term)) overlap += 1
  return overlap
}

function openversePreference(result: OpenverseResult): number {
  const width = Number(result.width || 0)
  const height = Number(result.height || 0)
  let score = 0
  if (width >= 700) score += 2
  if (width > 0 && height > 0 && width > height) score += width / height >= 1.2 ? 2 : 1
  return score
}

export async function downloadValidatedImage(
  url: string,
  fetchImpl: typeof fetch,
  maxBytes: number,
  excluded: Set<string>,
): Promise<{ buffer: Buffer; contentType: string } | null> {
  try {
    if (!isSafeHttpUrl(url) || excluded.has(url)) return null
    const imgRes = await fetchImpl(url, {
      headers: { 'user-agent': USER_AGENT, accept: 'image/*' },
      redirect: 'follow',
      signal: AbortSignal.timeout(20_000),
    })
    if (!imgRes.ok) return null
    const finalUrl = imgRes.url || url
    if (!isSafeHttpUrl(finalUrl) || excluded.has(finalUrl)) return null
    const contentType = (imgRes.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
    if (!ACCEPTED_MIME_TYPES.has(contentType)) return null
    const declaredSize = Number(imgRes.headers.get('content-length') || 0)
    if (declaredSize > maxBytes) return null
    const buffer = Buffer.from(await imgRes.arrayBuffer())
    if (buffer.length < 1000 || buffer.length > maxBytes) return null
    return { buffer, contentType }
  } catch {
    return null
  }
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
const GENERIC_FALLBACK_FILES = [
  'blog-cut-list.jpg',
  'factory-floor-wide.jpg',
  'workshop-team.jpg',
  'plywood-stack-real.jpg',
  'carcass-panel-set-1.jpg',
  'laminate-shutter-blank-1.jpg',
  'cnc-screen-real.jpg',
  'workshop-craftsman.jpg',
]

export function createLibraryImageService(
  env: AgentEnv = process.env,
  deps: { rootDir?: string; genericFallback?: boolean } = {},
): ImageService {
  const rootDir = deps.rootDir || env.AGENT_PHOTO_LIBRARY_DIR || path.resolve(process.cwd(), ...DEFAULT_LIBRARY_DIR)
  const genericFallback = deps.genericFallback === true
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
        .sort((a, b) => b.score - a.score)
      const relevant = scored.filter((item) => item.score >= 3)
      let picked: { photo: LibraryPhoto; score: number } | undefined
      if (relevant.length) {
        // Randomise among exact top-scoring photos so consecutive daily drafts do not
        // always reuse the exact same image while still staying tightly on-topic.
        const topScore = relevant[0].score
        const band = relevant.filter((item) => item.score === topScore).slice(0, 3)
        picked = band[Math.floor(Math.random() * band.length)] ?? relevant[0]
      } else if (genericFallback) {
        // Never publish an imageless post: fall back to a curated workshop/CNC photo
        // (different from the hero, via excludeUrls) when no query keywords score.
        const byFile = new Map(scored.map((item) => [item.photo.file, item]))
        for (const file of GENERIC_FALLBACK_FILES) {
          const match = byFile.get(file)
          if (match) {
            picked = match
            break
          }
        }
        picked ??= scored[0]
      }
      if (!picked) return null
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
/* Openverse (https://api.openverse.org, free / no API key needed)     */
/* ------------------------------------------------------------------ */

function createOpenverseImageService(env: AgentEnv, deps: { fetch?: typeof fetch }): ImageService {
  const fetchImpl = deps.fetch ?? fetch
  const apiUrl = env.AGENT_IMAGE_API_URL || 'https://api.openverse.org/v1/images/'
  const configuredLicenses = (env.AGENT_IMAGE_LICENSES || DEFAULT_IMAGE_LICENSES)
    .split(',')
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean)
  const licenses = configuredLicenses.length ? configuredLicenses : DEFAULT_IMAGE_LICENSES.split(',')
  const maxBytes = Number(env.AGENT_IMAGE_MAX_BYTES || 8_000_000) || 8_000_000

  return {
    async findImage({ query, alt, caption, excludeUrls = [] }): Promise<SourcedImage | null> {
      const variants = buildOpenverseQueryVariants(query)
      const terms = new Set(queryTerms(query))
      const excluded = new Set(excludeUrls)
      const attemptedDownloads = new Set<string>()

      for (const variant of variants) {
        let results: OpenverseResult[] = []
        try {
          const params = new URLSearchParams({
            q: variant,
            page_size: '20',
            license: licenses.join(','),
            aspect_ratio: 'wide',
            mature: 'false',
          })
          const res = await fetchImpl(`${apiUrl}?${params.toString()}`, {
            headers: { accept: 'application/json', 'user-agent': USER_AGENT },
            signal: AbortSignal.timeout(15_000),
          })
          if (!res.ok) continue
          const json = (await res.json()) as OpenverseResponse
          results = json.results ?? []
        } catch {
          continue
        }

        const ranked = results
          .filter((result) => {
            const licenseCode = (result.license || '').trim().toLowerCase()
            if (!result.url || !licenses.includes(licenseCode)) return false
            if (!isSafeHttpUrl(result.url)) return false
            if (excluded.has(result.url) || (result.foreign_landing_url && excluded.has(result.foreign_landing_url))) {
              return false
            }
            if (result.filetype && !['jpg', 'jpeg', 'png', 'webp'].includes(result.filetype.toLowerCase())) {
              return false
            }
            return true
          })
          .map((result) => ({
            result,
            relevance: openverseRelevance(result, terms),
            preference: openversePreference(result),
          }))
          .filter((item) => terms.size === 0 || item.relevance > 0)
          .sort((a, b) => {
            if (b.relevance !== a.relevance) return b.relevance - a.relevance
            if (b.preference !== a.preference) return b.preference - a.preference
            const areaA = Number(a.result.width || 0) * Number(a.result.height || 0)
            const areaB = Number(b.result.width || 0) * Number(b.result.height || 0)
            return areaB - areaA
          })

        for (const { result } of ranked) {
          if (!result.url || attemptedDownloads.has(result.url)) continue
          attemptedDownloads.add(result.url)

          const downloaded = await downloadValidatedImage(result.url, fetchImpl, maxBytes, excluded)
          if (!downloaded) continue

          const creator = (result.creator || '').trim()
          const via = (result.provider || result.source || 'Openverse').trim()
          const credit = creator ? `${creator} / ${via}` : via
          const sourceUrl = result.foreign_landing_url || result.url

          return {
            buffer: downloaded.buffer,
            filename: filenameFor(query, downloaded.contentType),
            mimeType: downloaded.contentType,
            alt,
            caption,
            credit,
            sourceUrl,
            license: licenseLabel(result.license, result.license_version),
          }
        }
      }
      return null
    },
  }
}

/* ------------------------------------------------------------------ */
/* Wikimedia Commons (https://commons.wikimedia.org, free / no key)    */
/* ------------------------------------------------------------------ */

function stripMetaHtml(value: string | undefined): string {
  return (value || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function wikimediaLicense(meta: Record<string, { value?: string }>): string | null {
  const short = stripMetaHtml(meta.LicenseShortName?.value)
  const usage = stripMetaHtml(meta.UsageTerms?.value)
  const label = short || usage
  if (!label) return null
  const lower = label.toLowerCase()
  if (/(^|\W)(nc|nd)(\W|$)/i.test(lower) || lower.includes('noncommercial') || lower.includes('no derivatives')) {
    return null
  }
  // Show no credit captions on public posts, so accept only attribution-free licenses here.
  if (
    lower.includes('cc0') ||
    lower.includes('public domain') ||
    lower.startsWith('pd') ||
    lower.includes('no restrictions') ||
    lower.includes('copyrighted free use')
  ) {
    return label
  }
  return null
}

function createWikimediaImageService(env: AgentEnv, deps: { fetch?: typeof fetch }): ImageService {
  const fetchImpl = deps.fetch ?? fetch
  const apiUrl = env.AGENT_WIKIMEDIA_API_URL || 'https://commons.wikimedia.org/w/api.php'
  const maxBytes = Number(env.AGENT_IMAGE_MAX_BYTES || 8_000_000) || 8_000_000

  return {
    async findImage({ query, alt, caption, excludeUrls = [] }): Promise<SourcedImage | null> {
      const variants = buildOpenverseQueryVariants(query)
      const terms = new Set(queryTerms(query))
      const excluded = new Set(excludeUrls)
      const attempted = new Set<string>()

      for (const variant of variants) {
        let pages: WikimediaPage[] = []
        try {
          const params = new URLSearchParams({
            action: 'query',
            generator: 'search',
            gsrsearch: `filetype:bitmap ${variant}`,
            gsrnamespace: '6',
            gsrlimit: '16',
            prop: 'imageinfo',
            iiprop: 'url|extmetadata|size|mime',
            iiurlwidth: '1600',
            format: 'json',
            origin: '*',
          })
          const res = await fetchImpl(`${apiUrl}?${params.toString()}`, {
            headers: { accept: 'application/json', 'user-agent': USER_AGENT },
            signal: AbortSignal.timeout(15_000),
          })
          if (!res.ok) continue
          const json = (await res.json()) as WikimediaResponse
          pages = Object.values(json.query?.pages || {})
        } catch {
          continue
        }

        const ranked = pages
          .map((page) => {
            const info = page.imageinfo?.[0]
            if (!page.title || !info) return null
            const mime = (info.mime || '').toLowerCase()
            if (!ACCEPTED_MIME_TYPES.has(mime)) return null
            const license = wikimediaLicense(info.extmetadata || {})
            if (!license) return null
            const description = stripMetaHtml(
              info.extmetadata?.ImageDescription?.value || info.extmetadata?.ObjectName?.value,
            )
            const searchable = `${page.title} ${description}`
            const resultTerms = new Set(queryTerms(searchable))
            let relevance = 0
            for (const term of terms) if (resultTerms.has(term)) relevance += 1
            if (terms.size > 0 && relevance === 0) return null
            return {
              page,
              info,
              description,
              license,
              relevance,
              preference: openversePreference({
                width: Number(info.width || 0),
                height: Number(info.height || 0),
              }),
            }
          })
          .filter((item): item is NonNullable<typeof item> => Boolean(item))
          .sort((a, b) => {
            if (b.relevance !== a.relevance) return b.relevance - a.relevance
            if (b.preference !== a.preference) return b.preference - a.preference
            return Number(b.info.width || 0) * Number(b.info.height || 0) - Number(a.info.width || 0) * Number(a.info.height || 0)
          })

        for (const candidate of ranked) {
          const { page, info, license } = candidate
          const sourceUrl =
            info.descriptionurl ||
            `https://commons.wikimedia.org/wiki/${encodeURIComponent((page.title || 'File').replace(/ /g, '_'))}`
          if (excluded.has(sourceUrl)) continue
          const urls = [info.thumburl, info.url].filter(
            (value): value is string => typeof value === 'string' && value.length > 0 && isSafeHttpUrl(value),
          )
          let downloaded: { buffer: Buffer; contentType: string } | null = null
          for (const candidateUrl of urls) {
            if (attempted.has(candidateUrl) || excluded.has(candidateUrl)) continue
            attempted.add(candidateUrl)
            downloaded = await downloadValidatedImage(candidateUrl, fetchImpl, maxBytes, new Set([...excluded, sourceUrl]))
            if (downloaded) break
          }
          if (!downloaded) continue
          const meta = info.extmetadata || {}
          const artist = stripMetaHtml(meta.Artist?.value || meta.Credit?.value)
          const credit = artist ? `${artist.slice(0, 80)} / Wikimedia Commons` : 'Wikimedia Commons'
          return {
            buffer: downloaded.buffer,
            filename: filenameFor(query, downloaded.contentType),
            mimeType: downloaded.contentType,
            alt,
            caption,
            credit,
            sourceUrl,
            license,
          }
        }
      }
      return null
    },
  }
}

/**
 * Image service factory. All internet sources are free and keyless.
 * - `internet` / `web` (default): Openverse, then Wikimedia Commons, then Gracewood photo library fallback.
 * - `gracewood`: Gracewood photo library first, then Openverse / Wikimedia fallback.
 * - `openverse`: Openverse only.
 * - `wikimedia` / `commons`: Wikimedia Commons only.
 * - `local` / `library`: Gracewood library only.
 * - `none` / `off` / `false`: no images.
 */
export function createImageService(
  env: AgentEnv = process.env,
  deps: { fetch?: typeof fetch; rootDir?: string; skipLibraryFallback?: boolean } = {},
): ImageService {
  const provider = (env.AGENT_IMAGE_PROVIDER || 'internet').trim().toLowerCase()
  if (provider === 'none' || provider === 'off' || provider === 'false') return createNoopImageService()

  const openverse = createOpenverseImageService(env, deps)
  if (provider === 'openverse') return openverse
  const wikimedia = createWikimediaImageService(env, deps)
  if (provider === 'wikimedia' || provider === 'commons') return wikimedia

  const library = createLibraryImageService(env, deps)
  if (provider === 'local' || provider === 'library' || provider === 'gracewood-only') return library

  if (provider === 'gracewood') {
    return {
      async findImage(input) {
        const local = await library.findImage(input)
        if (local) return local
        const openverseImage = await openverse.findImage(input)
        if (openverseImage) return openverseImage
        return wikimedia.findImage(input)
      },
    }
  }

  return {
    async findImage(input) {
      const internetImage = await openverse.findImage(input)
      if (internetImage) return internetImage
      const commonsImage = await wikimedia.findImage(input)
      if (commonsImage) return commonsImage
      if (deps.skipLibraryFallback) return null
      return library.findImage(input)
    },
  }
}
