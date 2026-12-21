import type { CollectionConfig } from 'payload'
import { anyone, isAdminOrEditor } from '../access'
import { seoField } from '../fields/seo'
import { slugField } from '../fields/slug'
import { revalidateAll } from '../lib/revalidate'

export const PROPERTY_TYPES = [
  { label: 'Apartment', value: 'apartment' },
  { label: 'Villa', value: 'villa' },
  { label: 'Independent house', value: 'independent-house' },
  { label: 'Commercial / Studio', value: 'commercial' },
] as const

export const BUDGET_BANDS = [
  { label: 'Under ₹5 Lac', value: 'under-5l' },
  { label: '₹5–10 Lac', value: '5-10l' },
  { label: '₹10–15 Lac', value: '10-15l' },
  { label: '₹15–25 Lac', value: '15-25l' },
  { label: '₹25 Lac+', value: '25l-plus' },
] as const

export const STYLES = [
  'Contemporary',
  'Warm Minimal',
  'Classic Indian',
  'Coastal',
  'Industrial',
  'Luxe',
] as const

export const Projects: CollectionConfig = {
  slug: 'projects',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'city', 'bhk', 'style', 'isFeatured'],
    group: 'Content',
  },
  access: {
    read: anyone,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  hooks: revalidateAll('projects'),
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField('title'),
    {
      type: 'row',
      fields: [
        { name: 'client', type: 'text', admin: { width: '50%', description: 'e.g. "Modular kitchen studio" (only with consent).' } },
        { name: 'city', type: 'text', required: true, admin: { width: '50%', description: 'e.g. Nagercoil' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'propertyType', type: 'select', options: [...PROPERTY_TYPES], defaultValue: 'apartment', admin: { width: '25%' } },
        { name: 'bhk', type: 'text', admin: { width: '25%', description: 'Batch size, e.g. 20 sheets' } },
        { name: 'areaSqft', type: 'number', admin: { width: '25%', description: 'Numeric sheets figure for job-work case studies (UI copy reads it as sheets).' } },
        { name: 'style', type: 'select', options: [...STYLES], admin: { width: '25%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'budgetBand', type: 'select', options: [...BUDGET_BANDS], admin: { width: '34%' } },
        { name: 'startDate', type: 'date', admin: { width: '33%' } },
        { name: 'handoverDate', type: 'date', admin: { width: '33%' } },
      ],
    },
    { name: 'scope', type: 'text', hasMany: true, admin: { description: 'e.g. CNC nesting & cutting, Cold press lamination, Edge banding 2 mm, Side boring' } },
    { name: 'challenge', type: 'textarea', label: 'The brief' },
    { name: 'approach', type: 'textarea', label: 'Our approach' },
    { name: 'outcome', type: 'textarea', label: 'The result' },
    { name: 'materials', type: 'text', hasMany: true, admin: { description: 'Materials & finish options used' } },
    {
      name: 'heroImage',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Cover image (3:2 landscape works best).' },
    },
    { name: 'beforeImage', type: 'upload', relationTo: 'media', admin: { description: 'Optional "before" photo for the before/after slider.' } },
    { name: 'afterImage', type: 'upload', relationTo: 'media', admin: { description: 'Optional "after" photo (defaults to the hero image).' } },
    {
      name: 'gallery',
      type: 'array',
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', required: true },
        { name: 'caption', type: 'text' },
        { name: 'room', type: 'text', admin: { description: 'e.g. Nesting, Cold Press, Edge Banding' } },
      ],
    },
    { name: 'videoUrl', type: 'text', admin: { description: 'Optional machine or job-work batch clip link.' } },
    { name: 'packageUsed', type: 'relationship', relationTo: 'packages' },
    {
      name: 'productsUsed',
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
    },
    {
      name: 'testimonial',
      type: 'relationship',
      relationTo: 'testimonials',
      admin: { description: 'Linked trade partner review shown on the case study.' },
    },
    { name: 'isFeatured', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    { name: 'isActive', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    seoField,
  ],
}
