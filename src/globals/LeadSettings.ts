import type { GlobalConfig } from 'payload'
import { isAdminOrEditor } from '../access'
import { revalidateGlobalAll } from '../lib/revalidate'

export const LeadSettings: GlobalConfig = {
  slug: 'lead-settings',
  hooks: revalidateGlobalAll(),
  label: 'Lead Settings',
  admin: {
    group: 'Settings',
    description: 'Notifications, response SLA and auto-reply copy used by the job-work enquiry engine.',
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
      admin: { description: 'Team inboxes notified when a new job-work enquiry arrives.' },
    },
    {
      name: 'responseSlaMinutes',
      type: 'number',
      defaultValue: 5,
      admin: { description: 'Promised first-response time for quote enquiries (minutes).' },
    },
    { name: 'businessHours', type: 'text', defaultValue: 'Mon–Sat · 9:00 AM – 7:00 PM' },
    {
      name: 'autoReplyText',
      type: 'textarea',
      defaultValue:
        'Thank you for reaching out to Gracewood Industry. Our production team will review your cut list or drawing and call or WhatsApp you within 5 minutes during business hours (9 AM – 7 PM).',
    },
    {
      name: 'fromEmail',
      type: 'text',
      admin: { description: 'Verified sender for notification emails, e.g. leads@gracewoodindustry.com (falls back to log-only if not configured).' },
    },
  ],
}
