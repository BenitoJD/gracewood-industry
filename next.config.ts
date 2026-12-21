import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const nextConfig: NextConfig = {
  output: 'standalone',
  // Caddy already compresses responses (zstd/gzip) at the edge; avoid double compression CPU in Node.
  compress: false,
  images: {
    // WebP-only: AVIF encoding takes ~30s per image on the 1 vCPU VPS (vs ~0.6s for WebP),
    // which made Next's optimizer time out and fall back to unoptimized originals.
    formats: ['image/webp'],
    minimumCacheTTL: 2592000,
    deviceSizes: [640, 750, 828, 1080, 1200, 1600, 1920],
    imageSizes: [64, 96, 128, 256, 384],
    localPatterns: [
      // Payload local disk uploads (development)
      { pathname: '/api/media/file/**' },
      // Object storage (MinIO / R2) served through the /media route
      { pathname: '/media/**' },
      // Brand logo & static brand assets in /public
      { pathname: '/logo/**' },
      // Factory & machine photography in /public/cnc
      { pathname: '/cnc/**' },
    ],
    remotePatterns: [
      // YouTube thumbnails for the video gallery
      { protocol: 'https', hostname: 'i.ytimg.com' },
      ...(process.env.S3_PUBLIC_URL && /^https?:\/\//.test(process.env.S3_PUBLIC_URL)
        ? [{ protocol: 'https' as const, hostname: new URL(process.env.S3_PUBLIC_URL).hostname }]
        : []),
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      {
        source: '/logo/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }],
      },
      {
        source: '/og/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }],
      },
    ]
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
