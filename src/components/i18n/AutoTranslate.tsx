'use client'

import { useEffect } from 'react'
import { useLocale } from '@/i18n/LocaleProvider'

/**
 * Automatic DOM translator for the public website.
 *
 * English content is the source of truth. When the active locale is `ta` or `hi`,
 * this component collects visible text and a small set of human-facing attributes,
 * resolves translations from (in order):
 *   1. the in-memory cache (bundled dictionary + localStorage + previous API replies)
 *   2. the bundled dictionary at `/i18n/${locale}.json`
 *   3. the batched `/api/translate` endpoint
 *
 * It only ever writes `Text.nodeValue` and the `placeholder`, `aria-label`, `title`
 * and `alt` attributes (plus `document.title` / meta description). It never touches
 * input values, React props or event handlers, and it disconnects its MutationObserver
 * while applying translations so it cannot loop on its own writes.
 */

type TargetLocale = 'ta' | 'hi'

interface NodeValueState {
  /** Original source string (including any leading/trailing whitespace). */
  source: string
  /** Last value written to the DOM for this node/attribute. */
  applied: string
}

interface ValueDecision {
  /** New DOM value to write, when it differs from the current raw value. */
  write?: string
  /** Updated source/applied bookkeeping to store after writing. */
  state?: NodeValueState
  /** Clear any previous bookkeeping when the DOM value changed underneath us. */
  clearState?: boolean
  /** Source key that still needs an API translation. */
  missingKey?: string
}

interface NormalizedText {
  key: string
  leading: string
  trailing: string
}

type DictionaryStatus = 'idle' | 'loading' | 'done'

interface DictionaryEntry {
  status: DictionaryStatus
  promise: Promise<void> | null
}

const TARGET_LOCALES: readonly TargetLocale[] = ['ta', 'hi']
const TARGET_ATTRS = ['placeholder', 'aria-label', 'title', 'alt'] as const
type TranslatableAttr = (typeof TARGET_ATTRS)[number]
const ATTR_SELECTOR = '[placeholder],[aria-label],[title],[alt]'

const LS_CACHE_PREFIX = 'gw_i18n_cache_'
const DICTIONARY_BASE = '/i18n/'
const TRANSLATE_ENDPOINT = '/api/translate'

const MUTATION_DEBOUNCE_MS = 120
const UPDATE_DEBOUNCE_MS = 60
const FLUSH_DEBOUNCE_MS = 40
const PERSIST_DEBOUNCE_MS = 400
const RETRY_COOLDOWN_MS = 30_000
const API_TIMEOUT_MS = 20_000
const DICTIONARY_TIMEOUT_MS = 10_000

// Keep well inside the API route limits (80 texts / 15,000 chars per request).
const MAX_BATCH_ITEMS = 40
const MAX_BATCH_CHARS = 3000
const MAX_KEY_LENGTH = 4000
const MAX_CACHE_ENTRIES = 8000

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg'
const TEXT_EXCLUDED_TAGS = new Set([
  'script',
  'style',
  'noscript',
  'code',
  'pre',
  'textarea',
  'svg',
  'template',
  'math',
])
// Textareas are excluded from text content (it is user input) but their `placeholder`
// (and aria-label/title) should still be translated.
const ATTR_EXCLUDED_TAGS = new Set([
  'script',
  'style',
  'noscript',
  'code',
  'pre',
  'svg',
  'template',
  'math',
])

const MUTATION_OPTIONS: MutationObserverInit = {
  childList: true,
  subtree: true,
  characterData: true,
  attributes: true,
  attributeFilter: ['placeholder', 'aria-label', 'title', 'alt'],
}

// ---------------------------------------------------------------------------
// Module-level caches and request queue (shared by every mounted instance)
// ---------------------------------------------------------------------------

const memoryCache: Record<TargetLocale, Map<string, string>> = {
  ta: new Map<string, string>(),
  hi: new Map<string, string>(),
}

const localStorageLoaded: Record<TargetLocale, boolean> = {
  ta: false,
  hi: false,
}

