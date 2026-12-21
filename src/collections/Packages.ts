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
    description: 'Job-work packages (e.g. Cut & Nest, Complete Panel Kit, Production Partner). Powers the offers pages and the estimator.',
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
        { name: 'eyebrow', type: 'text', admin: { width: '50%', description: 'Small label above the title, e.g. "Starter · cutting only"' } },
      ],
    },
    slugField('title'),
    {
      type: 'row',
      fields: [
        { name: 'bhk', type: 'text', required: true, admin: { width: '33%', description: 'Batch size note, e.g. 10+ sheets or 100+ sheets / month' } },
        { name: 'badge', type: 'text', admin: { width: '33%', description: 'e.g. Most popular' } },
        { name: 'people', type: 'text', admin: { width: '34%', description: 'e.g. Ideal for kitchen and wardrobe studios' } },
      ],
    },
    { name: 'tagline', type: 'text', required: true, admin: { description: 'e.g. Pressed, nested, banded, bored and labelled' } },
    {
      type: 'row',
      fields: [
        { name: 'originalPrice', type: 'number', required: true, admin: { width: '33%', description: 'Reference rate in ₹ per 8×4 sheet (same as offer price; no strike-through discount)' } },
        { name: 'offerPrice', type: 'number', required: true, admin: { width: '33%', description: 'Starting rate in ₹ per 8×4 sheet (e.g. 450)' } },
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
      admin: { description: 'Scope groups and inclusions (e.g. CNC Cutting & Nesting, Cold Press Lamination). The estimator uses these to build a custom job-work quote.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text', required: true, admin: { width: '50%', description: 'e.g. CNC Cutting & Nesting' } },
            { name: 'anchor', type: 'text', admin: { width: '50%', description: 'Anchor id, e.g. cnc-cutting (auto-generated if blank)' } },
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
            { name: 'qty', type: 'text', admin: { description: 'e.g. Per 8×4 sheet, Per sheet, Approx. 8–9 running m / sheet' } },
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
            { name: 'brand', type: 'text', admin: { description: 'Optional tape / material brand (can be left empty)' } },
            { name: 'warrantyNote', type: 'text', admin: { description: 'e.g. QC checked against approved cut list' } },
            {
              type: 'row',
              fields: [
                { name: 'allowRemove', type: 'checkbox', defaultValue: true, admin: { width: '25%', description: 'Can be removed in customiser' } },
                { name: 'removalCredit', type: 'number', admin: { width: '35%', description: 'Credit in per-sheet rate units when removed' } },
                { name: 'addOnPrice', type: 'number', admin: { width: '40%', description: 'Add-on rate in per-sheet rate units' } },
              ],
            },
          ],
        },
      ],
    },
    { name: 'customisationNote', type: 'textarea', admin: { description: 'Explains how the package can be adjusted to the customer cut list.' } },
    {
      name: 'footnotes',
      type: 'array',
      labels: { singular: 'Footnote', plural: 'Footnotes' },
      fields: [
        { name: 'mark', type: 'text', required: true, admin: { description: 'e.g. * or **' } },
        { name: 'text', type: 'text', required: true },
      ],
    },
    { name: 'validUntil', type: 'date', admin: { position: 'sidebar', description: 'Optional quote validity date.' } },
    { name: 'isFeatured', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    { name: 'isActive', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    seoField,
  ],
}
