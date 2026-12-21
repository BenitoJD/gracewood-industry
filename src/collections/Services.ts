import type { CollectionConfig } from 'payload'
import { anyone, isAdminOrEditor } from '../access'
import { seoField } from '../fields/seo'
import { slugField } from '../fields/slug'
import { revalidateAll } from '../lib/revalidate'

export const Services: CollectionConfig = {
  slug: 'services',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'icon', 'sortOrder', 'isActive'],
    group: 'Catalog',
    description: 'Job-work services (CNC Cutting & Nesting, Cold Press Lamination, Edge Banding, Side Boring …).',
  },
  access: {
    read: anyone,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  hooks: revalidateAll('services'),
  fields: [
    { name: 'name', type: 'text', required: true },
    slugField('name'),
    { name: 'tagline', type: 'text', required: true },
    { name: 'icon', type: 'text', admin: { description: 'Icon key: cnc, panel, furniture, kitchen, assembly, quality' } },
    { name: 'description', type: 'textarea' },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    { name: 'features', type: 'text', hasMany: true, admin: { description: 'What we machine and return to the customer: bullet list. No design or finishing claims; factory assembling and on-site installation are allowed at listed rates.' } },
    { name: 'sortOrder', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
    { name: 'isActive', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    seoField,
  ],
}
