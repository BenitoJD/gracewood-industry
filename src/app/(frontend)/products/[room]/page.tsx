import { ArrowRight, ArrowUpRight } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ProductCard } from '@/components/cards/Cards'
import { PageHero } from '@/components/layout/PageHero'
import { CtaBand } from '@/components/sections/CtaBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { ButtonLink } from '@/components/ui/Button'
import { Container, Section, SectionHeading } from '@/components/ui/Section'
import { getProductsByType, getRoomBySlug, getRooms, getTypesForRoom } from '@/lib/data'
import { cn } from '@/lib/format'
import { breadcrumbSchema, buildMetadata } from '@/lib/seo'


export async function generateStaticParams() {
  const rooms = await getRooms()
  return rooms.map((r) => ({ room: r.slug }))
}

type Props = { params: Promise<{ room: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { room: roomSlug } = await params
  const room = await getRoomBySlug(roomSlug)
  if (!room) return {}
  return buildMetadata({
    title: room.seo?.title || `${room.name}: Custom-Made ${room.name} Interiors`,
    description: room.seo?.description || room.description || room.tagline || undefined,
    path: `/products/${room.slug}`,
    image: room.seo?.image || room.heroImage,
  })
}

export default async function RoomPage({ params }: Props) {
  const { room: roomSlug } = await params
  const room = await getRoomBySlug(roomSlug)
  if (!room) notFound()
  const types = await getTypesForRoom(room.id)

  const typeProducts = await Promise.all(
    types.slice(0, 6).map(async (t) => ({ type: t, products: (await getProductsByType(t.id)).slice(0, 3) })),
  )
  const featured = typeProducts.flatMap(({ type, products }) => products.map((product) => ({ product, type })))
  const crumbs = [
    { name: 'Products', path: '/products' },
    { name: room.name || '', path: `/products/${room.slug}` },
  ]

  return (
    <>
      <JsonLd
        id="room-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, ...crumbs]),
          {
            '@type': 'CollectionPage',
            name: `${room.name} Interiors`,
            description: room.description || room.tagline || undefined,
          },
        ]}
      />
      <PageHero eyebrow="Custom-made interiors" title={room.name || 'Products'} description={room.tagline} crumbs={crumbs}>
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/estimate" variant="brass" size="lg">
            Get a free estimate for your {room.name?.toLowerCase()}
          </ButtonLink>
          <ButtonLink href="/contact" variant="outline" size="lg" className="border-canvas/30 text-canvas hover:bg-canvas hover:text-evergreen">
            Talk to a designer
          </ButtonLink>
        </div>
      </PageHero>

      <Section tone="canvas">
        <Container>
          {room.description ? <p className="max-w-3xl text-lg leading-relaxed text-body">{room.description}</p> : null}

          <SectionHeading className="mt-10" eyebrow="Types" title={`${room.name} designs we build`} description="Pick a type to see designs, materials and indicative prices." />
          {types.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {types.map((t) => (
                <Link
                  key={t.id}
                  href={`/products/${room.slug}/${t.slug}`}
                  className="group flex items-start justify-between gap-4 rounded-card border border-line bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-brass/60 hover:shadow-soft"
                >
                  <div>
                    <h3 className="font-display text-xl text-ink group-hover:text-evergreen">{t.name}</h3>
                    {t.tagline ? <p className="mt-1 text-sm text-body">{t.tagline}</p> : null}
                  </div>
                  <ArrowUpRight className="mt-1 size-5 shrink-0 text-brass transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-body">Designs for this room are being added. Call us for options.</p>
          )}
        </Container>
      </Section>

      {typeProducts.some((tp) => tp.products.length > 0) ? (
        <Section tone="sand">
          <Container>
            <SectionHeading
              eyebrow="Popular designs"
              title={`Featured ${room.name?.toLowerCase()} designs`}
              action={
                <Link href="/gallery" className="inline-flex items-center gap-1 text-sm font-semibold text-evergreen link-underline">
                  See finished projects <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              }
            />
            <div className={cn('grid gap-x-6 gap-y-8', featured.length <= 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3')}>
              {featured.map(({ product, type }) => (
                <div key={product.id} className="flex h-full min-w-0 flex-col">
                  <div className="mb-3 flex items-center justify-between gap-3 border-b border-line pb-2.5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#818285]">{type.name}</p>
                    <Link href={`/products/${room.slug}/${type.slug}`} className="shrink-0 text-[12.5px] font-semibold text-evergreen link-underline">
                      View all →
                    </Link>
                  </div>
                  <div className="flex-1 [&>article]:h-full">
                    <ProductCard product={product} href={`/products/${room.slug}/${type.slug}/${product.slug}`} />
                  </div>
                </div>
              ))}
            </div>
          </Container>
        </Section>
      ) : null}

      <CtaBand eyebrow={`Planning your ${room.name?.toLowerCase()}?`} title="Get a free design consultation and itemised quote." />
    </>
  )
}

export const dynamic = 'force-dynamic'
