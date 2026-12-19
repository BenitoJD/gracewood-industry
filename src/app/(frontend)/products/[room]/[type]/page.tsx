import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { BreadcrumbBar } from '@/components/layout/Breadcrumbs'
import { JsonLd } from '@/components/seo/JsonLd'
import { Container } from '@/components/ui/Section'
import { ModelGrid } from '@/components/products/ModelGrid'
import { ProductBanner } from '@/components/products/ProductBanner'
import { ProductCtaButton } from '@/components/products/ProductCtaButton'
import { getProductCtaChannels } from '@/components/products/ctaConfig'
import { ROOM_CAPTIONS, typeIntro } from '@/components/products/copy'
import { getProductsByType, getRooms, getTypeBySlugs, getTypesForRoom } from '@/lib/data'
import { breadcrumbSchema, buildMetadata } from '@/lib/seo'
import type { Media } from '@/lib/types'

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
  const typeProducts = await getProductsByType(pair.type.id)
  const hasModels = typeProducts.length > 0
  return buildMetadata({
    title: pair.type.seo?.title || (hasModels ? `${pair.type.name}: Custom-Made Designs` : `${pair.type.name}: Design Options`),
    description:
      pair.type.seo?.description ||
      pair.type.description ||
      pair.type.tagline ||
      ROOM_CAPTIONS[pair.room.slug || '']?.strong ||
      `Custom-made ${pair.type.name.toLowerCase()} built to measure at Gracewood Industry's Nagercoil factory.`,
    path: `/products/${pair.room.slug}/${pair.type.slug}`,
    image: pair.type.seo?.image || pair.type.heroImage,
    noIndex: pair.type.seo?.noIndex || !hasModels,
  })
}

export default async function TypePage({ params }: Props) {
  const { room: roomSlug, type: typeSlug } = await params
  const pair = await getTypeBySlugs(roomSlug, typeSlug)
  if (!pair) notFound()
  const { room, type } = pair
  const [products, channels] = await Promise.all([getProductsByType(type.id), getProductCtaChannels()])

  const crumbs = [
    { name: room.name || '', path: `/products/${room.slug}` },
    { name: type.name || '', path: `/products/${room.slug}/${type.slug}` },
  ]
  const baseHref = `/products/${room.slug}/${type.slug}`
  const items = products.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    href: `${baseHref}/${p.slug}`,
    media: p.gallery?.[0] as Media | undefined,
  }))

  // Caption-less natural-ratio banner: type hero, else lead model photo, else room hero.
  const bannerImage = (type.heroImage as Media | null) ?? (products[0]?.gallery?.[0] as Media | undefined) ?? (room.heroImage as Media | null)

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
                url: `${baseHref}/${p.slug}`,
              })),
            },
          },
        ]}
      />

      <ProductBanner variant="subcategory" image={bannerImage} seed={`type-${type.slug}`} />

      <BreadcrumbBar items={crumbs} />

      <section className="bg-white pb-[50px] pt-[30px] min-[576px]:pb-[80px] min-[576px]:pt-[35px]">
        <Container>
          <div className="mb-[55px] text-center min-[576px]:mb-[64px] min-[992px]:mb-[72px] min-[1441px]:mb-[80px]">
            <h1 className="mb-[15px] text-center text-[22px] font-bold leading-[28px] text-black min-[576px]:mb-[20px] min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:mb-[25px] min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px] min-[1441px]:mb-[30px] min-[1441px]:text-[40px] min-[1441px]:leading-[45px]">
              {type.name}
            </h1>
            <p className="text-justify text-[15px] leading-[22px] text-[#4c4c4c] min-[576px]:text-[16px] min-[576px]:leading-[26px]">
              {typeIntro(type, room.name)}
            </p>
          </div>

          {products.length ? (
            <ModelGrid items={items} initialDesktop={4} initialMobile={6} stepDesktop={3} stepMobile={3} ariaLabel={`${type.name} designs`} />
          ) : (
            <div className="mx-auto max-w-xl text-center">
              <p className="text-[18px] font-medium leading-[1.4] text-black">Designs coming soon</p>
              <p className="mt-2 text-[15px] leading-[24px] text-[#4c4c4c]">
                We build every {type.name?.toLowerCase()} to measure. Share your measurements and our designers will prepare options for your space.
              </p>
            </div>
          )}

          <div className="mt-[30px] flex justify-center min-[992px]:mt-[15px]">
            <ProductCtaButton
              label="Contact Our Interior Designer for Details"
              interestLabel={`${type.name}: ${room.name}`}
              snapshot={{ kind: 'type', type: type.name, slug: type.slug, room: room.name }}
              channels={channels}
            />
          </div>
        </Container>
      </section>
    </>
  )
}

export const dynamic = 'force-dynamic'
