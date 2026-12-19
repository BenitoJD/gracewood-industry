import type { Metadata } from 'next'
import { JsonLd } from '@/components/seo/JsonLd'
import { Container } from '@/components/ui/Section'
import { SmartImage } from '@/components/ui/SmartImage'
import { ProductBanner } from '@/components/products/ProductBanner'
import { ProductCtaButton } from '@/components/products/ProductCtaButton'
import { RoomsMosaic, type RoomsMosaicMedia } from '@/components/products/RoomsMosaic'
import { getInteriorMediaPool, pickMedia } from '@/components/products/bannerMedia'
import { getProductCtaChannels } from '@/components/products/ctaConfig'
import { HUB_BANNER, HUB_H1, HUB_INTRO, HUB_ROW1, HUB_ROW2 } from '@/components/products/copy'
import { getProductsByType, getRooms, getTypeBySlugs } from '@/lib/data'
import { breadcrumbSchema, buildMetadata, itemListSchema } from '@/lib/seo'
import type { Media } from '@/lib/types'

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
  const [rooms, pool, channels, partitionPair] = await Promise.all([
    getRooms(),
    getInteriorMediaPool(),
    getProductCtaChannels(),
    getTypeBySlugs('living-room', 'living-dining-partition'),
  ])
  const partitionProducts = partitionPair ? await getProductsByType(partitionPair.type.id) : []
  const roomBySlug = new Map(rooms.map((r) => [r.slug, r]))
  const hero = (slug: string): Media | null => {
    const img = roomBySlug.get(slug)?.heroImage
    return img && typeof img === 'object' ? (img as Media) : null
  }

  const mosaicMedia: RoomsMosaicMedia = {
    living: hero('living-room'),
    bedroom: hero('bedroom'),
    kitchen: hero('kitchen'),
    partition: (partitionProducts[0]?.gallery?.[0] as Media | undefined) ?? hero('living-room'),
    dining: hero('dining-room'),
    kids: hero('kids-room'),
  }

  const bannerImage = pickMedia(pool, 'hub-banner', 0)
  const row1Image = pickMedia(pool, 'hub-banner', 2)
  const row2Image = pickMedia(pool, 'hub-banner', 5)

  return (
    <>
      <JsonLd
        id="products-schema"
        data={[
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Products', path: '/products' },
          ]),
          itemListSchema(
            rooms.map((r) => ({ name: r.name || '', url: `/products/${r.slug}`, description: r.tagline })),
            'Custom-made interior rooms',
          ),
        ]}
      />

      <ProductBanner variant="hub" strong={HUB_BANNER.strong} light={HUB_BANNER.light} image={bannerImage} seed="products-hub" />

      {/* Intro + asymmetric room mosaic */}
      <section className="bg-white pb-[60px] pt-[35px] min-[576px]:pb-[75px] min-[576px]:pt-[50px] min-[992px]:pb-[90px] min-[992px]:pt-[70px] min-[1441px]:pb-[105px] min-[1441px]:pt-[95px]">
        <Container>
          <h1 className="mb-[15px] text-center text-[22px] font-bold leading-[28px] text-black min-[576px]:mb-[25px] min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:mb-[35px] min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px] min-[1441px]:text-[40px] min-[1441px]:leading-[45px]">
            {HUB_H1}
          </h1>
          <p className="text-justify text-[15px] leading-[22px] text-[#4c4c4c] min-[992px]:text-[16px] min-[992px]:leading-[26px]">{HUB_INTRO}</p>

          <div className="mt-[55px] min-[992px]:mt-[65px]">
            <RoomsMosaic media={mosaicMedia} />
          </div>
        </Container>
      </section>

      {/* Editorial row 1: image left, copy right, #f8f8f8 */}
      <article className="bg-[#f8f8f8]">
        <div className="relative h-[267px] w-full min-[576px]:h-[370px] min-[768px]:h-[430px] min-[1200px]:hidden">
          <SmartImage media={row1Image} alt="" seed="hub-row-1-mobile" sizes="100vw" />
        </div>
        <Container>
          <div className="flex flex-col pb-[42px] pt-[44px] min-[576px]:pb-[60px] min-[576px]:pt-[56px] min-[1200px]:flex-row min-[1200px]:pb-[90px] min-[1200px]:pt-[95px] min-[1441px]:pb-[105px] min-[1441px]:pt-[115px]">
            <div className="hidden w-1/2 shrink-0 pr-14 min-[1200px]:block">
              <div className="relative h-[613px] w-full overflow-hidden">
                <SmartImage media={row1Image} alt="" seed="hub-row-1" sizes="(min-width: 1200px) 604px, 100vw" />
              </div>
            </div>
            <div className="min-w-0 w-full min-[1200px]:w-1/2">
              <h2 className="mb-[15px] w-fit text-[22px] font-normal leading-[28.8px] text-black min-[576px]:mb-[22px] min-[576px]:text-[26px] min-[992px]:mb-[28px] min-[992px]:text-[32px] min-[992px]:leading-[33.6px] min-[1441px]:mb-[35px] min-[1441px]:text-[37px] min-[1441px]:leading-[38.4px]">
                {HUB_ROW1.heading}
              </h2>
              <ul className="mb-[28px] space-y-[10px] min-[576px]:mb-8 min-[992px]:mb-9 min-[1441px]:mb-10">
                {HUB_ROW1.bullets.map((item) => (
                  <li
                    key={item}
                    className="relative pl-5 text-[15px] leading-[30px] text-[#4c4c4c] before:absolute before:left-0 before:top-[11px] before:size-[7px] before:rounded-full before:bg-evergreen min-[576px]:text-[16px] min-[576px]:before:top-[8px] min-[992px]:text-[18px] min-[1441px]:text-[20px]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
              <div className="flex justify-center min-[1200px]:justify-start">
                <ProductCtaButton
                  label={HUB_ROW1.cta}
                  interestLabel="Custom-made home interiors"
                  channels={channels}
                  className="mx-auto min-[1200px]:mx-0"
                />
              </div>
            </div>
          </div>
        </Container>
      </article>

      {/* Editorial row 2: copy left, image right, white */}
      <article className="bg-white">
        <div className="relative h-[260px] w-full min-[576px]:h-[370px] min-[768px]:h-[430px] min-[1200px]:hidden">
          <SmartImage media={row2Image} alt="" seed="hub-row-2-mobile" sizes="100vw" />
        </div>
        <Container>
          <div className="flex flex-col pb-[36px] pt-[40px] min-[576px]:pb-[60px] min-[576px]:pt-[56px] min-[1200px]:flex-row-reverse min-[1200px]:items-start min-[1200px]:pb-[100px] min-[1200px]:pt-[90px] min-[1441px]:pb-[110px] min-[1441px]:pt-[100px]">
            <div className="hidden w-1/2 shrink-0 min-[1200px]:block">
              <div className="relative h-[441px] w-full overflow-hidden">
                <SmartImage media={row2Image} alt="" seed="hub-row-2" sizes="(min-width: 1200px) 660px, 100vw" />
              </div>
            </div>
            <div className="min-w-0 w-full min-[1200px]:w-1/2 min-[1200px]:self-center min-[1200px]:pr-[70px]">
              <h2 className="mb-[15px] w-fit text-[22px] font-normal leading-[28.8px] text-black min-[576px]:mb-[22px] min-[576px]:text-[26px] min-[992px]:mb-[28px] min-[992px]:text-[32px] min-[992px]:leading-[33.6px] min-[1441px]:mb-[35px] min-[1441px]:text-[37px] min-[1441px]:leading-[38.4px]">
                {HUB_ROW2.heading}
              </h2>
              <p className="mb-[15px] text-[15px] leading-[22px] text-[#4c4c4c] min-[576px]:text-[16px] min-[576px]:leading-[26px] min-[992px]:mb-[30px]">
                {HUB_ROW2.paragraph}
              </p>
              <div className="flex justify-center min-[1200px]:justify-start">
                <ProductCtaButton
                  label={HUB_ROW2.cta}
                  interestLabel="Custom-made home interiors: designer consultation"
                  channels={channels}
                  className="mx-auto min-[1200px]:mx-0"
                />
              </div>
            </div>
          </div>
        </Container>
      </article>
    </>
  )
}

export const dynamic = 'force-dynamic'
