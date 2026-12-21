/**
 * Static fallbacks for brand details. Live values come from the `site-settings` global -
 * these are only used when the CMS has not been seeded yet.
 */
export const SITE_FALLBACK = {
  name: 'Gracewood Industry',
  tagline: 'B2B CNC job work & panel processing in Nagercoil.',
  description:
    'Gracewood Industry is a trade-only CNC job-work and panel-processing partner in Chettikulam, Nagercoil. Send your cut list or DXF for CNC cutting, laminate finishes, edgeband lipping, drilling, factory assembling and on-site installation at listed rates. Your cut list in, labelled panels out.',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  email: 'info.gracewoodindustry@gmail.com',
  phoneDisplay: '+91 63740 43346',
  phoneE164: '+916374043346',
  whatsappNumber: '916374043346',
  addressLines: ['26J, Rajjakamangalam Road', 'Chettikulam, Nagercoil', 'Tamil Nadu, India'],
  mapsUrl:
    'https://maps.app.goo.gl/WqeHAJjTARabCwjEA',
  instagram: 'https://www.instagram.com/gracewood_industry',
  hours: 'Mon–Sat: 9:00 AM – 7:00 PM · Sunday: By appointment',
} as const

export const DEFAULT_WHATSAPP_MESSAGE =
  'Hi Gracewood Industry, I have a cut list / drawing for CNC job work. Can you share a quote?'
