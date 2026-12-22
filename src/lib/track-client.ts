'use client'

export type ClientTrackEventType =
  | 'page_view'
  | 'scroll_depth'
  | 'page_leave'
  | 'whatsapp_click'
  | 'call_click'
  | 'email_click'
  | 'cta_click'
  | 'estimate_progress'
  | 'quiz_progress'
  | 'other'

type TrackOptions = {
  path?: string
  url?: string
  title?: string
  referrer?: string
}

/**
 * Fire-and-forget first-party telemetry to `/api/track`.
 * Uses sendBeacon so events survive navigation/tab close; falls back to keepalive fetch.
 */
export function trackEvent(type: ClientTrackEventType, meta?: Record<string, unknown>, opts?: TrackOptions): void {
  if (typeof window === 'undefined') return
  const payload: Record<string, unknown> = {
    type,
    path: opts?.path ?? window.location.pathname,
  }
  if (opts?.url) payload.url = opts.url
  if (opts?.title) payload.title = opts.title
  if (opts?.referrer) payload.referrer = opts.referrer
  if (meta) payload.meta = meta

  let body: string
  try {
    body = JSON.stringify(payload)
  } catch {
    return
  }
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([body], { type: 'application/json' })
      if (navigator.sendBeacon('/api/track', blob)) return
    }
  } catch {
    /* fall through to fetch */
  }
  try {
    void fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
      credentials: 'same-origin',
    }).catch(() => undefined)
  } catch {
    /* telemetry is best-effort */
  }
}

export type SavedEstimateDraft = {
  quantities: Record<string, string>
  total?: number
  summary?: string
  updatedAt?: string
}

export type SavedQuizDraft = {
  answers: number[]
  step?: number
  completed?: boolean
  style?: string | null
  summary?: string
  updatedAt?: string
}

export type VisitorState = {
  estimateDraft: SavedEstimateDraft | null
  quizDraft: SavedQuizDraft | null
}

/** Fetch this browser's silently saved drafts (price calculator / finish finder). */
export async function fetchVisitorState(): Promise<VisitorState | null> {
  if (typeof window === 'undefined') return null
  try {
    const res = await fetch('/api/track', { cache: 'no-store', credentials: 'same-origin' })
    if (!res.ok) return null
    const data = (await res.json()) as { ok?: boolean; estimateDraft?: SavedEstimateDraft | null; quizDraft?: SavedQuizDraft | null }
    if (!data?.ok) return null
    return { estimateDraft: data.estimateDraft ?? null, quizDraft: data.quizDraft ?? null }
  } catch {
    return null
  }
}
