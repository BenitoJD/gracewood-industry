import type { CollectionConfig } from 'payload'
import { anyone, isAdminOrEditor } from '../access'
import { seoField } from '../fields/seo'
import { slugField } from '../fields/slug'
import { revalidateAll } from '../lib/revalidate'

export const Packages: CollectionConfig = {
  slug: 'packages',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'bhk', 'offerPrice', 'isActive'],
    group: 'Catalog',
    description: 'Package offers (e.g. 2BHK Essential, 3BHK Signature). Powers the offers pages and the estimator.',
  },
  access: {
    read: anyone,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  hooks: revalidateAll('packages'),
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'title', type: 'text', required: true, admin: { width: '50%' } },
        { name: 'eyebrow', type: 'text', admin: { width: '50%', description: 'Small label above the title, e.g. "Everything"' } },
      ],
    },
    slugField('title'),
    {
      type: 'row',
      fields: [
        { name: 'bhk', type: 'text', required: true, admin: { width: '33%', description: 'e.g. 2BHK or 3BHK' } },
        { name: 'badge', type: 'text', admin: { width: '33%', description: 'e.g. Most popular' } },
        { name: 'people', type: 'text', admin: { width: '34%', description: 'e.g. Ideal for a family of 4' } },
      ],
    },
    { name: 'tagline', type: 'text', required: true, admin: { description: 'e.g. Essential woodwork for a 2BHK' } },
    {
      type: 'row',
      fields: [
        { name: 'originalPrice', type: 'number', required: true, admin: { width: '33%', description: 'MRP in ₹ (e.g. 885000)' } },
        { name: 'offerPrice', type: 'number', required: true, admin: { width: '33%', description: 'Offer price in ₹ (e.g. 637000)' } },
        { name: 'sortOrder', type: 'number', defaultValue: 0, admin: { width: '34%' } },
      ],
    },
    { name: 'description', type: 'textarea' },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    { name: 'gallery', type: 'upload', relationTo: 'media', hasMany: true },
    { name: 'videoUrl', type: 'text', admin: { description: 'YouTube link for the package walkthrough (optional).' } },
    { name: 'highlights', type: 'text', hasMany: true, admin: { description: 'Short bullet points shown on cards and detail pages.' } },
    {
      name: 'rooms',
      type: 'array',
      required: true,
      minRows: 1,
      admin: { description: 'Room-by-room inclusions. The estimator uses these to build a custom package.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text', required: true, admin: { width: '50%', description: 'e.g. Modular Kitchen' } },
            { name: 'anchor', type: 'text', admin: { width: '50%', description: 'Anchor id, e.g. kitchen (auto-generated if blank)' } },
          ],
        },
        { name: 'note', type: 'text' },
        {
          name: 'items',
          type: 'array',
          required: true,
          minRows: 1,
          fields: [
            { name: 'name', type: 'text', required: true },
            { name: 'qty', type: 'text', admin: { description: 'e.g. 1 No, 2 Nos, 6 Nos' } },
            {
              name: 'inclusionType',
              type: 'select',
              defaultValue: 'included',
              options: [
                { label: 'Included', value: 'included' },
                { label: 'Optional add-on', value: 'optional' },
                { label: 'Upgrade', value: 'upgrade' },
              ],
            },
            { name: 'brand', type: 'text', admin: { description: 'e.g. Hettich, Faber' } },
            { name: 'warrantyNote', type: 'text', admin: { description: 'e.g. 15-year warranty' } },
            {
              type: 'row',
              fields: [
                { name: 'allowRemove', type: 'checkbox', defaultValue: true, admin: { width: '25%', description: 'Can be removed in customiser' } },
                { name: 'removalCredit', type: 'number', admin: { width: '35%', description: 'Credit in ₹ when removed' } },
                { name: 'addOnPrice', type: 'number', admin: { width: '40%', description: 'Price in ₹ for optional add-ons' } },
              ],
            },
          ],
        },
      ],
    },
    { name: 'customisationNote', type: 'textarea', admin: { description: 'Explains how the package can be customised.' } },
    {
      name: 'footnotes',
      type: 'array',
      labels: { singular: 'Footnote', plural: 'Footnotes' },
      fields: [
        { name: 'mark', type: 'text', required: true, admin: { description: 'e.g. * or **' } },
        { name: 'text', type: 'text', required: true },
      ],
    },
    { name: 'validUntil', type: 'date', admin: { position: 'sidebar', description: 'Optional offer end date.' } },
    { name: 'isFeatured', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    { name: 'isActive', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    seoField,
  ],
}
