import type { Metadata } from 'next'
import { PageHero } from '@/components/layout/PageHero'
import { PROCESS_STEPS } from '@/components/sections/ProcessSteps'
import { JsonLd } from '@/components/seo/JsonLd'
import { EditorialRow } from '@/components/services/EditorialRow'
import { EnquiryButton } from '@/components/services/Enquiry'
import { ExpandableText } from '@/components/services/ExpandableText'
import { FactoryPhotoGrid } from '@/components/services/FactoryPhotoGrid'
import { ProcessStrip } from '@/components/services/ProcessStrip'
import { ValueRow } from '@/components/services/ValueRow'
import { collectGalleryPhotos } from '@/components/services/catalog'
import type { ServiceCta } from '@/components/services/types'
import { Container } from '@/components/ui/Section'
import { SmartImage } from '@/components/ui/SmartImage'
import { getGalleryAlbums, getServices, getSiteSettings } from '@/lib/data'
import { breadcrumbSchema, buildMetadata, howToSchema } from '@/lib/seo'
import type { Media } from '@/lib/types'

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: 'Our Factory & Quality',
    description:
      'Inside our Nagercoil factory: CNC routers, cold press, nesting, edge banding and side boring machines, multi-stage quality checks and our own installation team.',
    path: '/factory',
  })
}

const FACTORY_STATS = [
  { value: '0.1 mm', label: 'CNC cutting tolerance' },
  { value: '4', label: 'Core machines in-house' },
  { value: '100%', label: 'Quality-checked before dispatch' },
  { value: '8 days*', label: 'Typical production window' },
]

const FACTORY_GRID_ALTS = [
  'CNC router cutting a panel on the Gracewood factory floor',
  'Gracewood craftsman preparing components at the workbench',
  'Edge finishing and panel work inside the Gracewood workshop',
  'Gracewood technicians assembling a solid wood frame',
]

const MACHINE_ROWS: {
  title: string
  serviceSlug: string
  fallbackGallery: 'factory' | 'interiors'
  fallbackIndex: number
  points: string[]
  cta: ServiceCta
  tone: 'sand' | 'white'
  reverse: boolean
}[] = [
  {
    title: 'Cold Press & Lamination',
    serviceSlug: 'panel-processing',
    fallbackGallery: 'factory',
    fallbackIndex: 2,
    tone: 'sand',
    reverse: false,
    points: [
      'Even, warp-free bonding of veneers and laminates under sustained pressure.',
      'Built for coastal humidity, so panels stay flat through seasonal swings.',
      'In-house pressing keeps lead times predictable and quality consistent.',
      'Ideal for wardrobes, kitchen shutters, headboards and large wall panels.',
    ],
    cta: {
      label: 'Get a Free Estimate',
      modalTitle: 'Get a Free Estimate',
      subtitle: "Share your room sizes or drawings and we'll prepare a clear, itemised estimate.",
      interestLabel: 'Factory estimate request: Cold Press & Lamination',
      snapshot: { kind: 'factory', topic: 'Cold Press & Lamination' },
    },
  },
  {
    title: 'CNC Nesting & Cutting',
    serviceSlug: 'cnc-cutting',
    fallbackGallery: 'factory',
    fallbackIndex: 0,
    tone: 'white',
    reverse: true,
    points: [
      'CAD/CAM designs imported directly and cut to a 0.1 mm tolerance.',
      'Optimised nesting layouts cut multiple parts in one automated run, reducing waste.',
      'Handles plywood, MDF, particle board, laminates, acrylic and veneered panels.',
      'Complex profiles, carvings, engravings and inlays reproduced identically on every batch.',
    ],
    cta: {
      label: 'Book a Factory Visit',
      modalTitle: 'Book a Factory Visit',
      subtitle: "Pick a convenient day and we'll keep time aside to walk you through the factory.",
      interestLabel: 'Factory visit request: CNC Nesting & Cutting',
      snapshot: { kind: 'factory', topic: 'CNC Nesting & Cutting' },
    },
  },
  {
    title: 'Edge Banding & Side Boring',
    serviceSlug: 'furniture-manufacturing',
    fallbackGallery: 'factory',
    fallbackIndex: 2,
    tone: 'sand',
    reverse: false,
    points: [
      'Automated edge banding in matching PVC or laminate finishes for sealed, seamless edges.',
      'Side boring drills hinge, dowel and fitting holes with exact alignment.',
      'Doors hang straight, drawers glide evenly and hardware fits without on-site rework.',
      'Every component is labelled and matched to its module before packing.',
    ],
    cta: {
      label: 'Talk to Our Team',
      modalTitle: 'Talk to Our Team',
      subtitle: "Questions about edge banding, boring or finishes? We'll call you back.",
      interestLabel: 'Factory enquiry: Edge Banding & Side Boring',
      snapshot: { kind: 'factory', topic: 'Edge Banding & Side Boring' },
    },
  },
  {
    title: 'Assembly & Dispatch',
    serviceSlug: 'assembly',
    fallbackGallery: 'factory',
    fallbackIndex: 3,
    tone: 'white',
    reverse: true,
    points: [
      'Modules are trial-fitted on our assembly floor before they leave the factory.',
      'Edge-protected packing keeps every panel damage-free in transit.',
      'Our own installation team delivers and fits the finished interiors on site.',
      'A final handover walkthrough signs off alignment, finish and hardware with you.',
    ],
    cta: {
      label: 'Request a Quote',
      modalTitle: 'Request a Quote',
      subtitle: "Tell us about your project and we'll send an itemised, factory-direct quote.",
      interestLabel: 'Factory quote request: Assembly & Dispatch',
      snapshot: { kind: 'factory', topic: 'Assembly & Dispatch' },
    },
  },
]

