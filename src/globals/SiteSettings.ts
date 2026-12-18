import type { GlobalConfig } from 'payload'
import { anyone, isAdminOrEditor } from '../access'
import { revalidateGlobalAll } from '../lib/revalidate'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  admin: {
    group: 'Settings',
  },
  access: {
    read: anyone,
    update: isAdminOrEditor,
  },
  hooks: revalidateGlobalAll(),
  fields: [
    {
      name: 'brand',
      type: 'group',
      label: 'Brand',
      fields: [
        { name: 'siteName', type: 'text', defaultValue: 'Gracewood Industry', required: true },
        { name: 'tagline', type: 'text', defaultValue: 'Precision-made interiors, direct from our factory.' },
        { name: 'logo', type: 'upload', relationTo: 'media' },
        {
          name: 'heroImage',
          type: 'upload',
          relationTo: 'media',
          admin: { description: 'Home page hero visual (portrait 4:5 works best). Replace the seeded illustration with a real project photo when available.' },
        },
        { name: 'defaultDescription', type: 'textarea' },
      ],
    },
    {
      name: 'header',
      type: 'group',
      label: 'Header & service area',
      fields: [
        {
          name: 'tickerCities',
          type: 'array',
          label: 'Top-bar service area cities',
          defaultValue: [{ city: 'Nagercoil' }, { city: 'Kanyakumari' }],
          admin: {
            description: 'Shown in the header top bar, separated by hyphens. Keep it to the areas you serve (e.g. Nagercoil, Kanyakumari).',
          },
          fields: [{ name: 'city', type: 'text', required: true }],
        },
      ],
    },
    {
      name: 'contact',
      type: 'group',
      label: 'Contact',
      fields: [
        { name: 'primaryPhone', type: 'text', defaultValue: '+91 63740 43346', required: true },
        { name: 'primaryPhoneE164', type: 'text', defaultValue: '+916374043346', required: true },
        { name: 'whatsappNumber', type: 'text', defaultValue: '916374043346', required: true, admin: { description: 'Digits with country code, e.g. 916374043346' } },
        { name: 'whatsappMessage', type: 'textarea', defaultValue: "Hi Gracewood Industry, I'd like to discuss a home interior project." },
        { name: 'email', type: 'text', defaultValue: 'info.gracewoodindustry@gmail.com', required: true },
        { name: 'addressLines', type: 'text', hasMany: true, defaultValue: ['26J, Rajjakamangalam Road', 'Chettikulam, Nagercoil', 'Tamil Nadu, India'] },
        { name: 'mapsUrl', type: 'text', defaultValue: 'https://www.google.com/maps/search/?api=1&query=26J%2C%20Rajjakamangalam%20Road%2C%20Chettikulam%2C%20Nagercoil' },
        { name: 'hours', type: 'text', defaultValue: 'Mon–Sat · 9:00 AM – 7:00 PM' },
      ],
    },
    {
      name: 'socials',
      type: 'group',
      label: 'Social links',
      fields: [
        { name: 'instagram', type: 'text', defaultValue: 'https://www.instagram.com/gracewood_industry' },
        { name: 'facebook', type: 'text' },
        { name: 'youtube', type: 'text' },
        { name: 'linkedin', type: 'text' },
      ],
    },
    {
      name: 'trustStats',
      type: 'array',
      label: 'Trust stats (hero / trust bar)',
      admin: { description: 'Only publish numbers you can stand behind.' },
      fields: [
        { name: 'value', type: 'text', required: true },
        { name: 'label', type: 'text', required: true },
        { name: 'note', type: 'text', admin: { description: 'Optional basis / as-of note.' } },
      ],
    },
    {
      name: 'analytics',
      type: 'group',
      label: 'Analytics & marketing',
      fields: [
        { name: 'ga4Id', type: 'text', admin: { description: 'G-XXXXXXX' } },
        { name: 'gtmId', type: 'text', admin: { description: 'GTM-XXXXXXX' } },
        { name: 'metaPixelId', type: 'text' },
      ],
    },
    {
      name: 'seo',
      type: 'group',
      label: 'SEO defaults',
      fields: [
        { name: 'defaultTitle', type: 'text', defaultValue: 'Gracewood Industry | Factory-Direct Home Interiors in Nagercoil' },
        { name: 'titleTemplate', type: 'text', defaultValue: '%s | Gracewood Industry' },
        { name: 'defaultDescription', type: 'textarea' },
        { name: 'defaultOgImage', type: 'upload', relationTo: 'media' },
      ],
    },
  ],
}
