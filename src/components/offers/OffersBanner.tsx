import { SmartImage } from '@/components/ui/SmartImage'
import type { Media } from '@/lib/types'

/**
 * Image-only inner banner for /offers. Keeps `.hero-under-header` so the global transparent header
 * sits over the photograph (same behaviour as D'LIFE #InnerBanner). No text or buttons over the image.
 */
export function OffersBanner({ media }: { media: Media | null }) {
  return (
    <section className="hero-under-header relative isolate overflow-hidden bg-[#2b172c]" aria-label="Gracewood package offers">
      <div className="relative aspect-[428/745] w-full min-[468px]:aspect-[1920/670]">
        <SmartImage
          media={media}
          alt=""
          label="Gracewood package offers"
          seed="offers-banner"
          sizes="100vw"
          priority
        />
      </div>
    </section>
  )
}
