import type { Metadata } from 'next'
import { DesignRow } from '@/components/dl/DesignRows'
import { DesignSteps } from '@/components/dl/DesignSteps'
import { DESIGN_STEPS } from '@/components/dl/designStepsData'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { Container } from '@/components/ui/Section'
import { getGalleryAlbums, getProjects, getServices, getSiteSettings, one } from '@/lib/data'
import { breadcrumbSchema, buildMetadata, howToSchema } from '@/lib/seo'
import type { Media } from '@/lib/types'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: 'How Job Work Works: From Cut List to Labelled Panels',
    description:
      'How Gracewood Industry handles CNC panel job work: send your cut list or DXF, get a file check, nesting and written quote, then pressing, cutting, edge banding, side boring, QC and labelled packing.',
    path: '/design-and-build',
  })
}

const ROWS = [
  {
    key: 'files',
    title: 'Cut List & File Check',
    bullets: [
      'Send a cut list, DXF, DWG, PDF or Excel file on WhatsApp or at our counter',
      'We check finished versus cut sizes, edge-band allowances and grain direction',
      'Confirm boring patterns, hardware templates and board thickness',
      'Free cut-list and nesting review with your written quote',
    ],
    ctaLabel: 'Send Your Cut List',
    background: 'sand' as const,
    reverse: false,
  },
  {
    key: 'machines',
    title: 'Press, Nest, Band & Bore',
    bullets: [
      'Laminate finishes: Single Side ₹170, Double Side ₹340',
      'Cutting Charge ₹350; Acrylic Cutting Charge ₹450',
      'Edgeband lipping: 0.8MM ₹8/R.ft, 2MM ₹9/R.ft',
      'Drilling: Holes ₹25, Connector Drill Charge ₹25',
      'Factory Assembling ₹150/Sq.ft; On-Site Installation ₹450/Sq.ft',
    ],
    ctaLabel: 'Ask for a Job-Work Quote',
    background: 'white' as const,
    reverse: true,
  },
  {
    key: 'material',
    title: 'Your Boards or Ours',
    bullets: [
      'Bring your own boards, laminate and edge tape for pure job work',
      'Gracewood-supplied material quoted separately on request',
      'Board grade, thickness and condition checked at intake',
      'Customer-supplied boards are machined at customer risk',
      'Nothing is cut until you approve the cut list and scope',
    ],
    ctaLabel: 'Discuss Material Options',
    background: 'sand' as const,
    reverse: false,
  },
  {
    key: 'qc',
    title: 'QC, Labelling & Pickup',
    bullets: [
      'First-piece check against your approved cut list',
      'Every panel labelled with part name, size and batch',
      'Bundle-wise packing with edge protection for transport',
      'Pickup at Chettikulam or delivery / Porter at actuals',
      'Typical batch window 3–6 working days after approval',
    ],
    ctaLabel: 'Plan Your Batch',
    background: 'white' as const,
    reverse: true,
  },
]

