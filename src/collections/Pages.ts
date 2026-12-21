import type { CollectionConfig } from 'payload'
import { anyone, isAdminOrEditor, staffOrPublished } from '../access'
import { seoField } from '../fields/seo'
import { slugField } from '../fields/slug'
import { revalidateAll } from '../lib/revalidate'

/** Simple CMS pages for long-form content (About, Privacy Policy, Terms …). */
export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'isActive'],
    group: 'Content',
  },
  access: {
    read: staffOrPublished,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  versions: { drafts: { autosave: { interval: 800 } } },
  hooks: revalidateAll('pages'),
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField('title'),
    { name: 'eyebrow', type: 'text' },
    { name: 'heroHeading', type: 'text' },
    { name: 'heroSubheading', type: 'textarea' },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    {
      name: 'content',
      type: 'richText',
      admin: {
        description:
          'Page body. Insert content blocks from the toolbar or by typing “/”: Callout box, Key takeaways, Image with caption, Pull quote, CTA banner.',
      },
    },
    { name: 'isActive', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    seoField,
  ],
}