const QUALITY_POINTS = [
  'Material intake check: board grade, thickness and moisture content verified before cutting.',
  'Dimensional accuracy: panels measured against approved CAD drawings.',
  'Surface finish inspection: scratches, finish consistency and colour matching checked under daylight.',
  'Hardware trial fit: hinges, channels and handles test-fitted before dispatch.',
  'Protective packing: edge-protected packing for damage-free transport to your site.',
  'Handover checklist: a final walkthrough with you, signed off before we leave.',
]

const FACTORY_STORY =
  'Every Gracewood order is engineered, machined, finished and checked under one roof in Chettikulam, Nagercoil. Our CNC routers hold 0.1 mm tolerance, our four core machines handle cold-press lamination, nesting, edge banding and side boring, and 100% of panels are inspected before dispatch. A typical production window is about 8 days for standard packages once drawings are approved and the site is ready, with larger projects scheduled around your handover date. Because nothing is outsourced, we control the board grade, the bonding, the finish and the timeline from the first cut to the final fitted module, and you deal directly with the people making your interiors. Visit the floor to see the machines running, touch the materials and review finishes before you commit.'

export default async function FactoryPage() {
  const [site, services, albums] = await Promise.all([getSiteSettings(), getServices(), getGalleryAlbums()])
  const { factory, interiors } = collectGalleryPhotos(albums)
  const serviceBySlug = new Map(services.map((s) => [s.slug || '', s]))

  const bannerDesktop =
    (serviceBySlug.get('cnc-cutting')?.heroImage as Media | number | null) ?? factory[0] ?? interiors[0] ?? null
  const bannerMobile = factory[0] ?? bannerDesktop

  const factoryGridImages = Array.from({ length: 4 }, (_, i) => {
    const media =
      factory[i] ??
      interiors[i] ??
      (services[i]?.heroImage as Media | number | null) ??
      null
    return {
      media,
      alt: FACTORY_GRID_ALTS[i],
      label: FACTORY_GRID_ALTS[i],
      seed: `factory-grid-${i}`,
    }
  })

  const machineImage = (slug: string, gallery: 'factory' | 'interiors', index: number): Media | number | null => {
    const service = serviceBySlug.get(slug)
    const hero = service?.heroImage as Media | number | null | undefined
    const pool = gallery === 'factory' ? factory : interiors
    return hero ?? pool[index] ?? factory[0] ?? interiors[0] ?? null
  }

  const qualityImage = factory[1] ?? (serviceBySlug.get('quality-control')?.heroImage as Media | number | null) ?? factory[0] ?? null
  const visitImage = interiors[7] ?? (serviceBySlug.get('kitchen-wardrobes')?.heroImage as Media | number | null) ?? factory[0] ?? null

  return (
    <>
      <JsonLd
        id="factory-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Factory & quality', path: '/factory' }]),
          {
            '@type': 'AboutPage',
            name: 'Gracewood Industry Factory & Quality',
            url: `${process.env.NEXT_PUBLIC_SITE_URL || ''}/factory`,
          },
          howToSchema({
            name: 'How Gracewood Industry designs, manufactures and installs custom home interiors',
            description: 'The five-step process from first consultation to handover at our Nagercoil factory.',
            steps: PROCESS_STEPS,
          }),
        ]}
      />

      <PageHero
        title={
          <>
            <span className="border-b-2 border-white">Inside Our Factory</span>{' '}
            <em>Where Precision Is Made</em>
          </>
        }
        image={bannerDesktop}
        mobileImage={bannerMobile}
      />

      {/* Factory story: split intro + integrated stats + 2-col tall photo grid */}
      <section className="bg-[#f8f8f8] pb-[38px] pt-[38px] min-[576px]:pb-[55px] min-[576px]:pt-[55px] min-[992px]:pb-[90px] min-[992px]:pt-[70px] min-[1441px]:pb-[102px] min-[1441px]:pt-[90px]">
        <Container>
          <div className="mx-auto max-w-[1365px]">
            <div className="grid gap-10 min-[992px]:grid-cols-2 min-[992px]:items-start min-[992px]:gap-x-14">
              <div>
                <h2 className="mb-[18px] text-left text-[22px] font-bold leading-[28px] text-black min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:mb-[25px] min-[992px]:text-[37px] min-[992px]:font-normal min-[992px]:leading-[38px]">
                  A Fully Equipped, In-House Modular Furniture Factory
                </h2>
                <ExpandableText
                  text={FACTORY_STORY}
                  className="text-justify text-[15px] leading-[22px] text-[#4c4c4c] min-[576px]:leading-[26px] min-[1200px]:text-base"
                />
                <EnquiryButton
                  modalTitle="Book a Factory Visit"
                  modalSubtitle="Tell us when you'd like to visit and we'll confirm a slot during business hours."
                  interestLabel="Factory visit request"
                  snapshot={{ kind: 'factory', topic: 'Factory visit' }}
                  className="mx-auto mt-6 min-[576px]:mx-0"
                >
                  Book a Factory Visit
                </EnquiryButton>
              </div>

              <div className="grid grid-cols-2 gap-x-8 gap-y-8 min-[992px]:pt-2">
                {FACTORY_STATS.map((stat) => (
                  <div key={stat.label} className="border-t border-[#e2e2e2] pt-5">
                    <p className="font-display text-[28px] font-normal leading-none text-[#814882] min-[1200px]:text-[34px]">{stat.value}</p>
                    <p className="mt-2 text-[14px] leading-[22px] text-[#4c4c4c]">{stat.label}</p>
                  </div>
                ))}
                <p className="col-span-2 text-[12px] leading-[18px] text-[#818285]">
                  *Typical production window for standard packages once drawings are approved and the site is ready. Larger projects may take
                  longer.
                </p>
              </div>
            </div>

            <FactoryPhotoGrid images={factoryGridImages} className="mt-[45px] min-[992px]:mt-[60px]" />
          </div>
        </Container>
      </section>

      {/* Machines: alternating editorial rows */}
      {MACHINE_ROWS.map((row) => (
        <EditorialRow
          key={row.title}
          title={row.title}
          points={row.points}
          cta={row.cta}
          image={machineImage(row.serviceSlug, row.fallbackGallery, row.fallbackIndex)}
          imageAlt={`${row.title} at the Gracewood Industry factory`}
          imageSeed={`factory-${row.serviceSlug}`}
          reverse={row.reverse}
          tone={row.tone}
        />
      ))}

      {/* Quality: light split row with purple-dot checklist */}
      <ValueRow
        tone="sand"
        title="Quality Checked at Every Stage, Not Just at the End"
        body={{ type: 'bullets', items: QUALITY_POINTS }}
        image={qualityImage}
        imageAlt="Gracewood technician checking panels at the factory workbench"
        imageSeed="factory-quality"
        cta={{
          label: 'See Our Quality Process',
          modalTitle: 'See Our Quality Process',
          subtitle: "Ask us about our checks, materials or warranty. We're happy to walk you through it.",
          interestLabel: 'Quality process enquiry',
          snapshot: { kind: 'factory', topic: 'Quality process' },
        }}
      />

      {/* Process strip */}
      <section className="bg-white pb-[50px] pt-[45px] min-[576px]:pb-[60px] min-[576px]:pt-[55px] min-[992px]:pb-[90px] min-[992px]:pt-[75px] min-[1441px]:pb-[100px] min-[1441px]:pt-[90px]">
        <Container>
          <h2 className="mx-auto mb-[30px] max-w-[900px] text-center text-[22px] font-bold leading-[28px] text-black min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:mb-[65px] min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px]">
            A Process Built to Remove Surprises
          </h2>
          <ProcessStrip />
        </Container>
      </section>

      {/* Visit: BranchLocation-style split */}
      <section className="bg-[#f8f8f8] pb-8 pt-0 min-[576px]:pb-12 min-[1200px]:pb-[72px] min-[1200px]:pt-20">
        <div className="relative h-[255px] w-full overflow-hidden min-[576px]:h-[300px] min-[992px]:h-[390px] min-[1200px]:hidden">
          <SmartImage
            media={visitImage}
            alt="Gracewood Industry experience centre interior"
            label="Gracewood experience centre"
            seed="factory-visit"
            sizes="100vw"
            className="object-cover"
          />
        </div>

        <Container>
          <div className="grid gap-8 min-[1200px]:grid-cols-2 min-[1200px]:items-center min-[1200px]:gap-4">
            <div className="pb-2 pt-10 min-[1200px]:pt-0 min-[1200px]:pb-0">
              <h2 className="mb-[22px] text-left text-[22px] font-medium leading-[28px] text-black min-[1200px]:mb-[30px] min-[1200px]:text-[34px] min-[1200px]:font-normal min-[1200px]:leading-[38px]">
                Walk Through Our Factory &amp; Experience Centre
              </h2>
              <p className="mb-7 text-justify text-[15px] leading-[22px] text-[#4c4c4c] min-[576px]:leading-[26px] min-[1200px]:text-base">
                {site.addressLines.join(', ')}. Open {site.hours}. Walk through live CNC production, touch materials and test hardware demos
                with our team. Tell us when you&apos;d like to visit and we&apos;ll keep time aside for you, or{' '}
                <a href={site.mapsUrl} target="_blank" rel="noopener noreferrer" className="link-underline">
                  open the location in Google Maps
                </a>
                .
              </p>
              <div className="flex justify-center min-[1200px]:justify-start">
                <EnquiryButton
                  modalTitle="Book a Factory Visit"
                  modalSubtitle="Tell us when you'd like to visit and we'll confirm a slot during business hours."
                  interestLabel="Factory visit request"
                  snapshot={{ kind: 'factory', topic: 'Factory visit' }}
                >
                  Book a Factory Visit
                </EnquiryButton>
              </div>
            </div>

            <div className="relative hidden aspect-[652/390] w-full overflow-hidden min-[1200px]:block">
              <SmartImage
                media={visitImage}
                alt="Gracewood Industry experience centre interior"
                label="Gracewood experience centre"
                seed="factory-visit-desktop"
                sizes="(min-width: 1200px) 45vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}

export const dynamic = 'force-dynamic'
