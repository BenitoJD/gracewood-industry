import sharp from 'sharp'

const PALETTES: [string, string, string][] = [
  ['#1F3A32', '#2C4D43', '#E2B878'],
  ['#3B2A1E', '#6B5138', '#E9C796'],
  ['#233831', '#49675C', '#DCC8A8'],
  ['#41332B', '#7C5F49', '#F0DCC0'],
  ['#1E2D2A', '#365048', '#C99A5B'],
  ['#4A4037', '#8A745F', '#F2E6D2'],
]

function escapeXml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function hashCode(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

/**
 * Generates a branded editorial placeholder image (PNG) with sharp.
 * Used by the seed script so every seeded record has a real media upload
 * that content editors can replace with photography later.
 */
export async function makePlaceholderPng(opts: {
  label: string
  seed: string
  width: number
  height: number
  kicker?: string
}): Promise<Buffer> {
  const { label, seed, width, height, kicker = 'GRACEWOOD INDUSTRY' } = opts
  const [a, b, c] = PALETTES[hashCode(seed) % PALETTES.length]
  const titleSize = Math.round(Math.min(width, height) * 0.066)
  const pad = Math.round(width * 0.07)
  const archW = Math.round(width * 0.42)
  const slatCount = 7
  const slatX = Math.round(width * 0.1)
  const slatTop = Math.round(height * 0.18)
  const slatW = Math.round(width * 0.2)
  const slatH = Math.round(height * 0.95)

  const slats = Array.from({ length: slatCount })
    .map((_, i) => {
      const x = slatX + Math.round((slatW / slatCount) * i)
      return `<rect x="${x}" y="${slatTop}" width="${Math.max(2, Math.round(slatW / slatCount) - 6)}" height="${slatH}" rx="4" fill="${c}" opacity="0.10"/>`
    })
    .join('')

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${a}"/>
      <stop offset="1" stop-color="${b}"/>
    </linearGradient>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.55"/>
    </linearGradient>
    <linearGradient id="arch" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${c}" stop-opacity="0.42"/>
      <stop offset="1" stop-color="${c}" stop-opacity="0.05"/>
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#bg)"/>
  <circle cx="${Math.round(width * 0.82)}" cy="${Math.round(height * 0.16)}" r="${Math.round(width * 0.3)}" fill="${c}" opacity="0.10"/>
  <path d="M ${width - archW - Math.round(width * 0.05)} ${height} L ${width - archW - Math.round(width * 0.05)} ${Math.round(height * 0.36)} A ${Math.round(archW / 2)} ${Math.round(archW / 2)} 0 0 1 ${width - Math.round(width * 0.05)} ${Math.round(height * 0.36)} L ${width - Math.round(width * 0.05)} ${height} Z" fill="url(#arch)"/>
  <path d="M ${slatX} ${height} L ${slatX} ${slatTop + slatW / 2} A ${slatW / 2} ${slatW / 2} 0 0 1 ${slatX + slatW} ${slatTop + slatW / 2} L ${slatX + slatW} ${height} Z" fill="none" stroke="#ffffff" stroke-opacity="0.16" stroke-width="3"/>
  ${slats}
  <rect y="${height - Math.round(height * 0.5)}" width="${width}" height="${Math.round(height * 0.5)}" fill="url(#fade)"/>
  <text x="${pad}" y="${height - pad - Math.round(titleSize * 1.7)}" font-family="Georgia, 'Times New Roman', serif" font-size="${titleSize}" fill="#ffffff" fill-opacity="0.93">${escapeXml(label)}</text>
  <text x="${pad}" y="${height - pad}" font-family="Helvetica, Arial, sans-serif" font-size="${Math.max(16, Math.round(titleSize * 0.3))}" letter-spacing="${Math.max(4, Math.round(titleSize * 0.12))}" fill="${c}">${escapeXml(kicker)}</text>
</svg>`

  return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer()
}