const dictionaryState: Record<TargetLocale, DictionaryEntry> = {
  ta: { status: 'idle', promise: null },
  hi: { status: 'idle', promise: null },
}

const queuedKeys: Record<TargetLocale, Set<string>> = {
  ta: new Set<string>(),
  hi: new Set<string>(),
}

const inFlightKeys: Record<TargetLocale, Set<string>> = {
  ta: new Set<string>(),
  hi: new Set<string>(),
}

const permanentlyMissingKeys: Record<TargetLocale, Set<string>> = {
  ta: new Set<string>(),
  hi: new Set<string>(),
}

const failedAt: Record<TargetLocale, Map<string, number>> = {
  ta: new Map<string, number>(),
  hi: new Map<string, number>(),
}

const persistTimers: Record<TargetLocale, ReturnType<typeof setTimeout> | null> = {
  ta: null,
  hi: null,
}

const retryTimers: Record<TargetLocale, ReturnType<typeof setTimeout> | null> = {
  ta: null,
  hi: null,
}

const listeners = new Set<() => void>()
let flushTimer: ReturnType<typeof setTimeout> | null = null

// ---------------------------------------------------------------------------
// Pure helpers: normalization, filtering and DOM exclusion
// ---------------------------------------------------------------------------

function normalizeKey(raw: string): string {
  const trimmed = raw.trim()
  return trimmed ? trimmed.replace(/\s+/g, ' ') : ''
}

function normalizeTranslation(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed ? trimmed : null
}

function normalizeText(raw: string): NormalizedText | null {
  if (!raw) return null
  const trimmed = raw.trim()
  if (!trimmed) return null

  const leadingLength = raw.length - raw.trimStart().length
  const trailingLength = raw.length - raw.trimEnd().length
  const leading = leadingLength > 0 ? raw.slice(0, leadingLength) : ''
  const trailing = trailingLength > 0 ? raw.slice(raw.length - trailingLength) : ''
  const core = raw.slice(leadingLength, raw.length - trailingLength)
  const key = core.replace(/\s+/g, ' ').trim()
  if (!key) return null
  return { key, leading, trailing }
}

