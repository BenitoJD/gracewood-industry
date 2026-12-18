import type { Field } from 'payload'

/** SEO metadata group shared by all public-facing collections. */
export const seoField: Field = {
  name: 'seo',
  type: 'group',
  label: 'SEO',
  admin: {
    description: 'Optional overrides. Defaults are generated from the page content.',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      admin: { description: 'Meta title (aim for ≤ 60 characters). Falls back to the page title.' },
    },
    {
      name: 'description',
      type: 'textarea',
      admin: { description: 'Meta description (aim for 140–155 characters).' },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Open Graph image (1200×630 recommended).' },
    },
    {
      name: 'noIndex',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Hide this page from search engines.' },
    },
  ],
}

export const seoDefaults = {
  title: 'Gracewood Industry',
  description:
    'Precision-made home interiors and custom furniture, direct from our Nagercoil factory. Modular kitchens, wardrobes, CNC furniture and complete home interiors.',
}
