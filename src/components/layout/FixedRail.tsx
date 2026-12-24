'use client'

import { Mail, Phone } from 'lucide-react'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/format'

function WhatsAppGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.71.306 1.263.489 1.695.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  )
}

const GLASS_BLUR = { backdropFilter: 'blur(30px)', WebkitBackdropFilter: 'blur(30px)' } as const

/**
 * D'LIFE fixedRit:
 * - Desktop ≥992: right-edge glass column (WhatsApp + Send Mail) centred at 55% with
 *   the purple Send Cut List button 21px (992–1199) / 18px (≥1200) below the glass.
 * - <992: vertical purple Send Cut List tab above a bottom-anchored glass pill
 *   (165px / 82px / 93px visual bottom offsets for ≤467 / 468–575 / 576–991).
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
    const onScroll = () => setTinted(window.scrollY >= 15)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const glassCls = cn('dl-rail-glass backdrop-blur-[30px]', tinted && 'is-scrolled')

  return (
    <>
      {/* Desktop rail ≥992 */}
      <div className="pointer-events-none fixed right-0 top-[55%] z-[70] hidden -translate-y-1/2 min-[992px]:block">
        <div className="relative flex flex-col items-end">
          <div
            className={cn(
              glassCls,
              'pointer-events-auto flex w-[57px] flex-col items-center gap-5 rounded-[8px] px-1.5 py-2.5 min-[1441px]:w-[69px] min-[1441px]:px-2.5 min-[1441px]:py-4',
            )}
            style={GLASS_BLUR}
          >
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex max-w-full flex-col items-center"
              aria-label="Chat with Gracewood on WhatsApp"
            >
              <span className="grid size-9 place-items-center text-[#25d366] transition-transform group-hover:scale-105 min-[1441px]:size-10">
                <WhatsAppGlyph className="size-9 min-[1441px]:size-10" />
              </span>
              <span className="gw-rail-label mt-2.5 block max-w-full whitespace-nowrap text-[10px] leading-[normal] text-white min-[1441px]:text-[11px]">
                WhatsApp
              </span>
            </a>
            <a href={`mailto:${email}`} className="group flex max-w-full flex-col items-center" aria-label={`Send an email to ${email}`}>
              <span className="grid size-9 place-items-center rounded-full bg-white text-[#5a3522] transition-transform group-hover:scale-105 min-[1441px]:size-10">
                <Mail className="size-[19px]" aria-hidden="true" />
              </span>
              <span className="gw-rail-label mt-2.5 block max-w-full whitespace-nowrap text-[10px] leading-[normal] text-white min-[1441px]:text-[11px]">
                Send Mail
              </span>
            </a>
          </div>
          {/* Compact vertical tab: stays inside the right gutter so it never overlaps page content. */}
          <Link
            href="/estimate"
            className="gw-rail-tab pointer-events-auto mt-[18px] flex h-[132px] w-[57px] items-center justify-center rounded-[8px] bg-[#5a3522] px-2 text-[13px] font-semibold leading-normal tracking-[1px] text-white [transform:rotate(180deg)] [writing-mode:vertical-lr] min-[1441px]:mt-[21px] min-[1441px]:h-[142px] min-[1441px]:w-[69px] min-[1441px]:text-[15px]"
          >
            Send Cut List
          </Link>
        </div>
      </div>

      {/* Mobile/tablet rail <992 */}
      <div className="pointer-events-none fixed right-0 z-[70] flex flex-col items-end bottom-[165px] gap-[6px] min-[468px]:bottom-[82px] min-[468px]:gap-[11px] min-[576px]:bottom-[93px] min-[576px]:gap-[10px] min-[992px]:hidden [@media(max-height:520px)]:bottom-[12px]">
        <Link
          href="/estimate"
          data-rail="mobile-tab"
          className="pointer-events-auto block w-[39px] rounded-[8px] bg-[#5a3522] px-[9px] py-3 text-[13px] font-semibold leading-normal tracking-[1px] text-white [transform:rotate(180deg)] [writing-mode:vertical-lr] min-[468px]:w-[45px] min-[468px]:px-[11px] min-[468px]:py-[15px] min-[468px]:text-[14px] min-[768px]:w-[54px] min-[768px]:p-[18px] min-[768px]:text-[15px] [@media(max-height:520px)]:hidden"
        >
          Send Cut List
        </Link>
        <div
          className={cn(
            glassCls,
            'pointer-events-auto flex flex-col items-center rounded-[8px] py-4 w-[39px] gap-3 px-[4.5px] min-[468px]:w-[45px] min-[468px]:px-[5.5px] min-[576px]:gap-5 min-[768px]:w-[54px] min-[768px]:px-2.5',
          )}
          style={GLASS_BLUR}
        >
          <a
            href={`tel:${phoneE164}`}
            aria-label={`Call Gracewood at ${phone}`}
            className="grid size-[30px] place-items-center rounded-full bg-white text-[#5a3522] transition-transform active:scale-95 min-[468px]:size-[34px]"
          >
            <Phone className="size-[18px]" aria-hidden="true" />
          </a>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with Gracewood on WhatsApp"
            className="grid size-[30px] place-items-center text-[#25d366] transition-transform active:scale-95 min-[468px]:size-[34px]"
          >
            <WhatsAppGlyph className="size-[26px] min-[576px]:size-[28px]" />
          </a>
          <a
            href={`mailto:${email}`}
            aria-label={`Send an email to ${email}`}
            className="hidden size-[34px] place-items-center rounded-full bg-white text-[#5a3522] transition-transform active:scale-95 min-[576px]:grid"
          >
            <Mail className="size-[19px]" aria-hidden="true" />
          </a>
        </div>
      </div>
    </>
  )
}
