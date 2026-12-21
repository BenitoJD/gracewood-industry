import type { Field } from 'payload'

/** SEO and GEO metadata group shared by all public-facing collections. */
export const seoField: Field = {
  name: 'seo',
  type: 'group',
  label: 'SEO & GEO',
  admin: {
    description:
      'Search and answer-engine overrides. Leave blank to use the page content defaults. Canonical URLs, JSON-LD and llms.txt are generated automatically.',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      admin: {
        description: 'Meta title for search results and social cards. Aim for 50 to 60 characters. Falls back to the page title.',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      admin: {
        description:
          'Meta description for search results and AI answer snippets. Aim for 140 to 155 characters with concrete facts, rates or lead times.',
      },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Open Graph and social share image. Upload a 1200 x 630 image or leave blank for the default Gracewood card.' },
    },
    {
      name: 'noIndex',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Hide this page from search engines, AI crawlers and the sitemap. Use only for utility or legal pages that should not rank.' },
    },
  ],
}

export const seoDefaults = {
  title: 'Gracewood Industry',
  description:
    'Trade-only CNC job work in Nagercoil: laminate finishes, cutting, edgeband lipping, drilling, factory assembling and on-site installation at listed rates. Send your cut list or DXF and get labelled machined panels back.',
}
