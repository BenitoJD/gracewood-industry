import type { Metadata } from 'next'
import { JsonLd } from '@/components/seo/JsonLd'
import { Container } from '@/components/ui/Section'
import { SmartImage } from '@/components/ui/SmartImage'
import { ProductBanner } from '@/components/products/ProductBanner'
import { ProductCtaButton } from '@/components/products/ProductCtaButton'
import { RoomsMosaic, type RoomsMosaicMedia } from '@/components/products/RoomsMosaic'
import { collectGalleryPhotos } from '@/components/services/catalog'
import { getProductCtaChannels } from '@/components/products/ctaConfig'
import { HUB_BANNER, HUB_H1, HUB_INTRO, HUB_ROW1, HUB_ROW2 } from '@/components/products/copy'
import { getGalleryAlbums, getRooms, getServices } from '@/lib/data'
import { breadcrumbSchema, itemListSchema } from '@/lib/seo'
import type { Media } from '@/lib/types'
import { buildLocalizedMetadata } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const rooms = await getRooms()
  return buildLocalizedMetadata({
    title: 'Components We Machine | CNC Job Work in Nagercoil',
    description:
      'CNC-machined components in Nagercoil: kitchen and wardrobe panels, shutters, feature panels, furniture parts and drawer parts from your cut list. Request a quote.',
    path: '/products',
    image: rooms[0]?.heroImage,
  })
}

export default async function ProductsPage() {
  const [rooms, albums, services, channels] = await Promise.all([
    getRooms(),
    getGalleryAlbums(),
    getServices(),
    getProductCtaChannels(),
  ])
  const roomBySlug = new Map(rooms.map((r) => [r.slug, r]))
  const hero = (slug: string): Media | null => {
    const img = roomBySlug.get(slug)?.heroImage
    return img && typeof img === 'object' ? (img as Media) : null
  }
  const { factory, interiors } = collectGalleryPhotos(albums)
  const serviceBySlug = new Map(services.map((s) => [s.slug, s]))
  const serviceHero = (slug: string): Media | null => {
    const img = serviceBySlug.get(slug)?.heroImage
    return img && typeof img === 'object' ? (img as Media) : null
  }
  const cncHero = serviceHero('cnc-cutting')
  const coldPressHero = serviceHero('cold-press-lamination')

  const mosaicMedia: RoomsMosaicMedia = {
    'kitchen-components': hero('kitchen-components'),
    'wardrobe-components': hero('wardrobe-components'),
    'furniture-parts': hero('furniture-parts'),
    'shutters-doors': hero('shutters-doors'),
    'feature-panels': hero('feature-panels'),
    'drawer-hardware-parts': hero('drawer-hardware-parts'),
  }

  // Explicit accurate machine media: CNC nesting for the banner, edge banding for row 1, cold press for row 2.
  const bannerImage = cncHero ?? factory[1] ?? factory[4] ?? factory[0] ?? interiors[0] ?? null
  const row1Image = factory[2] ?? cncHero ?? factory[1] ?? factory[4] ?? interiors[0] ?? null
  const row2Image = coldPressHero ?? factory[0] ?? factory[4] ?? interiors[1] ?? null

  return (
    <>
      <JsonLd
        id="products-schema"
        data={[
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Components', path: '/products' },
          ]),
          itemListSchema(
            rooms.map((r) => ({ name: r.name || '', url: `/products/${r.slug}`, description: r.tagline })),
            'Components we machine',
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
          <p className="text-justify text-[15px] leading-[22px] text-[#4a4038] min-[992px]:text-[16px] min-[992px]:leading-[26px]">{HUB_INTRO}</p>

          <div className="mt-[55px] min-[992px]:mt-[65px]">
            <RoomsMosaic media={mosaicMedia} />
          </div>
        </Container>
      </section>

      {/* Editorial row 1: image left, copy right, #f7f2e9 */}
      <article className="bg-[#f7f2e9]">
        <div className="relative h-[267px] w-full min-[576px]:h-[370px] min-[768px]:h-[430px] min-[1200px]:hidden">
          <SmartImage media={row1Image} alt="Edge banding machine finishing panel edges at Gracewood Industry" seed="hub-row-1-mobile" sizes="100vw" />
        </div>
        <Container>
          <div className="flex flex-col pb-[42px] pt-[44px] min-[576px]:pb-[60px] min-[576px]:pt-[56px] min-[1200px]:flex-row min-[1200px]:pb-[90px] min-[1200px]:pt-[95px] min-[1441px]:pb-[105px] min-[1441px]:pt-[115px]">
            <div className="hidden w-1/2 shrink-0 pr-14 min-[1200px]:block">
              <div className="relative h-[613px] w-full overflow-hidden">
                <SmartImage media={row1Image} alt="Edge banding machine finishing panel edges at Gracewood Industry" seed="hub-row-1" sizes="(min-width: 1200px) 604px, 100vw" />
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
                    className="relative pl-5 text-[15px] leading-[30px] text-[#4a4038] before:absolute before:left-0 before:top-[11px] before:size-[7px] before:rounded-full before:bg-evergreen min-[576px]:text-[16px] min-[576px]:before:top-[8px] min-[992px]:text-[18px] min-[1441px]:text-[20px]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
              <div className="flex justify-center min-[1200px]:justify-start">
                <ProductCtaButton
                  label={HUB_ROW1.cta}
                  interestLabel="CNC job work: cut list enquiry"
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
          <SmartImage media={row2Image} alt="Cold press lamination machine pressing panels at Gracewood Industry" seed="hub-row-2-mobile" sizes="100vw" />
        </div>
        <Container>
          <div className="flex flex-col pb-[36px] pt-[40px] min-[576px]:pb-[60px] min-[576px]:pt-[56px] min-[1200px]:flex-row-reverse min-[1200px]:items-start min-[1200px]:pb-[100px] min-[1200px]:pt-[90px] min-[1441px]:pb-[110px] min-[1441px]:pt-[100px]">
            <div className="hidden w-1/2 shrink-0 min-[1200px]:block">
              <div className="relative h-[441px] w-full overflow-hidden">
                <SmartImage media={row2Image} alt="Cold press lamination machine pressing panels at Gracewood Industry" seed="hub-row-2" sizes="(min-width: 1200px) 660px, 100vw" />
              </div>
            </div>
            <div className="min-w-0 w-full min-[1200px]:w-1/2 min-[1200px]:self-center min-[1200px]:pr-[70px]">
              <h2 className="mb-[15px] w-fit text-[22px] font-normal leading-[28.8px] text-black min-[576px]:mb-[22px] min-[576px]:text-[26px] min-[992px]:mb-[28px] min-[992px]:text-[32px] min-[992px]:leading-[33.6px] min-[1441px]:mb-[35px] min-[1441px]:text-[37px] min-[1441px]:leading-[38.4px]">
                {HUB_ROW2.heading}
              </h2>
              <p className="mb-[15px] text-[15px] leading-[22px] text-[#4a4038] min-[576px]:text-[16px] min-[576px]:leading-[26px] min-[992px]:mb-[30px]">
                {HUB_ROW2.paragraph}
              </p>
              <div className="flex justify-center min-[1200px]:justify-start">
                <ProductCtaButton
                  label={HUB_ROW2.cta}
                  interestLabel="CNC job work: material supply and machining quote"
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
