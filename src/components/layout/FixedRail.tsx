'use client'

import { Mail, Phone } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/format'

function WhatsAppGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.71.306 1.263.489 1.695.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  )
}

/**
 * D'LIFE-style fixed action rails:
 * - Desktop: right-edge glass column with Call Back + WhatsApp + Send Mail, plus a purple Free Estimate button.
 * - Mobile: vertical purple Free Estimate tab stacked above a glass pill with Call + WhatsApp buttons.
 */
export function FixedRail({
  whatsappHref,
  email,
  phone,
  phoneE164,
}: {
  whatsappHref: string
  email: string
  phone: string
  phoneE164: string
}) {
  const [tinted, setTinted] = useState(false)
  useEffect(() => {
    const onScroll = () => setTinted(window.scrollY > 10)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const railItemCls = 'group flex w-[56px] flex-col items-center gap-1.5'
  const railLabelCls = cn('text-[10px] leading-none transition-colors duration-500', tinted ? 'text-white' : 'text-[#212529]')
  const glassCls = cn('dl-rail-glass', tinted && 'is-scrolled')

  return (
    <>
      {/* Desktop rail */}
      <div className="pointer-events-none fixed right-0 top-[55%] z-40 hidden -translate-y-1/2 flex-col items-end gap-3 lg:flex">
        <div className={cn(glassCls, 'pointer-events-auto flex flex-col items-center gap-3 px-2 py-3.5 shadow-[0_4px_20px_rgba(0,0,0,0.16)]')}>
          <Link href="/offers#callback" className={railItemCls} aria-label="Request a call back">
            <span className="grid size-[42px] place-items-center rounded-full bg-white text-[#814882] shadow-[0_3px_10px_rgba(0,0,0,0.14)] transition-transform group-hover:scale-105">
              <Phone className="size-[19px]" aria-hidden="true" />
            </span>
            <span className={railLabelCls}>Call Back</span>
          </Link>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className={railItemCls}
            aria-label="Chat with Gracewood on WhatsApp"
          >
            <span className="grid size-[42px] place-items-center rounded-full bg-[#25d366] text-white shadow-[0_3px_10px_rgba(0,0,0,0.18)] transition-transform group-hover:scale-105">
              <WhatsAppGlyph className="size-[22px]" />
            </span>
            <span className={railLabelCls}>Whatsapp</span>
          </a>
          <a href={`mailto:${email}`} className={railItemCls} aria-label={`Send an email to ${email}`}>
            <span className="grid size-[42px] place-items-center rounded-full bg-white text-[#814882] shadow-[0_3px_10px_rgba(0,0,0,0.14)] transition-transform group-hover:scale-105">
              <Mail className="size-[19px]" aria-hidden="true" />
            </span>
            <span className={railLabelCls}>Send Mail</span>
          </a>
        </div>
        <Link
          href="/estimate"
          className="pointer-events-auto inline-flex h-[46px] min-w-[165px] items-center justify-center rounded-l-[8px] bg-[#814882] px-5 text-[15px] font-bold text-white shadow-[0_4px_18px_rgba(0,0,0,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#996c9a]"
        >
          Free Estimate
        </Link>
      </div>

      {/* Mobile: vertical purple tab stacked above the glass call/WhatsApp pill (D'LIFE fixedRit) */}
      <div className="pointer-events-none fixed right-0 top-1/2 z-40 flex -translate-y-1/2 flex-col items-end gap-2 lg:hidden">
        <Link
          href="/estimate"
          className="pointer-events-auto block rounded-l-[8px] bg-[#814882] px-2.5 py-6 text-[13px] font-semibold tracking-[0.02em] text-white shadow-[0_4px_18px_rgba(0,0,0,0.28)] [writing-mode:vertical-rl]"
        >
          Free Estimate
        </Link>
        <div className={cn(glassCls, 'pointer-events-auto flex flex-col gap-2 border-r-0 px-1.5 py-2 shadow-[0_4px_18px_rgba(0,0,0,0.18)]')}>
          <a
            href={`tel:${phoneE164}`}
            aria-label={`Call ${phone}`}
            className="grid size-[38px] place-items-center rounded-full bg-white text-[#814882] shadow-[0_3px_10px_rgba(0,0,0,0.16)] transition-transform active:scale-95"
          >
            <Phone className="size-[17px]" aria-hidden="true" />
          </a>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with Gracewood on WhatsApp"
            className="grid size-[38px] place-items-center rounded-full bg-[#25d366] text-white shadow-[0_3px_10px_rgba(0,0,0,0.16)] transition-transform active:scale-95"
          >
            <WhatsAppGlyph className="size-[20px]" />
          </a>
        </div>
      </div>
    </>
  )
}
