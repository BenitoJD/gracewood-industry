'use client'

import { useCallback, useState, type ReactNode } from 'react'
import { cn } from '@/lib/format'
import { EnquiryModal } from './EnquiryModal'
import { DL_BTN_SWEEP, type EnquiryContact } from './shared'

export type EnquiryButtonProps = {
  children: ReactNode
  /** Context-specific modal title (defaults to the button label). */
  title?: string
  /** Alias kept for /factory, EditorialRow and ValueRow callers. */
  modalTitle?: string
  interestLabel?: string
  source?: 'contact' | 'other'
  contact?: EnquiryContact
  snapshot?: Record<string, unknown>
  submitLabel?: string
  subtitle?: string
  /** Alias kept for /factory, EditorialRow and ValueRow callers. */
  modalSubtitle?: string
  requireCity?: boolean
  className?: string
  ariaLabel?: string
}

export function EnquiryButton({
  children,
  title,
  modalTitle,
  interestLabel,
  source = 'contact',
  contact,
  snapshot,
  submitLabel,
  subtitle,
  modalSubtitle,
  requireCity,
  className,
  ariaLabel,
}: EnquiryButtonProps) {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const resolvedTitle = title ?? modalTitle ?? (typeof children === 'string' ? children : 'Job-work enquiry')

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen(true)}
        className={cn(DL_BTN_SWEEP, className)}
      >
        {children}
      </button>
      {open ? (
        <EnquiryModal
          onClose={close}
          title={resolvedTitle}
          subtitle={subtitle ?? modalSubtitle}
          interestLabel={interestLabel ?? resolvedTitle}
          source={source}
          contact={contact}
          snapshot={snapshot}
          submitLabel={submitLabel}
          requireCity={requireCity}
        />
      ) : null}
    </>
  )
}
