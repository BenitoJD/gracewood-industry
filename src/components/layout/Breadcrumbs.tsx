import { ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { JsonLd } from '@/components/seo/JsonLd'
import { breadcrumbSchema } from '@/lib/seo'

export type Crumb = { name: string; path: string }

export function Breadcrumbs({ items, tone = 'light' }: { items: Crumb[]; tone?: 'light' | 'dark' }) {
  const all: Crumb[] = [{ name: 'Home', path: '/' }, ...items]
  return (
    <>
      <JsonLd data={breadcrumbSchema(all)} />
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
