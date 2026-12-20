import type { CollectionConfig } from 'payload'
import { isAdminOrEditor } from '../access'
import { revalidateAll } from '../lib/revalidate'

export const Redirects: CollectionConfig = {
  slug: 'redirects',
  hooks: revalidateAll('redirects'),
  admin: {
    useAsTitle: 'from',
    defaultColumns: ['from', 'to', 'type'],
    group: 'Settings',
    description: '301/302 redirects, e.g. legacy Firebase URLs like /cnc_cutting.html.',
  },
  access: {
    read: isAdminOrEditor,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  fields: [
    {
      name: 'from',
      type: 'text',
      required: true,
      unique: true,
      label: 'From (path)',
      admin: { description: 'e.g. /cnc_cutting.html or /old-offers' },
    },
    {
      name: 'to',
      type: 'text',
      required: true,
      label: 'To (path or URL)',
      admin: { description: 'e.g. /services/cnc-cutting' },
    },
    {
      name: 'type',
      type: 'select',
      defaultValue: '301',
      options: [
        { label: '301: Permanent', value: '301' },
        { label: '302: Temporary', value: '302' },
      ],
    },
    { name: 'isActive', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
  ],
}
