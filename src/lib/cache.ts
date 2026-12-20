import * as React from 'react'
import * as nextCache from 'next/cache'

type CacheFn = <T extends (...args: never[]) => unknown>(fn: T) => T

/**
 * Request-scoped memoisation via React.cache when available (Next.js server runtime).
 * Falls back to a passthrough in environments where React.cache isn't exported (e.g. Vitest / jsdom),
 * so the data layer can be unit- and integration-tested outside the Next server.
 */
const reactCache = (React as unknown as { cache?: CacheFn }).cache

type UnstableCache = (
  fn: (...args: never[]) => unknown,
  keyParts: string[],
  options: { tags: string[]; revalidate: number },
) => (...args: never[]) => unknown

const unstableCache = (nextCache as unknown as { unstable_cache?: UnstableCache }).unstable_cache
const isTest = Boolean(process.env.VITEST) || process.env.NODE_ENV === 'test'

/** Tag attached to every cached Payload read; invalidated by `src/lib/revalidate.ts`. */
export const CMS_CACHE_TAG = 'cms'

/** Safety TTL so missed invalidation hooks (or direct DB edits) self-heal within 30 minutes. */
const CMS_CACHE_SECONDS = 1800

/**
 * Every data-layer getter is wrapped in `cache(...)`:
 * 1. `unstable_cache` keeps payload reads in Next's cross-request data cache (tagged + short TTL),
 *    so repeat page views don't hit Payload/Postgres at all.
 * 2. `React.cache` on the outside still dedupes repeated getter calls within the same request.
 * Tests / non-Next runtimes fall back to request-local memoisation only.
 */
export const cache: CacheFn = ((fn) => {
  if (typeof reactCache !== 'function') return fn
  const memoized = reactCache(fn)
  if (isTest || typeof unstableCache !== 'function') return memoized
  try {
    const stable = unstableCache(fn as (...args: never[]) => unknown, [CMS_CACHE_TAG], {
      tags: [CMS_CACHE_TAG],
      revalidate: CMS_CACHE_SECONDS,
    }) as unknown as typeof fn
    const cached = reactCache(stable)
    // If a caller runs outside a Next request (CLI scripts, tests), fall back to the direct loader.
    return (async (...args: never[]) => {
      try {
        return await (cached as unknown as (...a: never[]) => Promise<unknown>)(...args)
      } catch {
        return await (memoized as unknown as (...a: never[]) => Promise<unknown>)(...args)
      }
    }) as unknown as typeof fn
  } catch {
    return memoized
  }
}) as CacheFn
