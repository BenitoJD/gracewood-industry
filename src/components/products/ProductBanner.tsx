import { Container } from '@/components/ui/Section'
import { SmartImage } from '@/components/ui/SmartImage'
import { one } from '@/lib/data'
import type { Media } from '@/lib/types'
import { cn } from '@/lib/format'
import { getInteriorMediaPool, pickMedia } from './bannerMedia'

export type ProductBannerProps = {
  /** hub/category: 1920×670-style photo with a two-line caption; subcategory: caption-less natural ratio photo. */
  variant: 'hub' | 'category' | 'subcategory'
  strong?: string
  light?: string
  image?: Media | number | null
  mobileImage?: Media | number | null
  seed?: string
  className?: string
}

/**
 * D'LIFE product templates' banner (P0-1):
 * - hub/category: full-bleed photo (portrait ratio on phones, wide 1920/670 crop on desktop) under the
 *   transparent header, with a bottom-anchored two-line caption (medium underlined + light line).
 * - subcategory: caption-less photo preserving the 1366×621 natural ratio.
 * No breadcrumbs, eyebrow, description or buttons live inside the banner.
 */
export async function ProductBanner({ variant, strong, light, image, mobileImage, seed = 'products', className }: ProductBannerProps) {
  const explicit = one(image)
  const explicitMobile = one(mobileImage)
  const pool = !explicit || !explicitMobile ? await getInteriorMediaPool() : []
  const desktop = explicit ?? pickMedia(pool, `${seed}-desktop`)
  const mobile = explicitMobile ?? explicit ?? pickMedia(pool, `${seed}-mobile`, 1)
  const altText = strong ? `${strong}${light ? `: ${light}` : ''}` : (desktop?.alt || 'Gracewood Industry machined panels')

  if (variant === 'subcategory') {
    return (
      <section className={cn('hero-under-header relative isolate w-full overflow-hidden bg-[#14110d]', className)}>
        <div className="relative aspect-[4/3] w-full min-[468px]:aspect-[1366/621] min-[1921px]:aspect-auto min-[1921px]:h-[min(760px,72svh)]">
          <div className="absolute inset-0 hidden min-[468px]:block">
            <SmartImage
              media={desktop}
              alt={altText}
              label={seed}
              seed={`sub-banner-${seed}`}
              sizes="(min-width: 468px) 100vw, 1px"
              priority
            />
          </div>
          <div className="absolute inset-0 min-[468px]:hidden">
            <SmartImage
              media={mobile}
              alt={altText}
              label={seed}
              seed={`sub-banner-m-${seed}`}
              sizes="(max-width: 467px) 100vw, 1px"
              priority
            />
          </div>
        </div>
      </section>
    )
  }

  return (
    <section
      className={cn(
        'hero-under-header relative isolate w-full overflow-hidden bg-[#2a1e16] text-white',
        'aspect-[428/745] min-[468px]:aspect-[1920/670] min-[1921px]:aspect-auto min-[1921px]:h-[min(760px,72svh)]',
        className,
      )}
    >
      {/* Desktop / tablet art-directed photo */}
      <div className="absolute inset-0 hidden min-[468px]:block">
        <SmartImage media={desktop} alt="" label={seed} seed={`banner-${seed}`} sizes="(min-width: 468px) 100vw, 1px" priority />
      </div>
      {/* Phone portrait photo */}
      <div className="absolute inset-0 min-[468px]:hidden">
        <SmartImage media={mobile} alt="" label={seed} seed={`banner-m-${seed}`} sizes="(max-width: 467px) 100vw, 1px" priority />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-[#0b1410]/80 via-[#0b1410]/25 to-transparent"
      />
      {strong ? (
        <div className="absolute inset-0 z-10 flex -translate-y-[45%] items-end min-[468px]:-translate-y-[5%] min-[576px]:-translate-y-[25px] min-[768px]:-translate-y-[40px] min-[992px]:-translate-y-[70px] min-[1441px]:-translate-y-[125px]">
          <Container>
            <div className="max-w-[1200px] text-[26px] font-medium leading-[32px] text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.5)] min-[468px]:text-[20px] min-[468px]:leading-[26px] min-[768px]:text-[29px] min-[768px]:leading-[36px] min-[992px]:text-[46px] min-[992px]:leading-[52px] min-[1200px]:text-[52px] min-[1200px]:leading-[56px] min-[1441px]:text-[60px] min-[1441px]:leading-[75px]">
              <strong className="inline border-b-2 border-white font-medium">{strong}</strong>
              {light ? (
                <>
                  <br />
                  <span className="block font-light">{light}</span>
                </>
              ) : null}
            </div>
          </Container>
        </div>
      ) : null}
    </section>
  )
}
