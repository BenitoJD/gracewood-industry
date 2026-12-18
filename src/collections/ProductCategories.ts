import type { CollectionConfig } from 'payload'
import { anyone, isAdminOrEditor } from '../access'
import { seoField } from '../fields/seo'
import { slugField } from '../fields/slug'
import { revalidateAll } from '../lib/revalidate'

/**
 * Two-level catalog taxonomy:
 *  - parent empty  → a "room" (Kitchen, Bedroom, Living Room, Dining Room, Kids Room, Decorative Units)
 *  - parent set    → a "type" inside that room (L-Shape Kitchen, Wardrobe, TV Unit …)
 */
export const ProductCategories: CollectionConfig = {
  slug: 'product-categories',
  labels: { singular: 'Product Category', plural: 'Product Categories' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'parent', 'sortOrder', 'isActive'],
    group: 'Catalog',
    description: 'Rooms (top level) and types inside each room (nested).',
  },
  access: {
    read: anyone,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  hooks: revalidateAll('product-categories'),
  fields: [
    { name: 'name', type: 'text', required: true },
    slugField('name'),
    {
      name: 'parent',
      type: 'relationship',
      relationTo: 'product-categories',
      admin: {
        position: 'sidebar',
        description: 'Leave empty for a top-level room. Pick a room to make this a type within it.',
      },
    },
    { name: 'tagline', type: 'text', admin: { description: 'Short one-line description shown on cards.' } },
    { name: 'description', type: 'textarea' },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    { name: 'icon', type: 'text', admin: { description: 'Optional icon key (e.g. kitchen, bed, sofa, dining, kids, decor).' } },
    { name: 'sortOrder', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
    { name: 'isActive', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    seoField,
  ],
}
