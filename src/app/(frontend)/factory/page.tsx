import type { Metadata } from 'next'
import { DESIGN_STEPS } from '@/components/dl/designStepsData'
import { PageHero } from '@/components/layout/PageHero'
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
import { getGalleryAlbums, getServices, getSiteSettings, one } from '@/lib/data'
import { breadcrumbSchema, howToSchema } from '@/lib/seo'
import type { Media } from '@/lib/types'
import { buildLocalizedMetadata } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  return buildLocalizedMetadata({
    title: 'Inside Our Factory: CNC Job-Work Capacity & Quality',
    description:
      'Inside our Nagercoil job-work factory: cold press lamination, CNC nesting and cutting, edge banding and side boring machines, first-piece checks, part labelling and bundle-wise packing.',
    path: '/factory',
  })
}

const FACTORY_STATS = [
  { value: '0.1 mm', label: 'CNC positioning accuracy' },
  { value: '4', label: 'Core machine processes' },
  { value: '500+', label: 'Jobs machined' },
  { value: '3–6 days*', label: 'Typical batch window' },
]

const FACTORY_GRID_ALTS = [
  'Cold press lamination at the Gracewood job-work factory',
  'CNC nesting machine cutting panels at the Gracewood job-work factory',
  'Edge banding machine finishing panel edges at Gracewood Industry',
  'Side boring machine drilling shelf-pin and hinge holes at Gracewood Industry',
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
    title: 'Cold Press Lamination',
    serviceSlug: 'cold-press-lamination',
    fallbackGallery: 'factory',
    fallbackIndex: 0,
    tone: 'sand',
    reverse: false,
    points: [
      'PVA cold press lamination for even, warp-free bonding under sustained pressure.',
      'Customer-supplied or Gracewood-supplied laminate; glue included in machine work.',
      'Laminate finishes: Single Side ₹170, Double Side ₹340, Acrylic – Single Side Laminated ₹500, Multiwood – Laminated ₹700, GST extra.',
      'Second-face balancing lamination on request; sheets returned pressed and labelled.',
    ],
    cta: {
      label: 'Ask About Cold Press',
      modalTitle: 'Ask About Cold Press Lamination',
      subtitle: 'Share your sheet count, laminate and board thickness. We will call you back with an indicative rate.',
      interestLabel: 'Factory job-work enquiry: Cold Press Lamination',
      snapshot: { kind: 'factory', topic: 'Cold Press Lamination' },
    },
  },
  {
    title: 'CNC Nesting & Cutting',
    serviceSlug: 'cnc-cutting',
    fallbackGallery: 'factory',
    fallbackIndex: 1,
    tone: 'white',
    reverse: true,
    points: [
      'Cut lists, DXF, DWG or PDF files imported and nested to your approved parts.',
      'CNC positioning accuracy of 0.1 mm on panels cut from 8×4 sheets.',
      'Plywood, MDF, particle board, HDHMR, WPC and laminate-pressed panels.',
      'Cutting Charge ₹350; Acrylic Cutting Charge ₹450, GST extra.',
    ],
    cta: {
      label: 'Book a Factory Visit',
      modalTitle: 'Book a Factory Visit',
      subtitle: "Pick a convenient day and we'll keep time aside to walk you through the machines.",
      interestLabel: 'Factory visit request: CNC Nesting & Cutting',
      snapshot: { kind: 'factory', topic: 'CNC Nesting & Cutting' },
    },
  },
  {
    title: 'Edge Banding',
    serviceSlug: 'edge-banding',
    fallbackGallery: 'factory',
    fallbackIndex: 2,
    tone: 'sand',
    reverse: false,
    points: [
      'Standard 0.8/1 mm PVC tape with EVA glue; 2 mm PVC, ABS and PUR tape on enquiry.',
      'Edgeband lipping: 0.8MM ₹8/R.ft, 2MM ₹9/R.ft, GST extra.',
      'Banding adds 0.8–2 mm per edge; finished size confirmed against your cut list.',
      'Edges returned trimmed, scraped and ready for your assembly team.',
    ],
    cta: {
      label: 'Ask About Edge Banding',
      modalTitle: 'Ask About Edge Banding',
      subtitle: "Tell us your edge tape, running metres and panel sizes. We'll call you back with a quote.",
      interestLabel: 'Factory job-work enquiry: Edge Banding',
      snapshot: { kind: 'factory', topic: 'Edge Banding' },
    },
  },
  {
    title: 'Side Boring',
    serviceSlug: 'side-boring',
    fallbackGallery: 'factory',
    fallbackIndex: 3,
    tone: 'white',
    reverse: true,
    points: [
      'Standard 32 mm shelf-pin rows and hinge patterns drilled by machine.',
      'Custom hardware templates, drawer slides and dowel patterns quoted separately.',
      'Drilling: Holes ₹25, Connector Drill Charge ₹25, GST extra.',
      'Holes checked against your approved drilling drawing before packing.',
    ],
    cta: {
      label: 'Share Your Boring Pattern',
      modalTitle: 'Share Your Boring Pattern',
      subtitle: 'Send your drilling drawing or hardware template and panel count for a written quote.',
      interestLabel: 'Factory job-work enquiry: Side Boring',
      snapshot: { kind: 'factory', topic: 'Side Boring' },
    },
  },
]

