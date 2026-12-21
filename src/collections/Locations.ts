import type { CollectionConfig } from 'payload'
import { anyone, isAdminOrEditor } from '../access'
import { seoField } from '../fields/seo'
import { slugField } from '../fields/slug'
import { revalidateAll } from '../lib/revalidate'

export const Locations: CollectionConfig = {
  slug: 'locations',
  admin: {
    useAsTitle: 'city',
    defaultColumns: ['city', 'state', 'isServiceArea', 'isActive'],
    group: 'Locations',
    description: 'Trade service-area pages. Only add cities Gracewood genuinely serves with unique local content.',
  },
  access: {
    read: anyone,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  hooks: revalidateAll('locations'),
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'city', type: 'text', required: true, admin: { width: '50%' } },
        { name: 'state', type: 'text', defaultValue: 'Tamil Nadu', admin: { width: '50%' } },
      ],
    },
    slugField('city'),
    { name: 'tagline', type: 'text', admin: { description: 'e.g. CNC job work and panel processing for trade partners in Nagercoil.' } },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    { name: 'intro', type: 'textarea', admin: { description: 'Short local introduction shown under the hero.' } },
    { name: 'description', type: 'textarea', admin: { description: 'Longer local content for the bottom of the page.' } },
    { name: 'whyChooseUs', type: 'text', hasMany: true },
    { name: 'areasServed', type: 'text', hasMany: true, admin: { description: 'Localities / towns covered.' } },
    {
      type: 'row',
      fields: [
        { name: 'phone', type: 'text', admin: { width: '50%', description: 'Optional local number; falls back to main number.' } },
        { name: 'whatsapp', type: 'text', admin: { width: '50%', description: 'Optional local WhatsApp number.' } },
      ],
    },
    {
      name: 'nearbyLocations',
      type: 'relationship',
      relationTo: 'locations',
      hasMany: true,
      admin: { description: 'Legacy field, not used in the single-branch layout.' },
    },
    { name: 'sortOrder', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
    { name: 'isServiceArea', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar', description: 'Legacy flag, keep off for the Nagercoil factory & pickup point.' } },
    { name: 'isActive', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    seoField,
  ],
}
