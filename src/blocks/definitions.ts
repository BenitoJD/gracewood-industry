import type { Block } from 'payload'

const CALLOUT_TONES = [
  { label: 'Note', value: 'note' },
  { label: 'Tip', value: 'tip' },
  { label: 'Important', value: 'warning' },
] as const

/**
 * Content blocks shared by every rich-text field (blog posts, pages, …).
 * Add a block here and it automatically appears in the Lexical editor toolbar and `/` menu.
 * Each slug must have a matching renderer in `src/blocks/render.tsx`.
 */

export const CalloutBlock: Block = {
  slug: 'callout',
  labels: { singular: 'Callout box', plural: 'Callout boxes' },
  fields: [
    {
      name: 'tone',
      type: 'select',
      label: 'Style',
      defaultValue: 'note',
      options: [...CALLOUT_TONES],
      admin: { description: 'Controls the accent colour and label of the box.' },
    },
    {
      name: 'heading',
      type: 'text',
      label: 'Heading (optional)',
      admin: { description: 'Short title, e.g. “Workshop note”.' },
    },
    {
      name: 'body',
      type: 'textarea',
      label: 'Body text',
      required: true,
      admin: { rows: 4, description: 'Separate paragraphs with a blank line.' },
    },
  ],
}

export const KeyTakeawaysBlock: Block = {
  slug: 'keyTakeaways',
  labels: { singular: 'Key takeaways', plural: 'Key takeaways' },
  fields: [
    {
      name: 'heading',
      type: 'text',
      label: 'Heading',
      required: true,
      defaultValue: 'Key takeaways',
    },
    {
      name: 'items',
      type: 'array',
      label: 'Takeaways',
      required: true,
      minRows: 1,
      maxRows: 8,
      fields: [
        {
          name: 'text',
          type: 'text',
          label: 'Takeaway',
          required: true,
        },
      ],
    },
  ],
}

export const ImageWithCaptionBlock: Block = {
  slug: 'imageWithCaption',
  labels: { singular: 'Image with caption', plural: 'Images with captions' },
  fields: [
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: 'Image',
      required: true,
    },
    {
      name: 'altText',
      type: 'text',
      label: 'Alt text override (optional)',
      admin: {
        description: 'Leave blank to use the alt text saved on the image in the Media library.',
      },
    },
    {
      name: 'caption',
      type: 'text',
      label: 'Caption (optional)',
    },
  ],
}

export const QuoteBlock: Block = {
  slug: 'quote',
  labels: { singular: 'Pull quote', plural: 'Pull quotes' },
  fields: [
    {
      name: 'quote',
      type: 'textarea',
      label: 'Quote',
      required: true,
      admin: { rows: 3 },
    },
    {
      name: 'attribution',
      type: 'text',
      label: 'Attributed to (optional)',
      admin: { description: 'Person or source being quoted.' },
    },
    {
      name: 'role',
      type: 'text',
      label: 'Role or company (optional)',
    },
  ],
}

export const CtaBannerBlock: Block = {
  slug: 'ctaBanner',
  labels: { singular: 'CTA banner', plural: 'CTA banners' },
  fields: [
    {
      name: 'heading',
      type: 'text',
      label: 'Heading',
      required: true,
    },
    {
      name: 'body',
      type: 'textarea',
      label: 'Body text (optional)',
      admin: { rows: 3, description: 'Separate paragraphs with a blank line.' },
    },
    {
      name: 'buttonLabel',
      type: 'text',
      label: 'Button label',
      required: true,
      defaultValue: 'Send Your Cut List',
    },
    {
      name: 'buttonHref',
      type: 'text',
      label: 'Button link',
      required: true,
      defaultValue: '/contact',
      admin: { description: 'Internal path (e.g. /contact) or full https URL.' },
    },
  ],
}

/** Registry consumed by `payload.config.ts` (Lexical BlocksFeature) and the renderer. */
export const contentBlocks: Block[] = [
  CalloutBlock,
  KeyTakeawaysBlock,
  ImageWithCaptionBlock,
  QuoteBlock,
  CtaBannerBlock,
]

export const contentBlockSlugs = contentBlocks.map((block) => block.slug)
