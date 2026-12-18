import { Calculator, MessageCircle, Phone } from 'lucide-react'
import Link from 'next/link'
import { getSiteSettings } from '@/lib/data'
import { waLink } from '@/lib/format'

/** Sticky mobile action bar: Call · WhatsApp · Free Estimate. */
export async function MobileCtaBar() {
  const site = await getSiteSettings()
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card/95 backdrop-blur-md md:hidden">
      <div className="grid grid-cols-3 gap-1.5 px-2.5 pt-2.5 min-[380px]:gap-2 min-[380px]:px-3 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
        <a
          href={`tel:${site.phoneE164}`}
          className="flex h-12 items-center justify-center gap-1 whitespace-nowrap rounded-control border border-evergreen/20 text-[0.6875rem] font-semibold text-evergreen min-[380px]:gap-1.5 min-[380px]:text-sm"
        >
          <Phone className="size-3.5 shrink-0 min-[380px]:size-4" aria-hidden="true" /> Call
        </a>
        <a
          href={waLink(site.whatsappNumber, site.whatsappMessage)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-12 items-center justify-center gap-1 whitespace-nowrap rounded-control bg-whatsapp text-[0.6875rem] font-semibold text-white min-[380px]:gap-1.5 min-[380px]:text-sm"
        >
          <MessageCircle className="size-3.5 shrink-0 min-[380px]:size-4" aria-hidden="true" /> WhatsApp
        </a>
        <Link
          href="/estimate"
          className="flex h-12 items-center justify-center gap-1 whitespace-nowrap rounded-control bg-brass text-[0.6875rem] font-semibold text-evergreen-deep min-[380px]:gap-1.5 min-[380px]:text-sm"
        >
          <Calculator className="size-3.5 shrink-0 min-[380px]:size-4" aria-hidden="true" /> Estimate
        </Link>
      </div>
    </div>
  )
}
