import { revalidatePath, revalidateTag } from 'next/cache'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'
import { CMS_CACHE_TAG } from './cache'

/** Ask the in-container HTML cache proxy to drop cached pages (no-op outside production). */
export function purgeHtmlCache(): Promise<void> {
  const url = process.env.GW_HTML_CACHE_PURGE_URL
  if (!url) return Promise.resolve()
  return fetch(url, { method: 'POST', signal: AbortSignal.timeout(800) })
    .then(() => undefined)
    .catch(() => undefined)
}

function safeRevalidate() {
  try {
    // { expire: 0 } = the next request revalidates immediately instead of serving stale content.
    revalidateTag(CMS_CACHE_TAG, { expire: 0 })
  } catch {
    // revalidateTag throws outside a request scope (e.g. seed scripts): safe to ignore
  }
  try {
    revalidatePath('/', 'layout')
  } catch {
    // revalidatePath throws outside a request scope (e.g. seed scripts): safe to ignore
  }
  void purgeHtmlCache()
}

/**
 * Revalidate the cached data layer + frontend on content changes. The CMS data cache uses the
 * `cms` tag; full-layout path invalidation keeps the site simple and correct.
 * Seed scripts call the Local API with `context: { disableRevalidate: true }`.
 */
export function revalidateAll(collection: string): {
  afterChange: CollectionAfterChangeHook[]
  afterDelete: CollectionAfterDeleteHook[]
} {
  const afterChange: CollectionAfterChangeHook = ({ doc, context }) => {
    if (context?.disableRevalidate) return doc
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
