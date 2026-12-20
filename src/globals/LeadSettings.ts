import type { GlobalConfig } from 'payload'
import { isAdminOrEditor } from '../access'
import { revalidateGlobalAll } from '../lib/revalidate'

export const LeadSettings: GlobalConfig = {
  slug: 'lead-settings',
  hooks: revalidateGlobalAll(),
  label: 'Lead Settings',
  admin: {
    group: 'Settings',
    description: 'Notifications, SLA and messaging used by the lead engine.',
  },
  access: {
    read: isAdminOrEditor,
    update: isAdminOrEditor,
  },
  fields: [
    {
      name: 'notificationEmails',
      type: 'text',
      hasMany: true,
      defaultValue: ['info.gracewoodindustry@gmail.com'],
      admin: { description: 'Team inboxes notified when a new lead arrives.' },
    },
    {
      name: 'responseSlaMinutes',
      type: 'number',
      defaultValue: 5,
      admin: { description: 'Promised first-response time (minutes).' },
    },
    { name: 'businessHours', type: 'text', defaultValue: 'Mon–Sat · 9:00 AM – 7:00 PM' },
    {
      name: 'autoReplyText',
      type: 'textarea',
      defaultValue:
        'Thank you for reaching out to Gracewood Industry. Our design consultant will call or WhatsApp you within 5 minutes during business hours (9 AM – 7 PM).',
    },
    {
      name: 'fromEmail',
      type: 'text',
      admin: { description: 'Verified sender for notification emails, e.g. leads@gracewoodindustry.com (falls back to log-only if not configured).' },
    },
  ],
}
