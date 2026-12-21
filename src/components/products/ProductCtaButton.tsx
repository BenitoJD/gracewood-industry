'use client'

import { useCallback, useState } from 'react'
import { cn } from '@/lib/format'
import { ProductEnquiryModal, type ProductEnquiryModalProps } from './ProductEnquiryModal'

type Channels = Pick<ProductEnquiryModalProps, 'phone' | 'phoneE164' | 'whatsappNumber' | 'slaMinutes' | 'turnstileSiteKey'>

export type ProductCtaButtonProps = {
  label: string
  interestLabel?: string
  snapshot?: Record<string, unknown>
  channels?: Channels
  className?: string
}

/**
 * D'LIFE `.MainBtn.hoveranim` CTA that opens the shared component quote request modal.
 * Mount once per CTA so each page can pre-fill its own interest/product snapshot.
 */
export function ProductCtaButton({ label, interestLabel, snapshot, channels, className }: ProductCtaButtonProps) {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={cn('dl-btn-main btn-sweep relative z-[1] [--sweep-color:#3b6350] hover:text-white', className)}
      >
        <span className="relative z-[1]">{label}</span>
      </button>
      <ProductEnquiryModal
        open={open}
        onClose={close}
        title={label}
        interestLabel={interestLabel}
        snapshot={snapshot}
        phone={channels?.phone}
        phoneE164={channels?.phoneE164}
        whatsappNumber={channels?.whatsappNumber}
        slaMinutes={channels?.slaMinutes}
        turnstileSiteKey={channels?.turnstileSiteKey}
      />
    </>
  )
}
