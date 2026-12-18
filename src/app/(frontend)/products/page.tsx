import { ArrowRight, Check, Sparkles } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import { PageHero } from '@/components/layout/PageHero'
import { CtaBand } from '@/components/sections/CtaBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { ButtonLink } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { Container, Section, SectionHeading } from '@/components/ui/Section'
import { Placeholder } from '@/components/ui/SmartImage'
import { getAllCategories, getRooms, mediaUrl, one } from '@/lib/data'
import { breadcrumbSchema, buildMetadata, itemListSchema } from '@/lib/seo'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'


export async function generateMetadata(): Promise<Metadata> {
  const rooms = await getRooms()
  return buildMetadata({
    title: 'Custom-Made Home Interiors & Furniture by Room',
    description:
      'Explore custom-made kitchens, wardrobes, TV units, dining furniture and more: designed to measure, precision-made at our Nagercoil factory.',
    path: '/products',
    image: rooms[0]?.heroImage,
  })
}

export default async function ProductsPage() {
  const [rooms, allCats] = await Promise.all([getRooms(), getAllCategories()])
  const typeCounts = new Map<number, number>()
  allCats.forEach((c) => {
    const parent = one(c.parent)
    if (parent) typeCounts.set(parent.id, (typeCounts.get(parent.id) || 0) + 1)
  })

  return (
    <>
      <JsonLd
        id="products-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Products', path: '/products' }]),
          itemListSchema(
            rooms.map((r) => ({ name: r.name || '', url: `/products/${r.slug}`, description: r.tagline })),
            'Custom-made interior rooms',
          ),
        ]}
      />
      <PageHero
        eyebrow="Custom-made interiors"
        title={
          <>
            Made to measure. <em className="font-light italic text-brass-light">Made for your life.</em>
          </>
        }
        description="Every Gracewood piece is drawn for your space, cut on our CNC machines and finished by hand. Browse by room, pick a design you love, and we’ll adapt dimensions, materials and finishes to fit."
        crumbs={[{ name: 'Products', path: '/products' }]}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/estimate" variant="brass" size="lg">
            <Sparkles className="size-4" aria-hidden="true" /> Not sure where to start? Get an estimate
          </ButtonLink>
          <ButtonLink href="/offers" variant="outline" size="lg" className="border-canvas/30 text-canvas hover:bg-canvas hover:text-evergreen">
            View package offers
          </ButtonLink>
        </div>
      </PageHero>

      <Section tone="canvas">
        <Container>
          <SectionHeading
            eyebrow="Browse by room"
            title="What would you like to make?"
            description="Six rooms, 24 product types and a catalogue of designs, all customisable to your exact measurements."
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rooms.map((room, i) => (
              <Reveal key={room.id} delay={i * 0.04}>
                <Link href={`/products/${room.slug}`} className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-card">
                    <div className="absolute inset-0">
                      <Placeholder seed={room.slug} label={room.name} />
                    </div>
                    {mediaUrl(room.heroImage) ? (
                      <Image
                        src={mediaUrl(room.heroImage) as string}
                        alt={room.heroImage && typeof room.heroImage === 'object' ? room.heroImage.alt || room.name || '' : room.name || ''}
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    ) : null}
                    <span className="absolute right-4 top-4 rounded-full bg-evergreen-deep/75 px-3 py-1 text-xs font-medium text-brass-light backdrop-blur">
                      {typeCounts.get(room.id) || 0} types
                    </span>
                  </div>
                  <div className="mt-4 flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-2xl text-ink transition-colors group-hover:text-evergreen">{room.name}</h3>
                      <p className="mt-1 text-sm text-body">{room.tagline}</p>
                    </div>
                    <ArrowUpRight className="mt-1 size-5 shrink-0 text-brass transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      <Section tone="sand">
        <Container className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="eyebrow mb-3">Why custom-made</p>
            <h2 className="font-display text-3xl text-ink md:text-[2.5rem] md:leading-[1.1]">Furniture that fits your walls, not the other way round</h2>
            <p className="mt-4 text-body">
              Ready-made furniture leaves gaps, wastes height and rarely matches the rest of the room. Our pieces are drawn for your exact measurements and produced in our own factory.
            </p>
            <ButtonLink href="/estimate" variant="primary" size="lg" className="mt-6">
              Start with an estimate <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {[
              'Floor-to-ceiling storage that uses every inch',
              'Moisture-resistant 710 / BWP plywood options',
              'Finishes, handles and hardware you choose',
              'CNC-cut precision within 0.1 mm',
              'Delivered and installed by our own team',
              '10-year warranty on woodwork',
            ].map((f) => (
              <li key={f} className="flex items-start gap-2.5 rounded-card border border-line bg-card p-4 text-sm text-body">
                <Check className="mt-0.5 size-4 shrink-0 text-brass-dark" aria-hidden="true" /> {f}
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <CtaBand eyebrow="Have a floor plan?" title="Send it over, and we’ll suggest layouts for every room." points={['Free consultation over WhatsApp or at our Nagercoil centre', 'Room-by-room recommendations with indicative prices', 'No obligation, no pressure']} />
    </>
  )
}

export const dynamic = 'force-dynamic'
