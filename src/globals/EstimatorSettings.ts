import type { GlobalConfig } from 'payload'
import { anyone, isAdminOrEditor } from '../access'
import { revalidateGlobalAll } from '../lib/revalidate'

export const EstimatorSettings: GlobalConfig = {
  slug: 'estimator-settings',
  hooks: revalidateGlobalAll(),
  label: 'Estimator Settings',
  admin: {
    group: 'Settings',
    description: 'Sheet-count factors, pickup/delivery zone factors and WhatsApp quote template used by the job-work estimator.',
  },
  access: {
    read: anyone,
    update: isAdminOrEditor,
  },
  fields: [
    {
      name: 'bhkOptions',
      type: 'array',
      label: 'Sheet-count options',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'factor', type: 'number', required: true, admin: { description: 'Multiplier on the per-sheet package rate (e.g. 5, 10, 20, 40)' } },
      ],
      defaultValue: [
        { label: 'Up to 5 sheets', factor: 5 },
        { label: '6–10 sheets', factor: 10 },
        { label: '11–25 sheets', factor: 20 },
        { label: '25+ sheets', factor: 40 },
      ],
    },
    {
      name: 'cityOptions',
      type: 'array',
      label: 'Pickup / delivery zone factors',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'factor', type: 'number', required: true, admin: { description: 'Pickup / delivery logistics multiplier (e.g. 1.0 for Nagercoil factory pickup, 1.04 for Kanyakumari delivery)' } },
      ],
      defaultValue: [
        { name: 'Nagercoil', factor: 1 },
        { name: 'Kanyakumari', factor: 1.04 },
        { name: 'Tirunelveli', factor: 1.06 },
        { name: 'Thiruvananthapuram', factor: 1.1 },
      ],
    },
    {
      name: 'emi',
      type: 'group',
      label: 'EMI assumptions (legacy, not used in job-work estimator)',
      fields: [
        { name: 'downPaymentPercent', type: 'number', defaultValue: 20 },
        { name: 'annualInterestRate', type: 'number', defaultValue: 12, admin: { description: 'Percent per annum (reducing balance)' } },
        { name: 'tenureMonths', type: 'number', defaultValue: 36 },
      ],
    },
    {
      name: 'disclaimer',
      type: 'textarea',
      defaultValue:
        'Indicative estimate for machine work only, based on standard rates and assumed sheet counts. Customer-supplied boards; material supply, GST, packing, delivery and custom setup quoted separately. Final quote confirmed after cut-list review.',
    },
    {
      name: 'whatsappTemplate',
      type: 'textarea',
      defaultValue:
        'Hi Gracewood Industry, I built a job-work estimate: {tier} for {bhk} in {city}. Indicative total: {total}. Please confirm the quote.',
      admin: { description: 'Placeholders: {tier} {bhk} {city} {total}' },
    },
  ],
}
