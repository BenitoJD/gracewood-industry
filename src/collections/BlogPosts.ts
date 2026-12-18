import type { CollectionConfig } from 'payload'
import { anyone, isAdminOrEditor } from '../access'
import { seoField } from '../fields/seo'
import { slugField } from '../fields/slug'
import { revalidateAll } from '../lib/revalidate'

export const BlogPosts: CollectionConfig = {
  slug: 'blog-posts',
  labels: { singular: 'Blog Post', plural: 'Blog Posts' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'publishedAt', 'isFeatured'],
    group: 'Content',
    description: 'Articles and cost guides. Posts are drafted automatically until published.',
  },
  access: {
    read: anyone,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  versions: {
    drafts: { autosave: { interval: 800 } },
    maxPerDoc: 20,
  },
  hooks: revalidateAll('blog-posts'),
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField('title'),
    { name: 'excerpt', type: 'textarea', admin: { description: 'Short summary shown on cards and in search results.' } },
    {
      name: 'quickAnswer',
      type: 'textarea',
      admin: {
        description:
          'GEO: 2–3 sentence direct answer to the article’s main question. Shown in a “Quick answer” box at the top and used in AI/answer-engine snippets.',
      },
    },
    {
      name: 'keyTakeaways',
      type: 'text',
      hasMany: true,
      admin: { description: 'GEO: 3–5 short, factual takeaways shown under the quick answer.' },
    },
    {
      name: 'faqs',
      type: 'relationship',
      relationTo: 'faqs',
      hasMany: true,
      admin: { description: 'FAQs shown at the end of the article and added to FAQPage structured data.' },
    },
    {
      type: 'row',
      fields: [
        { name: 'author', type: 'relationship', relationTo: 'authors', admin: { width: '50%' } },
        { name: 'category', type: 'relationship', relationTo: 'blog-categories', admin: { width: '50%' } },
      ],
    },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    { name: 'content', type: 'richText', required: true },
    {
      type: 'row',
      fields: [
        { name: 'publishedAt', type: 'date', required: true, defaultValue: () => new Date().toISOString(), admin: { width: '50%' } },
        { name: 'readTimeMinutes', type: 'number', admin: { width: '50%', description: 'Optional. Auto-estimated if left blank.' } },
      ],
    },
    { name: 'relatedPosts', type: 'relationship', relationTo: 'blog-posts', hasMany: true },
    { name: 'isFeatured', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    seoField,
  ],
}
