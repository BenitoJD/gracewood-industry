import type { CollectionConfig } from 'payload'
import { anyone, isAdminOrEditor } from '../access'
import { slugField } from '../fields/slug'
import { revalidateAll } from '../lib/revalidate'

export const Authors: CollectionConfig = {
  slug: 'authors',
  hooks: revalidateAll('authors'),
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'role'],
    group: 'Content',
  },
  access: {
    read: anyone,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    slugField('name'),
    { name: 'role', type: 'text', admin: { description: 'e.g. CNC & Production, Gracewood Industry' } },
    { name: 'bio', type: 'textarea' },
    { name: 'avatar', type: 'upload', relationTo: 'media' },
  ],
}