const QUALITY_POINTS = [
  'Cut-list check: finished sizes, edge-band allowances and grain direction confirmed before nesting.',
  'Material intake: board grade, thickness and condition checked before cutting; customer-supplied boards are machined at customer risk.',
  'First-piece check: the first machined part is measured against your approved cut list before the batch runs.',
  'Edge and bore inspection: banded edges and boring rows checked against the approved pattern.',
  'Part labelling: every panel marked with part name, size and batch so your team can sort it on site.',
  'Bundle-wise packing with edge protection for pickup or delivery.',
]

const FACTORY_STORY =
  'Every Gracewood batch is checked, machined and packed under one roof in Chettikulam, Nagercoil. Our CNC cutting holds 0.1 mm positioning accuracy, our four core machines handle cold press lamination, CNC nesting and cutting, edge banding and side boring, and every batch gets a first-piece check before packing. Trade partners send cut lists, DXF or DWG files, and either bring their own boards, laminate and edge tape or ask us to quote material separately. A typical standard batch takes 3–6 working days after cut-list approval, with trial or first-article runs in 2–3 working days, subject to the production queue. Because nothing is outsourced, we control the nesting, the pressing, the banding, the boring and the labelling from the first cut to the packed bundle. We do not design or finish interiors; factory assembling (₹150/Sq.ft) and on-site installation (₹450/Sq.ft) are available at our listed rates. Visit the floor to see the machines running and review sample components before you commit a batch.'

