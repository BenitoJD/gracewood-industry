'use client'

import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import Image from 'next/image'
import { useCallback, useEffect, useRef } from 'react'
export type LightboxItem = {
  src: string
  alt: string
  caption?: string | null
  meta?: string | null
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * D'LIFE / Fancybox-style media lightbox: dark backdrop, counter, close, prev/next,
 * Esc + arrow keys, body scroll lock, focus trap/restore and touch swipe.
 */
export function Lightbox({
  items,
  index,
  onClose,
  onIndexChange,
  loop = false,
  label = 'Photo viewer',
}: {
  items: LightboxItem[]
  index: number | null
  onClose: () => void
  onIndexChange: (index: number) => void
  loop?: boolean
  label?: string
}) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const restoreRef = useRef<HTMLElement | null>(null)
  const touchX = useRef<number | null>(null)
  const open = index !== null && items.length > 0

  const go = useCallback(
    (dir: -1 | 1) => {
      if (index === null || !items.length) return
      let next = index + dir
      if (next < 0) next = loop ? items.length - 1 : 0
      if (next >= items.length) next = loop ? 0 : items.length - 1
      onIndexChange(next)
    },
    [index, items.length, loop, onIndexChange],
  )

  // Only runs when the dialog opens/closes, so navigation does not reset focus restore.
  useEffect(() => {
    if (!open) return
    restoreRef.current = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
      restoreRef.current?.focus?.()
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        go(-1)
        return
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        go(1)
        return
      }
      if (e.key === 'Tab') {
        const root = dialogRef.current
        if (!root) return
        const focusables = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
          (el) => el.offsetParent !== null || el === document.activeElement,
        )
        if (!focusables.length) {
          e.preventDefault()
          return
        }
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        const current = document.activeElement
        if (e.shiftKey) {
          if (current === first || !root.contains(current)) {
            e.preventDefault()
            last.focus()
          }
        } else if (current === last || !root.contains(current)) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose, go])

  if (!open || index === null) return null
  const active = items[Math.min(index, items.length - 1)]
  const atStart = index <= 0
  const atEnd = index >= items.length - 1
  const canPrev = loop || !atStart
  const canNext = loop || !atEnd

  return (
    <div
      ref={dialogRef}
      className="fixed inset-0 z-[70] flex flex-col bg-[#1e1e1e]/90 text-white"
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      onTouchStart={(e) => {
        touchX.current = e.touches[0]?.clientX ?? null
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return
        const dx = (e.changedTouches[0]?.clientX ?? touchX.current) - touchX.current
        touchX.current = null
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
      }}
    >
      <div className="flex shrink-0 items-center justify-between px-4 py-3 md:px-6">
        <span className="text-[13px] tabular-nums text-white/75">
          {index + 1} / {items.length}
        </span>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="grid size-11 place-items-center rounded-full text-white/90 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Close"
        >
          <X className="size-6" aria-hidden="true" />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 pb-2 md:px-20" onClick={(e) => e.stopPropagation()}>
        {canPrev ? (
          <button
            type="button"
            onClick={() => go(-1)}
            className="absolute left-2 z-10 grid size-11 place-items-center rounded-full text-white transition-all hover:bg-white/15 md:left-5 md:size-12"
            aria-label="Previous photo"
          >
            <ChevronLeft className="size-8" aria-hidden="true" />
          </button>
        ) : null}
        <div className="relative flex h-full w-full items-center justify-center">
          <Image
            key={active.src}
            src={active.src}
            alt={active.alt}
            width={1920}
            height={1280}
            sizes="100vw"
            className="max-h-full w-auto max-w-full object-contain"
            priority
          />
        </div>
        {canNext ? (
          <button
            type="button"
            onClick={() => go(1)}
            className="absolute right-2 z-10 grid size-11 place-items-center rounded-full text-white transition-all hover:bg-white/15 md:right-5 md:size-12"
            aria-label="Next photo"
          >
            <ChevronRight className="size-8" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {active.caption || active.meta ? (
        <div className="pointer-events-none shrink-0 px-5 pb-5 text-center">
          {active.caption ? <p className="text-[17px] font-medium text-white">{active.caption}</p> : null}
          {active.meta ? <p className="mt-1 text-xs text-white/60">{active.meta}</p> : null}
        </div>
      ) : (
        <div className="h-5 shrink-0" />
      )}
    </div>
  )
}
