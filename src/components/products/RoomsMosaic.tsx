import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { SmartImage } from '@/components/ui/SmartImage'
import type { Media } from '@/lib/types'

type MosaicKey =
  | 'kitchen-components'
  | 'wardrobe-components'
  | 'furniture-parts'
  | 'shutters-doors'
  | 'feature-panels'
  | 'drawer-hardware-parts'

export type RoomsMosaicMedia = Partial<Record<MosaicKey, Media | number | null>>

type Tile = {
  key: MosaicKey
  label: string
  href: string
}

const TILES: Record<MosaicKey, Tile> = {
  'kitchen-components': { key: 'kitchen-components', label: 'KITCHEN', href: '/products/kitchen-components' },
  'wardrobe-components': { key: 'wardrobe-components', label: 'WARDROBE', href: '/products/wardrobe-components' },
  'furniture-parts': { key: 'furniture-parts', label: 'FURNITURE', href: '/products/furniture-parts' },
  'shutters-doors': { key: 'shutters-doors', label: 'SHUTTERS & DOORS', href: '/products/shutters-doors' },
  'feature-panels': { key: 'feature-panels', label: 'FEATURE PANELS', href: '/products/feature-panels' },
  'drawer-hardware-parts': {
    key: 'drawer-hardware-parts',
    label: 'DRAWER & HARDWARE',
    href: '/products/drawer-hardware-parts',
  },
}

/**
 * D'LIFE hub asymmetric 6-tile component mosaic (1320×860 at 1440, 62/38 split):
 * desktop tiles 4px apart, uppercase black-weight centered overlay titles, hover washes the photo
 * to 20% opacity over white, scales 1.1 and turns the title purple. Mobile is a 2-col tile grid.
 */
export function RoomsMosaic({ media }: { media: RoomsMosaicMedia }) {
  const tile = (key: MosaicKey, sizes: string) => {
    const t = TILES[key]
    return (
      <Link
        href={t.href}
        className="@container group relative block h-full w-full overflow-hidden bg-white focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#5a3522]"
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
        <span className="pointer-events-none absolute left-1/2 top-1/2 z-[1] w-full -translate-x-1/2 -translate-y-1/2 px-2 text-center font-black uppercase leading-[1.05] text-white transition-colors duration-500 group-hover:text-evergreen [text-shadow:0_2px_18px_rgba(0,0,0,0.28)] break-words [font-size:clamp(0.9375rem,11.5cqw,2.625rem)] min-[992px]:leading-none min-[992px]:[font-size:min(46px,15cqw)] min-[1200px]:[font-size:min(58px,15cqw)] min-[1441px]:[font-size:min(64px,15cqw)] min-[1551px]:[font-size:min(72px,15cqw)]">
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
          <div className="h-[33%] w-full p-[2px]">{tile('kitchen-components', '(min-width: 992px) 62vw, 100vw')}</div>
          <div className="flex h-[67%] w-full">
            <div className="flex h-full w-1/2 flex-col">
              <div className="h-1/2 p-[2px]">{tile('wardrobe-components', '(min-width: 992px) 31vw, 50vw')}</div>
              <div className="h-1/2 p-[2px]">{tile('furniture-parts', '(min-width: 992px) 31vw, 50vw')}</div>
            </div>
            <div className="h-full w-1/2 p-[2px]">{tile('shutters-doors', '(min-width: 992px) 31vw, 50vw')}</div>
          </div>
        </div>
        <div className="flex h-full w-[38%] flex-wrap">
          <div className="h-[66%] w-full p-[2px]">{tile('feature-panels', '(min-width: 992px) 38vw, 50vw')}</div>
          <div className="h-[34%] w-full p-[2px]">{tile('drawer-hardware-parts', '(min-width: 992px) 38vw, 50vw')}</div>
        </div>
      </div>

      {/* Mobile 2-col tiles */}
      <div className="-m-[2px] flex flex-wrap min-[992px]:hidden">
        {(
          [
            'kitchen-components',
            'wardrobe-components',
            'furniture-parts',
            'shutters-doors',
            'feature-panels',
            'drawer-hardware-parts',
          ] as MosaicKey[]
        ).map((key) => (
          <div key={key} className="w-1/2 p-[2px]">
            <div className="h-[146px] min-[576px]:h-[190px] min-[768px]:h-[240px]">{tile(key, '50vw')}</div>
          </div>
        ))}
      </div>
    </>
  )
}
