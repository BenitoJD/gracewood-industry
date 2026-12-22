import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { SmartImage } from '@/components/ui/SmartImage'
import { cn } from '@/lib/format'
import type { Media } from '@/lib/types'

export type ModelCardItem = {
  id: number | string
  slug: string
  name: string
  href: string
  media?: Media | number | null
}

const DEFAULT_HEIGHT =
  'h-[126px] min-[576px]:h-[170px] min-[768px]:h-[200px] min-[992px]:h-[230px] min-[1200px]:h-[290px] min-[1441px]:h-[340px] min-[1551px]:h-[396px]'

const DEFAULT_NAME =
  'pb-2 text-[12px] min-[576px]:pb-3 min-[576px]:text-[15px] min-[768px]:pb-[14px] min-[768px]:text-[18px] min-[992px]:pb-4 min-[992px]:text-[20px] min-[1200px]:pb-[18px] min-[1200px]:text-[22px] min-[1441px]:pb-5 min-[1441px]:text-[24px]'

/**
 * D'LIFE photo-tile model card (`.kitchenBx`): fixed-height image, bottom 20% black gradient,
 * bottom-centered white name, hover scale 1.08 over 600ms. No border, radius, price or meta.
 */
export function ModelCard({
  item,
  heightClass,
  nameClass,
  sizes = '(min-width: 1200px) 25vw, (min-width: 992px) 25vw, 33vw',
  priority,
  className,
}: {
  item: ModelCardItem
  heightClass?: string
  nameClass?: string
  sizes?: string
  priority?: boolean
  className?: string
}) {
  return (
    <Link
      href={item.href}
      className={cn('group relative block w-full overflow-hidden bg-[#f0e9de] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5a3522]', heightClass ?? DEFAULT_HEIGHT, className)}
    >
      <SmartImage
        media={item.media}
        alt={
          item.media && typeof item.media === 'object' && typeof item.media.alt === 'string' && item.media.alt
            ? item.media.alt
            : `${item.name} reference photo`
        }
        label={item.name}
        seed={item.slug}
        sizes={sizes}
        priority={priority}
        className="transition-transform duration-[600ms] ease-out group-hover:scale-[1.08]"
      />
      <span className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[20%] bg-gradient-to-t from-black to-transparent opacity-80" aria-hidden="true" />
      <span className="relative z-[2] flex h-full w-full items-end justify-center px-1.5 text-center">
        <span className={cn('line-clamp-2 font-medium text-white', nameClass ?? DEFAULT_NAME, 'leading-[normal]')}>{item.name}</span>
      </span>
    </Link>
  )
}
