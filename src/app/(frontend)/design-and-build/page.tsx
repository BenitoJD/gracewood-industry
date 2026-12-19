import type { Metadata } from 'next'
import { DesignRow } from '@/components/dl/DesignRows'
import { DesignSteps } from '@/components/dl/DesignSteps'
import { DESIGN_STEPS } from '@/components/dl/designStepsData'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { Container } from '@/components/ui/Section'
import { getGalleryAlbums, getProjects, getServices, getShowrooms, getSiteSettings, one } from '@/lib/data'
import { breadcrumbSchema, buildMetadata, howToSchema } from '@/lib/seo'
import type { Media } from '@/lib/types'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: 'Design ’N’ Build: One Team From First Sketch to Handover',
    description:
      'Gracewood Industry’s Design ’N’ Build model: design, factory production, installation and handover: all by one accountable team. Free consultation, 3D layouts and itemised quotes.',
    path: '/design-and-build',
  })
}

const ROWS = [
  {
    key: 'design',
    title: 'Design',
    bullets: [
      'Free consultation at home, at our centre or on WhatsApp',
      'Site measurement and detailed drawings',
      '3D views, material and finish selection',
      'Transparent, itemised quotation',
    ],
    ctaLabel: 'Meet Our Interior Designer',
    background: 'sand' as const,
    reverse: false,
  },
  {
    key: 'production',
    title: 'Production',
    bullets: [
      'CAD drawings straight to the CNC router',
      'Cold press lamination, nesting, edge banding and side boring',
      '710-grade Gurjan and BWP plywood options',
      'Multi-stage quality checks before dispatch',
    ],
    ctaLabel: 'Get Customized Home Interiors',
    background: 'white' as const,
    reverse: true,
  },
  {
    key: 'execution',
    title: 'Execution',
    bullets: [
      'Factory-finished modules arrive ready to install',
      'Assembly and hardware fitting by trained in-house technicians',
      'Dust control, daily clean-up and site care',
      'Fitment, alignment and finish checks at every step',
    ],
    ctaLabel: 'Plan an Interior Project',
    background: 'sand' as const,
    reverse: false,
  },
  {
    key: 'handover',
    title: 'Project Handover',
    bullets: [
      'Final walkthrough with a signed handover checklist',
      'Warranty documents and a care guide for every finish',
      '10-year warranty on woodwork',
      'Lifetime service support from the same team',
      'One accountable contact from first sketch to final handover',
    ],
    ctaLabel: 'Deal Directly with the Company',
    background: 'white' as const,
    reverse: true,
  },
]

export default async function DesignAndBuildPage() {
  const [albums, services, projects, showrooms, site] = await Promise.all([
    getGalleryAlbums(),
    getServices(),
    getProjects(),
    getShowrooms(),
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
  const showroomMedia = showrooms.map((showroom) => one(showroom.coverImage)).find((media): media is Media => Boolean(media)) ?? null
  const interiorMedia = albums
    .filter((album) => album.albumType !== 'factory')
    .flatMap((album) => (album.images || []).map((img) => one(img.image)))
    .filter((media): media is Media => Boolean(media))
  const factoryMedia = albums
    .filter((album) => album.albumType === 'factory')
    .flatMap((album) => (album.images || []).map((img) => one(img.image)))
    .filter((media): media is Media => Boolean(media))

  const bannerImage =
    projectMedia('chettikulam-courtyard-home') ?? serviceMedia('kitchen-wardrobes') ?? factoryMedia[0] ?? interiorMedia[0] ?? null

  const rowImages: Record<string, { image: Media | number | null; alt: string; seed: string }> = {
    design: {
      image: showroomMedia ?? serviceMedia('kitchen-wardrobes') ?? projects[0]?.heroImage ?? null,
      alt: 'Design consultation with material and finish samples',
      seed: 'design-build-design',
    },
    production: {
      image: serviceMedia('furniture-manufacturing') ?? factoryMedia[0] ?? null,
      alt: 'Precision woodwork and furniture manufacturing at the Gracewood factory',
      seed: 'design-build-production',
    },
    execution: {
      image: serviceMedia('assembly') ?? serviceMedia('panel-processing') ?? factoryMedia[3] ?? null,
      alt: 'Gracewood assembly team fitting factory-finished modules',
      seed: 'design-build-execution',
    },
    handover: {
      image: projectMedia('kanyakumari-coastal-retreat') ?? serviceMedia('kitchen-wardrobes') ?? projects[1]?.heroImage ?? null,
      alt: 'A completed Gracewood home interior ready for handover',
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
            { name: 'Design ’N’ Build', path: '/design-and-build' },
          ]),
          {
            '@type': 'Service',
            name: 'Design ’N’ Build Home Interiors',
            serviceType: 'Design and build home interiors',
            provider: { '@id': `${siteUrl}/#organization` },
            areaServed: [
              { '@type': 'City', name: 'Nagercoil' },
              { '@type': 'City', name: 'Kanyakumari' },
              { '@type': 'City', name: 'Tirunelveli' },
              { '@type': 'City', name: 'Thiruvananthapuram' },
            ],
          },
          howToSchema({
            name: 'How the Gracewood Design ’N’ Build process works',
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
            <span className="border-b-2 border-white">Design, Production &amp; Execution</span>{' '}
            <em>By One Company</em>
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
                Design ’N’ Build
              </h1>
              <p className="text-justify text-[15px] leading-[22px] text-[#4c4c4c] min-[576px]:leading-[26px] min-[1200px]:text-base">
                Complete customization by qualified and experienced interior designers is at the heart of Gracewood’s Design
                ’N’ Build model. From sharp, focused space planning and interior design to furniture, furnishings and final
                installation, we provide complete solutions for your home under one roof. Every project begins with a
                conversation about how you live, followed by detailed drawings, 3D views and a transparent itemised
                quotation. Once you approve the plan, our own factory produces every module and our in-house team fits and
                finishes it, so nothing is lost between a designer, a contractor and a carpenter.
              </p>
            </div>

            <div className="mt-[55px] min-[576px]:mt-[65px] min-[992px]:mt-[75px] min-[1441px]:mt-[85px]">
              <h2 className="mb-[30px] text-center text-[22px] font-bold leading-[28px] text-black min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:mb-[65px] min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px]">
                100% Customized Home Interiors By Experts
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
              interestLabel={`Design ’N’ Build: ${row.title}`}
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
