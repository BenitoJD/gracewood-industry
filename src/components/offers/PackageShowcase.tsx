import { SmartImage } from '@/components/ui/SmartImage'
import type { PackageDoc } from '@/lib/types'
import { InclusionsDisclosure } from './InclusionsDisclosure'
import { PriceTag } from './PriceTag'

/**
 * Job-work package showpiece shared by /offers (anchored listing) and /offers/[slug] (detail):
 * full-bleed package image with bottom-centred translucent title/rate plate, then the cream
 * inclusions panel with two-column scope-group lists and the three outlined CTA buttons.
 */
export function PackageShowcase({
  pkg,
  index = 0,
  mode = 'listing',
  priority = false,
  className,
}: {
  pkg: PackageDoc
  index?: number
  mode?: 'listing' | 'detail'
  priority?: boolean
  className?: string
}) {
  const Heading = mode === 'detail' ? 'h1' : 'h2'

  return (
    <section id={pkg.slug} className={className}>
      <article className="relative bg-white text-center text-black">
        {/* Image + bottom-centred translucent plate */}
        <div className="relative h-[260px] overflow-hidden min-[576px]:h-[320px] min-[768px]:h-[380px] min-[992px]:h-[68vh] min-[992px]:max-h-[660px] min-[992px]:min-h-[480px]">
          <SmartImage
            media={pkg.heroImage}
            label={pkg.title}
            alt={`${pkg.title} job-work package: ${pkg.tagline}`}
            seed={pkg.slug}
            sizes="(min-width: 992px) 1320px, 100vw"
            priority={priority}
          />
          <div className="absolute inset-x-0 bottom-0 z-10 mx-auto w-fit min-w-[260px] max-w-[calc(100%_-_40px)] bg-white/65 px-[13px] pb-[10px] pt-[18px] uppercase text-black min-[992px]:w-[600px] min-[992px]:min-w-[600px] min-[992px]:max-w-[600px]">
            {mode !== 'detail' && pkg.eyebrow ? (
              <div className="text-[17px] font-normal leading-[normal] min-[576px]:text-[20px] min-[992px]:text-[23px] min-[1200px]:text-[26px]">
                {pkg.eyebrow}
              </div>
            ) : null}
            <Heading className="py-1 text-[23px] font-black leading-[normal] text-[#1f3d30] min-[576px]:text-[26px] min-[992px]:text-[30px] min-[1200px]:text-[35px]">
              {pkg.title}
            </Heading>
            {/* Desktop-only tagline + price live on the plate; mobile shows them in the cream panel */}
            <div className="hidden min-[992px]:block">
              <div className="pt-1 text-[14px] font-normal leading-[normal] min-[1200px]:text-[15px]">{pkg.tagline}</div>
              <PriceTag pkg={pkg} variant="plate" className="mt-1" />
            </div>
          </div>
        </div>

        {/* Cream inclusions panel (client child handles mobile collapse) */}
        <InclusionsDisclosure pkg={pkg} index={index} mode={mode} />
      </article>
    </section>
  )
}
