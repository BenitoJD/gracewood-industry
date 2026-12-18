import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ProductCard } from '@/components/cards/Cards'
import { PageHero } from '@/components/layout/PageHero'
import { CtaBand } from '@/components/sections/CtaBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { ButtonLink } from '@/components/ui/Button'
import { Container, Section } from '@/components/ui/Section'
import { getProductsByType, getRooms, getTypeBySlugs, getTypesForRoom } from '@/lib/data'
import { breadcrumbSchema, buildMetadata } from '@/lib/seo'


export async function generateStaticParams() {
  const rooms = await getRooms()
  const pairs: { room: string; type: string }[] = []
  for (const room of rooms) {
    const types = await getTypesForRoom(room.id)
    types.forEach((t) => pairs.push({ room: room.slug, type: t.slug }))
  }
  return pairs
}

type Props = { params: Promise<{ room: string; type: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { room: roomSlug, type: typeSlug } = await params
  const pair = await getTypeBySlugs(roomSlug, typeSlug)
  if (!pair) return {}
  return buildMetadata({
    title: pair.type.seo?.title || `${pair.type.name}: Custom-Made Designs`,
    description:
      pair.type.seo?.description ||
      pair.type.description ||
      pair.type.tagline ||
      `Custom-made ${pair.type.name.toLowerCase()} built to measure at Gracewood Industry's Nagercoil factory.`,
    path: `/products/${pair.room.slug}/${pair.type.slug}`,
    image: pair.type.seo?.image || pair.type.heroImage,
  })
}

export default async function TypePage({ params }: Props) {
  const { room: roomSlug, type: typeSlug } = await params
  const pair = await getTypeBySlugs(roomSlug, typeSlug)
  if (!pair) notFound()
  const { room, type } = pair
  const products = await getProductsByType(type.id)
  const crumbs = [
    { name: 'Products', path: '/products' },
    { name: room.name || '', path: `/products/${room.slug}` },
    { name: type.name || '', path: `/products/${room.slug}/${type.slug}` },
  ]

  return (
    <>
      <JsonLd
        id="type-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, ...crumbs]),
          {
            '@type': 'CollectionPage',
            name: `${type.name} Designs`,
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: products.map((p, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                name: p.name,
                url: `/products/${room.slug}/${type.slug}/${p.slug}`,
              })),
            },
          },
        ]}
      />
      <PageHero
        eyebrow={`${room.name} · Custom-made`}
        title={type.name || ''}
        description={type.description || type.tagline}
        crumbs={crumbs}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/estimate" variant="brass" size="lg">
            Get a free estimate
          </ButtonLink>
          <ButtonLink href="#enquiry" variant="outline" size="lg" className="border-canvas/30 text-canvas hover:bg-canvas hover:text-evergreen">
            Ask for a custom design
          </ButtonLink>
        </div>
      </PageHero>

      <Section tone="canvas">
        <Container>
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted">
              {products.length} design{products.length === 1 ? '' : 's'} · every design can be resized, restyled and re-finished
            </p>
            <Link href={`/products/${room.slug}`} className="text-sm font-semibold text-evergreen link-underline">
              ← All {room.name?.toLowerCase()} types
            </Link>
          </div>
          {products.length ? (
            <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} href={`/products/${room.slug}/${type.slug}/${p.slug}`} />
              ))}
            </div>
          ) : (
            <div className="rounded-card border border-dashed border-line bg-card p-10 text-center">
              <p className="font-display text-2xl text-ink">Designs coming soon</p>
              <p className="mx-auto mt-2 max-w-md text-body">
                We build every {type.name?.toLowerCase()} to measure. Share your requirements and our designers will prepare options for your space.
              </p>
              <ButtonLink href="/contact" variant="primary" size="md" className="mt-5">
                Request a custom design
              </ButtonLink>
            </div>
          )}

          <div className="mt-12 grid gap-4 rounded-card border border-line bg-sand/60 p-6 sm:grid-cols-3 md:p-8">
            {[
              { t: 'Made to your measurements', d: 'Every dimension is adjusted to your walls, ceiling height and storage needs after a free site visit.' },
              { t: 'Your choice of materials', d: '710-grade Gurjan or BWP plywood, laminates, veneers, PU paints and branded hardware.' },
              { t: 'Indicative starting prices', d: 'Prices shown are starting points for a standard size. Your exact quote follows site measurement.' },
            ].map((c) => (
              <div key={c.t}>
                <h3 className="font-display text-lg text-ink">{c.t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-body">{c.d}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <div id="enquiry" className="scroll-mt-24">
        <CtaBand eyebrow={`Need a custom ${type.name?.toLowerCase()}?`} title="Tell us your measurements, and we’ll design around them." />
      </div>
    </>
  )
}

export const dynamic = 'force-dynamic'
