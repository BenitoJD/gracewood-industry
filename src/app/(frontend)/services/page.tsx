import type { Metadata } from 'next'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { MosaicTiles, type MosaicTileItem } from '@/components/services/MosaicTiles'
import { ValueRow } from '@/components/services/ValueRow'
import { collectGalleryPhotos, orderServicesForMosaic, serviceTileLabel } from '@/components/services/catalog'
import { Container } from '@/components/ui/Section'
import { getGalleryAlbums, getServices } from '@/lib/data'
import { breadcrumbSchema, buildMetadata } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const services = await getServices()
  return buildMetadata({
    title: 'Services: CNC Cutting, Panel Processing & Furniture Manufacturing',
    description:
      'Gracewood Industry services: CNC cutting, panel processing, furniture manufacturing, kitchen & wardrobes, assembly and quality control: all under one roof in Nagercoil.',
    path: '/services',
    image: services[0]?.heroImage,
  })
}

const TILE_ALTS: Record<string, string> = {
  'cnc-cutting': 'CNC router cutting a panel at the Gracewood factory',
  'panel-processing': 'Craftsman finishing a panel in the Gracewood workshop',
  'furniture-manufacturing': 'Custom teak dining table and chairs by Gracewood',
  'kitchen-wardrobes': 'Full-height fitted wardrobe in a Gracewood home interior',
  assembly: 'Gracewood technicians assembling a solid wood frame',
  'quality-control': 'Quality inspection at a workbench in the Gracewood factory',
}

const WHY_POINTS = [
  'Layouts and sizes planned around your actual rooms, not a fixed catalogue template.',
  'Materials, finishes and hardware chosen for your budget, lifestyle and coastal humidity.',
  'Every panel is cut, pressed, edged and bored on our own machines in Nagercoil.',
  'A single team owns your project from the first drawing to the final handover.',
  'CAD drawings and itemised quotes approved by you before any board is cut.',
  '0.1 mm CNC precision keeps joints tight, doors aligned and drawers gliding evenly.',
  'Built-in storage solutions that make the most of every corner and full-height wall.',
  'Factory-direct pricing with no dealer margins and no surprise add-ons.',
  'Warranty documents, a care guide and lifetime service support after installation.',
]

const PERSONAL_TOUCH_COPY =
  'From the first conversation to the final installation, our designers and factory team work together to make your home feel unmistakably yours. Choose your layouts, finishes, handles and lighting, then watch your ideas move from approved 3D views to precision-cut panels and a clean, on-time handover. With our own CNC and panel-processing floor just minutes away, refinements and additions are easy to accommodate, and every wardrobe, kitchen or furniture piece is made to measure for the way you live. No middlemen, no generic packages: just practical craftsmanship built around your family, your storage needs and your budget.'

