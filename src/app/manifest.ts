import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Gracewood Industry: CNC Job Work & Panel Processing',
    short_name: 'Gracewood',
    description:
      'Trade-only CNC job work in Nagercoil: cold press lamination, nesting/cutting, edge banding and side boring for carpenters, kitchen & wardrobe studios and furniture makers.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#fdfbf7',
    theme_color: '#1f3d30',
    lang: 'en-IN',
    categories: ['business', 'productivity'],
    icons: [
      { src: '/logo/gracewood-logo-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/logo/gracewood-logo.png', sizes: '512x512', type: 'image/png' },
    ],
  }
}
