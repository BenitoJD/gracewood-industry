import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminOrSales } from '../access'

export const LeadActivities: CollectionConfig = {
  slug: 'lead-activities',
  labels: { singular: 'Lead Activity', plural: 'Lead Activities' },
  admin: {
    useAsTitle: 'kind',
    defaultColumns: ['lead', 'kind', 'body', 'dueAt', 'completedAt', 'createdAt'],
    group: 'CRM',
    description: 'Append-only timeline of notes, calls, follow-ups and stage changes for each lead.',
  },
  access: {
    create: isAdminOrSales,
    read: isAdminOrSales,
    update: isAdminOrSales,
    delete: isAdmin,
  },
  hooks: {
    beforeChange: [
      ({ data, req, operation }) => {
        if (operation === 'create' && req.user?.id && !data.createdBy) {
          data.createdBy = req.user.id
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'lead', type: 'relationship', relationTo: 'leads', required: true, index: true },
    {
      name: 'kind',
      type: 'select',
      required: true,
      defaultValue: 'note',
      options: [
        { label: 'Note', value: 'note' },
        { label: 'Call', value: 'call' },
        { label: 'Email', value: 'email' },
        { label: 'WhatsApp', value: 'whatsapp' },
        { label: 'Follow-up', value: 'follow_up' },
        { label: 'Stage change', value: 'stage_change' },
        { label: 'Assignment', value: 'assignment' },
        { label: 'System', value: 'system' },
      ],
    },
    { name: 'body', type: 'textarea' },
    { name: 'dueAt', type: 'date', admin: { description: 'For follow-up tasks.' } },
    { name: 'completedAt', type: 'date', admin: { description: 'When the follow-up was completed.' } },
    { name: 'createdBy', type: 'relationship', relationTo: 'users', admin: { readOnly: true } },
  ],
}
