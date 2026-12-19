import Link from 'next/link'
import { DlHeading } from '@/components/locations/typography'
import { SmartImage } from '@/components/ui/SmartImage'
import { formatLakh } from '@/lib/format'
import type { PackageDoc } from '@/lib/types'

/**
 * D'LIFE "Buy Direct" packages band:
 * 3 compact cards 431x390 (image 431x280 with white/65 title plate), price row, centered CTA.
 */
export function PackageBand({
  packages,
  city,
  tone = 'white',
  heading = 'Buy Direct – Save on Interior Packages',
  subline,
}: {
  packages: PackageDoc[]
  city?: string
  tone?: 'white' | 'sand'
  heading?: string
  subline?: string
}) {
  if (!packages.length) return null
  void subline
  const cards = packages.slice(0, 3)
  return (
    <section className={tone === 'sand' ? 'bg-[#f8f8f8] pb-[55px] pt-[40px] min-[992px]:pb-[78px] min-[992px]:pt-[50px]' : 'bg-white pb-[55px] pt-[40px] min-[992px]:pb-[72px] min-[992px]:pt-[68px]'}>
      <div className="container-page">
        <DlHeading className="mb-[24px] text-[20px] leading-[28px] min-[992px]:mb-[38px] min-[992px]:text-[34px] min-[992px]:leading-[38px]">{heading}</DlHeading>

        <div className="grid grid-cols-1 justify-items-center gap-[24px] min-[768px]:grid-cols-2 min-[992px]:grid-cols-3 min-[992px]:gap-[12px]">
          {cards.map((pkg) => (
            <Link
              key={pkg.id}
              href={`/offers/${pkg.slug}`}
              aria-label={`${pkg.title} interior package${city ? ` in ${city}` : ''}`}
              className="group block w-full max-w-[431px] bg-white shadow-[0_2px_16px_rgba(0,0,0,0.07)] transition-shadow duration-300 hover:shadow-[0_8px_28px_rgba(0,0,0,0.12)]"
            >
              <div className="relative h-[258px] w-full overflow-hidden bg-[#2b172c] min-[992px]:h-auto min-[992px]:aspect-[431/280]">
                <span className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.05]">
                  <SmartImage
                    media={pkg.heroImage}
                    label={pkg.title}
                    seed={pkg.slug}
                    sizes="(min-width: 992px) 33vw, (min-width: 768px) 45vw, 90vw"
                  />
                </span>
                <span className="absolute inset-x-0 bottom-0 mx-auto flex min-h-[83px] w-[192px] max-w-[76%] flex-col items-center justify-center bg-white/65 px-[10px] pb-[8px] pt-[12px] text-center uppercase leading-none text-black min-[992px]:min-h-[110px] min-[992px]:w-[265px] min-[992px]:px-[13px] min-[992px]:pb-[10px] min-[992px]:pt-[18px]">
                  {pkg.eyebrow ? (
                    <span className="whitespace-nowrap text-[15px] font-normal leading-[1.15] min-[992px]:text-[18px]">{pkg.eyebrow}</span>
                  ) : null}
                  <span className="mt-0.5 whitespace-nowrap text-[21px] font-black leading-none tracking-[0.01em] min-[992px]:text-[28px]">
                    {pkg.title}
                  </span>
                </span>
              </div>
              <div className="px-[15px] pb-[28px] pt-[22px] text-center min-[992px]:pb-[35px] min-[992px]:pt-[25px]">
                <div className="flex flex-wrap items-baseline justify-center gap-x-[12px] gap-y-1">
                  <span className="text-[15px] leading-none text-[#4c4c4c]">Offer</span>
                  <span className="text-[17px] leading-none text-[#4c4c4c] line-through decoration-1 min-[992px]:text-[22px]">
                    {formatLakh(pkg.originalPrice)}
                  </span>
                  <span className="text-[21px] font-semibold leading-none text-[#814882] min-[992px]:text-[25px]">
                    {formatLakh(pkg.offerPrice)}*
                  </span>
                </div>
                <p className="mt-2.5 text-[12px] leading-[18px] text-black min-[992px]:text-[14px] min-[992px]:leading-[20px]">
                  {pkg.tagline || `Interiors for a ${pkg.bhk || ''} home`}
                </p>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-[26px] text-center min-[992px]:mt-[45px]">
          <Link href="/offers" className="dl-btn-main btn-sweep">
            Explore All Packages &amp; Offers
          </Link>
        </div>
        <p className="mt-4 text-center text-[12px] leading-[18px] text-[#818285]">
          *Indicative starting prices. Final quote follows a free site measurement; excludes GST, electrical points and civil work.
        </p>
      </div>
    </section>
  )
}
