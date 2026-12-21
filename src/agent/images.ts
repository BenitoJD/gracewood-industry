import { randomBytes } from 'node:crypto'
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

function licenseLabel(license: string | undefined, version: string | undefined): string {
  const code = (license || '').toLowerCase()
  const ver = (version || '').trim()
  if (code === 'cc0') return `CC0${ver ? ` ${ver}` : ''}`
  if (code === 'pdm') return 'Public Domain Mark'
  if (!code) return 'Unknown license'
  return `${code.toUpperCase()}${ver ? ` ${ver}` : ''}`
}

function filenameFor(query: string, mimeType: string): string {
  const stem = query
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32)
  const ext = EXTENSIONS[mimeType] || 'jpg'
  return `agent-${stem || 'image'}-${randomBytes(4).toString('hex')}.${ext}`
}

export function createNoopImageService(): ImageService {
  return { findImage: async () => null }
}

/**
 * Openverse image sourcing (https://api.openverse.org). No API key needed for anonymous use.
 * Default license filter is CC0 + Public Domain Mark so images are free for commercial use;
 * credit, license and source URL are always stored on the Media record.
 */
export function createImageService(
  env: AgentEnv = process.env,
  deps: { fetch?: typeof fetch } = {},
): ImageService {
  const provider = (env.AGENT_IMAGE_PROVIDER || 'openverse').toLowerCase()
  if (provider === 'none' || provider === 'off' || provider === 'false') return createNoopImageService()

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
