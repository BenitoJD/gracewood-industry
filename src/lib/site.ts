/**
 * Static fallbacks for brand details. Live values come from the `site-settings` global —
 * these are only used when the CMS has not been seeded yet.
 */
export const SITE_FALLBACK = {
  name: 'Gracewood Industry',
  tagline: 'Precision-made interiors, direct from our factory.',
  description:
    'Gracewood Industry designs and builds custom home interiors, modular kitchens, wardrobes and CNC-precision furniture — direct from our Nagercoil factory.',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  email: 'info.gracewoodindustry@gmail.com',
  phoneDisplay: '+91 63740 43346',
  phoneE164: '+916374043346',
  whatsappNumber: '916374043346',
  addressLines: ['26J, Rajjakamangalam Road', 'Chettikulam, Nagercoil', 'Tamil Nadu, India'],
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=26J%2C%20Rajjakamangalam%20Road%2C%20Chettikulam%2C%20Nagercoil',
  instagram: 'https://www.instagram.com/gracewood_industry',
  hours: 'Mon–Sat · 9:00 AM – 7:00 PM',
} as const

export const DEFAULT_WHATSAPP_MESSAGE =
  "Hi Gracewood Industry, I'd like to discuss a home interior project."
