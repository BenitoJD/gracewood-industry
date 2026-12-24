import type { CollectionConfig } from 'payload'
import { anyone, isAdminOrEditor, staffOrPublished, isAdminOrEditorField } from '../access'
import { seoField } from '../fields/seo'
import { slugField } from '../fields/slug'
import { revalidateAll } from '../lib/revalidate'

export const BlogPosts: CollectionConfig = {
  slug: 'blog-posts',
  labels: { singular: 'Blog Post', plural: 'Blog Posts' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'publishedAt', 'aiGenerated', 'isFeatured'],
    group: 'Content',
    description:
      'CNC job-work guides, rates notes and shop-floor explainers. Generated and auto-published by the daily content agent by default; set AGENT_AUTO_PUBLISH=false to save drafts instead.',
    components: {
      edit: {
        beforeDocumentControls: ['@/components/admin/RunBlogAgentButton#RunBlogAgentButton'],
      },
    },
  },
  access: {
    read: staffOrPublished,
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
    {
      name: 'excerpt',
      type: 'textarea',
      admin: { description: 'Short summary shown on cards and in search results.' },
    },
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
      admin: {
        description: 'FAQs shown at the end of the article and added to FAQPage structured data.',
      },
    },
    {
      type: 'row',
      fields: [
        { name: 'author', type: 'relationship', relationTo: 'authors', admin: { width: '50%' } },
        {
          name: 'category',
          type: 'relationship',
          relationTo: 'blog-categories',
          admin: { width: '50%' },
        },
      ],
    },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    {
      name: 'content',
      type: 'richText',
      required: true,
      admin: {
        description:
          'Write the article body. Insert content blocks from the toolbar or by typing “/”: Callout box, Key takeaways, Image with caption, Pull quote, CTA banner.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'publishedAt',
          type: 'date',
          required: true,
          defaultValue: () => new Date().toISOString(),
          admin: { width: '50%' },
        },
        {
          name: 'readTimeMinutes',
          type: 'number',
          admin: { width: '50%', description: 'Optional. Auto-estimated if left blank.' },
        },
      ],
    },
    { name: 'relatedPosts', type: 'relationship', relationTo: 'blog-posts', hasMany: true },
    { name: 'isFeatured', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    {
      name: 'aiGenerated',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        readOnly: true,
        description:
          'Created by the daily content agent. Auto-published by default with this AI-generated flag and the research sources kept; edit or unpublish in admin as needed.',
      },
    },
    {
      name: 'aiSources',
      type: 'array',
      label: 'Agent research sources',
      admin: {
        description:
          'Sources the daily content agent used for this post. Verify claims when editing.',
      },
      access: { read: isAdminOrEditorField },
      fields: [
        { name: 'title', type: 'text' },
        { name: 'url', type: 'text', required: true },
        { name: 'publisher', type: 'text' },
      ],
    },
    {
      name: 'agentSlotKey',
      type: 'text',
      index: true,
      access: { read: isAdminOrEditorField },
      admin: {
        position: 'sidebar',
        readOnly: true,
        description:
          'Scheduled slot occurrence that created this AI post (e.g. 2026-12-23:morning). Used to deduplicate and audit twice-daily runs.',
      },
    },
    seoField,
  ],
}
