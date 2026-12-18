import type { Field } from 'payload'
import { slugify } from '../lib/format'

/** Unique URL slug with automatic generation from another field when left blank. */
export function slugField(sourceField = 'title'): Field {
  return {
    name: 'slug',
    type: 'text',
    required: true,
    unique: true,
    index: true,
    admin: {
      position: 'sidebar',
      description: 'Used in the page URL. Auto-generated from the title if left blank.',
    },
    hooks: {
      beforeValidate: [
        ({ value, data }) => {
          if (typeof value === 'string' && value.trim().length > 0) return slugify(value)
          const source = data?.[sourceField]
          if (typeof source === 'string' && source.trim().length > 0) return slugify(source)
          return value
        },
      ],
    },
  }
}
