import type { CollectionConfig } from 'payload'
import { isAdmin } from '../access'

export const VISITOR_ENGAGEMENT = [
  { label: 'Cold', value: 'cold' },
  { label: 'Warm', value: 'warm' },
  { label: 'Hot', value: 'hot' },
  { label: 'Converted to lead', value: 'lead' },
] as const

export const VISITOR_DEVICES = [
  { label: 'Desktop', value: 'desktop' },
  { label: 'Mobile', value: 'mobile' },
  { label: 'Tablet', value: 'tablet' },
  { label: 'Other', value: 'other' },
] as const

/**
 * Anonymous first-party visitor sessions, keyed by the random `gw_vid` cookie.
 * Written only by the server (`/api/track` and `/api/leads` via Local API) — never from the
 * public REST API — and readable only by admins. No names, phones or emails are stored here;
 * a session is linked to a lead only when that visitor submits a form.
 */
export const VisitorSessions: CollectionConfig = {
  slug: 'visitor-sessions',
  labels: { singular: 'Visitor Session', plural: 'Visitor Sessions' },
  admin: {
    useAsTitle: 'visitorId',
    defaultColumns: ['engagement', 'visitorId', 'lastSeenAt', 'pageViewCount', 'city', 'landingPage', 'lead'],
    group: 'Analytics',
    description:
      'Anonymous visitor journeys captured automatically (admin-only). Shows pages viewed, approximate city, first-touch source, click telemetry and silently saved price-calculator / finish-finder drafts.',
    listSearchableFields: ['visitorId', 'landingPage', 'lastPage', 'city', 'utmSource', 'estimateSummary', 'quizSummary'],
  },
  access: {
    read: isAdmin,
    create: () => false,
    update: () => false,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'visitorId',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { readOnly: true, description: 'Random first-party browser ID from the gw_vid cookie (not a person).' },
    },
    {
      name: 'engagement',
      type: 'select',
      defaultValue: 'cold',
      index: true,
      options: [...VISITOR_ENGAGEMENT],
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Hot = started a calculator/finder draft or viewed 3+ pages; warm = 2 pages; lead = submitted a form.',
      },
    },
    {
      name: 'lead',
      type: 'relationship',
      relationTo: 'leads',
      index: true,
      admin: { position: 'sidebar', readOnly: true, description: 'Set automatically when this visitor submits an enquiry.' },
    },
    {
      name: 'firstSeenAt',
      type: 'date',
      required: true,
      index: true,
      admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'lastSeenAt',
      type: 'date',
      required: true,
      index: true,
      admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    },
    { name: 'pageViewCount', type: 'number', defaultValue: 0, admin: { readOnly: true } },
    { name: 'eventCount', type: 'number', defaultValue: 0, admin: { readOnly: true } },
    { name: 'landingPage', type: 'text', admin: { readOnly: true, description: 'First page path of the first visit.' } },
    { name: 'lastPage', type: 'text', admin: { readOnly: true } },
    { name: 'referrer', type: 'text', admin: { readOnly: true, description: 'External referrer on the first visit, if any.' } },
    {
      type: 'row',
      fields: [
        {
          name: 'city',
          type: 'text',
          admin: { readOnly: true, width: '34%', description: 'Approximate, from CDN geo headers when present.' },
        },
        { name: 'region', type: 'text', admin: { readOnly: true, width: '33%' } },
        { name: 'country', type: 'text', admin: { readOnly: true, width: '33%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'device', type: 'select', options: [...VISITOR_DEVICES], admin: { readOnly: true, width: '25%' } },
        { name: 'browser', type: 'text', admin: { readOnly: true, width: '25%' } },
        { name: 'os', type: 'text', admin: { readOnly: true, width: '25%' } },
        { name: 'language', type: 'text', admin: { readOnly: true, width: '25%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'timezone', type: 'text', admin: { readOnly: true, width: '33%' } },
        { name: 'screen', type: 'text', admin: { readOnly: true, width: '33%' } },
        { name: 'ipHash', type: 'text', admin: { readOnly: true, width: '34%', description: 'Salted SHA-256 prefix — raw IP is never stored.' } },
      ],
    },
    { name: 'userAgent', type: 'text', admin: { readOnly: true } },
    {
      type: 'row',
      fields: [
        { name: 'utmSource', type: 'text', admin: { readOnly: true, width: '33%' } },
        { name: 'utmMedium', type: 'text', admin: { readOnly: true, width: '33%' } },
        { name: 'utmCampaign', type: 'text', admin: { readOnly: true, width: '34%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'utmTerm', type: 'text', admin: { readOnly: true, width: '25%' } },
        { name: 'utmContent', type: 'text', admin: { readOnly: true, width: '25%' } },
        { name: 'gclid', type: 'text', admin: { readOnly: true, width: '25%' } },
        { name: 'fbclid', type: 'text', admin: { readOnly: true, width: '25%' } },
      ],
    },
    {
      name: 'estimateSummary',
      type: 'text',
      admin: { readOnly: true, description: 'Silently saved price-calculator draft — latest quantities and total.' },
    },
    {
      name: 'estimateDraft',
      type: 'json',
      admin: { readOnly: true, description: 'Full saved price-calculator state (restored automatically on return).' },
    },
    { name: 'estimateUpdatedAt', type: 'date', admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } } },
    {
      name: 'quizSummary',
      type: 'text',
      admin: { readOnly: true, description: 'Silently saved finish-finder progress or result.' },
    },
    {
      name: 'quizDraft',
      type: 'json',
      admin: { readOnly: true, description: 'Full saved finish-finder state (answers and style result).' },
    },
    { name: 'quizUpdatedAt', type: 'date', admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } } },
  ],
}
