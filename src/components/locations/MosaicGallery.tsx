import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { SmartImage } from '@/components/ui/SmartImage'
import { getGalleryAlbums, one } from '@/lib/data'
import type { Media } from '@/lib/types'

/**
 * Asymmetric mosaic CTA for the machined components gallery.
 * Left column (796): wide top + two half tiles; right column (375): tall portrait.
 * Sizes scale proportionally on phones (350x310) with 6px gutters.
 */
export async function MosaicGallery({
  heading = 'See Machined Components from Our Job-Work Floor',
  ctaLabel = 'Send Your Cut List for a Quote',
  ctaHref = '/estimate',
}: {
  heading?: string
  ctaLabel?: string
  ctaHref?: string
}) {
  const albums = await getGalleryAlbums()
  const interior = albums
    .filter((a) => a.albumType !== 'factory')
    .flatMap((a) => (a.images || []).map((i) => one(i.image)))
    .filter((m): m is Media => Boolean(m && typeof m === 'object'))
  const factory = albums
    .filter((a) => a.albumType === 'factory')
    .flatMap((a) => (a.images || []).map((i) => one(i.image)))
    .filter((m): m is Media => Boolean(m && typeof m === 'object'))
  const pick = (i: number): Media | null => interior[i] ?? factory[i] ?? interior[i % Math.max(1, interior.length)] ?? null

  const interiorLabels = [
    'CNC nesting machine set up for an 8x4 panel sheet at Gracewood Industry',
    'Cold press lamination of customer-supplied boards at Gracewood Industry',
    'Edge banding line set up for shutter and shelf panels at Gracewood Industry',
    'Side boring heads for 32 mm shelf rows and hinge patterns at Gracewood Industry',
  ]
  const factoryLabels = [
    'Cold press lamination of panels at Gracewood Industry',
    'CNC nesting machine cutting panels at Gracewood Industry',
    'Edge banding machine finishing panel edges at Gracewood Industry',
    'Side boring machine drilling hinge and shelf-pin holes at Gracewood Industry',
  ]
  const defaultLabel = 'Gracewood machined components gallery'

  const pickTile = (i: number): { media: Media | null; label: string } => {
    if (interior[i]) return { media: interior[i], label: interiorLabels[i] ?? defaultLabel }
    if (factory[i]) return { media: factory[i], label: factoryLabels[i] ?? defaultLabel }
    if (interior.length) {
      const index = i % interior.length
      return { media: interior[index], label: interiorLabels[index] ?? defaultLabel }
    }
    if (factory.length) {
      const index = i % factory.length
      return { media: factory[index], label: factoryLabels[index] ?? defaultLabel }
    }
    return { media: pick(i), label: defaultLabel }
  }

  const tiles = [pickTile(0), pickTile(1), pickTile(2), pickTile(3)]

  return (
    <section className="bg-white pb-[50px] pt-[40px] min-[992px]:pb-[85px] min-[992px]:pt-[20px]">
      <div className="container-page">
        <h2 className="mx-auto mb-[24px] max-w-[700px] text-center font-display text-[22px] font-medium leading-[28px] text-black min-[992px]:mb-[38px] min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px]">
          {heading}
        </h2>

        <div className="mx-auto flex h-[310px] w-full max-w-[1177px] gap-[6px] min-[1200px]:h-[710px]">
          {/* Left column (796) */}
          <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
            <MosaicTile media={tiles[0].media} label={tiles[0].label} seed="mosaic-1" className="flex-[491]" sizes="(min-width: 1200px) 52vw, 60vw" />
            <div className="grid flex-[207] grid-cols-2 gap-[6px]">
              <MosaicTile media={tiles[1].media} label={tiles[1].label} seed="mosaic-2" sizes="(min-width: 1200px) 27vw, 30vw" />
              <MosaicTile media={tiles[2].media} label={tiles[2].label} seed="mosaic-3" sizes="(min-width: 1200px) 27vw, 30vw" />
            </div>
          </div>
          {/* Right column (375) */}
          <div className="relative w-[30%] shrink-0 overflow-hidden bg-[#eee] min-[1200px]:w-[375px]">
            <MosaicTile
              media={tiles[3].media}
              label={tiles[3].label}
              seed="mosaic-4"
              className="h-full w-full"
              sizes="(min-width: 1200px) 31vw, 30vw"
            />
          </div>
        </div>

        <div className="mt-[22px] text-center min-[992px]:mt-[48px]">
          <Link href={ctaHref} className="dl-btn-main btn-sweep">
            {ctaLabel}
          </Link>
        </div>
      </div>
    </section>
  )
}

function MosaicTile({
  media,
  label,
  seed,
  className,
  sizes,
}: {
  media: Media | null
  label: string
  seed: string
  className?: string
  sizes: string
}) {
  return (
    <Link
      href="/gallery"
      aria-label={label}
      className={`group relative block min-h-0 overflow-hidden bg-[#eee] ${className ?? 'h-full w-full'}`}
    >
      <span className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.04]">
        <SmartImage media={media} alt={label} label={label} seed={seed} sizes={sizes} />
      </span>
      <span className="pointer-events-none absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/10" aria-hidden="true" />
    </Link>
  )
}
