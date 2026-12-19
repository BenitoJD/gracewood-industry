import Link from 'next/link'
import { SmartImage } from '@/components/ui/SmartImage'
import { cn } from '@/lib/format'
import type { Media } from '@/lib/types'

export type MosaicTileItem = {
  title: string
  href: string
  image?: Media | number | null
  alt?: string
  label?: string
  seed?: string
  priority?: boolean
  titleClassName?: string
}

const TITLE_CLASS =
  'pointer-events-none absolute left-1/2 top-1/2 z-10 w-full -translate-x-1/2 -translate-y-1/2 px-2 text-center font-display font-black uppercase leading-[1.05] text-white transition-colors duration-500 ease-out group-hover:text-[#814882] group-focus-visible:text-[#814882] motion-reduce:transition-none'

function Tile({ item, sizes, index }: { item: MosaicTileItem; sizes: string; index: number }) {
  return (
    <Link
      href={item.href}
      className="group relative block h-full w-full overflow-hidden bg-white"
      aria-label={item.alt ? `${item.title}: ${item.alt}` : item.title}
    >
      <div className="absolute inset-0 overflow-hidden transition-all duration-500 ease-out group-hover:scale-[1.1] group-hover:opacity-20 group-focus-visible:scale-[1.1] group-focus-visible:opacity-20 motion-reduce:transition-none">
        <SmartImage
          media={item.image}
          alt={item.alt ?? item.title}
          label={item.label ?? item.title}
          seed={item.seed ?? item.title}
          sizes={sizes}
          priority={item.priority ?? index === 0}
          className="object-cover"
        />
      </div>
      <span className={cn(TITLE_CLASS, item.titleClassName, 'leading-[normal]')}>{item.title}</span>
    </Link>
  )
}

const MOBILE_TITLE =
  'text-[26px] min-[390px]:text-[32px] min-[468px]:text-[38px] min-[576px]:text-[40px] min-[768px]:text-[42px]'
// Single-word titles of 9+ characters need a touch less size on narrow tile widths.
const MOBILE_TITLE_LONG =
  'px-1 text-[26px] min-[390px]:text-[27px] min-[468px]:text-[32px] min-[576px]:text-[38px] min-[768px]:text-[42px]'
const DESKTOP_TITLE =
  'min-[992px]:text-[clamp(38px,4.2vw,46px)] min-[1200px]:text-[58px] min-[1441px]:text-[64px] min-[1551px]:text-[72px] min-[1681px]:text-[80px]'

function mobileTitleFor(item: MosaicTileItem) {
  return !item.title.includes(' ') && item.title.length >= 9 ? MOBILE_TITLE_LONG : MOBILE_TITLE
}

/**
 * D'LIFE #custom-made-home mosaic: 6 photo tiles in a 62/38 pinwheel on desktop (860px at 1440)
 * and a 2-column grid on mobile. Titles are giant 900-weight uppercase words; hovering washes the
 * photo out to white, zooms it 1.1x and turns the title purple.
 */
export function MosaicTiles({ items, className }: { items: MosaicTileItem[]; className?: string }) {
  const tiles = items.slice(0, 6)
  if (tiles.length < 6) return null

  return (
    <div className={cn('w-full', className)}>
      {/* Desktop pinwheel */}
      <div className="relative -mx-[2px] hidden h-[720px] min-[992px]:flex min-[1200px]:h-[860px] min-[1441px]:h-[990px] min-[1551px]:h-[1160px]">
        <div className="flex h-full w-[62%] flex-col">
          <div className="h-[33%] p-[2px]">
            <Tile
              item={{
                ...tiles[0],
                titleClassName: cn(mobileTitleFor(tiles[0]), DESKTOP_TITLE, tiles[0].titleClassName),
              }}
              sizes="(min-width: 1440px) 50vw, 52vw"
              index={0}
            />
          </div>
          <div className="flex h-[67%] w-full">
            <div className="flex h-full w-1/2 flex-col">
              <div className="h-1/2 p-[2px]">
                <Tile
                  item={{
                    ...tiles[1],
                    titleClassName: cn(mobileTitleFor(tiles[1]), DESKTOP_TITLE, tiles[1].titleClassName),
                  }}
                  sizes="(min-width: 1440px) 26vw, 30vw"
                  index={1}
                />
              </div>
              <div className="h-1/2 p-[2px]">
                <Tile
                  item={{
                    ...tiles[2],
                    titleClassName: cn(mobileTitleFor(tiles[2]), DESKTOP_TITLE, tiles[2].titleClassName),
                  }}
                  sizes="(min-width: 1440px) 26vw, 30vw"
                  index={2}
                />
              </div>
            </div>
            <div className="h-full w-1/2 p-[2px]">
              <Tile
                item={{
                  ...tiles[3],
                  titleClassName: cn(mobileTitleFor(tiles[3]), DESKTOP_TITLE, tiles[3].titleClassName),
                }}
                sizes="(min-width: 1440px) 26vw, 30vw"
                index={3}
              />
            </div>
          </div>
        </div>
        <div className="flex h-full w-[38%] flex-col">
          <div className="h-[66%] p-[2px]">
            <Tile
              item={{
                ...tiles[4],
                titleClassName: cn(mobileTitleFor(tiles[4]), DESKTOP_TITLE, tiles[4].titleClassName),
              }}
              sizes="(min-width: 1440px) 32vw, 36vw"
              index={4}
            />
          </div>
          <div className="h-[34%] p-[2px]">
            <Tile
              item={{
                ...tiles[5],
                titleClassName: cn(mobileTitleFor(tiles[5]), DESKTOP_TITLE, tiles[5].titleClassName),
              }}
              sizes="(min-width: 1440px) 32vw, 36vw"
              index={5}
            />
          </div>
        </div>
      </div>

      {/* Mobile 2-column grid */}
      <div className="grid grid-cols-2 gap-1 min-[992px]:hidden">
        {tiles.map((item, i) => (
          <div key={`${item.href}-${i}`} className="relative h-[142px] min-[576px]:h-[190px] min-[768px]:h-[240px]">
            <Tile
              item={{
                ...item,
                priority: item.priority ?? i === 0,
                titleClassName: cn(mobileTitleFor(item), item.titleClassName),
              }}
              sizes="50vw"
              index={i}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
