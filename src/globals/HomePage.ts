import type { Block, Field, GlobalConfig } from 'payload'
import { anyone, isAdminOrEditor } from '../access'
import { revalidateGlobalAll } from '../lib/revalidate'

const text = (name: string, label: string, extra: Partial<Field> = {}): Field =>
  ({ name, type: 'text', label, ...extra }) as Field

const textarea = (name: string, label: string, extra: Partial<Field> = {}): Field =>
  ({ name, type: 'textarea', label, ...extra }) as Field

const ctaFields: Field[] = [
  text('ctaLabel', 'Button label', { defaultValue: 'Send Your Cut List' }),
  text('ctaHref', 'Button link', { defaultValue: '/contact' }),
]

const heroBlock: Block = {
  slug: 'hero',
  labels: { singular: 'Hero slider', plural: 'Hero sliders' },
  fields: [
    {
      name: 'slides',
      type: 'array',
      label: 'Slides',
      minRows: 1,
      maxRows: 6,
      admin: { description: 'Each slide appears as a full-bleed hero banner. If no image is chosen a suitable machine or workshop photo is used automatically.' },
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', label: 'Background photo (landscape)' },
        text('title', 'Headline', { required: true }),
        text('badge', 'Button label', { admin: { description: 'Leave blank to hide the yellow call-to-action button. Use {lowestPrice} to insert the current lowest published rate.' } }),
        text('note', 'Small note under button'),
        text('href', 'Button link', { defaultValue: '/offers' }),
      ],
    },
    { name: 'autoplay', type: 'checkbox', label: 'Auto-rotate slides every few seconds', defaultValue: true },
  ],
}

const statsBlock: Block = {
  slug: 'stats',
  labels: { singular: 'Trust stats strip', plural: 'Trust stats strips' },
  fields: [
    text('heading', 'Heading', { defaultValue: 'B2B CNC Job Work & Panel Processing', required: true }),
  ],
}

const packagesBlock: Block = {
  slug: 'packages',
  labels: { singular: 'Price list / rate cards', plural: 'Price lists / rate cards' },
  fields: [
    text('heading', 'Heading', { defaultValue: 'Price List', required: true }),
    text('intro', 'Optional intro line (legacy, not shown on the homepage)'),
    { name: 'limit', type: 'number', label: 'Number of packages to show', defaultValue: 3, min: 1, max: 6 },
    text('ctaLabel', 'Button label (legacy, not shown on the homepage)', { defaultValue: '' }),
    text('ctaHref', 'Button link', { defaultValue: '/offers' }),
  ],
}

const roomsBlock: Block = {
  slug: 'rooms',
  labels: { singular: 'What we machine (category mosaic)', plural: 'Category mosaics' },
  fields: [
    text('heading', 'Heading', { defaultValue: 'What We Machine', required: true }),
    ...ctaFields,
  ],
}

const processBlock: Block = {
  slug: 'process',
  labels: { singular: 'Process timeline', plural: 'Process timelines' },
  fields: [
    text('headingPrefix', 'Heading: first part', { defaultValue: 'From Blueprint to' }),
    text('headingAccent', 'Heading: highlighted part', { defaultValue: 'Labelled Panels*' }),
    {
      name: 'steps',
      type: 'array',
      label: 'Steps',
      minRows: 2,
      maxRows: 6,
      admin: { description: 'Steps activate one by one every 3 seconds on the live site.' },
      fields: [
        text('title', 'Step title', { required: true }),
        {
          name: 'icon',
          type: 'select',
          label: 'Icon',
          defaultValue: 'design',
          options: [
            { label: 'Cut list / enquiry', value: 'design' },
            { label: 'File check & quote', value: 'drawing' },
            { label: 'Machining in-house', value: 'factory' },
            { label: 'First-piece check & packing', value: 'delivery' },
            { label: 'Pickup / delivery', value: 'handover' },
          ],
        },
      ],
    },
    textarea('note', 'Small footnote (legacy, not shown on the homepage)', {
      defaultValue: '',
    }),
  ],
}

