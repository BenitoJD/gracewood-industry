import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { MosaicTiles, type MosaicTileItem } from '@/components/services/MosaicTiles'
import { ProcessStrip } from '@/components/services/ProcessStrip'
import { ValueRow } from '@/components/services/ValueRow'
import { collectGalleryPhotos, serviceTileLabel, SERVICE_BANNER_LINES } from '@/components/services/catalog'
import { Container } from '@/components/ui/Section'
import { getGalleryAlbums, getLeadSettings, getServiceBySlug, getServices } from '@/lib/data'
import { breadcrumbSchema, buildMetadata, serviceSchema } from '@/lib/seo'
import type { Media } from '@/lib/types'

export async function generateStaticParams() {
  const services = await getServices()
  return services.map((s) => ({ slug: s.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const service = await getServiceBySlug(slug)
  if (!service) return {}
  return buildMetadata({
    title: service.seo?.title || `${service.name}: In-House Service`,
    description: service.seo?.description || service.tagline,
    path: `/services/${service.slug}`,
    image: service.seo?.image || service.heroImage,
  })
}

type GalleryRef = { album: 'factory' | 'interiors'; index: number }

const ROW_A_GALLERY: Record<string, GalleryRef> = {
  'cnc-cutting': { album: 'factory', index: 0 },
  'panel-processing': { album: 'factory', index: 2 },
  'furniture-manufacturing': { album: 'interiors', index: 3 },
  'kitchen-wardrobes': { album: 'interiors', index: 1 },
  assembly: { album: 'factory', index: 3 },
  'quality-control': { album: 'factory', index: 1 },
}

const ROW_B_GALLERY: Record<string, GalleryRef> = {
  'cnc-cutting': { album: 'interiors', index: 3 },
  'panel-processing': { album: 'factory', index: 0 },
  'furniture-manufacturing': { album: 'interiors', index: 2 },
  'kitchen-wardrobes': { album: 'interiors', index: 6 },
  assembly: { album: 'interiors', index: 1 },
  'quality-control': { album: 'interiors', index: 7 },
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
  const bannerLine = SERVICE_BANNER_LINES[service.slug || ''] || 'Precision at Every Step'

  const pickGallery = (ref: GalleryRef | undefined): Media | null => {
    if (!ref) return null
    return (ref.album === 'factory' ? factory : interiors)[ref.index] ?? null
  }

  const bannerImage = (service.heroImage as Media | number | null) ?? factory[0] ?? interiors[0] ?? null
  const rowAImage = pickGallery(ROW_A_GALLERY[service.slug || '']) ?? (service.heroImage as Media | number | null) ?? interiors[0] ?? factory[0] ?? null
  const rowBImage = pickGallery(ROW_B_GALLERY[service.slug || '']) ?? interiors[0] ?? factory[0] ?? (service.heroImage as Media | number | null) ?? null
  const allServicesImage = interiors[0] ?? factory[0] ?? (service.heroImage as Media | number | null) ?? null

  const mosaicItems: MosaicTileItem[] = [
    {
      title: 'All Services',
      href: '/services',
      image: allServicesImage,
      alt: 'Explore all interior and wood fabrication services from Gracewood Industry',
      titleClassName: 'text-[22px] min-[390px]:text-[28px] min-[468px]:text-[32px] min-[576px]:text-[36px] min-[768px]:text-[38px] min-[992px]:text-[44px] min-[1200px]:text-[58px]',
    },
    ...others.map((other, i) => ({
      title: serviceTileLabel(other).toUpperCase(),
      href: `/services/${other.slug}`,
      image:
        (other.heroImage as Media | number | null) ??
        (i % 2 === 0 ? interiors[i % Math.max(interiors.length, 1)] : factory[i % Math.max(factory.length, 1)]) ??
        null,
      alt: `${other.name} by Gracewood Industry`,
    })),
  ].slice(0, 6)

  const rowBParagraph = `${service.tagline ? `${service.tagline} ` : ''}Every requirement is reviewed by our team in Nagercoil, produced on our own machines and quality-checked before dispatch. Share your drawings, quantities or site photos and we will confirm the scope, a typical production window and an itemised quote. Our team responds within ${sla} minutes during business hours, and factory visits are welcome by appointment.`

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
            <p className="mx-auto mt-[15px] max-w-[1455px] text-justify text-[15px] leading-[22px] text-[#4c4c4c] min-[576px]:mt-[25px] min-[576px]:leading-[26px] min-[992px]:mt-[35px] min-[1200px]:text-base">
              {service.description}
            </p>
          ) : null}
        </Container>
      </section>

      {/* Row A — What we offer */}
      <ValueRow
        tone="sand"
        title="What We Offer"
        body={{ type: 'bullets', items: service.features || [] }}
        image={rowAImage}
        imageAlt={`${service.name} at Gracewood Industry`}
        imageSeed={`service-${service.slug}-a`}
        cta={{
          label: `Get a Quote for ${service.name}`,
          modalTitle: `Get a Quote for ${service.name}`,
          subtitle: "Share drawings, quantities or a short description. We'll call you back and send an itemised quote.",
          interestLabel: `Service enquiry: ${service.name}`,
          source: 'contact',
          snapshot,
        }}
      />

      {/* Row B — Built for your project */}
      <ValueRow
        tone="white"
        reverse
        title="Built for Your Project"
        body={{ type: 'paragraph', text: rowBParagraph }}
        image={rowBImage}
        imageAlt={`${service.name} project by Gracewood Industry`}
        imageSeed={`service-${service.slug}-b`}
        cta={{
          label: 'Talk to Our Team',
          modalTitle: 'Talk to Our Team',
          subtitle: "Tell us what you need and we'll call you back during business hours.",
          interestLabel: `Service consultation: ${service.name}`,
          source: 'contact',
          snapshot,
        }}
      />

      {/* Process strip */}
      <section className="bg-white pb-[45px] pt-[45px] min-[576px]:pb-[55px] min-[576px]:pt-[55px] min-[992px]:pb-[70px] min-[992px]:pt-[75px] min-[1441px]:pb-[90px] min-[1441px]:pt-[90px]">
        <Container>
          <h2 className="mb-[30px] text-center text-[22px] font-bold leading-[28px] text-black min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:mb-[65px] min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px]">
            How Your Order Moves Through the Factory
          </h2>
          <ProcessStrip />
        </Container>
      </section>

      {/* More services mosaic */}
      {mosaicItems.length === 6 ? (
        <section className="bg-white pb-[55px] pt-[25px] min-[576px]:pb-[70px] min-[992px]:pb-[90px] min-[992px]:pt-[35px] min-[1441px]:pb-[100px]">
          <Container>
            <h2 className="mb-[30px] text-center text-[22px] font-bold leading-[28px] text-black min-[576px]:mb-[40px] min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:mb-[55px] min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px]">
              Explore Our Other Services
            </h2>
            <MosaicTiles items={mosaicItems} />
          </Container>
        </section>
      ) : null}
    </>
  )
}

export const dynamic = 'force-dynamic'
