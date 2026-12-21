import type { CollectionConfig } from 'payload'
import { anyone, isAdminOrEditor } from '../access'
import { seoField } from '../fields/seo'
import { slugField } from '../fields/slug'
import { revalidateAll } from '../lib/revalidate'

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  admin: {
    useAsTitle: 'authorName',
    defaultColumns: ['authorName', 'city', 'rating', 'verified', 'isApproved'],
    group: 'Content',
  },
  access: {
    read: anyone,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  hooks: revalidateAll('testimonials'),
  fields: [
    { name: 'authorName', type: 'text', required: true },
    slugField('authorName'),
    {
      type: 'row',
      fields: [
        { name: 'city', type: 'text', admin: { width: '34%' } },
        { name: 'homeType', type: 'text', admin: { width: '33%', description: 'Trade role and project note, e.g. Kitchen studio · 20-sheet batches' } },
        { name: 'rating', type: 'number', required: true, min: 1, max: 5, defaultValue: 5, admin: { width: '33%' } },
      ],
    },
    { name: 'quote', type: 'textarea', required: true },
    { name: 'photo', type: 'upload', relationTo: 'media' },
    { name: 'videoUrl', type: 'text', admin: { description: 'Optional video review link.' } },
    {
      type: 'row',
      fields: [
        {
          name: 'source',
          type: 'select',
          defaultValue: 'direct',
          options: [
            { label: 'Direct', value: 'direct' },
            { label: 'Google', value: 'google' },
            { label: 'Facebook', value: 'facebook' },
            { label: 'Instagram', value: 'instagram' },
            { label: 'WhatsApp', value: 'whatsapp' },
          ],
          admin: { width: '50%' },
        },
        { name: 'sourceUrl', type: 'text', admin: { width: '50%', description: 'Link to the original review (optional).' } },
      ],
    },
    { name: 'project', type: 'relationship', relationTo: 'projects', admin: { description: 'The job-work batch this review belongs to.' } },
    { name: 'packageUsed', type: 'relationship', relationTo: 'packages' },
    {
      name: 'verified',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Review collected from a delivered job-work batch with consent.' },
    },
    { name: 'verifiedAt', type: 'date', admin: { position: 'sidebar', condition: (data) => Boolean(data?.verified) } },
    { name: 'verifiedMethod', type: 'text', admin: { position: 'sidebar', condition: (data) => Boolean(data?.verified), description: 'e.g. WhatsApp check-in after dispatch' } },
    { name: 'isApproved', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    { name: 'isFeatured', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    seoField,
  ],
}
