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
    // Custom loader backed by /img (src/app/img/route.ts): WebP at effort 1, serialised sharp jobs
    // and a persistent disk cache. Next's built-in optimizer was CPU-bound on the 1 vCPU VPS and
    // timed out to raw multi-MB PNGs.
    loader: 'custom',
    loaderFile: './src/lib/image-loader.ts',
    minimumCacheTTL: 2592000,
    qualities: [60, 68, 75],
    // Largest CMS image is 1600w, so 1920 only duplicated encodes on the 1-vCPU VPS.
    deviceSizes: [640, 750, 828, 1080, 1200, 1600],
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
      // Rate-card photography and price-list artwork in /public/rates
      { pathname: '/rates/**' },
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
      {
        source: '/cnc/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }],
      },
      {
        source: '/rates/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }],
      },
      {
        source: '/i18n/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=3600, stale-while-revalidate=86400' }],
      },
      {
        source: '/sitemap.xml',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=3600, stale-while-revalidate=86400' }],
      },
      {
        source: '/robots.txt',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=3600, stale-while-revalidate=86400' }],
      },
      {
        source: '/manifest.webmanifest',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=3600, stale-while-revalidate=86400' }],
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
