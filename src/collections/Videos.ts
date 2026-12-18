import type { CollectionConfig } from 'payload'
import { anyone, isAdminOrEditor } from '../access'
import { seoField } from '../fields/seo'
import { slugField } from '../fields/slug'
import { revalidateAll } from '../lib/revalidate'

/** Video gallery entries (YouTube links) — package walkthroughs, project tours, factory clips. */
export const Videos: CollectionConfig = {
  slug: 'videos',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'isFeatured', 'isActive', 'sortOrder'],
    group: 'Content',
    description: 'YouTube videos shown on /videos. Paste any YouTube link (watch, youtu.be or shorts).',
  },
  access: {
    read: anyone,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  hooks: revalidateAll('videos'),
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField('title'),
    {
      name: 'youtubeUrl',
      type: 'text',
      required: true,
      label: 'YouTube URL',
      admin: { description: 'e.g. https://www.youtube.com/watch?v=XXXXXXXXXXX or https://youtu.be/XXXXXXXXXXX' },
    },
    {
      name: 'category',
      type: 'select',
      defaultValue: 'tips',
      options: [
        { label: 'Package walkthrough', value: 'walkthrough' },
        { label: 'Project tour', value: 'project-tour' },
        { label: 'Factory & process', value: 'factory' },
        { label: 'Client testimonial', value: 'testimonial' },
        { label: 'Tips & ideas', value: 'tips' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'description', type: 'textarea' },
    { name: 'project', type: 'relationship', relationTo: 'projects' },
    { name: 'packageRef', type: 'relationship', relationTo: 'packages', label: 'Package' },
    { name: 'isFeatured', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    { name: 'sortOrder', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
    { name: 'isActive', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    seoField,
  ],
}