export default async function ServicesPage() {
  const [services, albums] = await Promise.all([getServices(), getGalleryAlbums()])
  const { factory, interiors } = collectGalleryPhotos(albums)
  const ordered = orderServicesForMosaic(services)
  const bySlug = new Map(ordered.map((s) => [s.slug, s]))

  const tileImage = (slug: string, gallery: typeof factory, index: number) => {
    const service = bySlug.get(slug)
    return gallery[index] ?? service?.heroImage ?? null
  }

  const mosaicItems: MosaicTileItem[] = [
    {
      title: serviceTileLabel(bySlug.get('cnc-cutting')).toUpperCase(),
      href: '/services/cnc-cutting',
      image: tileImage('cnc-cutting', factory, 0),
      alt: TILE_ALTS['cnc-cutting'],
    },
    {
      title: serviceTileLabel(bySlug.get('panel-processing')).toUpperCase(),
      href: '/services/panel-processing',
      image: tileImage('panel-processing', factory, 2),
      alt: TILE_ALTS['panel-processing'],
    },
    {
      title: serviceTileLabel(bySlug.get('furniture-manufacturing')).toUpperCase(),
      href: '/services/furniture-manufacturing',
      image: tileImage('furniture-manufacturing', interiors, 3),
      alt: TILE_ALTS['furniture-manufacturing'],
    },
    {
      title: serviceTileLabel(bySlug.get('kitchen-wardrobes')).toUpperCase(),
      href: '/services/kitchen-wardrobes',
      image: tileImage('kitchen-wardrobes', interiors, 1),
      alt: TILE_ALTS['kitchen-wardrobes'],
    },
    {
      title: serviceTileLabel(bySlug.get('assembly')).toUpperCase(),
      href: '/services/assembly',
      image: tileImage('assembly', factory, 3),
      alt: TILE_ALTS['assembly'],
    },
    {
      title: serviceTileLabel(bySlug.get('quality-control')).toUpperCase(),
      href: '/services/quality-control',
      image: tileImage('quality-control', factory, 1),
      alt: TILE_ALTS['quality-control'],
    },
  ]

  const bannerDesktop = bySlug.get('cnc-cutting')?.heroImage ?? factory[0] ?? interiors[0] ?? null
  const bannerMobile = factory[0] ?? interiors[0] ?? bannerDesktop

  return (
    <>
      <JsonLd
        id="services-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Services', path: '/services' }]),
          {
            '@type': 'ItemList',
            name: 'Gracewood Industry Services',
            itemListElement: services.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name, url: `/services/${s.slug}` })),
          },
        ]}
      />

      <PageHero
        titleTag="div"
        title={
          <>
            <span className="border-b-2 border-white">Custom Wood Fabrication</span>{' '}
            <em>Under One Roof</em>
          </>
        }
        image={bannerDesktop}
        mobileImage={bannerMobile}
      />

      {/* #custom-made-home: centred intro + 6-tile photo mosaic */}
      <section className="bg-white pb-[60px] pt-[35px] min-[576px]:pb-[75px] min-[576px]:pt-[50px] min-[992px]:pb-[90px] min-[992px]:pt-[70px] min-[1441px]:pb-[105px] min-[1441px]:pt-[95px]">
        <Container>
          <h1 className="text-center text-[22px] font-bold leading-[28px] text-black min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px]">
            Custom-Made Interiors &amp; Wood Components
          </h1>
          <p className="mx-auto mt-[15px] max-w-[1455px] text-justify text-[15px] leading-[22px] text-[#4c4c4c] min-[576px]:mt-[25px] min-[576px]:leading-[26px] min-[992px]:mt-[35px] min-[1200px]:text-base">
            Whether you are a homeowner planning a complete interior or an architect, builder or hotel sourcing precision components, our six
            services are built to work together under one roof. Start with a CAD drawing and a CNC-cut panel, add factory-finished wardrobes or
            furniture, then let our own team handle delivery, installation and a final quality sign-off. Because every step runs through our
            Nagercoil facility, we control the tolerance, the finish and the timeline from the first cut to the day you move in, with
            factory-direct pricing, clear itemised quotes and no middlemen between you and the people building your space.
          </p>
          <MosaicTiles items={mosaicItems} className="mt-[55px] min-[992px]:mt-[65px]" />
        </Container>
      </section>

      {/* Two alternating value rows (#HomeInteriorSec) */}
      <ValueRow
        tone="sand"
        title="Why Customized Interiors?"
        body={{ type: 'bullets', items: WHY_POINTS }}
        image={interiors[2] ?? bySlug.get('cnc-cutting')?.heroImage ?? null}
        imageAlt="Living room interior with seating and lighting by Gracewood Industry"
        imageSeed="services-why-customized"
        cta={{
          label: 'Get 100% Customized Interiors',
          modalTitle: 'Get 100% Customized Interiors',
          subtitle: "Tell us about your rooms, timeline and budget. We'll call you back with a clear plan.",
          interestLabel: 'Customized interiors enquiry',
        }}
      />

      <ValueRow
        tone="white"
        reverse
        title="Give a Personalized Touch to Your Dream Home"
        body={{ type: 'paragraph', text: PERSONAL_TOUCH_COPY }}
        image={interiors[6] ?? bySlug.get('kitchen-wardrobes')?.heroImage ?? null}
        imageAlt="Blue and white modular kitchen designed and fitted by Gracewood Industry"
        imageSeed="services-personalized-touch"
        cta={{
          label: 'Reach Our Expert Designer',
          modalTitle: 'Reach Our Expert Designer',
          subtitle: 'Share your space and style. Our designer will call you to plan a free consultation.',
          interestLabel: 'Design consultation enquiry',
          source: 'contact',
        }}
      />
    </>
  )
}

export const dynamic = 'force-dynamic'
