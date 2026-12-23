import type { CollectionConfig } from 'payload'
import { isAdminOrEditor } from '../access'

/**
 * Audit log for the daily content agent (see `src/agent/`).
 * Records are written by the agent through the Local API, never from the public REST API;
 * admins/editors can read them under Content → Agent Runs to see what ran, what it
 * published or saved as a draft and why a run failed. Posts live in Blog Posts with `aiGenerated = true`.
 */
export const AgentRuns: CollectionConfig = {
  slug: 'agent-runs',
  labels: { singular: 'Agent Run', plural: 'Agent Runs' },
  admin: {
    useAsTitle: 'topic',
    defaultColumns: ['status', 'topic', 'startedAt', 'finishedAt', 'post'],
    group: 'Content',
    description:
      'History of the twice-daily Nagercoil-focused CNC content agent. Published posts and drafts are in Blog Posts.',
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
    {
      name: 'slotKey',
      type: 'text',
      index: true,
      admin: {
        description: 'Scheduled slot occurrence this run belonged to (e.g. 2026-12-23:morning).',
      },
    },
    { name: 'post', type: 'relationship', relationTo: 'blog-posts' },
    { name: 'summary', type: 'textarea' },
    { name: 'error', type: 'textarea' },
  ],
}
