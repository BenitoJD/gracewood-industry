import type { CollectionConfig } from 'payload'
import { anyone, isAdminOrEditor } from '../access'
import { seoField } from '../fields/seo'
import { slugField } from '../fields/slug'
import { revalidateAll } from '../lib/revalidate'

export const Products: CollectionConfig = {
  slug: 'products',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'category', 'startingPrice', 'isActive'],
    group: 'Catalog',
  },
  access: {
    read: anyone,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  hooks: revalidateAll('products'),
  fields: [
    { name: 'name', type: 'text', required: true },
    slugField('name'),
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'product-categories',
      required: true,
      admin: { position: 'sidebar', description: 'Pick the type inside a room (e.g. L-Shape Kitchen).' },
    },
    { name: 'shortDescription', type: 'textarea', admin: { description: 'One or two sentences shown on cards and listings.' } },
    {
      name: 'description',
      type: 'textarea',
      admin: { description: 'Full paragraph shown on the model page (materials, construction, use).' },
    },
    {
      name: 'gallery',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      admin: { description: 'First image is used as the cover.' },
    },
    {
      name: 'materials',
      type: 'text',
      hasMany: true,
      admin: { description: 'e.g. Gurjan plywood, HDHMR, Corian top' },
    },
    {
      name: 'finishes',
      type: 'text',
      hasMany: true,
      admin: { description: 'e.g. Matte laminate, PU paint, Veneer' },
    },
    {
      name: 'specs',
      type: 'array',
      labels: { singular: 'Spec', plural: 'Specs' },
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'value', type: 'text', required: true },
      ],
    },
    {
      name: 'startingPrice',
      type: 'number',
      admin: { description: 'Indicative starting price in ₹. Leave blank to show "Price on request".' },
    },
    { name: 'leadTimeDays', type: 'number', admin: { description: 'Indicative production + installation lead time in days.' } },
    { name: 'warranty', type: 'text', admin: { description: 'e.g. 10-year warranty on woodwork' } },
    {
      name: 'relatedProducts',
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
    },
    { name: 'isFeatured', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    { name: 'sortOrder', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
    { name: 'isActive', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    seoField,
  ],
}
