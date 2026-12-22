import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { SmartImage } from '@/components/ui/SmartImage'
import { cn } from '@/lib/format'
import type { Media } from '@/lib/types'

export type EditorialRow = {
  title: string
  body: string
  ctaLabel?: string
  ctaHref?: string
  image: Media | number | null
  seed: string
}

/**
 * D'LIFE #FlxSection two alternating editorial rows on #f7f2e9.
 * Desktop: 50/50 rows (row 1 text left/image right; row 2 image left/text right).
 * Mobile: image on top (190px), text below with 25/32 padding.
 */
export function EditorialRows({ rows, className }: { rows: EditorialRow[]; className?: string }) {
  return (
    <section className={cn('bg-[#f7f2e9]', className)}>
      <div className="container-page">
        {rows.map((row, i) => {
          const even = i % 2 === 0
          return (
            <div key={row.title} className="grid items-center gap-0 min-[992px]:grid-cols-2">
              <div
                className={cn(
                  'relative order-1 h-[169px] overflow-hidden bg-[#ece2d6] min-[576px]:h-[260px] min-[992px]:order-none',
                  even ? 'min-[992px]:order-2 min-[992px]:h-[502px]' : 'min-[992px]:order-1 min-[992px]:h-[502px]',
                )}
              >
                <SmartImage
                  media={row.image}
                  label={row.title}
                  seed={row.seed}
                  sizes="(min-width: 992px) 50vw, 100vw"
                />
              </div>
              <div
                className={cn(
                  'order-2 flex flex-col justify-center py-[25px] pb-[32px] min-[992px]:order-none min-[992px]:py-[30px]',
                  even ? 'min-[992px]:order-1 min-[992px]:pr-[60px]' : 'min-[992px]:order-2 min-[992px]:pl-[60px]',
                )}
              >
                <h3 className="mb-[10px] font-display text-[22px] font-medium leading-[24px] text-[#241c16] min-[992px]:mb-[15px] min-[992px]:text-[33px] min-[992px]:font-normal min-[992px]:leading-[33.6px]">
                  {row.title}
                </h3>
                <p className="text-justify font-display text-[15px] leading-[22px] text-[#4a4038] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
                  {row.body}
                </p>
                {row.ctaLabel && row.ctaHref ? (
                  <div className="mt-[22px] min-[992px]:mt-[30px]">
                    <Link href={row.ctaHref} className="dl-btn-main btn-sweep mx-0">
                      {row.ctaLabel}
                    </Link>
                  </div>
                ) : null}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
