import type { CollectionConfig } from 'payload'
import { anyone, isAdminOrEditor } from '../access'
import { slugField } from '../fields/slug'
import { revalidateAll } from '../lib/revalidate'

export const GalleryAlbums: CollectionConfig = {
  slug: 'gallery-albums',
  labels: { singular: 'Gallery Album', plural: 'Gallery Albums' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'albumType', 'sortOrder', 'isActive'],
    group: 'Content',
    description: 'Curated albums of machined components and factory photos. The public gallery page flattens all images and lets visitors filter by process, style and city.',
  },
  access: {
    read: anyone,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  hooks: revalidateAll('gallery-albums'),
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField('title'),
    {
      name: 'albumType',
      type: 'select',
      defaultValue: 'interior',
      options: [
        { label: 'Machined components', value: 'interior' },
        { label: 'Factory & machinery', value: 'factory' },
        { label: 'Trial & sample', value: 'before-after' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'description', type: 'textarea' },
    { name: 'cover', type: 'upload', relationTo: 'media' },
    {
      name: 'images',
      type: 'array',
      labels: { singular: 'Image', plural: 'Images' },
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', required: true },
        { name: 'caption', type: 'text' },
        {
          type: 'row',
          fields: [
            { name: 'room', type: 'text', admin: { width: '34%', description: 'Nesting, Cold Press, Edge Banding, Side Boring, Shutters, Feature Panels…' } },
            { name: 'style', type: 'text', admin: { width: '33%', description: 'Production, Contemporary, Warm Minimal…' } },
            { name: 'city', type: 'text', admin: { width: '33%', description: 'e.g. Nagercoil, Tirunelveli, customer/batch city' } },
          ],
        },
      ],
    },
    { name: 'sortOrder', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
    { name: 'isActive', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
  ],
}
