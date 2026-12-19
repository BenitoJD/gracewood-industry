import Link from 'next/link'
import { SmartImage } from '@/components/ui/SmartImage'
import type { Media } from '@/lib/types'

type MosaicKey = 'living' | 'bedroom' | 'kitchen' | 'partition' | 'dining' | 'kids'

export type RoomsMosaicMedia = Partial<Record<MosaicKey, Media | number | null>>

type Tile = {
  key: MosaicKey
  label: string
  href: string
}

const TILES: Record<MosaicKey, Tile> = {
  living: { key: 'living', label: 'LIVING', href: '/products/living-room' },
  bedroom: { key: 'bedroom', label: 'BEDROOM', href: '/products/bedroom' },
  kitchen: { key: 'kitchen', label: 'KITCHEN', href: '/products/kitchen' },
  partition: { key: 'partition', label: 'PARTITION', href: '/products/living-room/living-dining-partition' },
  dining: { key: 'dining', label: 'DINING', href: '/products/dining-room' },
  kids: { key: 'kids', label: 'KIDSROOM', href: '/products/kids-room' },
}

/**
 * D'LIFE hub asymmetric 6-tile room mosaic (1320×860 at 1440, 62/38 split):
 * desktop tiles 4px apart, uppercase black-weight centered overlay titles, hover washes the photo
 * to 20% opacity over white, scales 1.1 and turns the title purple. Mobile is a 2-col tile grid.
 */
export function RoomsMosaic({ media }: { media: RoomsMosaicMedia }) {
  const tile = (key: MosaicKey, sizes: string) => {
    const t = TILES[key]
    return (
      <Link
        href={t.href}
        className="group relative block h-full w-full overflow-hidden bg-white focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#814882]"
      >
        <div className="absolute inset-0 bg-white">
          <SmartImage
            media={media[key]}
            alt=""
            seed={`mosaic-${key}`}
            sizes={sizes}
            className="transition-all duration-500 ease-out group-hover:scale-110 group-hover:opacity-20"
          />
        </div>
        <span className="pointer-events-none absolute left-1/2 top-1/2 z-[1] w-full -translate-x-1/2 -translate-y-1/2 px-2 text-center text-[32px] font-black uppercase leading-none text-white transition-colors duration-500 group-hover:text-evergreen min-[468px]:text-[38px] min-[576px]:text-[40px] min-[768px]:text-[42px] min-[992px]:text-[46px] min-[1200px]:text-[58px] min-[1441px]:text-[64px] min-[1551px]:text-[72px]">
          {t.label}
        </span>
      </Link>
    )
  }

  return (
    <>
      {/* Desktop / tablet mosaic */}
      <div className="-m-[2px] hidden h-[720px] flex-wrap min-[992px]:flex min-[1200px]:h-[860px] min-[1441px]:h-[990px] min-[1551px]:h-[1160px]">
        <div className="flex h-full w-[62%] flex-wrap">
          <div className="h-[33%] w-full p-[2px]">{tile('living', '(min-width: 992px) 62vw, 100vw')}</div>
          <div className="flex h-[67%] w-full">
            <div className="flex h-full w-1/2 flex-col">
              <div className="h-1/2 p-[2px]">{tile('bedroom', '(min-width: 992px) 31vw, 50vw')}</div>
              <div className="h-1/2 p-[2px]">{tile('kitchen', '(min-width: 992px) 31vw, 50vw')}</div>
            </div>
            <div className="h-full w-1/2 p-[2px]">{tile('partition', '(min-width: 992px) 31vw, 50vw')}</div>
          </div>
        </div>
        <div className="flex h-full w-[38%] flex-wrap">
          <div className="h-[66%] w-full p-[2px]">{tile('dining', '(min-width: 992px) 38vw, 50vw')}</div>
          <div className="h-[34%] w-full p-[2px]">{tile('kids', '(min-width: 992px) 38vw, 50vw')}</div>
        </div>
      </div>

      {/* Mobile 2-col tiles */}
      <div className="-m-[2px] flex flex-wrap min-[992px]:hidden">
        {(['living', 'bedroom', 'kitchen', 'partition', 'dining', 'kids'] as MosaicKey[]).map((key) => (
          <div key={key} className="w-1/2 p-[2px]">
            <div className="h-[146px] min-[576px]:h-[190px] min-[768px]:h-[240px]">{tile(key, '50vw')}</div>
          </div>
        ))}
      </div>
    </>
  )
}