export default async function FactoryPage() {
  const [site, services, albums] = await Promise.all([getSiteSettings(), getServices(), getGalleryAlbums()])
  const { factory, interiors } = collectGalleryPhotos(albums)
  const serviceBySlug = new Map(services.map((s) => [s.slug || '', s]))
  const heroOf = (slug: string): Media | null => one(serviceBySlug.get(slug)?.heroImage)

  const bannerDesktop = heroOf('cnc-cutting') ?? factory[1] ?? interiors[0] ?? null
  const bannerMobile = bannerDesktop

  const gridSources = [
    { slug: 'cold-press-lamination', interiorsIndex: 1 },
    { slug: 'cnc-cutting', interiorsIndex: 0 },
    { slug: 'edge-banding', interiorsIndex: 2 },
    { slug: 'side-boring', interiorsIndex: 3 },
  ]
  const factoryGridImages = gridSources.map((source, i) => {
    const media = factory[i] ?? heroOf(source.slug) ?? interiors[source.interiorsIndex] ?? null
    return {
      media,
      alt: FACTORY_GRID_ALTS[i],
      label: FACTORY_GRID_ALTS[i],
      seed: `factory-grid-${i}`,
    }
  })

  const machineImage = (slug: string, gallery: 'factory' | 'interiors', index: number): Media | null => {
    const hero = heroOf(slug)
    const pool = gallery === 'factory' ? factory : interiors
    return hero ?? pool[index] ?? null
  }

  const qualityHero = heroOf('quality-control')
  const qualityImage = qualityHero ?? factory[3] ?? interiors[3] ?? heroOf('side-boring') ?? null
  const qualityAlt = qualityHero
    ? 'Labelled bundles of quality-checked panels ready for dispatch at Gracewood Industry'
    : 'Side boring machine drilling shelf-pin and hinge holes at Gracewood Industry'

  const visitBayImage = factory[4] ?? null
  const visitImage = visitBayImage ?? qualityHero ?? null
  const visitAlt = visitBayImage
    ? 'Gracewood job-work factory floor and machine bays in Chettikulam, Nagercoil'
    : qualityHero
      ? 'Labelled bundles of quality-checked panels ready for dispatch at Gracewood Industry'
      : 'Gracewood Industry job-work factory in Chettikulam, Nagercoil'

  return (
    <>
      <JsonLd
        id="factory-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Factory & quality', path: '/factory' }]),
          {
            '@type': 'AboutPage',
            name: 'Gracewood Industry Job-Work Factory & Quality',
            url: `${process.env.NEXT_PUBLIC_SITE_URL || ''}/factory`,
          },
          howToSchema({
            name: 'How Gracewood Industry machines CNC job-work batches',
            description: 'The five-step job-work process from cut list to labelled panels at our Nagercoil factory.',
            url: '/factory',
            steps: DESIGN_STEPS.map((step) => ({ title: step.label, description: step.description })),
          }),
        ]}
      />

      <PageHero
        title={
          <>
            <span className="border-b-2 border-white">Inside Our Factory</span>{' '}
            <em>Where Panels Are Machined</em>
          </>
        }
        image={bannerDesktop}
        mobileImage={bannerMobile}
      />

      {/* Factory story: split intro + integrated stats + 2-col tall photo grid */}
      <section className="bg-[#f7f2e9] pb-[38px] pt-[38px] min-[576px]:pb-[55px] min-[576px]:pt-[55px] min-[992px]:pb-[90px] min-[992px]:pt-[70px] min-[1441px]:pb-[102px] min-[1441px]:pt-[90px]">
        <Container>
          <div className="mx-auto max-w-[1365px]">
            <div className="grid gap-10 min-[992px]:grid-cols-2 min-[992px]:items-start min-[992px]:gap-x-14">
              <div>
                <h2 className="mb-[18px] text-left text-[22px] font-bold leading-[28px] text-black min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:mb-[25px] min-[992px]:text-[37px] min-[992px]:font-normal min-[992px]:leading-[38px]">
                  A Trade-Only CNC Job-Work Factory in Chettikulam
                </h2>
                <ExpandableText
                  text={FACTORY_STORY}
                  className="text-justify text-[15px] leading-[22px] text-[#4a4038] min-[576px]:leading-[26px] min-[1200px]:text-base"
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
                  <div key={stat.label} className="border-t border-[#e4d9cb] pt-5">
                    <p className="font-display text-[28px] font-normal leading-none text-[#5a3522] min-[1200px]:text-[34px]">{stat.value}</p>
                    <p className="mt-2 text-[14px] leading-[22px] text-[#4a4038]">{stat.label}</p>
                  </div>
                ))}
                <p className="col-span-2 text-[12px] leading-[18px] text-[#6e665c]">
                  *Typical turnaround for a standard batch once the cut list is approved; trial batches take 2–3 working days.
                  Timing varies with queue and scope.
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
          imageAlt={`${row.title} at the Gracewood Industry job-work factory`}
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
        imageAlt={qualityAlt}
        imageSeed="factory-quality"
        cta={{
          label: 'Ask About QC & Packing',
          modalTitle: 'Ask About QC & Packing',
          subtitle: "Ask us about first-piece checks, labelling, packing or rework. We're happy to walk you through it.",
          interestLabel: 'Quality process enquiry',
          snapshot: { kind: 'factory', topic: 'Quality process' },
        }}
      />

      {/* Process strip */}
      <section className="bg-white pb-[50px] pt-[45px] min-[576px]:pb-[60px] min-[576px]:pt-[55px] min-[992px]:pb-[90px] min-[992px]:pt-[75px] min-[1441px]:pb-[100px] min-[1441px]:pt-[90px]">
        <Container>
          <h2 className="mx-auto mb-[30px] max-w-[900px] text-center text-[22px] font-bold leading-[28px] text-black min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:mb-[65px] min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px]">
            From Cut List to Labelled Panels, Without Surprises
          </h2>
          <ProcessStrip />
        </Container>
      </section>

      {/* Visit: BranchLocation-style split */}
      <section className="bg-[#f7f2e9] pb-8 pt-0 min-[576px]:pb-12 min-[1200px]:pb-[72px] min-[1200px]:pt-20">
        <div className="relative h-[255px] w-full overflow-hidden min-[576px]:h-[300px] min-[992px]:h-[390px] min-[1200px]:hidden">
          <SmartImage
            media={visitImage}
            alt={visitAlt}
            label={visitAlt}
            seed="factory-visit"
            sizes="100vw"
            className="object-cover"
          />
        </div>

        <Container>
          <div className="grid gap-8 min-[1200px]:grid-cols-2 min-[1200px]:items-center min-[1200px]:gap-4">
            <div className="pb-2 pt-10 min-[1200px]:pt-0 min-[1200px]:pb-0">
              <h2 className="mb-[22px] text-left text-[22px] font-medium leading-[28px] text-black min-[1200px]:mb-[30px] min-[1200px]:text-[34px] min-[1200px]:font-normal min-[1200px]:leading-[38px]">
                Walk Through Our Job-Work Factory
              </h2>
              <p className="mb-7 text-justify text-[15px] leading-[22px] text-[#4a4038] min-[576px]:leading-[26px] min-[1200px]:text-base">
                {site.addressLines.join(', ')}. Open {site.hours}. Walk through live cold press lamination, CNC nesting and
                cutting, edge banding and side boring, and review sample machined components with our production team. Bring
                a cut list or drawing if you have one, or{' '}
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
                alt={visitAlt}
                label={visitAlt}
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
