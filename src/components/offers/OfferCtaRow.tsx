import { HelpCircle, Phone, Play, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/format'
import type { PackageDoc } from '@/lib/types'

const ITEM_BASE = 'w-full p-1.5 min-[992px]:w-auto min-[992px]:p-2.5'
const BTN_BASE =
  'btn-sweep group relative inline-flex h-[55px] w-full items-center justify-center overflow-hidden border border-[#814882] bg-white px-[30px] text-[16px] font-normal leading-none text-black transition-colors duration-300 [--sweep-color:#996c9a] hover:text-white focus-visible:text-white min-[992px]:h-[58px] min-[992px]:w-fit'
const LABEL_BASE = 'relative z-[1] pr-[20px]'
const ICON_BASE =
  'relative z-[1] h-[22px] w-[22px] shrink-0 text-[#814882] transition-colors duration-300 group-hover:text-white group-focus-visible:text-white'

/**
 * D'LIFE-style package CTA row: three equal square outlined buttons with purple icons and a left-to-right sweep hover.
 * Listing: FAQ · Estimate (or Video when seeded) · Contact query link.
 * Detail: FAQ · Estimate · Contact anchor to the on-page enquiry form.
 */
export function OfferCtaRow({
  pkg,
  mode = 'listing',
  className,
}: {
  pkg: Pick<PackageDoc, 'slug' | 'videoUrl'>
  mode?: 'listing' | 'detail'
  className?: string
}) {
  const contactHref = mode === 'detail' ? '#enquiry' : `/contact?package=${pkg.slug}#enquiry`
  return (
    <div className={cn('flex flex-wrap justify-center pt-[45px] -mx-1.5 min-[992px]:-mx-2.5 min-[992px]:pt-[70px] min-[1200px]:pt-[95px] min-[1441px]:pt-[125px]', className)}>
      <div className={ITEM_BASE}>
        <Link href="/faq" className={cn(BTN_BASE, 'min-[992px]:min-w-[306px]')}>
          <span className={LABEL_BASE}>Frequently Asked Questions</span>
          <HelpCircle className={ICON_BASE} aria-hidden="true" />
        </Link>
      </div>
      <div className={ITEM_BASE}>
        {pkg.videoUrl ? (
          <a href={pkg.videoUrl} target="_blank" rel="noopener noreferrer" className={cn(BTN_BASE, 'min-[992px]:min-w-[292px]')}>
            <span className={LABEL_BASE}>View Package Video</span>
            <Play className={cn(ICON_BASE, 'h-[15px] w-[15px]')} aria-hidden="true" />
          </a>
        ) : (
          <Link href={`/estimate?pkg=${pkg.slug}`} className={cn(BTN_BASE, 'min-[992px]:min-w-[292px]')}>
            <span className={LABEL_BASE}>Customise &amp; See Live Estimate</span>
            <Sparkles className={ICON_BASE} aria-hidden="true" />
          </Link>
        )}
      </div>
      <div className={ITEM_BASE}>
        <Link href={contactHref} className={cn(BTN_BASE, 'min-[992px]:min-w-[320px]')}>
          <span className={LABEL_BASE}>Contact Us for More Details</span>
          <Phone className={ICON_BASE} aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}
