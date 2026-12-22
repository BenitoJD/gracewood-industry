import type { Metadata } from 'next'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { MosaicTiles, type MosaicTileItem } from '@/components/services/MosaicTiles'
import { ValueRow } from '@/components/services/ValueRow'
import { collectGalleryPhotos, orderServicesForMosaic, serviceTileLabel } from '@/components/services/catalog'
import { Container } from '@/components/ui/Section'
import { getGalleryAlbums, getServices, one } from '@/lib/data'
import { breadcrumbSchema } from '@/lib/seo'
import type { Media } from '@/lib/types'
import { buildLocalizedMetadata } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const services = await getServices()
  return buildLocalizedMetadata({
    title: 'Services: CNC Cutting, Cold Press Lamination, Edge Banding & Panel Processing',
    description:
      'Gracewood Industry services for the trade: CNC nesting and cutting, cold press lamination, edge banding, side boring, complete panel processing and quality control, all under one roof in Nagercoil.',
    path: '/services',
    image: services[0]?.heroImage,
  })
}

const ALT_CNC = 'CNC nesting machine cutting panels at the Gracewood job-work factory'
const ALT_COLD_PRESS = 'Cold press lamination of panels at the Gracewood factory'
const ALT_EDGE_BANDING = 'Edge banding machine finishing panels at Gracewood Industry'
const ALT_SIDE_BORING = 'Side boring machine drilling hinge and shelf-pin holes at Gracewood Industry'
const ALT_PANEL_GRID = '2x2 grid of cold press, CNC nesting, edge banding and side boring machines at Gracewood Industry'
const ALT_QUALITY = 'Labelled bundles of quality-checked panels ready for dispatch at Gracewood Industry'

const WHY_POINTS = [
  'Cut lists, DXF, DWG, PDF and Excel files reviewed before you commit to a batch.',
  'Both material options: bring your own boards, laminate and edge tape, or ask us to quote material separately.',
  'Every panel pressed, cut, banded and bored on our own machines in Chettikulam, Nagercoil.',
  '0.1 mm CNC positioning accuracy, with edge-band allowances confirmed on your cut list.',
  'Every rate listed separately on our price list: laminate finishes, cutting, edgeband lipping, drilling, factory assembling and on-site installation. GST extra, confirmed after cut-list review.',
  'First-piece check, part labelling and bundle-wise packing before dispatch.',
  'Standard 32 mm shelf-pin rows and hinge patterns, with custom hardware templates quoted separately.',
  'Pickup at Nagercoil or delivery and Porter at actuals across Kanyakumari district and Tirunelveli.',
  'You keep the client and the design; we run the machines.',
]

const PERSONAL_TOUCH_COPY =
  'From the first cut-list review to the labelled bundle at pickup, our production team works only on the machine side of your job. You send the drawings, sizes and edge details; we check finished versus cut sizes, plan the nesting, press the laminate, band the edges, bore the holes and pack the parts by batch. Bring your own boards and tape, or ask us to quote material separately. Because our CNC, cold press, edge banding and side boring floor sits in Chettikulam, Nagercoil, trial cuts and repeat batches are quick to schedule, and every panel comes back marked for your assembly team. No design service and no middlemen between your studio and the machines; factory assembling and on-site installation are available at our listed rates.'

