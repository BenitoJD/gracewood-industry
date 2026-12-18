import type { CollectionConfig } from 'payload'
import { anyone, isAdminOrEditor } from '../access'
import { seoField } from '../fields/seo'
import { slugField } from '../fields/slug'
import { revalidateAll } from '../lib/revalidate'

export const Jobs: CollectionConfig = {
  slug: 'jobs',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'department', 'location', 'isActive', 'postedAt'],
    group: 'HR',
  },
  access: {
    read: anyone,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  hooks: revalidateAll('jobs'),
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField('title'),
    {
      type: 'row',
      fields: [
        { name: 'department', type: 'text', admin: { width: '50%', description: 'e.g. Design, Production, Sales' } },
        { name: 'location', type: 'text', defaultValue: 'Nagercoil', admin: { width: '50%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'employmentType',
          type: 'select',
          defaultValue: 'full-time',
          options: [
            { label: 'Full-time', value: 'full-time' },
            { label: 'Part-time', value: 'part-time' },
            { label: 'Contract', value: 'contract' },
            { label: 'Internship', value: 'internship' },
          ],
          admin: { width: '33%' },
        },
        { name: 'experience', type: 'text', admin: { width: '33%', description: 'e.g. 2–4 years' } },
        { name: 'salaryRange', type: 'text', admin: { width: '34%', description: 'Optional, e.g. ₹25,000–₹40,000 / month' } },
      ],
    },
    { name: 'description', type: 'richText' },
    { name: 'requirements', type: 'text', hasMany: true },
    { name: 'postedAt', type: 'date', defaultValue: () => new Date().toISOString(), admin: { position: 'sidebar' } },
    { name: 'isActive', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    seoField,
  ],
}
