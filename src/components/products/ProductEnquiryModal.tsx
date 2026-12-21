'use client'

import { useCallback, useState } from 'react'
import { EnquiryDialog } from '@/components/dl/EnquiryDialog'
import { ProductEnquiryForm } from './ProductEnquiryForm'

const QUOTE_SUBTITLE = 'Share your requirement and we will review your cut list or drawing and get back to you with a quote.'

export type ProductEnquiryModalProps = {
  open: boolean
  onClose: () => void
  title: string
  interestLabel?: string
  snapshot?: Record<string, unknown>
  phone?: string
  phoneE164?: string
  whatsappNumber?: string
  slaMinutes?: number
  turnstileSiteKey?: string
}

/** Accessible D'LIFE `.jobPopup` component quote request dialog: Esc/backdrop close, focus trap, scroll lock, focus restore. */
export function ProductEnquiryModal({
  open,
  onClose,
  title,
  interestLabel,
  snapshot,
  phone,
  phoneE164,
  whatsappNumber,
  slaMinutes,
  turnstileSiteKey,
}: ProductEnquiryModalProps) {
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)

  // Reset stale submitting/success flags when the dialog closes so reopening starts fresh.
  const handleClose = useCallback(() => {
    if (busy) return
    setBusy(false)
    setDone(false)
    onClose()
  }, [busy, onClose])

  if (!open || typeof document === 'undefined') return null

  return (
    <EnquiryDialog
      title={title}
      subtitle={done ? undefined : QUOTE_SUBTITLE}
      busy={busy}
      onClose={handleClose}
    >
      <ProductEnquiryForm
        title={title}
        interestLabel={interestLabel}
        snapshot={snapshot}
        phone={phone}
        phoneE164={phoneE164}
        whatsappNumber={whatsappNumber}
        slaMinutes={slaMinutes}
        turnstileSiteKey={turnstileSiteKey}
        onSubmittingChange={setBusy}
        onDoneChange={setDone}
      />
    </EnquiryDialog>
  )
}
