import type { CollectionConfig } from 'payload'
import { anyone, isAdminOrEditor } from '../access'
import { seoField } from '../fields/seo'
import { slugField } from '../fields/slug'
import { revalidateAll } from '../lib/revalidate'

export const Showrooms: CollectionConfig = {
  slug: 'showrooms',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'location', 'isActive'],
    group: 'Locations',
    description: 'Physical factory & pickup point, Nagercoil only. Do not add service areas here.',
  },
  access: {
    read: anyone,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  hooks: revalidateAll('showrooms'),
  fields: [
    { name: 'name', type: 'text', required: true },
    slugField('name'),
    { name: 'location', type: 'relationship', relationTo: 'locations', required: true, admin: { position: 'sidebar' } },
    { name: 'address', type: 'textarea', required: true },
    { name: 'landmark', type: 'text' },
    { name: 'phones', type: 'text', hasMany: true },
    { name: 'whatsapp', type: 'text' },
    { name: 'email', type: 'email' },
    { name: 'hours', type: 'textarea', admin: { description: 'e.g. Mon–Sat: 9:00 AM – 7:00 PM · Sunday: By appointment' } },
    { name: 'mapsUrl', type: 'text' },
    {
      type: 'row',
      fields: [
        { name: 'lat', type: 'number', admin: { width: '50%' } },
        { name: 'lng', type: 'number', admin: { width: '50%' } },
      ],
    },
    { name: 'coverImage', type: 'upload', relationTo: 'media' },
    { name: 'gallery', type: 'upload', relationTo: 'media', hasMany: true },
    { name: 'sortOrder', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
    { name: 'isActive', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    seoField,
  ],
}
