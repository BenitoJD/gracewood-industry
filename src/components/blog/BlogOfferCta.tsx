import Link from 'next/link'
import { SmartImage } from '@/components/ui/SmartImage'
import { formatINR } from '@/lib/format'
import type { PackageDoc } from '@/lib/types'

/**
 * Compact job-work package card shown below the guides listing inside the main white column
 * (replaces the duplicate Recent/Package sidebar blocks on index & archive layouts and
 * keeps both desktop columns visually balanced).
 */
export function BlogOfferCta({ pkg }: { pkg: PackageDoc }) {
  return (
    <section aria-labelledby="journal-offer" className="mt-6 border-t border-[#e4d9cb] pt-8">
      <div className="flex flex-col gap-5 min-[768px]:flex-row min-[768px]:items-center min-[768px]:gap-7">
        <Link
          href={`/offers/${pkg.slug}`}
          className="group relative block h-[200px] w-full shrink-0 overflow-hidden bg-[#f0e9de] min-[768px]:h-[220px] min-[768px]:w-[300px]"
          aria-label={`${pkg.title} job-work package`}
        >
          <SmartImage
            media={pkg.heroImage}
            label={pkg.title}
            seed={pkg.slug}
            sizes="(min-width: 768px) 300px, 100vw"
            className="object-cover transition-transform duration-[600ms] ease-out group-hover:scale-[1.06]"
          />
          <span className="absolute bottom-0 left-1/2 flex min-h-[78px] w-[220px] -translate-x-1/2 flex-col items-center justify-center bg-white/65 px-[13px] pb-[10px] pt-[16px] text-center uppercase text-black">
            {pkg.eyebrow ? <span className="text-[16px] font-normal leading-[20px]">{pkg.eyebrow}</span> : null}
            <span className="text-[22px] font-black leading-[26px]">{pkg.title}</span>
          </span>
        </Link>
        <div className="min-w-0 flex-1 text-center min-[768px]:text-left">
          <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-[#1f3d30]">Job-work package</p>
          <h2 id="journal-offer" className="mt-1 font-display text-[22px] font-medium leading-[28px] text-black">
            {pkg.title}
          </h2>
          {pkg.tagline ? <p className="mt-1.5 text-[14px] leading-[22px] text-[#4a4038]">{pkg.tagline}</p> : null}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 min-[768px]:justify-start">
            <span className="mr-1 text-[12px] uppercase leading-6 text-[#4a4038]">From</span>
            <span className="text-[22px] font-semibold leading-[27px] text-[#1f3d30]">{formatINR(pkg.offerPrice)}*</span>
          </div>
          <p className="mt-1 text-[12px] leading-[18px] text-[#4a4038]">
            Per 8×4 sheet, machine work only. Customer-supplied boards; GST extra. Final quote confirmed after cut-list review.
          </p>
          <Link
            href="/contact"
            className="btn-sweep mt-4 inline-flex h-[45px] w-fit items-center justify-center rounded-lg bg-[#1f3d30] px-5 text-[13px] font-medium leading-[normal] text-white [--sweep-color:#3b6350]"
          >
            Send your cut list for a quote
          </Link>
        </div>
      </div>
    </section>
  )
}
