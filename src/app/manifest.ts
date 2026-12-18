import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Gracewood Industry — Factory-Direct Home Interiors',
    short_name: 'Gracewood',
    description:
      'Custom home interiors, modular kitchens, wardrobes and CNC-precision furniture — factory-direct from Nagercoil.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#814882',
    lang: 'en-IN',
    icons: [
      { src: '/logo/gracewood-logo-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/logo/gracewood-logo.png', sizes: '512x512', type: 'image/png' },
    ],
  }
}
