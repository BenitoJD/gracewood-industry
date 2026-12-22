import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { MosaicTiles, type MosaicTileItem } from '@/components/services/MosaicTiles'
import { ProcessStrip } from '@/components/services/ProcessStrip'
import { ValueRow } from '@/components/services/ValueRow'
import { collectGalleryPhotos, serviceTileLabel, SERVICE_BANNER_LINES } from '@/components/services/catalog'
import { Container } from '@/components/ui/Section'
import { getGalleryAlbums, getLeadSettings, getServiceBySlug, getServices, one } from '@/lib/data'
import { breadcrumbSchema, serviceSchema } from '@/lib/seo'
import type { Media } from '@/lib/types'
import { buildLocalizedMetadata } from '@/i18n/server'

export async function generateStaticParams() {
  const services = await getServices()
  return services.map((s) => ({ slug: s.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const service = await getServiceBySlug(slug)
  if (!service) return {}
  return buildLocalizedMetadata({
    title: service.seo?.title || `${service.name}: CNC Job Work in Nagercoil`,
    description: service.seo?.description || service.tagline,
    path: `/services/${service.slug}`,
    image: service.seo?.image || service.heroImage,
  })
}

type GalleryRef = { album: 'factory' | 'interiors'; index: number }

const ALT_CNC = 'CNC nesting machine cutting panels at the Gracewood job-work factory'
const ALT_COLD_PRESS = 'Cold press lamination of panels at the Gracewood factory'
const ALT_EDGE_BANDING = 'Edge banding machine finishing panels at Gracewood Industry'
const ALT_SIDE_BORING = 'Side boring machine drilling hinge and shelf-pin holes at Gracewood Industry'
const ALT_PANEL_GRID = '2x2 grid of cold press, CNC nesting, edge banding and side boring machines at Gracewood Industry'
const ALT_QUALITY = 'Labelled bundles of quality-checked panels ready for dispatch at Gracewood Industry'

const SERVICE_VISUALS: Record<
  string,
  {
    heroAlt: string
    rowAFallback: GalleryRef
    rowAFallbackAlt: string
    rowB: { gallery: GalleryRef; alt: string }
  }
> = {
  'cnc-cutting': {
    heroAlt: ALT_CNC,
    rowAFallback: { album: 'factory', index: 1 },
    rowAFallbackAlt: ALT_CNC,
    rowB: { gallery: { album: 'factory', index: 5 }, alt: 'Nesting table detail before the next sheet is loaded at Gracewood Industry' },
  },
  'cold-press-lamination': {
    heroAlt: ALT_COLD_PRESS,
    rowAFallback: { album: 'factory', index: 0 },
    rowAFallbackAlt: ALT_COLD_PRESS,
    rowB: { gallery: { album: 'interiors', index: 5 }, alt: 'Board and laminate swatches for kitchens and wardrobes at Gracewood Industry' },
  },
  'edge-banding': {
    heroAlt: ALT_EDGE_BANDING,
    rowAFallback: { album: 'factory', index: 2 },
    rowAFallbackAlt: ALT_EDGE_BANDING,
    rowB: { gallery: { album: 'interiors', index: 6 }, alt: 'Wood-grain laminate surface sample at Gracewood Industry' },
  },
  'side-boring': {
    heroAlt: ALT_SIDE_BORING,
    rowAFallback: { album: 'factory', index: 3 },
    rowAFallbackAlt: ALT_SIDE_BORING,
    rowB: { gallery: { album: 'interiors', index: 11 }, alt: 'Side-bored shelf panel rows checked before packing at Gracewood Industry' },
  },
  'panel-processing': {
    heroAlt: ALT_PANEL_GRID,
    rowAFallback: { album: 'interiors', index: 0 },
    rowAFallbackAlt: ALT_CNC,
    rowB: { gallery: { album: 'interiors', index: 10 }, alt: 'Gracewood job-work factory floor and machine bays in Chettikulam, Nagercoil' },
  },
  'quality-control': {
    heroAlt: ALT_QUALITY,
    rowAFallback: { album: 'factory', index: 3 },
    rowAFallbackAlt: ALT_SIDE_BORING,
    rowB: { gallery: { album: 'factory', index: 3 }, alt: ALT_SIDE_BORING },
  },
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params
  const [service, allServices, albums, leadSettings] = await Promise.all([
    getServiceBySlug(slug),
    getServices(),
    getGalleryAlbums(),
    getLeadSettings(),
  ])
  if (!service) notFound()

  const others = allServices.filter((s) => s.id !== service.id)
  const { factory, interiors } = collectGalleryPhotos(albums)
  const crumbs = [
    { name: 'Services', path: '/services' },
    { name: service.name || '', path: `/services/${service.slug}` },
  ]
  const sla = leadSettings.responseSlaMinutes || 5
  const bannerLine = SERVICE_BANNER_LINES[service.slug || ''] || 'Precision Panel Job Work'

  const pickGallery = (ref: GalleryRef | undefined): Media | null => {
    if (!ref) return null
    return (ref.album === 'factory' ? factory : interiors)[ref.index] ?? null
  }

  const visualInfo = SERVICE_VISUALS[service.slug || '']
  const serviceHero = one(service.heroImage)

  const rowAFallbackMedia = pickGallery(visualInfo?.rowAFallback)
  const rowAImage = serviceHero ?? rowAFallbackMedia ?? null
  const rowAAlt = serviceHero
    ? visualInfo?.heroAlt ?? `${service.name} at Gracewood Industry`
    : rowAFallbackMedia
      ? visualInfo?.rowAFallbackAlt ?? `${service.name} at Gracewood Industry`
      : `${service.name} at Gracewood Industry`

  const rowBGalleryMedia = pickGallery(visualInfo?.rowB.gallery)
  const rowBImage = rowBGalleryMedia ?? serviceHero ?? null
  const rowBAlt = rowBGalleryMedia
    ? visualInfo?.rowB.alt ?? `${service.name} machined panels by Gracewood Industry`
    : serviceHero
      ? visualInfo?.heroAlt ?? `${service.name} at Gracewood Industry`
      : `${service.name} machined panels by Gracewood Industry`

  const bannerImage = serviceHero ?? rowAFallbackMedia ?? factory[0] ?? interiors[0] ?? null

  const cncHero = one(allServices.find((s) => s.slug === 'cnc-cutting')?.heroImage)
  const allServicesGallery = factory[1] ?? interiors[0] ?? null
  const allServicesImage = cncHero ?? allServicesGallery ?? serviceHero ?? null
  const allServicesAlt =
    cncHero || allServicesGallery
      ? ALT_CNC
      : serviceHero
        ? visualInfo?.heroAlt ?? `${service.name} at Gracewood Industry`
        : 'Gracewood Industry CNC job-work services'

  const mosaicItems: MosaicTileItem[] = [
    {
      title: 'All Services',
      href: '/services',
      image: allServicesImage,
      alt: allServicesAlt,
      titleClassName: 'text-[22px] min-[390px]:text-[28px] min-[468px]:text-[32px] min-[576px]:text-[36px] min-[768px]:text-[38px] min-[992px]:text-[44px] min-[1200px]:text-[58px]',
    },
    ...others.map((other) => {
      const info = SERVICE_VISUALS[other.slug || '']
      const hero = one(other.heroImage)
      const galleryMedia = pickGallery(info?.rowAFallback)
      const image = hero ?? galleryMedia ?? null
      const alt = hero
        ? info?.heroAlt ?? `${other.name} at Gracewood Industry`
        : galleryMedia
          ? info?.rowAFallbackAlt ?? `${other.name} at Gracewood Industry`
          : `${other.name} by Gracewood Industry`
      return {
        title: serviceTileLabel(other).toUpperCase(),
        href: `/services/${other.slug}`,
        image,
        alt,
      }
    }),
  ].slice(0, 6)

  const rowBParagraph = `${service.tagline ? `${service.tagline} ` : ''}Send your cut list, DXF or DWG file, board thickness and edge details for review, or bring your own boards and ask us to quote material separately. Every batch is machined on our own machines in Chettikulam, Nagercoil and checked before packing. We confirm the scope, indicative rate and typical batch window in writing; our team responds within ${sla} minutes during business hours, and factory visits are welcome by appointment.`

  const snapshot = { kind: 'service', service: service.name, slug: service.slug }

  return (
    <>
      <JsonLd
        id="service-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, ...crumbs]),
          {
            ...serviceSchema({ name: service.name, slug: service.slug, tagline: service.tagline }),
            '@id': `${process.env.NEXT_PUBLIC_SITE_URL || ''}/services/${service.slug}#service`,
          },
        ]}
      />

      <PageHero
        titleTag="div"
        title={
          <>
            <span className="border-b-2 border-white">{service.name}</span>{' '}
            <em>{bannerLine}</em>
          </>
        }
        image={bannerImage}
      />

      {/* Centred intro (D'LIFE #custom-made-home heading block) */}
      <section className="bg-white pb-[35px] pt-[35px] min-[576px]:pb-[50px] min-[576px]:pt-[50px] min-[992px]:pb-[90px] min-[992px]:pt-[70px] min-[1441px]:pt-[85px]">
        <Container>
          <h1 className="text-center text-[22px] font-bold leading-[28px] text-black min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px]">
            {service.name}
          </h1>
          {service.description ? (
            <p className="mx-auto mt-[15px] max-w-[1455px] text-justify text-[15px] leading-[22px] text-[#4a4038] min-[576px]:mt-[25px] min-[576px]:leading-[26px] min-[992px]:mt-[35px] min-[1200px]:text-base">
              {service.description}
            </p>
          ) : null}
        </Container>
      </section>

      {/* Row A - What we offer */}
      <ValueRow
        tone="sand"
        title="What's Included"
        body={{ type: 'bullets', items: service.features || [] }}
        image={rowAImage}
        imageAlt={rowAAlt}
        imageSeed={`service-${service.slug}-a`}
        cta={{
          label: `Get a Quote for ${service.name}`,
          modalTitle: `Get a Quote for ${service.name}`,
          subtitle: 'Send your cut list, DXF or job details. We’ll review and call you back with a written quote.',
          interestLabel: `Job-work quote: ${service.name}`,
          source: 'contact',
          snapshot,
        }}
      />

      {/* Row B - Built for your project */}
      <ValueRow
        tone="white"
        reverse
        title="Send Files, Get Machined Panels"
        body={{ type: 'paragraph', text: rowBParagraph }}
        image={rowBImage}
        imageAlt={rowBAlt}
        imageSeed={`service-${service.slug}-b`}
        cta={{
          label: 'Talk to Our Production Team',
          modalTitle: 'Talk to Our Production Team',
          subtitle: "Questions about files, edge tape or boring patterns? We'll call you back during business hours.",
          interestLabel: `Job-work enquiry: ${service.name}`,
          source: 'contact',
          snapshot,
        }}
      />

      {/* Process strip */}
      <section className="bg-white pb-[45px] pt-[45px] min-[576px]:pb-[55px] min-[576px]:pt-[55px] min-[992px]:pb-[70px] min-[992px]:pt-[75px] min-[1441px]:pb-[90px] min-[1441px]:pt-[90px]">
        <Container>
          <h2 className="mb-[30px] text-center text-[22px] font-bold leading-[28px] text-black min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:mb-[65px] min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px]">
            How Your Cut List Moves Through the Factory
          </h2>
          <ProcessStrip />
        </Container>
      </section>

      {/* More services mosaic */}
      {mosaicItems.length === 6 ? (
        <section className="bg-white pb-[55px] pt-[25px] min-[576px]:pb-[70px] min-[992px]:pb-[90px] min-[992px]:pt-[35px] min-[1441px]:pb-[100px]">
          <Container>
            <h2 className="mb-[30px] text-center text-[22px] font-bold leading-[28px] text-black min-[576px]:mb-[40px] min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:mb-[55px] min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px]">
              Explore Our Other Job-Work Services
            </h2>
            <MosaicTiles items={mosaicItems} />
          </Container>
        </section>
      ) : null}
    </>
  )
}

export const dynamic = 'force-dynamic'
