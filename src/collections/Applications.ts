import type { CollectionConfig } from 'payload'
import { isAdminOrEditor } from '../access'

export const Applications: CollectionConfig = {
  slug: 'applications',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'job', 'phone', 'status', 'createdAt'],
    group: 'HR',
    description: 'Job applications submitted from the careers pages (production, CNC and shop-floor roles).',
  },
  access: {
    create: isAdminOrEditor,
    read: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  fields: [
    { name: 'job', type: 'relationship', relationTo: 'jobs', required: true },
    { name: 'name', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        { name: 'phone', type: 'text', required: true, admin: { width: '50%' } },
        { name: 'email', type: 'email', admin: { width: '50%' } },
      ],
    },
    { name: 'city', type: 'text' },
    { name: 'portfolioUrl', type: 'text', label: 'Portfolio / LinkedIn URL' },
    { name: 'resume', type: 'relationship', relationTo: 'private-files', admin: { description: 'CV uploaded by the candidate (private).' } },
    { name: 'note', type: 'textarea' },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Screening', value: 'screening' },
        { label: 'Interview', value: 'interview' },
        { label: 'Offered', value: 'offered' },
        { label: 'Hired', value: 'hired' },
        { label: 'Rejected', value: 'rejected' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'consent', type: 'checkbox', required: true },
  ],
}
