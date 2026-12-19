import { ArrowUpRight, Search, X } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHero } from '@/components/layout/PageHero'
import { CtaBand } from '@/components/sections/CtaBand'
import { ButtonLink } from '@/components/ui/Button'
import { Container, Section } from '@/components/ui/Section'
import { getRooms, one, searchSite } from '@/lib/data'
import { formatINR, formatLakh } from '@/lib/format'
import { buildMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: 'Search',
    description: 'Search Gracewood Industry: packages, products, projects, guides, services and locations.',
    path: '/search',
    noIndex: true,
  })
}

const SUGGESTIONS = ['Modular kitchen', '2BHK package', 'Wardrobe', 'Nagercoil', 'CNC cutting', 'Interior cost', 'TV unit', 'Tirunelveli']

type Props = { searchParams: Promise<{ q?: string | string[] }> }

export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams
  const q = (typeof sp.q === 'string' ? sp.q : Array.isArray(sp.q) ? sp.q[0] : '')?.trim() || ''
  const results = q.length >= 2 ? await searchSite(q) : null
  const rooms = await getRooms()
  const roomSlugById = new Map(rooms.map((r) => [r.id, r.slug]))

  const productHref = (p: NonNullable<SearchResultsType>['products'][number]) => {
    const type = one(p.category)
    const room = type ? one(type.parent) : null
    if (type && room) return `/products/${room.slug}/${type.slug}/${p.slug}`
    return '/products'
  }
  void roomSlugById

  return (
    <>
      <PageHero title={q ? `Results for “${q}”` : 'What are you looking for?'} />

      <Section tone="canvas">
        <Container>
          <div className="mb-8 max-w-2xl">
            <p className="text-[15px] leading-[24px] text-body min-[576px]:text-[16px] min-[576px]:leading-[26px]">
              Search our packages, products, projects, guides, services and locations.
            </p>
            <form action="/search" method="get" role="search" className="mt-4 flex max-w-xl flex-col gap-2.5 min-[576px]:flex-row">
              <label htmlFor="site-search" className="sr-only">
                Search Gracewood Industry
              </label>
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
                <input
                  id="site-search"
                  name="q"
                  type="search"
                  defaultValue={q}
                  placeholder="Try “modular kitchen”, “2BHK package”, “Nagercoil”…"
                  className="h-[45px] w-full rounded-[8px] border border-[#707070] bg-white pl-11 pr-4 text-[15px] text-ink placeholder:text-[#6c757d] focus:border-[#814882] focus:outline-none focus:ring-2 focus:ring-[#814882]/15"
                />
              </div>
              <button type="submit" className="dl-btn-main btn-sweep shrink-0">
                Search
              </button>
            </form>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted">Popular:</span>
              {SUGGESTIONS.slice(0, 5).map((s) => (
                <Link key={s} href={`/search?q=${encodeURIComponent(s)}`} className="inline-flex h-9 items-center rounded-full border border-line px-3.5 text-xs text-body transition-colors hover:border-evergreen hover:text-evergreen">
                  {s}
                </Link>
              ))}
            </div>
          </div>
          {!q || q.length < 2 ? (
            <div className="grid gap-4 min-[576px]:grid-cols-2 min-[992px]:grid-cols-4">
              {[
                { t: 'Browse packages', d: 'Compare Craft, Signature and Signature Luxe', href: '/offers' },
                { t: 'Explore rooms', d: 'Kitchen, bedroom, living, dining and more', href: '/products' },
                { t: 'See projects', d: 'Completed homes with real budgets & timelines', href: '/projects' },
                { t: 'Read guides', d: 'Cost guides, kitchen layouts and how-tos', href: '/blog' },
              ].map((c) => (
                <Link key={c.href} href={c.href} className="group rounded-card border border-line bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-evergreen/50 hover:shadow-soft">
                  <p className="font-display text-xl text-ink group-hover:text-evergreen">{c.t}</p>
                  <p className="mt-1 text-sm text-body">{c.d}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[#814882]">
                    Open <ArrowUpRight className="size-4" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          ) : results && results.total === 0 ? (
            <div className="mx-auto max-w-xl rounded-card border border-dashed border-line bg-card p-8 text-center md:p-10">
              <span className="mx-auto grid size-14 place-items-center rounded-full bg-sand text-muted">
                <X className="size-6" aria-hidden="true" />
              </span>
              <h2 className="mt-4 font-display text-2xl text-ink">No matches for “{q}”</h2>
              <p className="mt-2 text-body">Try a shorter or more general term, or explore one of these:</p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((s) => (
                  <Link key={s} href={`/search?q=${encodeURIComponent(s)}`} className="inline-flex h-10 items-center rounded-full border border-line bg-canvas px-4 text-sm text-evergreen transition-colors hover:border-evergreen/50">
                    {s}
                  </Link>
                ))}
              </div>
            </div>
          ) : results ? (
            <div className="space-y-10">
              <p className="text-sm text-muted">
                {results.total} result{results.total === 1 ? '' : 's'} for “{results.query}”
              </p>
              {results.packages.length ? (
                <Group title="Packages">
                  {results.packages.map((p) => (
                    <ResultRow key={p.id} href={`/offers/${p.slug}`} title={p.title} meta={`${p.bhk} · From ${formatLakh(p.offerPrice)}`} desc={p.tagline} />
                  ))}
                </Group>
              ) : null}
              {results.products.length ? (
                <Group title="Products">
                  {results.products.map((p) => (
                    <ResultRow key={p.id} href={productHref(p)} title={p.name} meta={p.startingPrice ? `From ${formatINR(p.startingPrice)}` : 'Price on request'} desc={p.shortDescription} />
                  ))}
                </Group>
              ) : null}
              {results.projects.length ? (
                <Group title="Projects">
                  {results.projects.map((p) => (
                    <ResultRow key={p.id} href={`/projects/${p.slug}`} title={p.title} meta={[p.bhk, p.style, p.city].filter(Boolean).join(' · ')} desc={p.challenge} />
                  ))}
                </Group>
              ) : null}
              {results.posts.length ? (
                <Group title="Guides & articles">
                  {results.posts.map((p) => (
                    <ResultRow key={p.id} href={`/blog/${p.slug}`} title={p.title} meta="Guide" desc={p.quickAnswer || p.excerpt} />
                  ))}
                </Group>
              ) : null}
              {results.services.length ? (
                <Group title="Services">
                  {results.services.map((s) => (
                    <ResultRow key={s.id} href={`/services/${s.slug}`} title={s.name} meta="Service" desc={s.tagline} />
                  ))}
                </Group>
              ) : null}
              {results.locations.length ? (
                <Group title="Locations">
                  {results.locations.map((l) => (
                    <ResultRow key={l.id} href={`/locations/${l.slug}`} title={`Home interiors in ${l.city}`} meta={l.state} desc={l.tagline} />
                  ))}
                </Group>
              ) : null}
              {results.pages.length ? (
                <Group title="Pages">
                  {results.pages.map((p) => (
                    <ResultRow key={p.id} href={`/${p.slug}`} title={p.title} meta="Page" desc={p.heroSubheading} />
                  ))}
                </Group>
              ) : null}
            </div>
          ) : null}

          {q && results && results.total === 0 ? (
            <div className="mt-10 flex flex-col items-center justify-center gap-3 min-[576px]:flex-row">
              <ButtonLink href="/estimate" variant="primary" size="lg">
                Get a free estimate instead
              </ButtonLink>
              <ButtonLink href="/contact" variant="outline" size="lg">
                Ask a designer
              </ButtonLink>
            </div>
          ) : null}
        </Container>
      </Section>

      <CtaBand eyebrow="Didn’t find it?" title="Tell us what you’re planning, and we’ll guide you." />
    </>
  )
}

type SearchResultsType = Awaited<ReturnType<typeof searchSite>>

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="mb-3 font-display text-2xl text-ink">{title}</h2>
      <ul className="grid gap-3 min-[576px]:grid-cols-2">{children}</ul>
    </div>
  )
}

function ResultRow({ href, title, meta, desc }: { href: string; title: string; meta?: string | null; desc?: string | null }) {
  return (
    <li>
      <Link href={href} className="group flex h-full flex-col rounded-card border border-line bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-evergreen/50 hover:shadow-soft">
        {meta ? <span className="text-xs font-medium uppercase tracking-[0.08em] text-[#814882]">{meta}</span> : null}
        <span className="mt-1 flex items-start justify-between gap-3">
          <span className="font-display text-lg leading-snug text-ink group-hover:text-evergreen">{title}</span>
          <ArrowUpRight className="mt-1 size-4 shrink-0 text-evergreen transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
        </span>
        {desc ? <span className="mt-1.5 line-clamp-2 text-sm text-body">{desc}</span> : null}
      </Link>
    </li>
  )
}
