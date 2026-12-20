import type { GlobalConfig } from 'payload'
import { anyone, isAdminOrEditor } from '../access'
import { revalidateGlobalAll } from '../lib/revalidate'

export const EstimatorSettings: GlobalConfig = {
  slug: 'estimator-settings',
  hooks: revalidateGlobalAll(),
  label: 'Estimator Settings',
  admin: {
    group: 'Settings',
    description: 'Rate factors and EMI assumptions used by the Instant Estimate & Build-My-Package tool.',
  },
  access: {
    read: anyone,
    update: isAdminOrEditor,
  },
  fields: [
    {
      name: 'bhkOptions',
      type: 'array',
      label: 'Home size options',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'factor', type: 'number', required: true, admin: { description: 'Multiplier on the package offer price (e.g. 1, 1.35, 1.75)' } },
      ],
      defaultValue: [
        { label: '2BHK', factor: 1 },
        { label: '3BHK', factor: 1.35 },
        { label: '4BHK', factor: 1.75 },
        { label: 'Villa / Independent house', factor: 2.2 },
      ],
    },
    {
      name: 'cityOptions',
      type: 'array',
      label: 'City cost factors',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'factor', type: 'number', required: true, admin: { description: 'Cost-of-living / logistics multiplier (e.g. 1.0, 1.05)' } },
      ],
      defaultValue: [
        { name: 'Nagercoil', factor: 1 },
        { name: 'Kanyakumari', factor: 1.02 },
        { name: 'Tirunelveli', factor: 1.05 },
        { name: 'Thiruvananthapuram', factor: 1.12 },
      ],
    },
    {
      name: 'emi',
      type: 'group',
      label: 'EMI assumptions',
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
        'Indicative estimate only. Final price depends on site measurement, material selection and actual scope. GST and statutory charges extra where applicable.',
    },
    {
      name: 'whatsappTemplate',
      type: 'textarea',
      defaultValue:
        'Hi Gracewood Industry, I built an estimate on your website: {tier} for a {bhk} home in {city}. Estimated total: {total}. Please share the exact quote.',
      admin: { description: 'Placeholders: {tier} {bhk} {city} {total}' },
    },
  ],
}
