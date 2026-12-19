import Link from 'next/link'
import { CutoutHeading } from '@/components/locations/typography'
import { SmartImage } from '@/components/ui/SmartImage'
import type { ProductCategory } from '@/lib/types'

type MosaicRoom = {
  room: ProductCategory
  label: string
}

const ROOM_SPEC: { slug: string; label: string; fallback: string }[] = [
  { slug: 'kitchen', label: 'Kitchen', fallback: 'Kitchen' },
  { slug: 'bedroom', label: 'Bedroom', fallback: 'Bedroom' },
  { slug: 'living-room', label: 'Living', fallback: 'Living' },
  { slug: 'dining-room', label: 'Dining', fallback: 'Dining' },
]

function Tile({ item, className, sizes }: { item: MosaicRoom; className: string; sizes: string; big?: boolean }) {
  return (
    <Link
      href={`/products/${item.room.slug}`}
      className={`group relative block overflow-hidden bg-white ${className}`}
    >
      <span className="absolute inset-0 overflow-hidden transition-all duration-500 ease-out group-hover:scale-[1.1] group-hover:opacity-20 group-focus-visible:scale-[1.1] group-focus-visible:opacity-20 motion-reduce:transition-none">
        <SmartImage media={item.room.heroImage} label={item.label} seed={item.room.slug} sizes={sizes} />
      </span>
      <span className="absolute inset-0 z-10 grid place-items-center px-2 text-center font-display font-black uppercase leading-none tracking-tight text-white transition-colors duration-500 group-hover:text-[#814882] group-focus-visible:text-[#814882] text-[32px] min-[992px]:text-[56px] min-[1200px]:text-[68px] min-[1440px]:text-[80px]">
        {item.label}
      </span>
    </Link>
  )
}

/**
 * D'LIFE "100% Customized Interiors By Professionals" room mosaic.
 * 70/30 asymmetric layout (kitchen top-left; bedroom + living bottom-left; dining tall right).
 */
export function RoomMosaic({
  rooms,
  heading = '100% Customized Interiors By Professionals',
  ctaHref = '/contact#enquiry',
  ctaLabel = 'Talk to Our Design Consultant',
}: {
  rooms: ProductCategory[]
  heading?: string
  ctaHref?: string
  ctaLabel?: string
}) {
  const items: MosaicRoom[] = ROOM_SPEC.map((spec) => {
    const found =
      rooms.find((r) => r.slug === spec.slug && (r.parent === null || r.parent === undefined || typeof r.parent === 'object')) ||
      rooms.find((r) => r.slug === spec.slug) ||
      rooms.find((r) => r.name?.toLowerCase() === spec.fallback.toLowerCase())
    return found ? { room: found, label: spec.label } : null
  }).filter((x): x is MosaicRoom => Boolean(x))

  if (items.length < 4) return null
  const [kitchen, bedroom, living, dining] = items

  return (
    <section className="bg-[#f8f8f8] pb-[45px] pt-[45px] min-[992px]:pb-[55px] min-[992px]:pt-[65px]">
      <div className="container-page">
        <CutoutHeading>{heading}</CutoutHeading>

        {/* Desktop 70/30 mosaic */}
        <div className="hidden h-[646px] grid-cols-[928fr_392fr] gap-[6px] min-[992px]:grid">
          <div className="grid min-w-0 grid-rows-2 gap-[6px]">
            <Tile item={kitchen} className="h-full w-full" sizes="(min-width: 992px) 68vw, 70vw" big />
            <div className="grid grid-cols-2 gap-[6px]">
              <Tile item={bedroom} className="h-full w-full" sizes="34vw" />
              <Tile item={living} className="h-full w-full" sizes="34vw" />
            </div>
          </div>
          <Tile item={dining} className="h-full w-full" sizes="30vw" />
        </div>

        {/* Mobile mosaic */}
        <div className="flex flex-col gap-[3px] min-[992px]:hidden">
          <Tile item={kitchen} className="h-[195px] w-full" sizes="(max-width: 991px) 100vw, 1px" big />
          <div className="grid h-[155px] grid-cols-2 gap-[3px]">
            <Tile item={bedroom} className="h-full w-full" sizes="50vw" />
            <Tile item={living} className="h-full w-full" sizes="50vw" />
          </div>
          <Tile item={dining} className="h-[195px] w-full" sizes="(max-width: 991px) 100vw, 1px" big />
        </div>

        <div className="mt-[30px] text-center min-[992px]:mt-[52px]">
          <Link href={ctaHref} className="dl-btn-main btn-sweep">
            {ctaLabel}
          </Link>
        </div>
      </div>
    </section>
  )
}