const URL_ONLY_RE = /^(?:https?:\/\/|www\.|mailto:|tel:)\S+$/i
const EMAIL_ONLY_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const ROOT_PATH_RE = /^(?:\/|\.\.?\/)[^\s]*$/
const HASHTAG_ONLY_RE = /^#\S+$/
const HANDLE_ONLY_RE = /^@\S+$/
const LONG_TOKEN_RE = /^[A-Za-z0-9+/=_-]{32,}$/
const FILE_OR_DOMAIN_RE =
  /^[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.(?:com|in|org|net|io|co|ai|app|dev|edu|gov|info|biz|me|xyz|uk|us|ca|au|de|fr|jp|cn|ru|br|za|ae|sg|lk|html?|php|js|ts|tsx|jsx|css|json|xml|txt|pdf|png|jpe?g|webp|gif|svg|mp4|webm|mov|woff2?)$/i
const INLINE_CODE_RE = /=>|<\/?[a-z][^>]*>|function\s*\(|\b(?:const|let|var)\s+[A-Za-z_$][\w$]*\s*=/
const SINGLE_TOKEN_CODE_RE = /[_\\{}<>;=`|~^]/

/**
 * Decide whether a source string is worth sending to the translation API.
 * Strings with no letters (prices, phone numbers, symbols), URLs, e-mails,
 * paths, handles and long code-like tokens are skipped. Brand-only strings like
 * "Gracewood" are deliberately kept so the dictionary/LLM can decide their form.
 */
function isTranslatableKey(key: string): boolean {
  if (!key || key.length > MAX_KEY_LENGTH) return false
  if (!/\p{L}/u.test(key)) return false
  if (URL_ONLY_RE.test(key) || EMAIL_ONLY_RE.test(key) || ROOT_PATH_RE.test(key)) return false
  if (HASHTAG_ONLY_RE.test(key) || HANDLE_ONLY_RE.test(key)) return false
  if (LONG_TOKEN_RE.test(key)) return false

  if (/\s/.test(key)) {
    if (INLINE_CODE_RE.test(key)) return false
    if (key.length > 240 && /https?:\/\//i.test(key)) return false
    return true
  }

  if (key.length > 64) return false
  if (SINGLE_TOKEN_CODE_RE.test(key)) return false
  if (FILE_OR_DOMAIN_RE.test(key)) return false
  return true
}

function isOwnExcluded(el: Element, kind: 'text' | 'attr'): boolean {
  const tag = (el.localName || el.tagName || '').toLowerCase()
  if ((kind === 'text' ? TEXT_EXCLUDED_TAGS : ATTR_EXCLUDED_TAGS).has(tag)) return true
  if (el.namespaceURI === SVG_NAMESPACE) return true
  if (el.hasAttribute('data-no-translate')) return true
  if (el.classList.contains('notranslate')) return true
  if (el.getAttribute('translate')?.toLowerCase() === 'no') return true
  const contentEditable = el.getAttribute('contenteditable')
  if (contentEditable !== null && contentEditable.toLowerCase() !== 'false') return true
  return false
}

/** Memoized ancestor-aware exclusion check, so each element is only inspected once per scan. */
function isExcluded(el: Element, cache: WeakMap<Element, boolean>, kind: 'text' | 'attr'): boolean {
  const cached = cache.get(el)
  if (cached !== undefined) return cached

  const chain: Element[] = []
  let current: Element | null = el
  let excluded = false

  while (current) {
    const known = cache.get(current)
    if (known !== undefined) {
      excluded = known
      break
    }
    chain.push(current)
    if (isOwnExcluded(current, kind)) {
      excluded = true
      break
    }
    if (current === document.documentElement) break
    current = current.parentElement
  }

  for (const element of chain) cache.set(element, excluded)
  return excluded
}

/**
 * Core translation decision for a single text value (text node, attribute, title, meta).
 * Looks up the cache first so anything present in a dictionary or earlier API reply is
 * applied even if the heuristic filter would otherwise skip the string.
 */
function evaluateValue(
  raw: string,
  prev: NodeValueState | undefined,
  cache: Map<string, string>,
): ValueDecision {
  let sourceRaw = raw
  if (prev && raw === prev.applied) sourceRaw = prev.source

  const normalized = normalizeText(sourceRaw)
  if (!normalized) {
    return prev && raw !== prev.applied ? { clearState: true } : {}
  }

  const { key, leading, trailing } = normalized
  const translation = cache.get(key)

  if (translation !== undefined) {
    const desired = translation === key ? sourceRaw : leading + translation + trailing
    return {
      state: { source: sourceRaw, applied: desired },
      write: desired !== raw ? desired : undefined,
    }
  }

  if (prev && raw === prev.applied && raw !== prev.source) {
    // Defensive: the cache no longer has a translation we previously applied.
    return {
      write: prev.source,
      clearState: true,
      missingKey: isTranslatableKey(key) ? key : undefined,
    }
  }

  return {
    clearState: prev !== undefined && raw !== prev.applied,
    missingKey: isTranslatableKey(key) ? key : undefined,
  }
}

// ---------------------------------------------------------------------------
// localStorage persistence
// ---------------------------------------------------------------------------

function persistCache(locale: TargetLocale): void {
  if (typeof window === 'undefined') return
  try {
    const map = memoryCache[locale]
    if (map.size === 0) return
    const entries = Array.from(map.entries())
    const start = Math.max(0, entries.length - MAX_CACHE_ENTRIES)
    const object: Record<string, string> = {}
    for (let index = start; index < entries.length; index++) {
      const [source, target] = entries[index]
      if (source && target) object[source] = target
    }
    window.localStorage.setItem(`${LS_CACHE_PREFIX}${locale}`, JSON.stringify(object))
  } catch {
    // Storage may be unavailable or full (private mode, quota); the memory cache still works.
  }
}

function schedulePersist(locale: TargetLocale): void {
  if (typeof window === 'undefined') return
  if (persistTimers[locale] !== null) return
  persistTimers[locale] = setTimeout(() => {
    persistTimers[locale] = null
    persistCache(locale)
  }, PERSIST_DEBOUNCE_MS)
}

function loadLocalStorageCache(locale: TargetLocale): void {
  if (localStorageLoaded[locale]) return
  localStorageLoaded[locale] = true
  if (typeof window === 'undefined') return

  try {
    const raw = window.localStorage.getItem(`${LS_CACHE_PREFIX}${locale}`)
    if (!raw) return
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return

    const map = memoryCache[locale]
    for (const [source, target] of Object.entries(parsed as Record<string, unknown>)) {
      const key = normalizeKey(source)
      const value = normalizeTranslation(target)
      if (!key || !value) continue
      if (!map.has(key)) map.set(key, value)
    }
  } catch {
    // Ignore corrupt or inaccessible storage.
  }
}

// ---------------------------------------------------------------------------
// Bundled dictionary loading (once per locale)
// ---------------------------------------------------------------------------

function ensureDictionary(locale: TargetLocale): Promise<void> {
  const state = dictionaryState[locale]
  if (state.status === 'done') return Promise.resolve()
  if (state.promise) return state.promise

  state.status = 'loading'
  const promise = (async () => {
    let timeout: ReturnType<typeof setTimeout> | null = null
    try {
      const controller = new AbortController()
      timeout = setTimeout(() => controller.abort(), DICTIONARY_TIMEOUT_MS)
      const response = await fetch(`${DICTIONARY_BASE}${locale}.json`, {
        cache: 'force-cache',
        signal: controller.signal,
      })
      if (response.ok) {
        const parsed: unknown = await response.json()
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          const map = memoryCache[locale]
          let added = false
          for (const [source, target] of Object.entries(parsed as Record<string, unknown>)) {
            const key = normalizeKey(source)
            const value = normalizeTranslation(target)
            if (!key || !value) continue
            // Dictionary entries are authoritative over any older localStorage value.
            if (map.get(key) !== value) {
              map.set(key, value)
              added = true
            }
          }
          if (added) schedulePersist(locale)
        }
      }
    } catch {
      // Missing/malformed dictionary or aborted request: fall back to localStorage + API.
    } finally {
      if (timeout !== null) clearTimeout(timeout)
      state.status = 'done'
      state.promise = null
      notifyListeners()
    }
  })()

  state.promise = promise
  return promise
}

// ---------------------------------------------------------------------------
// Listener fan-out, batching and API requests
// ---------------------------------------------------------------------------

function notifyListeners(): void {
  for (const listener of Array.from(listeners)) {
    try {
      listener()
    } catch {
      // A misbehaving listener must not prevent other instances from updating.
    }
  }
}

function scheduleRetry(locale: TargetLocale): void {
  if (retryTimers[locale] !== null) return

  const tick = () => {
    retryTimers[locale] = null
    notifyListeners()

    // If some keys are still inside their cooldown, wake up again when the earliest expires.
    const now = Date.now()
    let nextDelay: number | null = null
    for (const retryAt of failedAt[locale].values()) {
      if (retryAt > now) {
        const delta = retryAt - now
        if (nextDelay === null || delta < nextDelay) nextDelay = delta
      }
    }
    if (nextDelay !== null) {
      retryTimers[locale] = setTimeout(tick, nextDelay + 150)
    }
  }

  retryTimers[locale] = setTimeout(tick, RETRY_COOLDOWN_MS + 150)
}

function scheduleFlush(): void {
  if (flushTimer !== null) return
  flushTimer = setTimeout(() => {
    flushTimer = null
    flushQueue()
  }, FLUSH_DEBOUNCE_MS)
}

function enqueueMissing(locale: TargetLocale, keys: Iterable<string>): void {
  const now = Date.now()
  const queue = queuedKeys[locale]
  const cache = memoryCache[locale]
  const inFlight = inFlightKeys[locale]
  const permanent = permanentlyMissingKeys[locale]
  const failed = failedAt[locale]
  let added = false

  for (const key of keys) {
    if (cache.has(key) || inFlight.has(key) || queue.has(key) || permanent.has(key)) continue
    const retryAt = failed.get(key)
    if (retryAt !== undefined) {
      if (retryAt > now) continue
      failed.delete(key)
    }
    queue.add(key)
    added = true
  }

  if (added) scheduleFlush()
}

function chunkTexts(keys: string[]): string[][] {
  const chunks: string[][] = []
  let current: string[] = []
  let chars = 0

  for (const key of keys) {
    if (
      current.length > 0 &&
      (current.length >= MAX_BATCH_ITEMS || chars + key.length > MAX_BATCH_CHARS)
    ) {
      chunks.push(current)
      current = []
      chars = 0
    }
    current.push(key)
    chars += key.length
  }
  if (current.length > 0) chunks.push(current)
  return chunks
}

function flushQueue(): void {
  const now = Date.now()

  for (const locale of TARGET_LOCALES) {
    const queue = queuedKeys[locale]
    if (queue.size === 0) continue

    const cache = memoryCache[locale]
    const inFlight = inFlightKeys[locale]
    const permanent = permanentlyMissingKeys[locale]
    const failed = failedAt[locale]
    const keys: string[] = []

    for (const key of queue) {
      if (cache.has(key) || inFlight.has(key) || permanent.has(key)) continue
      const retryAt = failed.get(key)
      if (retryAt !== undefined) {
        if (retryAt > now) continue
        failed.delete(key)
      }
      keys.push(key)
    }
    queue.clear()

    if (keys.length === 0) continue
    for (const key of keys) inFlight.add(key)
    void runTranslationChunks(locale, chunkTexts(keys))
  }
}

async function runTranslationChunks(locale: TargetLocale, chunks: string[][]): Promise<void> {
  let nextIndex = 0
  const workerCount = Math.min(2, chunks.length)

  const workers: Promise<void>[] = []
  for (let worker = 0; worker < workerCount; worker++) {
    workers.push(
      (async () => {
        while (nextIndex < chunks.length) {
          const chunk = chunks[nextIndex]
          nextIndex += 1
          await translateChunk(locale, chunk)
        }
      })(),
    )
  }
  await Promise.all(workers)
}

async function translateChunk(locale: TargetLocale, keys: string[]): Promise<void> {
  let timeout: ReturnType<typeof setTimeout> | null = null
  const inFlight = inFlightKeys[locale]

  try {
    const controller = new AbortController()
    timeout = setTimeout(() => controller.abort(), API_TIMEOUT_MS)
    const response = await fetch(TRANSLATE_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ locale, texts: keys }),
      signal: controller.signal,
    })
    if (!response.ok) throw new Error(`Translate API responded with ${response.status}`)

    const payload: unknown = await response.json()
    const translations =
      payload && typeof payload === 'object' && 'translations' in payload
        ? (payload as { translations?: unknown }).translations
        : null
    if (!translations || typeof translations !== 'object' || Array.isArray(translations)) {
      throw new Error('Invalid translate API response')
    }

    const map = memoryCache[locale]
    let updated = false
    for (const [source, target] of Object.entries(translations as Record<string, unknown>)) {
      const key = normalizeKey(source)
      const value = normalizeTranslation(target)
      if (!key || !value) continue
      if (!map.has(key)) {
        map.set(key, value)
        updated = true
      }
    }

    // If the API returned a valid response but omitted a requested key, don't keep asking.
    for (const key of keys) {
      if (!map.has(key)) permanentlyMissingKeys[locale].add(key)
    }

    if (updated) {
      schedulePersist(locale)
      notifyListeners()
    }
  } catch {
    const retryAt = Date.now() + RETRY_COOLDOWN_MS
    const failed = failedAt[locale]
    for (const key of keys) failed.set(key, retryAt)
    scheduleRetry(locale)
  } finally {
    if (timeout !== null) clearTimeout(timeout)
    for (const key of keys) inFlight.delete(key)
  }
}

// ---------------------------------------------------------------------------
// React component
// ---------------------------------------------------------------------------

export interface AutoTranslateProps {
  /** Disable translation and restore original English content. */
  noTranslate?: boolean
  /** Alias for `noTranslate`. */
  disabled?: boolean
}

function isTargetLocale(value: unknown): value is TargetLocale {
  return value === 'ta' || value === 'hi'
}

export function AutoTranslate(props: AutoTranslateProps = {}): null {
  const { locale } = useLocale()
  const disabled = props.noTranslate === true || props.disabled === true

  useEffect(() => {
    if (disabled || !isTargetLocale(locale)) return
    if (typeof window === 'undefined' || typeof document === 'undefined' || !document.body) return

    const targetLocale: TargetLocale = locale
    const cache = memoryCache[targetLocale]
    const textState = new WeakMap<Text, NodeValueState>()
    const attrState = new WeakMap<Element, Map<TranslatableAttr, NodeValueState>>()

    let disposed = false
    let observer: MutationObserver | null = null
    let scanTimer: ReturnType<typeof setTimeout> | null = null
    let titleState: NodeValueState | null = null
    let metaState: NodeValueState | null = null

    function scheduleScan(delay: number): void {
      if (disposed) return
      if (scanTimer !== null) clearTimeout(scanTimer)
      scanTimer = setTimeout(() => {
        scanTimer = null
        scanNow()
      }, delay)
    }

    function restoreAll(): void {
      const body = document.body
      if (body) {
        const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT)
        let node = walker.nextNode() as Text | null
        while (node) {
          const prev = textState.get(node)
          if (prev) {
            if (node.nodeValue === prev.applied && prev.applied !== prev.source) {
              node.nodeValue = prev.source
            }
            textState.delete(node)
          }
          node = walker.nextNode() as Text | null
        }

        const attrElements = body.querySelectorAll(ATTR_SELECTOR)
        for (let index = 0; index < attrElements.length; index++) {
          const el = attrElements[index]
          const prevMap = attrState.get(el)
          if (!prevMap) continue
          prevMap.forEach((prev, attr) => {
            if (el.getAttribute(attr) === prev.applied && prev.applied !== prev.source) {
              el.setAttribute(attr, prev.source)
            }
          })
          attrState.delete(el)
        }
      }

      if (titleState) {
        if (document.title === titleState.applied && titleState.applied !== titleState.source) {
          document.title = titleState.source
        }
        titleState = null
      }

      if (metaState) {
        const meta = document.querySelector('meta[name="description"]')
        if (
          meta &&
          meta.getAttribute('content') === metaState.applied &&
          metaState.applied !== metaState.source
        ) {
          meta.setAttribute('content', metaState.source)
        }
        metaState = null
      }
    }

    function scanNow(): void {
      if (disposed) return
      const body = document.body
      if (!body) return

      if (observer) observer.disconnect()

      try {
        const missing = new Set<string>()
        const textExclusionCache = new WeakMap<Element, boolean>()
        const attrExclusionCache = new WeakMap<Element, boolean>()

        // 1. Text nodes — one TreeWalker pass.
        const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT)
        let node = walker.nextNode() as Text | null
        while (node) {
          const parent = node.parentElement
          if (parent && !isExcluded(parent, textExclusionCache, 'text')) {
            const raw = node.nodeValue ?? ''
            if (raw) {
              const prev = textState.get(node)
              const decision = evaluateValue(raw, prev, cache)
              if (decision.write !== undefined && decision.write !== raw) {
                node.nodeValue = decision.write
              }
              if (decision.state) {
                textState.set(node, decision.state)
              } else if (decision.clearState) {
                textState.delete(node)
              }
              if (decision.missingKey) missing.add(decision.missingKey)
            }
          }
          node = walker.nextNode() as Text | null
        }

        // 2. Human-facing attributes.
        const attrElements = body.querySelectorAll(ATTR_SELECTOR)
        for (let index = 0; index < attrElements.length; index++) {
          const el = attrElements[index]
          if (isExcluded(el, attrExclusionCache, 'attr')) continue
          for (const attr of TARGET_ATTRS) {
            if (!el.hasAttribute(attr)) continue
            const current = el.getAttribute(attr)
            if (current === null) continue
            const prevMap = attrState.get(el)
            const prev = prevMap?.get(attr)
            const decision = evaluateValue(current, prev, cache)

            if (decision.write !== undefined && decision.write !== current) {
              el.setAttribute(attr, decision.write)
            }
            if (decision.state) {
              let map = prevMap
              if (!map) {
                map = new Map<TranslatableAttr, NodeValueState>()
                attrState.set(el, map)
              }
              map.set(attr, decision.state)
            } else if (decision.clearState && prevMap) {
              prevMap.delete(attr)
              if (prevMap.size === 0) attrState.delete(el)
            }
            if (decision.missingKey) missing.add(decision.missingKey)
          }
        }

        // 3 & 4. Title + meta description. When the server already rendered localized metadata
        // (see buildLocalizedMetadata), leave it alone so Tamil/Hindi titles are never re-translated.
        const metaLocalized = document.documentElement.getAttribute('data-gw-meta-localized') === targetLocale
        if (!metaLocalized) {
          const currentTitle = document.title
          const titleDecision = evaluateValue(currentTitle, titleState ?? undefined, cache)
          if (titleDecision.write !== undefined && titleDecision.write !== currentTitle) {
            document.title = titleDecision.write
          }
          if (titleDecision.state) {
            titleState = titleDecision.state
          } else if (titleDecision.clearState) {
            titleState = null
          }
          if (titleDecision.missingKey) missing.add(titleDecision.missingKey)

          const meta = document.querySelector('meta[name="description"]')
          if (meta && !isExcluded(meta, attrExclusionCache, 'attr')) {
            const current = meta.getAttribute('content')
            if (current === null || current === '') {
              metaState = null
            } else {
              const metaDecision = evaluateValue(current, metaState ?? undefined, cache)
              if (metaDecision.write !== undefined && metaDecision.write !== current) {
                meta.setAttribute('content', metaDecision.write)
              }
              if (metaDecision.state) {
                metaState = metaDecision.state
              } else if (metaDecision.clearState) {
                metaState = null
              }
              if (metaDecision.missingKey) missing.add(metaDecision.missingKey)
            }
          } else if (!meta) {
            metaState = null
          }
        }

        if (missing.size > 0) {
          if (dictionaryState[targetLocale].status === 'done') {
            enqueueMissing(targetLocale, missing)
          } else {
            // Wait for the bundled dictionary before calling the API; it resolves and notifies.
            void ensureDictionary(targetLocale)
          }
        }
      } catch {
        // Never let a translation pass break the page.
      } finally {
        if (!disposed && observer && document.body) {
          observer.observe(document.body, MUTATION_OPTIONS)
        }
      }
    }

    loadLocalStorageCache(targetLocale)

    const handleCacheUpdate = () => scheduleScan(UPDATE_DEBOUNCE_MS)
    listeners.add(handleCacheUpdate)

    if (typeof MutationObserver !== 'undefined') {
      observer = new MutationObserver(() => scheduleScan(MUTATION_DEBOUNCE_MS))
    }

    void ensureDictionary(targetLocale)
    scanNow()

    return () => {
      disposed = true
      listeners.delete(handleCacheUpdate)
      if (scanTimer !== null) {
        clearTimeout(scanTimer)
        scanTimer = null
      }
      if (observer) {
        observer.disconnect()
        observer = null
      }
      restoreAll()
    }
  }, [locale, disabled])

  return null
}

export default AutoTranslate
