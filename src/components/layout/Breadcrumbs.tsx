import { ChevronRight } from 'lucide-react'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { cn } from '@/lib/format'

export type Crumb = { name: string; path: string }

export function Breadcrumbs({ items, tone = 'light' }: { items: Crumb[]; tone?: 'light' | 'dark' }) {
  const all: Crumb[] = [{ name: 'Home', path: '/' }, ...items]
  // Pages using visible breadcrumbs emit BreadcrumbList JSON-LD in their own @graph; don't duplicate it.
  return (
    <>
      <nav aria-label="Breadcrumb" className={tone === 'dark' ? 'text-white/65' : 'text-muted'}>
        <ol className="flex flex-wrap items-center gap-1.5 text-xs md:text-[13px]">
          {all.map((item, i) => {
            const last = i === all.length - 1
            return (
              <li key={item.path} className="inline-flex items-center gap-1.5">
                {last ? (
                  <span aria-current="page" className={tone === 'dark' ? 'text-white' : 'text-ink'}>
                    {item.name}
                  </span>
                ) : (
                  <Link href={item.path} className={tone === 'dark' ? 'transition-colors hover:text-white' : 'transition-colors hover:text-evergreen'}>
                    {item.name}
                  </Link>
                )}
                {!last ? <ChevronRight className="size-3.5 opacity-60" aria-hidden="true" /> : null}
              </li>
            )
          })}
        </ol>
      </nav>
    </>
  )
}

/** D'LIFE inner-page breadcrumb strip shown below a banner (hidden on phones). */
export function BreadcrumbBar({
  items,
  tone = 'white',
  className,
}: {
  items: Crumb[]
  tone?: 'white' | 'sand'
  className?: string
}) {
  const all: Crumb[] = [{ name: 'Home', path: '/' }, ...items]
  // Pages using BreadcrumbBar already emit BreadcrumbList JSON-LD in their own @graph; don't duplicate it.
  return (
    <>
      <div className={cn('hidden min-[576px]:block', tone === 'sand' ? 'bg-[#f7f2e9]' : 'bg-white', className)}>
        <div className="container-page py-[19px] min-[576px]:py-[15px] min-[768px]:py-[16px] min-[1200px]:py-5">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] leading-[19px] min-[768px]:text-[15px] min-[992px]:text-[16px] min-[1441px]:text-[17px]">
              {all.map((item, i) => {
                const last = i === all.length - 1
                return (
                  <li key={item.path} className="inline-flex items-center gap-2">
                    {last ? (
                      <span aria-current="page" className="text-[#4a4038]">
                        {item.name}
                      </span>
                    ) : (
                      <Link href={item.path} className="text-[#5a3522] transition-colors hover:text-[#7a5235]">
                        {item.name}
                      </Link>
                    )}
                    {!last ? <ChevronRight className="size-3 text-[#5a3522]/80" aria-hidden="true" /> : null}
                  </li>
                )
              })}
            </ol>
          </nav>
        </div>
      </div>
    </>
  )
}
