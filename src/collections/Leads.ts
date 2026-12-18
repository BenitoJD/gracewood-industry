import type { CollectionConfig } from 'payload'
import { isAdmin, salesLeadAccess } from '../access'

export const LEAD_STAGES = [
  { label: 'New', value: 'new' },
  { label: 'Contacted', value: 'contacted' },
  { label: 'Qualified', value: 'qualified' },
  { label: 'Consultation scheduled', value: 'consultation_scheduled' },
  { label: 'Proposal sent', value: 'proposal_sent' },
  { label: 'Won', value: 'won' },
  { label: 'Lost', value: 'lost' },
  { label: 'Junk', value: 'junk' },
  { label: 'Merged', value: 'merged' },
] as const

export const LEAD_SOURCES = [
  { label: 'Free Estimate', value: 'free_estimate' },
  { label: 'Callback request', value: 'callback' },
  { label: 'Contact form', value: 'contact' },
  { label: 'Package enquiry', value: 'package_enquiry' },
  { label: 'Product enquiry', value: 'product_enquiry' },
  { label: 'Project enquiry', value: 'project_enquiry' },
  { label: 'Instant estimate', value: 'estimate' },
  { label: 'Style quiz', value: 'style_quiz' },
  { label: 'Phone call', value: 'phone' },
  { label: 'WhatsApp', value: 'whatsapp' },
  { label: 'Walk-in', value: 'walkin' },
  { label: 'Careers', value: 'careers' },
  { label: 'Other', value: 'other' },
] as const

export const Leads: CollectionConfig = {
  slug: 'leads',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'phone', 'city', 'source', 'stage', 'priority', 'assignedTo', 'createdAt'],
    group: 'CRM',
    description: 'Every enquiry from the website. Leads are created by the website forms (not manually).',
    listSearchableFields: ['name', 'phone', 'email', 'city', 'message'],
  },
  access: {
    create: () => false,
    read: salesLeadAccess,
    update: salesLeadAccess,
    delete: isAdmin,
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, admin: { width: '50%' } },
        { name: 'phone', type: 'text', required: true, admin: { width: '25%' } },
        { name: 'email', type: 'email', admin: { width: '25%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'city', type: 'text', admin: { width: '30%' } },
        {
          name: 'projectType',
          type: 'select',
          options: [
            { label: 'Apartment', value: 'apartment' },
            { label: 'Villa', value: 'villa' },
            { label: 'Independent house', value: 'independent-house' },
            { label: 'Commercial', value: 'commercial' },
            { label: 'Other', value: 'other' },
          ],
          admin: { width: '20%' },
        },
        {
          name: 'bhk',
          type: 'select',
          options: ['1BHK', '2BHK', '3BHK', '4BHK', 'Villa'].map((v) => ({ label: v, value: v })),
          admin: { width: '15%' },
        },
        {
          name: 'budget',
          type: 'select',
          options: [
            { label: 'Under ₹5 Lac', value: 'under-5l' },
            { label: '₹5–10 Lac', value: '5-10l' },
            { label: '₹10–15 Lac', value: '10-15l' },
            { label: '₹15–25 Lac', value: '15-25l' },
            { label: '₹25 Lac+', value: '25l-plus' },
            { label: 'Not sure yet', value: 'not-sure' },
          ],
          admin: { width: '20%' },
        },
        {
          name: 'timeline',
          type: 'select',
          options: [
            { label: 'Immediately', value: 'immediate' },
            { label: '1–3 months', value: '1-3-months' },
            { label: '3–6 months', value: '3-6-months' },
            { label: '6+ months', value: '6-plus-months' },
            { label: 'Not sure yet', value: 'not-sure' },
          ],
          admin: { width: '15%' },
        },
      ],
    },
    { name: 'message', type: 'textarea' },
    {
      type: 'row',
      fields: [
        { name: 'packageInterest', type: 'relationship', relationTo: 'packages', admin: { width: '50%' } },
        { name: 'interestLabel', type: 'text', admin: { width: '50%', description: 'Free-text context, e.g. product or project name.' } },
      ],
    },
    {
      name: 'estimateSnapshot',
      type: 'json',
      admin: { description: 'What the visitor built in the estimator / quiz, if any.' },
    },
    {
      name: 'source',
      type: 'select',
      required: true,
      defaultValue: 'contact',
      options: [...LEAD_SOURCES],
      admin: { position: 'sidebar' },
    },
    {
      name: 'stage',
      type: 'select',
      required: true,
      defaultValue: 'new',
      options: [...LEAD_STAGES],
      admin: { position: 'sidebar' },
    },
    {
      name: 'priority',
      type: 'select',
      defaultValue: 'normal',
      options: [
        { label: 'Low', value: 'low' },
        { label: 'Normal', value: 'normal' },
        { label: 'High', value: 'high' },
        { label: 'Urgent', value: 'urgent' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'tags',
      type: 'select',
      hasMany: true,
      options: ['hot', 'warm', 'cold', 'referral', 'ads', 'organic', 'callback', 'estimate', 'package', 'product', 'project', 'walkin'].map((v) => ({
        label: v[0].toUpperCase() + v.slice(1),
        value: v,
      })),
      admin: { position: 'sidebar' },
    },
    { name: 'assignedTo', type: 'relationship', relationTo: 'users', admin: { position: 'sidebar' } },
    { name: 'nextFollowUpAt', type: 'date', admin: { position: 'sidebar' } },
    { name: 'lastActivityAt', type: 'date', admin: { position: 'sidebar', readOnly: true } },
    { name: 'value', type: 'number', admin: { position: 'sidebar', description: 'Deal value in ₹ (optional).' } },
    { name: 'lostReason', type: 'text', admin: { position: 'sidebar', condition: (data) => data?.stage === 'lost' } },
    { name: 'duplicateOf', type: 'relationship', relationTo: 'leads', admin: { position: 'sidebar' } },
    // --- attribution (read-only in admin) ---
    {
      name: 'attribution',
      type: 'group',
      label: 'Attribution & consent',
      admin: { description: 'Captured automatically when the lead was submitted.' },
      fields: [
        { name: 'pageUrl', type: 'text' },
        { name: 'referrer', type: 'text' },
        {
          type: 'row',
          fields: [
            { name: 'utmSource', type: 'text', admin: { width: '33%' } },
            { name: 'utmMedium', type: 'text', admin: { width: '33%' } },
            { name: 'utmCampaign', type: 'text', admin: { width: '34%' } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'gclid', type: 'text', admin: { width: '50%' } },
            { name: 'fbclid', type: 'text', admin: { width: '50%' } },
          ],
        },
        { name: 'consentVersion', type: 'text' },
        { name: 'consentAt', type: 'date' },
        { name: 'ipHash', type: 'text' },
        {
          name: 'spamStatus',
          type: 'select',
          defaultValue: 'clean',
          options: [
            { label: 'Clean', value: 'clean' },
            { label: 'Suspect', value: 'suspect' },
            { label: 'Spam', value: 'spam' },
          ],
        },
      ],
    },
  ],
}
