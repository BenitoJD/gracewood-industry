import type { CollectionConfig } from 'payload'
import { isAdmin } from '../access'

export const TRACKING_EVENT_TYPES = [
  { label: 'Page view', value: 'page_view' },
  { label: 'Scroll depth', value: 'scroll_depth' },
  { label: 'Page leave', value: 'page_leave' },
  { label: 'WhatsApp click', value: 'whatsapp_click' },
  { label: 'Call click', value: 'call_click' },
  { label: 'Email click', value: 'email_click' },
  { label: 'CTA click', value: 'cta_click' },
  { label: 'Price calculator progress', value: 'estimate_progress' },
  { label: 'Finish finder progress', value: 'quiz_progress' },
  { label: 'Other', value: 'other' },
] as const

export type TrackingEventType = (typeof TRACKING_EVENT_TYPES)[number]['value']

/**
 * Raw append-only event log written by `/api/track` (Local API only) and readable only by admins.
 * Anonymous by design: events carry only the random first-party visitor ID and interaction metadata.
 */
export const TrackingEvents: CollectionConfig = {
  slug: 'tracking-events',
  labels: { singular: 'Tracking Event', plural: 'Tracking Events' },
  admin: {
    useAsTitle: 'type',
    defaultColumns: ['createdAt', 'type', 'path', 'visitorId'],
    group: 'Analytics',
    description:
      'Raw first-party event stream (page views, scroll depth, WhatsApp/call/email clicks, calculator and finish-finder progress). Admin-only.',
    listSearchableFields: ['visitorId', 'path', 'title'],
  },
  access: {
    read: isAdmin,
    create: () => false,
    update: () => false,
    delete: isAdmin,
  },
  fields: [
    { name: 'visitorId', type: 'text', required: true, index: true, admin: { readOnly: true } },
    { name: 'type', type: 'select', required: true, index: true, options: [...TRACKING_EVENT_TYPES], admin: { readOnly: true } },
    { name: 'path', type: 'text', index: true, admin: { readOnly: true } },
    { name: 'title', type: 'text', admin: { readOnly: true } },
    { name: 'meta', type: 'json', admin: { readOnly: true } },
  ],
}
