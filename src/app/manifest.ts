import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Gracewood Industry — Factory-Direct Home Interiors',
    short_name: 'Gracewood',
    description:
      'Custom home interiors, modular kitchens, wardrobes and CNC-precision furniture — factory-direct from Nagercoil.',
    start_url: '/',
    display: 'standalone',
    background_color: '#FAF7F2',
    theme_color: '#1F3A32',
    lang: 'en-IN',
  }
}
