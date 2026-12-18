import path from 'path'
import { fileURLToPath } from 'url'
import type { CollectionConfig } from 'payload'
import { isAdminOrEditor } from '../access'

const dirname = path.dirname(fileURLToPath(import.meta.url))

/** Private uploads such as CVs. Never publicly readable. */
export const PrivateFiles: CollectionConfig = {
  slug: 'private-files',
  admin: {
    group: 'HR',
    description: 'Confidential files (CVs, documents). Only admins and editors can read them.',
  },
  access: {
    read: isAdminOrEditor,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  upload: {
    staticDir: path.resolve(dirname, '../../private-files'),
    mimeTypes: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    adminThumbnail: undefined,
  },
  fields: [
    { name: 'label', type: 'text' },
    { name: 'originalName', type: 'text' },
  ],
}