export default async function ServicesPage() {
  const [services, albums] = await Promise.all([getServices(), getGalleryAlbums()])
  const { factory, interiors } = collectGalleryPhotos(albums)
  const ordered = orderServicesForMosaic(services)
  const bySlug = new Map(ordered.map((s) => [s.slug, s]))

  const heroOf = (slug: string): Media | null => one(bySlug.get(slug)?.heroImage)

  const cncVisual = { image: heroOf('cnc-cutting') ?? factory[1] ?? interiors[0] ?? null, alt: ALT_CNC }
  const coldPressVisual = { image: heroOf('cold-press-lamination') ?? factory[0] ?? interiors[1] ?? null, alt: ALT_COLD_PRESS }
  const edgeBandingVisual = { image: heroOf('edge-banding') ?? factory[2] ?? interiors[2] ?? null, alt: ALT_EDGE_BANDING }
  const sideBoringVisual = { image: heroOf('side-boring') ?? factory[3] ?? interiors[3] ?? null, alt: ALT_SIDE_BORING }
  const panelProcessingHero = heroOf('panel-processing')
  const panelProcessingVisual = panelProcessingHero
    ? { image: panelProcessingHero, alt: ALT_PANEL_GRID }
    : { image: interiors[0] ?? factory[1] ?? null, alt: ALT_CNC }
  const qualityControlHero = heroOf('quality-control')
  const qualityControlVisual = qualityControlHero
    ? { image: qualityControlHero, alt: ALT_QUALITY }
    : { image: factory[3] ?? interiors[3] ?? heroOf('side-boring') ?? null, alt: ALT_SIDE_BORING }

  const mosaicItems: MosaicTileItem[] = [
    {
      title: serviceTileLabel(bySlug.get('cnc-cutting')).toUpperCase(),
      href: '/services/cnc-cutting',
      image: cncVisual.image,
      alt: cncVisual.alt,
    },
    {
      title: serviceTileLabel(bySlug.get('cold-press-lamination')).toUpperCase(),
      href: '/services/cold-press-lamination',
      image: coldPressVisual.image,
      alt: coldPressVisual.alt,
    },
    {
      title: serviceTileLabel(bySlug.get('edge-banding')).toUpperCase(),
      href: '/services/edge-banding',
      image: edgeBandingVisual.image,
      alt: edgeBandingVisual.alt,
    },
    {
      title: serviceTileLabel(bySlug.get('side-boring')).toUpperCase(),
      href: '/services/side-boring',
      image: sideBoringVisual.image,
      alt: sideBoringVisual.alt,
    },
    {
      title: serviceTileLabel(bySlug.get('panel-processing')).toUpperCase(),
      href: '/services/panel-processing',
      image: panelProcessingVisual.image,
      alt: panelProcessingVisual.alt,
    },
    {
      title: serviceTileLabel(bySlug.get('quality-control')).toUpperCase(),
      href: '/services/quality-control',
      image: qualityControlVisual.image,
      alt: qualityControlVisual.alt,
    },
  ]

  const bannerDesktop = cncVisual.image
  const bannerMobile = bannerDesktop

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
            <span className="border-b-2 border-white">CNC Panel Job Work</span>{' '}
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
            CNC Job Work &amp; Panel Processing Services
          </h1>
          <p className="mx-auto mt-[15px] max-w-[1455px] text-justify text-[15px] leading-[22px] text-[#4a4038] min-[576px]:mt-[25px] min-[576px]:leading-[26px] min-[992px]:mt-[35px] min-[1200px]:text-base">
            Whether you are a carpenter, a modular kitchen or wardrobe studio, an interior designer or a fit-out contractor, our six services
            are built to work together under one roof. Start with a cut list or DXF file and CNC cutting, add cold press lamination, edge
            banding and side boring, then let us check, label and pack the bundle, or send the whole batch through complete panel processing.
            Because every step runs through our Chettikulam, Nagercoil factory, we control the nesting, the tolerance, the edges and the
            timeline from the first cut to pickup. You keep the client and the design; we machine the panels, with clear written quotes and
            no middlemen between your studio and the machines.
          </p>
          <MosaicTiles items={mosaicItems} className="mt-[55px] min-[992px]:mt-[65px]" />
        </Container>
      </section>

      {/* Two alternating value rows (#HomeInteriorSec) */}
      <ValueRow
        tone="sand"
        title="Why Job Work With Gracewood?"
        body={{ type: 'bullets', items: WHY_POINTS }}
        image={cncVisual.image}
        imageAlt={cncVisual.alt}
        imageSeed="services-why-customized"
        cta={{
          label: 'Send Your Cut List',
          modalTitle: 'Send Your Cut List',
          subtitle: "Share your cut list, file format and sheet count. We'll call you back with a written quote.",
          interestLabel: 'Job-work quote enquiry',
        }}
      />

      <ValueRow
        tone="white"
        reverse
        title="Your Cut List In. Labelled Panels Out."
        body={{ type: 'paragraph', text: PERSONAL_TOUCH_COPY }}
        image={coldPressVisual.image}
        imageAlt={coldPressVisual.alt}
        imageSeed="services-personalized-touch"
        cta={{
          label: 'Talk to Our Production Team',
          modalTitle: 'Talk to Our Production Team',
          subtitle: 'Questions about files, materials or rates? Our team will call you back during business hours.',
          interestLabel: 'Job-work enquiry',
          source: 'contact',
        }}
      />
    </>
  )
}

export const dynamic = 'force-dynamic'
