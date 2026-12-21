import type { CollectionConfig } from 'payload'
import { isAdminOrEditor } from '../access'

/**
 * Audit log for the daily content agent (see `src/agent/`).
 * Records are written by the agent through the Local API, never from the public REST API;
 * admins/editors can read them under Content → Agent Runs to see what ran, what it drafted
 * and why a run failed. Drafts themselves live in Blog Posts with `aiGenerated = true`.
 */
export const AgentRuns: CollectionConfig = {
  slug: 'agent-runs',
  labels: { singular: 'Agent Run', plural: 'Agent Runs' },
  admin: {
    useAsTitle: 'topic',
    defaultColumns: ['status', 'topic', 'startedAt', 'finishedAt', 'post'],
    group: 'Content',
    description: 'History of the daily CNC & panel job-work content agent. Drafts awaiting review are in Blog Posts.',
  },
  access: {
    read: isAdminOrEditor,
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  fields: [
    {
      name: 'status',
      type: 'select',
      required: true,
      index: true,
      options: [
        { label: 'Success', value: 'success' },
        { label: 'Failed', value: 'failed' },
        { label: 'Skipped', value: 'skipped' },
      ],
    },
    { name: 'startedAt', type: 'date', required: true },
    { name: 'finishedAt', type: 'date' },
    { name: 'topic', type: 'text' },
    { name: 'model', type: 'text' },
    { name: 'post', type: 'relationship', relationTo: 'blog-posts' },
    { name: 'summary', type: 'textarea' },
    { name: 'error', type: 'textarea' },
  ],
}
