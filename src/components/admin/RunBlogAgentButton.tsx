'use client'

import React, { useState } from 'react'
import { Button, useAuth } from '@payloadcms/ui'

type CreatedResult = {
  status: 'created'
  postId?: number
  title?: string
  slug?: string
  adminUrl?: string
  publicUrl?: string
  published?: boolean
  slot?: string
}

type TriggerState =
  | { kind: 'idle' }
  | { kind: 'running' }
  | { kind: 'success'; result: CreatedResult }
  | { kind: 'error'; message: string }

const ALLOWED_ROLES = new Set(['admin', 'editor'])

/**
 * Manual trigger shown in the Blog Posts document controls. Calls the Payload-authenticated
 * `/api/agent/manual` endpoint, which runs the content agent immediately (creating a new post
 * even if today's scheduled slot already ran).
 */
export function RunBlogAgentButton() {
  const { user } = useAuth()
  const [state, setState] = useState<TriggerState>({ kind: 'idle' })
  const role = (user as { role?: unknown } | null)?.role
  if (typeof role !== 'string' || !ALLOWED_ROLES.has(role)) return null

  const running = state.kind === 'running'

  const runAgent = async () => {
    if (running) return
    const confirmed = window.confirm(
      'Generate and publish a new AI blog post now?\n\nThis researches the web, writes the article and normally takes 2–5 minutes. It creates a new post even if a scheduled post already went out today.',
    )
    if (!confirmed) return

    setState({ kind: 'running' })
    try {
      const res = await fetch('/api/agent/manual', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ force: true }),
      })
      let data: Record<string, unknown> = {}
      try {
        const parsed = (await res.json()) as unknown
        if (parsed && typeof parsed === 'object') data = parsed as Record<string, unknown>
      } catch {
        // Non-JSON response is handled below via the HTTP status.
      }

      if (!res.ok) {
        throw new Error(
          typeof data.error === 'string' ? data.error : `Agent request failed (HTTP ${res.status}).`,
        )
      }
      if (data.status !== 'created') {
        throw new Error(
          typeof data.reason === 'string'
            ? `The agent did not create a post: ${data.reason}`
            : 'The agent returned an unexpected response.',
        )
      }
      setState({ kind: 'success', result: data as unknown as CreatedResult })
    } catch (error) {
      setState({
        kind: 'error',
        message: error instanceof Error ? error.message : 'The agent request failed.',
      })
    }
  }

  return (
    <div className="gw-agent-trigger">
      <Button
        type="button"
        id="gw-run-agent-button"
        buttonStyle="secondary"
        size="medium"
        disabled={running}
        onClick={() => {
          void runAgent()
        }}
      >
        {running ? 'Generating post…' : 'Generate blog post now'}
      </Button>

      {state.kind !== 'idle' ? (
        <div
          className={`gw-agent-trigger__panel gw-agent-trigger__panel--${state.kind}`}
          role={state.kind === 'error' ? 'alert' : 'status'}
        >
          {state.kind === 'running' ? (
            <>
              <span className="gw-agent-trigger__spinner" aria-hidden="true" />
              <span>Running the content agent… This usually takes 2–5 minutes. Keep this tab open.</span>
            </>
          ) : null}

          {state.kind === 'success' ? (
            <>
              <span className="gw-agent-trigger__title">
                {state.result.published === false ? 'Draft saved' : 'Post published'}:{' '}
                {state.result.title || `#${state.result.postId ?? ''}`}
              </span>
              <span className="gw-agent-trigger__links">
                {state.result.adminUrl ? (
                  <a href={state.result.adminUrl} target="_blank" rel="noreferrer">
                    Edit in admin
                  </a>
                ) : null}
                {state.result.publicUrl ? (
                  <a href={state.result.publicUrl} target="_blank" rel="noreferrer">
                    View on site
                  </a>
                ) : null}
              </span>
            </>
          ) : null}

          {state.kind === 'error' ? <span>{state.message}</span> : null}

          {state.kind !== 'running' ? (
            <button
              type="button"
              className="gw-agent-trigger__close"
              aria-label="Dismiss agent status"
              onClick={() => setState({ kind: 'idle' })}
            >
              ×
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
