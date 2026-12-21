import { HelpCircle, Phone, Play, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/format'
import type { PackageDoc } from '@/lib/types'

const ITEM_BASE = 'w-full p-1.5 min-[992px]:w-auto min-[992px]:p-2.5 min-[992px]:max-[1239px]:w-full'
const BTN_BASE =
  'btn-sweep group relative inline-flex h-[55px] w-full items-center justify-center overflow-hidden border border-[#1f3d30] bg-white px-[30px] text-[16px] font-normal leading-none text-black transition-colors duration-300 [--sweep-color:#3b6350] hover:text-white focus-visible:text-white min-[992px]:h-[58px] min-[992px]:w-fit min-[992px]:max-[1239px]:w-full min-[992px]:max-[1239px]:min-w-0 min-[992px]:max-[1239px]:px-4 min-[992px]:max-[1239px]:text-[14px] min-[992px]:max-[1239px]:leading-[1.15]'
const LABEL_BASE = 'relative z-[1] pr-[20px] min-[992px]:max-[1239px]:pr-[12px]'
const ICON_BASE =
  'relative z-[1] h-[22px] w-[22px] shrink-0 text-[#1f3d30] transition-colors duration-300 group-hover:text-white group-focus-visible:text-white min-[992px]:max-[1239px]:size-[18px]'

/**
 * Package CTA row: three equal square outlined buttons with purple icons and a left-to-right sweep hover.
 * Listing: FAQ · Estimator (or workflow video when seeded) · Contact query link.
 * Detail: FAQ · Estimator · Contact anchor to the on-page enquiry form.
 * Top spacing scales down when the package has only one scope group so the panel has no dead zone.
 */
export function OfferCtaRow({
  pkg,
  mode = 'listing',
  singleGroup,
  className,
}: {
  pkg: Pick<PackageDoc, 'slug' | 'videoUrl'> & { rooms?: PackageDoc['rooms'] }
  mode?: 'listing' | 'detail'
  singleGroup?: boolean
  className?: string
}) {
  const contactHref = mode === 'detail' ? '#enquiry' : `/contact?package=${pkg.slug}#enquiry`
  const groupCount = (pkg.rooms || []).filter((room) => (room.items || []).length > 0).length
  const compact = singleGroup ?? groupCount <= 1
  const spacing = compact
    ? 'pt-[30px] min-[992px]:pt-[28px] min-[1200px]:pt-[32px] min-[1441px]:pt-[36px]'
    : 'pt-[45px] min-[992px]:pt-[70px] min-[1200px]:pt-[95px] min-[1441px]:pt-[125px]'
  return (
    <div
      className={cn(
        'flex flex-wrap justify-center -mx-1.5 min-[992px]:-mx-2.5 min-[992px]:max-[1239px]:grid min-[992px]:max-[1239px]:grid-cols-3 min-[992px]:max-[1239px]:items-stretch',
        spacing,
        className,
      )}
    >
      <div className={ITEM_BASE}>
        <Link href="/faq" className={cn(BTN_BASE, 'min-[1240px]:min-w-[306px]')}>
          <span className={LABEL_BASE}>Job-Work FAQs</span>
          <HelpCircle className={ICON_BASE} aria-hidden="true" />
        </Link>
      </div>
      <div className={ITEM_BASE}>
        {pkg.videoUrl ? (
          <a href={pkg.videoUrl} target="_blank" rel="noopener noreferrer" className={cn(BTN_BASE, 'min-[1240px]:min-w-[292px]')}>
            <span className={LABEL_BASE}>View Workflow Video</span>
            <Play className={cn(ICON_BASE, 'h-[15px] w-[15px]')} aria-hidden="true" />
          </a>
        ) : (
          <Link href={`/estimate?pkg=${pkg.slug}`} className={cn(BTN_BASE, 'min-[1240px]:min-w-[292px]')}>
            <span className={LABEL_BASE}>Build Your Job-Work Estimate</span>
            <Sparkles className={ICON_BASE} aria-hidden="true" />
          </Link>
        )}
      </div>
      <div className={ITEM_BASE}>
        <Link href={contactHref} className={cn(BTN_BASE, 'min-[1240px]:min-w-[320px]')}>
          <span className={LABEL_BASE}>Send Your Cut List for a Quote</span>
          <Phone className={ICON_BASE} aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}
