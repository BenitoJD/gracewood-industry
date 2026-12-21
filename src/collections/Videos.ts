import type { CollectionConfig } from 'payload'
import { anyone, isAdminOrEditor } from '../access'
import { seoField } from '../fields/seo'
import { slugField } from '../fields/slug'
import { revalidateAll } from '../lib/revalidate'

/** Video gallery entries: YouTube links or self-hosted MP4 reels (e.g. Instagram reels). */
export const Videos: CollectionConfig = {
  slug: 'videos',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'source', 'orientation', 'category', 'isActive', 'sortOrder'],
    group: 'Content',
    description: 'Job-work videos shown on /videos and the homepage video band: machine clips, job-work batch tours and trade tips as YouTube links or self-hosted MP4 reels.',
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
      name: 'source',
      type: 'select',
      defaultValue: 'youtube',
      label: 'Source',
      admin: { position: 'sidebar', description: 'Choose YouTube or MP4 / self-hosted reel (e.g. an Instagram reel uploaded to /media).' },
      options: [
        { label: 'YouTube', value: 'youtube' },
        { label: 'MP4 / self-hosted reel', value: 'mp4' },
      ],
    },
    {
      name: 'youtubeUrl',
      type: 'text',
      label: 'YouTube URL',
      admin: {
        description: 'e.g. https://www.youtube.com/watch?v=XXXXXXXXXXX or https://youtu.be/XXXXXXXXXXX',
        condition: (data) => (data?.source ?? 'youtube') === 'youtube',
      },
    },
    {
      name: 'videoUrl',
      type: 'text',
      label: 'Video file URL',
      admin: {
        description: 'Direct MP4 path, e.g. /media/reel-cnc-routing.mp4 (or a full https URL).',
        condition: (data) => data?.source === 'mp4',
      },
    },
    {
      name: 'posterUrl',
      type: 'text',
      label: 'Poster image URL',
      admin: { description: 'Optional poster image for self-hosted videos, e.g. /media/reel-cnc-routing.jpg.' },
    },
    {
      name: 'instagramUrl',
      type: 'text',
      label: 'Instagram reel URL',
      admin: { description: 'Link to the original Instagram reel (optional).' },
    },
    {
      name: 'orientation',
      type: 'select',
      defaultValue: 'landscape',
      options: [
        { label: 'Landscape (16:9)', value: 'landscape' },
        { label: 'Portrait (9:16 reel)', value: 'portrait' },
      ],
      admin: { position: 'sidebar', description: 'Controls the card shape in the gallery and player.' },
    },
    {
      name: 'duration',
      type: 'text',
      label: 'Duration',
      admin: { position: 'sidebar', description: 'e.g. 0:23' },
    },
    {
      name: 'category',
      type: 'select',
      defaultValue: 'tips',
      options: [
        { label: 'Machine walkthrough', value: 'walkthrough' },
        { label: 'Job-work batch tour', value: 'project-tour' },
        { label: 'Factory & process', value: 'factory' },
        { label: 'Trade partner testimonial', value: 'testimonial' },
        { label: 'Trade tips', value: 'tips' },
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
