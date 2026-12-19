import Link from 'next/link'
import { SmartImage } from '@/components/ui/SmartImage'
import type { PackageDoc } from '@/lib/types'
import { PriceTag } from './PriceTag'

/**
 * Compact D'LIFE-style offer card: image with centred translucent title plate, bottom panel with
 * OFFER / old price (diagonal strike) / new purple price / uppercase tagline. No badges, no buttons,
 * no bullets, no meta. Used for the desktop top anchor cards on /offers and "other packages" on detail.
 */
export function OfferAnchorCard({ pkg, href }: { pkg: PackageDoc; href: string }) {
  return (
    <Link
      href={href}
      className="group relative block bg-white text-center text-black"
      aria-label={`${pkg.title}: ${pkg.tagline}`}
    >
      {/* D'LIFE shadow sits behind the bottom panel only */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[225px] shadow-[0_3px_25px_rgba(0,0,0,0.1)]"
      />
      <div className="pack-shine relative z-10 h-[258px] overflow-hidden bg-[#2b172c] min-[576px]:h-[266px] min-[992px]:h-[280px] min-[1441px]:h-[335px] min-[1600px]:h-[355px]">
        <SmartImage
          media={pkg.heroImage}
          label={pkg.title}
          seed={pkg.slug}
          sizes="(min-width: 992px) 33vw, (min-width: 576px) 50vw, 100vw"
        />
        <div className="absolute inset-x-0 bottom-0 z-10 mx-auto flex min-h-[90px] w-fit min-w-[220px] max-w-[84%] flex-col items-center justify-center bg-white/65 px-[13px] pb-[10px] pt-[18px] text-center uppercase text-black min-[992px]:min-h-[110px] min-[992px]:min-w-[265px]">
          {pkg.eyebrow ? (
            <span className="text-[17px] font-normal leading-[normal] min-[576px]:text-[18px] min-[992px]:text-[26px]">
              {pkg.eyebrow}
            </span>
          ) : null}
          <span className="py-1 text-[23px] font-black leading-[normal] text-[#814882] min-[576px]:text-[24px] min-[992px]:text-[35px]">
            {pkg.title}
          </span>
        </div>
      </div>
      <div className="relative z-10 bg-white px-[15px] pb-[22px] pt-[22px] text-center min-[992px]:pb-[35px] min-[992px]:pt-[25px]">
        <PriceTag pkg={pkg} variant="card" />
        <div className="text-[14px] uppercase leading-[normal] text-black">{pkg.tagline}</div>
      </div>
    </Link>
  )
}
