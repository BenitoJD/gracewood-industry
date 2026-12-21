import type { CollectionConfig } from 'payload'
import { anyone, isAdminOrEditor } from '../access'
import { revalidateAll } from '../lib/revalidate'

export const FAQ_CATEGORIES = [
  { label: 'General', value: 'general' },
  { label: 'Rates & Quotes', value: 'cost' },
  { label: 'Turnaround & Process', value: 'process' },
  { label: 'Quality & Rework', value: 'warranty' },
  { label: 'Locations', value: 'locations' },
  { label: 'Components & Materials', value: 'products' },
  { label: 'Careers', value: 'careers' },
] as const

export const FAQs: CollectionConfig = {
  slug: 'faqs',
  labels: { singular: 'FAQ', plural: 'FAQs' },
  admin: {
    useAsTitle: 'question',
    defaultColumns: ['question', 'category', 'sortOrder', 'isActive'],
    group: 'Content',
  },
  access: {
    read: anyone,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  hooks: revalidateAll('faqs'),
  fields: [
    { name: 'question', type: 'text', required: true },
    { name: 'answer', type: 'textarea', required: true },
    {
      name: 'category',
      type: 'select',
      required: true,
      defaultValue: 'general',
      options: [...FAQ_CATEGORIES],
    },
    { name: 'sortOrder', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
    { name: 'isActive', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
  ],
}
