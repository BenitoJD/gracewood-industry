'use client'

import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { DL_BACKDROP_CLASS, DL_SUBTITLE_CLASS } from './formTokens'

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled]):not([tabindex="-1"])',
  'input:not([disabled]):not([type="hidden"]):not([tabindex="-1"])',
  'select:not([disabled]):not([tabindex="-1"])',
  'textarea:not([disabled]):not([tabindex="-1"])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

export type EnquiryDialogProps = {
  title: string
  subtitle?: string
  /** True while a request is in flight: blocks Esc, backdrop click and close button. */
  busy?: boolean
  onClose: () => void
  /** First control to focus on open (defaults to the first form field, then first button). */
  initialFocusRef?: RefObject<HTMLElement | null>
  closeLabel?: string
  children: ReactNode
}

/**
 * D'LIFE `.jobPopup` enquiry modal shell:
 * panel widths <576 vw-16 / 576-1199 500 / 1200-1550 450 / >=1551 600,
 * radius 10, border 0, no shadow, rgba(54,54,54,.8) backdrop, z-index above header/rail.
 * Handles portal, scroll lock + scrollbar compensation (html + body), initial focus,
 * focus trap, Esc/backdrop close (blocked while busy) and deferred focus restore.
 */
export function EnquiryDialog({
  title,
  subtitle,
  busy = false,
  onClose,
  initialFocusRef,
  closeLabel = 'Close enquiry form',
  children,
}: EnquiryDialogProps) {
  const uid = useId()
  const titleId = `enquiry-title-${uid}`
  const subtitleId = `enquiry-subtitle-${uid}`
  const panelRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const onCloseRef = useRef(onClose)
  const busyRef = useRef(busy)

  useEffect(() => {
    onCloseRef.current = onClose
    busyRef.current = busy
  })

  useEffect(() => {
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const html = document.documentElement
    const body = document.body
    const prevHtmlOverflow = html.style.overflow
    const prevBodyOverflow = body.style.overflow
    const prevBodyPaddingRight = body.style.paddingRight

    const scrollbar = window.innerWidth - html.clientWidth
    html.style.overflow = 'hidden'
    body.style.overflow = 'hidden'
    if (scrollbar > 0) {
      const computedPadding = parseFloat(window.getComputedStyle(body).paddingRight) || 0
      body.style.paddingRight = `${computedPadding + scrollbar}px`
    }

    const focusTimer = window.setTimeout(() => {
      const panel = panelRef.current
      if (!panel) return
      const target =
        initialFocusRef?.current ??
        panel.querySelector<HTMLElement>(
          'input:not([type="hidden"]):not([tabindex="-1"]), textarea:not([disabled]):not([tabindex="-1"]), select:not([disabled]):not([tabindex="-1"])',
        ) ??
        panel.querySelector<HTMLElement>('button:not([disabled]), a[href]') ??
        panel
      target.focus({ preventScroll: true })
    }, 30)

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (busyRef.current) return
        event.preventDefault()
        event.stopPropagation()
        onCloseRef.current()
        return
      }
      if (event.key !== 'Tab') return
      const root = panelRef.current
      if (!root) return
      const nodes = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => !el.hasAttribute('disabled') && !el.hasAttribute('aria-hidden') && el.getClientRects().length > 0,
      )
      if (!nodes.length) {
        event.preventDefault()
        root.focus({ preventScroll: true })
        return
      }
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      const active = document.activeElement instanceof HTMLElement ? document.activeElement : null
      if (!active || !root.contains(active)) {
        event.preventDefault()
        ;(event.shiftKey ? last : first).focus({ preventScroll: true })
        return
      }
      if (event.shiftKey && active === first) {
        event.preventDefault()
        last.focus({ preventScroll: true })
      } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus({ preventScroll: true })
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', handleKeyDown)
      html.style.overflow = prevHtmlOverflow
      body.style.overflow = prevBodyOverflow
      body.style.paddingRight = prevBodyPaddingRight
      const target = previousFocusRef.current
      // Deferred so backdrop-click unmounts finish blurring before we restore focus (avoids <body> focus).
      requestAnimationFrame(() => {
        if (target && document.contains(target) && typeof target.focus === 'function') {
          target.focus({ preventScroll: true })
        }
      })
    }
    // initialFocusRef is a stable useRef object from the caller.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const closeFromBackdrop = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || busyRef.current) return
    onCloseRef.current()
  }

  if (typeof document === 'undefined') return null

  return createPortal(
    <div
      className={`fixed inset-0 z-[1050] overflow-y-auto overscroll-contain ${DL_BACKDROP_CLASS}`}
      role="presentation"
      onMouseDown={closeFromBackdrop}
    >
      <div className="flex min-h-full items-center justify-center p-2 min-[576px]:p-4" onMouseDown={closeFromBackdrop}>
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={subtitle ? subtitleId : undefined}
          tabIndex={-1}
          className="relative my-auto w-full max-w-full overflow-hidden rounded-[10px] border-0 bg-white shadow-none outline-none focus:outline-none min-[576px]:w-[500px] min-[1200px]:w-[450px] min-[1551px]:w-[600px]"
        >
          {/* Header: D'LIFE padding/scale per breakpoint */}
          <div className="mx-[25px] flex items-start justify-between gap-4 border-b border-[#ccc] pb-5 pt-[25px] min-[576px]:mx-[35px] min-[576px]:pb-[25px] min-[576px]:pt-[35px] min-[992px]:mx-10 min-[992px]:pb-[18px] min-[992px]:pt-6 min-[1551px]:mx-[65px] min-[1551px]:pb-[30px] min-[1551px]:pt-[45px]">
            <h2
              id={titleId}
              className="min-w-0 flex-1 text-left text-[19px] font-medium leading-[1.5] text-black min-[576px]:text-[22px] min-[992px]:text-[24px] min-[1200px]:text-[20px] min-[1551px]:text-[24px]"
            >
              {title}
            </h2>
            <button
              type="button"
              aria-label={closeLabel}
              onClick={() => {
                if (!busyRef.current) onCloseRef.current()
              }}
              disabled={busy}
              className="-my-2 -mr-2.5 grid size-11 shrink-0 place-items-center rounded-full text-black transition-colors hover:text-[#5a3522] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <X
                className="size-[18px] min-[576px]:size-[22px] min-[992px]:size-[27px] min-[1200px]:size-5 min-[1551px]:size-[27px]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </button>
          </div>

          {/* Body: D'LIFE padding per breakpoint */}
          <div className="px-[25px] pb-10 pt-[25px] min-[576px]:px-[35px] min-[576px]:pb-[65px] min-[576px]:pt-[30px] min-[992px]:px-[65px] min-[992px]:pb-[85px] min-[992px]:pt-[35px] min-[1200px]:px-10 min-[1200px]:pb-10 min-[1200px]:pt-[25px] min-[1551px]:px-[65px] min-[1551px]:pb-[85px] min-[1551px]:pt-[35px]">
            {subtitle ? (
              <p id={subtitleId} className={DL_SUBTITLE_CLASS}>
                {subtitle}
              </p>
            ) : null}
            {children}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