const editorialBlock: Block = {
  slug: 'editorial',
  labels: { singular: 'Editorial feature rows', plural: 'Editorial feature rows' },
  fields: [
    {
      name: 'rows',
      type: 'array',
      label: 'Rows',
      minRows: 1,
      maxRows: 6,
      admin: { description: 'Rows alternate text-left / image-right and image-left / text-right automatically.' },
      fields: [
        text('heading', 'Heading', { required: true }),
        textarea('body', 'Body text', { required: true, admin: { description: 'Separate paragraphs with a blank line.' } }),
        { name: 'image', type: 'upload', relationTo: 'media', label: 'Photo (895:680 landscape works best)' },
        text('imageCaption', 'Caption over photo (legacy, not shown over the photo)', {
          admin: { description: 'Kept for backwards compatibility. Photos now render clean without a caption overlay.' },
        }),
        text('ctaLabel', 'Button label (shown from the second row onwards)', { defaultValue: 'Send Your Cut List' }),
        text('ctaHref', 'Button link', { defaultValue: '/contact' }),
      ],
    },
  ],
}

const testimonialsBlock: Block = {
  slug: 'testimonials',
  labels: { singular: 'Customer testimonials', plural: 'Customer testimonials' },
  fields: [
    text('countLabel', 'Highlighted prefix', { defaultValue: '500+', admin: { description: 'Shown in accent colour before the title, e.g. 500+' } }),
    text('title', 'Title', { defaultValue: 'Jobs Machined', required: true }),
    { name: 'limit', type: 'number', label: 'Maximum testimonials', defaultValue: 6, min: 1, max: 12 },
  ],
}

const videoBlock: Block = {
  slug: 'video',
  labels: { singular: 'Video story band', plural: 'Video story bands' },
  fields: [
    { name: 'enabled', type: 'checkbox', label: 'Show this section', defaultValue: true },
    {
      name: 'video',
      type: 'relationship',
      relationTo: 'videos',
      label: 'Featured video (optional)',
      admin: {
        description: 'Pick a landscape MP4 reel from Videos. Leave empty to use the latest landscape MP4 video automatically.',
      },
    },
    textarea('description', 'Caption (optional)', { admin: { description: 'Shown in the player popup under the video title.' } }),
  ],
}

const factoryBlock: Block = {
  slug: 'factory',
  labels: { singular: 'Factory section', plural: 'Factory sections' },
  fields: [
    text('heading', 'Heading', { defaultValue: 'Inside our Nagercoil job-work factory', required: true }),
    textarea('body', 'Body text', { required: true, admin: { description: 'Separate paragraphs with a blank line.' } }),
    {
      name: 'checklist',
      type: 'array',
      label: 'Checklist points (legacy, not shown on the homepage)',
      admin: { description: 'Kept for backwards compatibility. The homepage renders the body copy with a Read more toggle instead.' },
      fields: [text('text', 'Point', { required: true })],
    },
    text('ctaLabel', 'Button label', { defaultValue: 'Send Your Cut List' }),
    text('ctaHref', 'Button link', { defaultValue: '/contact' }),
    {
      name: 'images',
      type: 'array',
      label: 'Photos (up to 2)',
      maxRows: 2,
      admin: { description: 'Leave empty to use photos from the Factory gallery album.' },
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', label: 'Photo', required: true },
        text('caption', 'Small caption (bottom-right)'),
      ],
    },
  ],
}

const blogsBlock: Block = {
  slug: 'blogs',
  labels: { singular: 'Latest blogs', plural: 'Latest blogs' },
  fields: [
    text('heading', 'Heading', { defaultValue: 'Trade Guides & Job-Work Notes', required: true }),
    text('buttonLabel', 'Button label', { defaultValue: 'View All Guides' }),
    text('buttonHref', 'Button link', { defaultValue: '/blog' }),
    { name: 'limit', type: 'number', label: 'Number of posts', defaultValue: 5, min: 1, max: 6 },
  ],
}

/**
 * Home page builder: every section of the public homepage is a block that editors can add,
 * edit, delete and reorder from the admin without touching code. The frontend falls back to
 * the current default layout if no blocks have been saved yet.
 */
export const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: 'Home Page',
  admin: {
    group: 'Content',
    description:
      'Build the public homepage block by block. Drag blocks to reorder sections, edit any text or photo, or remove a section entirely. Changes go live on the next page load.',
  },
  access: {
    read: anyone,
    update: isAdminOrEditor,
  },
  hooks: revalidateGlobalAll(),
  fields: [
    {
      name: 'sections',
      type: 'blocks',
      label: 'Homepage sections',
      minRows: 1,
      admin: {
        description: 'Add, edit, drag to reorder, or remove homepage sections.',
        initCollapsed: false,
      },
      blocks: [heroBlock, statsBlock, packagesBlock, roomsBlock, processBlock, editorialBlock, testimonialsBlock, videoBlock, factoryBlock, blogsBlock],
    },
  ],
}
