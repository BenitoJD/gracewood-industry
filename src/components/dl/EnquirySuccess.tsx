'use client'

import { CheckCircle2, MessageCircle, Phone } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { cn, waLink } from '@/lib/format'
import { DL_BTN_SWEEP } from './shared'

export type EnquirySuccessProps = {
  firstName: string
  reference: string
  interestLabel?: string
  slaMinutes: number
  whatsappNumber: string
  phone: string
  phoneE164: string
  onReset: () => void
  resetLabel?: string
}

/** Shared enquiry modal success view (purple check, full-width WhatsApp + outlined phone, reset link). */
export function EnquirySuccess({
  firstName,
  reference,
  interestLabel,
  slaMinutes,
  whatsappNumber,
  phone,
  phoneE164,
  onReset,
  resetLabel = 'Submit another enquiry',
}: EnquirySuccessProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)

  // Move focus to the success heading so screen readers announce the result instead of dropping to <body>.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
  }, [])

  return (
    <div role="status" aria-live="polite" className="py-2 text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#f5eaf5]">
        <CheckCircle2 className="size-8 text-[#814882]" aria-hidden="true" />
      </span>
      <h3 ref={headingRef} tabIndex={-1} className="mt-4 text-[20px] font-medium leading-tight text-black outline-none">
        Thank you, {firstName}!
      </h3>
      <p className="mt-2 text-[14px] leading-[22px] text-[#4c4c4c]">
        Your enquiry is in. Reference <strong className="text-black">{reference}</strong>.
      </p>
      <p className="mt-2 text-[14px] leading-[22px] text-[#4c4c4c]">
        A Gracewood design consultant will call or WhatsApp you within{' '}
        <strong className="text-[#814882]">{slaMinutes} minutes</strong> during business hours.
      </p>
      <div className="mt-5 flex flex-col gap-2.5">
        <a
          href={waLink(
            whatsappNumber,
            `Hi Gracewood Industry, I just submitted an enquiry (${reference})${interestLabel ? ` about ${interestLabel}` : ''}. Please share the next steps.`,
          )}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(DL_BTN_SWEEP, 'h-[45px] w-full text-[15px] hover:text-white')}
        >
          <MessageCircle className="size-4" aria-hidden="true" /> Continue on WhatsApp
        </a>
        <a
          href={`tel:${phoneE164}`}
          className="inline-flex h-[45px] w-full items-center justify-center gap-2 rounded-[8px] border border-[#814882] bg-white px-5 text-[14px] font-medium text-[#814882] transition-colors hover:bg-[#f5eaf5]"
        >
          <Phone className="size-4" aria-hidden="true" /> {phone}
        </a>
      </div>
      <button
        type="button"
        onClick={onReset}
        className="mt-4 text-[13px] text-[#4c4c4c] underline underline-offset-4 transition-colors hover:text-[#814882]"
      >
        {resetLabel}
      </button>
    </div>
  )
}