export default async function DesignAndBuildPage() {
  const [albums, services, projects, site] = await Promise.all([
    getGalleryAlbums(),
    getServices(),
    getProjects(),
    getSiteSettings(),
  ])

  const contact = {
    phone: site.phone,
    phoneE164: site.phoneE164,
    whatsappNumber: site.whatsappNumber,
  }

  const serviceMedia = (slug: string): Media | null => {
    const service = services.find((item) => item.slug === slug)
    return service ? one(service.heroImage) : null
  }
  const projectMedia = (slug: string): Media | null => {
    const project = projects.find((item) => item.slug === slug)
    return project ? (one(project.heroImage) ?? one(project.afterImage)) : null
  }
  const interiorMedia = albums
    .filter((album) => album.albumType !== 'factory')
    .flatMap((album) => (album.images || []).map((img) => one(img.image)))
    .filter((media): media is Media => Boolean(media))
  const factoryMedia = albums
    .filter((album) => album.albumType === 'factory')
    .flatMap((album) => (album.images || []).map((img) => one(img.image)))
    .filter((media): media is Media => Boolean(media))

  const cncHero = serviceMedia('cnc-cutting')
  const cncGallery = factoryMedia[1] ?? interiorMedia[0] ?? null
  const filesVisual = {
    image: cncHero ?? cncGallery,
    alt: 'CNC nesting machine cutting panels at the Gracewood job-work factory',
  }

  const panelHero = serviceMedia('panel-processing')
  const coldPressHero = serviceMedia('cold-press-lamination')
  const edgeHero = serviceMedia('edge-banding')
  const machinesFallback = coldPressHero ?? factoryMedia[0] ?? interiorMedia[1] ?? null
  const machinesVisual = panelHero
    ? { image: panelHero, alt: '2x2 grid of cold press, CNC nesting, edge banding and side boring machines at Gracewood Industry' }
    : { image: machinesFallback, alt: 'Cold press lamination of panels at the Gracewood job-work factory' }

  const materialVisual = coldPressHero
    ? { image: coldPressHero, alt: 'Cold press lamination of panels at the Gracewood job-work factory' }
    : edgeHero
      ? { image: edgeHero, alt: 'Edge banding machine finishing panel edges at Gracewood Industry' }
      : { image: factoryMedia[0] ?? interiorMedia[1] ?? null, alt: 'Cold press lamination of panels at the Gracewood job-work factory' }

  const qualityHero = serviceMedia('quality-control')
  const qcSideBoringFallback = serviceMedia('side-boring') ?? factoryMedia[3] ?? interiorMedia[3] ?? null
  const qcVisual = qualityHero
    ? { image: qualityHero, alt: 'Labelled bundles of quality-checked panels ready for dispatch at Gracewood Industry' }
    : { image: qcSideBoringFallback, alt: 'Side boring machine drilling shelf-pin and hinge holes at Gracewood Industry' }

  const bannerImage = cncHero ?? cncGallery ?? projectMedia('kitchen-batch-nagercoil')

  const rowImages: Record<string, { image: Media | number | null; alt: string; seed: string }> = {
    files: {
      image: filesVisual.image,
      alt: filesVisual.alt,
      seed: 'design-build-design',
    },
    machines: {
      image: machinesVisual.image,
      alt: machinesVisual.alt,
      seed: 'design-build-production',
    },
    material: {
      image: materialVisual.image,
      alt: materialVisual.alt,
      seed: 'design-build-execution',
    },
    qc: {
      image: qcVisual.image,
      alt: qcVisual.alt,
      seed: 'design-build-handover',
    },
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || ''

  return (
    <>
      <JsonLd
        id="design-build-schema"
        data={[
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'How Job Work Works', path: '/design-and-build' },
          ]),
          {
            '@type': 'Service',
            name: 'CNC Panel Job Work',
            serviceType: 'CNC panel processing job work',
            url: `${siteUrl}/design-and-build`,
            provider: { '@id': `${siteUrl}/#organization` },
            areaServed: [
              { '@type': 'City', name: 'Nagercoil' },
              { '@type': 'City', name: 'Kanyakumari' },
              { '@type': 'City', name: 'Tirunelveli' },
              { '@type': 'City', name: 'Thiruvananthapuram' },
            ],
          },
          howToSchema({
            name: 'How Gracewood CNC panel job work works',
            url: '/design-and-build',
            steps: DESIGN_STEPS.map((step) => ({ title: step.label, description: step.description })),
          }),
        ]}
      />

      {/* 1. Two-line title banner */}
      <PageHero
        image={bannerImage}
        titleTag="div"
        title={
          <>
            <span className="border-b-2 border-white">Your Cut List In</span>{' '}
            <em>Labelled Panels Out</em>
          </>
        }
      />

      {/* 2. Intro + 5-step strip */}
      <section
        id="DesignSec"
        className="bg-white pb-[30px] pt-[35px] min-[576px]:pb-[60px] min-[576px]:pt-[45px] min-[992px]:pb-[90px] min-[992px]:pt-[60px] min-[1441px]:pb-[120px] min-[1441px]:pt-[75px]"
      >
        <Container>
          <div className="min-[1200px]:px-[75px] min-[1441px]:px-[125px]">
            <div className="text-center">
              <h1 className="mb-[15px] text-center text-[22px] font-bold leading-[28px] text-black min-[576px]:mb-[22px] min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:mb-[30px] min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px] min-[1441px]:mb-[38px]">
                How Job Work Works
              </h1>
              <p className="text-justify text-[15px] leading-[22px] text-[#4a4038] min-[576px]:leading-[26px] min-[1200px]:text-base">
                Gracewood Industry is a trade-only CNC panel job-work partner in Chettikulam, Nagercoil. You bring the
                blueprint: a cut list, DXF/DWG files or drawings. We check the files, nest them, press, cut, band and bore
                on our own machines, then return labelled panels. No design service: you keep the client and the design. Factory
                assembling (₹150/Sq.ft) and on-site installation (₹450/Sq.ft) are available at listed rates; we run the machines. Bring your own boards, laminate and edge tape,
                or ask us to quote material separately.
              </p>
            </div>

            <div className="mt-[55px] min-[576px]:mt-[65px] min-[992px]:mt-[75px] min-[1441px]:mt-[85px]">
              <h2 className="mb-[30px] text-center text-[22px] font-bold leading-[28px] text-black min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:mb-[65px] min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px]">
                From Cut List to Labelled Panels, Under One Roof
              </h2>
            </div>
          </div>
          <DesignSteps />
        </Container>
      </section>

      {/* 3. Alternating full-width rows */}
      <div id="DesignListing">
        {ROWS.map((row) => {
          const media = rowImages[row.key]
          return (
            <DesignRow
              key={row.key}
              title={row.title}
              bullets={row.bullets}
              ctaLabel={row.ctaLabel}
              interestLabel={`Job Work: ${row.title}`}
              image={media?.image ?? null}
              imageAlt={media?.alt ?? row.title}
              imageSeed={media?.seed ?? row.key}
              reverse={row.reverse}
              background={row.background}
              contact={contact}
            />
          )
        })}
      </div>
    </>
  )
}
