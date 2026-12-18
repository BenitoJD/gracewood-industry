import { revalidatePath } from 'next/cache'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'

function safeRevalidate() {
  try {
    revalidatePath('/', 'layout')
  } catch {
    // revalidatePath throws outside a request scope (e.g. seed scripts) — safe to ignore
  }
}

/**
 * Revalidate the whole frontend on content changes. ISR + full-layout invalidation keeps the
 * site simple and correct; refine to per-route invalidation if traffic grows.
 * Seed scripts call the Local API with `context: { disableRevalidate: true }`.
 */
export function revalidateAll(collection: string): {
  afterChange: CollectionAfterChangeHook[]
  afterDelete: CollectionAfterDeleteHook[]
} {
  const afterChange: CollectionAfterChangeHook = ({ doc, context }) => {
    if (context?.disableRevalidate) return doc
    if (doc && typeof doc.isActive === 'boolean' && doc.isActive === false) return doc
    safeRevalidate()
    return doc
  }

  const afterDelete: CollectionAfterDeleteHook = ({ doc, context }) => {
    if (context?.disableRevalidate) return doc
    safeRevalidate()
    return doc
  }

  void collection
  return { afterChange: [afterChange], afterDelete: [afterDelete] }
}

/** Same idea for globals (Site Settings, etc.). */
export function revalidateGlobalAll(): { afterChange: GlobalAfterChangeHook[] } {
  const afterChange: GlobalAfterChangeHook = ({ doc, context }) => {
    if (context?.disableRevalidate) return doc
    safeRevalidate()
    return doc
  }
  return { afterChange: [afterChange] }
}
