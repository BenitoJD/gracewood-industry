import * as React from 'react'

type CacheFn = <T extends (...args: never[]) => unknown>(fn: T) => T

/**
 * Request-scoped memoisation via React.cache when available (Next.js server runtime).
 * Falls back to a passthrough in environments where React.cache isn't exported (e.g. Vitest / jsdom),
 * so the data layer can be unit- and integration-tested outside the Next server.
 */
const reactCache = (React as unknown as { cache?: CacheFn }).cache

export const cache: CacheFn = typeof reactCache === 'function' ? reactCache : (fn) => fn
