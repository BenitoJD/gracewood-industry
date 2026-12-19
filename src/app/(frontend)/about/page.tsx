import type { Metadata } from 'next'
import Link from 'next/link'
import { CompanyStepSlider, type CompanyStep } from '@/components/dl/CompanyStepSlider'
import { EnquiryButton } from '@/components/dl/EnquiryButton'
import { FactoryPhotoGrid } from '@/components/services/FactoryPhotoGrid'
import { DL_BTN_SWEEP } from '@/components/dl/shared'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { Reveal } from '@/components/ui/Reveal'
import { Container } from '@/components/ui/Section'
import { SmartImage } from '@/components/ui/SmartImage'
import { getGalleryAlbums, getPageBySlug, getServices, getShowrooms, getSiteSettings, one } from '@/lib/data'
import { cn } from '@/lib/format'
import { absoluteUrl, breadcrumbSchema, buildMetadata, SITE_URL } from '@/lib/seo'
import type { Media } from '@/lib/types'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageBySlug('about')
  return buildMetadata({
    title: page?.seo?.title || 'About Us: Factory-Direct Home Interiors',
    description:
      page?.seo?.description ||
      page?.heroSubheading ||
      'Meet Gracewood Industry: a Nagercoil-based interior design and manufacturing company with its own CNC factory.',
    path: '/about',
    image: page?.seo?.image || page?.heroImage,
  })
}

const WELCOME_FALLBACK = [
  'Gracewood Industry began with a simple observation: homeowners were paying premium prices for furniture that was cut and assembled by third parties, with no one accountable when something went wrong.',
  'So we built something different: a factory that designs, machines, finishes and installs its own work. Today, our team handles everything from the first design consultation to the final handover: CNC cutting, panel processing, furniture manufacturing, kitchen and wardrobes, assembly and quality control.',
]

const COMPANY_STEPS: CompanyStep[] = [
  {
    label: 'Consultation',
    text: 'We begin with a free consultation at your home, our experience centre or over WhatsApp. We listen to how you live, measure the space and understand your budget and timeline before any drawings begin.',
  },
  {
    label: 'Interior Design',
    text: 'Our designers turn the brief into layouts, 3D views and material palettes. Every drawing is explained in plain language and refined with you until the plan is approved, with a transparent itemised quotation.',
  },
  {
    label: 'Production',
    text: 'Approved designs go straight to our own factory, where CNC cutting, cold-press lamination, nesting, edge banding and side boring shape every panel to 0.1 mm precision under one roof.',
  },
  {
    label: 'Execution',
    text: 'Factory-finished modules are delivered on schedule and fitted by our trained in-house team. We manage assembly, hardware, alignment and daily site clean-up so installation stays on time.',
  },
  {
    label: 'After Sales Service',
    text: 'Our relationship does not end at handover. Every project carries a 10-year warranty on woodwork, a care guide and lifetime service support from the same team that built your home.',
  },
]

const POSTER_FONT = { fontFamily: "var(--font-roboto), Roboto, sans-serif", fontWeight: 900, letterSpacing: '-0.02em' } as const

type LexicalNode = {
  type?: string
  tag?: string
  children?: LexicalNode[]
  text?: string
}

function lexicalParagraphs(content: unknown): string[] {
  const root = (content as { root?: LexicalNode } | null | undefined)?.root
  if (!root?.children?.length) return []
  const out: string[] = []
  for (const node of root.children) {
    if (node.type !== 'paragraph' || !node.children?.length) continue
    const text = node.children
      .map((child) => child.text || '')
      .join('')
      .trim()
    if (text) out.push(text)
  }
  return out
}

function serviceMedia(services: Awaited<ReturnType<typeof getServices>>, slug: string): Media | null {
  const service = services.find((item) => item.slug === slug)
  return service ? one(service.heroImage) : null
}

export default async function AboutPage() {
  const [page, albums, services, showrooms, site] = await Promise.all([
    getPageBySlug('about'),
    getGalleryAlbums(),
    getServices(),
    getShowrooms(),
    getSiteSettings(),
  ])

  const contact = {
    phone: site.phone,
    phoneE164: site.phoneE164,
    whatsappNumber: site.whatsappNumber,
  }

  const albumImages = (factory: boolean) =>
    albums
      .filter((album) => (factory ? album.albumType === 'factory' : album.albumType !== 'factory'))
      .flatMap((album) => (album.images || []).map((img) => one(img.image)))
      .filter((media): media is Media => Boolean(media))

  const factoryImages = albumImages(true)
  const interiorImages = albumImages(false)
  const showroomImage = showrooms.map((showroom) => one(showroom.coverImage)).find((media): media is Media => Boolean(media)) ?? null

  const heroImage = one(page?.heroImage) ?? factoryImages[0] ?? interiorImages[0] ?? null
  const splitImage = serviceMedia(services, 'kitchen-wardrobes') ?? interiorImages[0] ?? null
  const branchImage = showroomImage ?? serviceMedia(services, 'kitchen-wardrobes') ?? interiorImages[0] ?? null
  const factoryPhotos = [
    ...factoryImages,
    serviceMedia(services, 'cnc-cutting'),
    serviceMedia(services, 'furniture-manufacturing'),
    serviceMedia(services, 'panel-processing'),
    serviceMedia(services, 'assembly'),
  ]
    .filter((media): media is Media => Boolean(media))
    .slice(0, 4)

  const cmsIntro = lexicalParagraphs(page?.content)
  const welcomeParagraphs = cmsIntro.length ? cmsIntro.slice(0, 2) : WELCOME_FALLBACK

  return (
    <>
      <JsonLd
        id="about-schema"
        data={[
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'About', path: '/about' },
          ]),
          {
            '@type': 'AboutPage',
            name: 'About Gracewood Industry',
            description: site.description,
            url: absoluteUrl('/about'),
            mainEntity: { '@id': `${SITE_URL}/#organization` },
          },
        ]}
      />

      {/* 1. Image-only banner */}
      <PageHero variant="imageOnly" ratio="about" image={heroImage} />

      {/* 2. Welcome block */}
      <section
        id="HeadingSection"
        className="bg-white pb-[30px] pt-[35px] min-[576px]:pb-[68px] min-[576px]:pt-12 min-[992px]:pb-[94px] min-[992px]:pt-[60px] min-[1441px]:pb-[118px] min-[1441px]:pt-[78px]"
      >
        <Container>
          <div className="mx-auto max-w-[1455px] text-center">
            <h1 className="mb-[12px] text-[22px] font-bold leading-[28px] text-black min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:text-[34px] min-[992px]:font-light min-[992px]:leading-[38px] min-[992px]:text-[#4c4c4c] min-[1441px]:text-[40px] min-[1441px]:leading-[45px]">
              WELCOME TO <span className="font-bold">GRACEWOOD INDUSTRY</span>
            </h1>
            <p className="mb-4 text-[18px] font-medium leading-[1.2] text-[#814882] min-[576px]:mb-[18px] min-[576px]:text-[20px] min-[992px]:mb-[22px] min-[992px]:text-[22px] min-[1200px]:mb-[26px] min-[1200px]:text-[24px] min-[1441px]:mb-[28px] min-[1441px]:text-[26px]">
              #BuiltOnPrecision
            </p>
            <div className="space-y-[10px]">
              {welcomeParagraphs.map((paragraph) => (
                <p
                  key={paragraph.slice(0, 48)}
                  className="text-justify text-[15px] leading-[22px] text-[#4c4c4c] min-[576px]:leading-[26px] min-[1200px]:text-base"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* 3. Interior split */}
      <section
        id="InteriorSec"
        className="bg-[#f8f8f8] pb-[45px] pt-0 min-[576px]:pb-12 min-[1200px]:pb-[54px] min-[1200px]:pt-12 min-[1441px]:pb-[58px] min-[1441px]:pt-[72px]"
      >
        <div className="relative aspect-[763/481] w-full overflow-hidden min-[1200px]:hidden">
          <SmartImage
            media={splitImage}
            alt="Gracewood interior design and modular kitchen"
            label="Interior design"
            seed="about-interior"
            sizes="100vw"
          />
        </div>
        <Container>
          <div className="flex flex-col min-[1200px]:flex-row">
            <Reveal className="hidden min-[1200px]:block min-[1200px]:w-1/2 min-[1200px]:pr-6">
              <div className="relative aspect-[763/481] w-full overflow-hidden">
                <SmartImage
                  media={splitImage}
                  alt="Gracewood interior design and modular kitchen"
                  label="Interior design"
                  seed="about-interior"
                  sizes="(min-width: 1200px) 50vw, 100vw"
                />
              </div>
            </Reveal>
            <Reveal
              delay={0.08}
              className="mt-[38px] w-full min-[1200px]:mt-0 min-[1200px]:w-1/2 min-[1200px]:pl-[52px] min-[1200px]:pr-[15px] min-[1441px]:pl-[74px] min-[1441px]:pr-[30px]"
            >
              <h3 className="mb-[30px] text-[22px] font-medium leading-[24px] text-[#212529] min-[576px]:text-[24px] min-[992px]:text-[26px] min-[992px]:font-normal min-[1200px]:mb-[22px] min-[1200px]:text-[28px] min-[1200px]:leading-[1.2] min-[1441px]:text-[30px]">
                Interior Design & Manufacturing, Under One Roof
              </h3>
              <p className="text-justify text-[15px] leading-[22px] text-[#4c4c4c] min-[576px]:leading-[26px] min-[1200px]:text-base">
                Gracewood Industry is a Nagercoil-based interior design and manufacturing company with its own factory in
                Chettikulam. We plan, design, machine, finish and install complete home interiors: modular kitchens,
                wardrobes, TV units, pooja units, dining furniture and custom storage. Because design, production and
                execution stay under one roof, you deal directly with the people who build your home, with transparent
                pricing, dependable schedules and no dealer margins.
              </p>
              <div className="mt-[25px] flex justify-center min-[468px]:mt-[35px] min-[992px]:mt-[55px] min-[992px]:justify-start">
                <EnquiryButton
                  title="Discuss Your Requirements"
                  interestLabel="About: Discuss Your Requirements"
                  contact={contact}
                  className="min-[992px]:mx-0"
                >
                  Discuss Your Requirements
                </EnquiryButton>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* 4. One company — 5-circle slider */}
      <section
        id="ImplementationSec"
        className="bg-white pb-10 pt-9 min-[576px]:pb-[52px] min-[576px]:pt-[50px] min-[992px]:pb-16 min-[992px]:pt-[68px] min-[1441px]:pb-[76px] min-[1441px]:pt-[88px]"
      >
        <Container>
          <h3 className="mx-auto mb-[30px] max-w-[960px] text-center text-[22px] font-bold leading-[28px] text-black min-[576px]:mb-14 min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px] min-[992px]:text-[#4c4c4c] min-[1441px]:text-[40px] min-[1441px]:leading-[45px]">
            Just One Company for
            <br />
            Interior Design, Production &amp; Implementation
          </h3>
          <CompanyStepSlider steps={COMPANY_STEPS} />
          <p className="mt-16 text-justify text-[15px] leading-[25px] text-[#4c4c4c] min-[576px]:text-base min-[576px]:leading-[26px] min-[1200px]:text-[17px] min-[1200px]:leading-[28px]">
            It is not only about a good design or a well-equipped factory. It is about one accountable team that plans the
            work, makes it, fits it and stands behind it long after handover. Because design, production and installation
            all happen under one roof, nothing falls between the gaps, schedules stay realistic and every home is finished
            to the same standard we would want in our own.
          </p>
        </Container>
      </section>

      {/* 5. Factory block + photo grid */}
      <section
        id="FactorySection"
        className="overflow-x-clip bg-[#f8f8f8] pb-0 pt-[38px] min-[576px]:pt-[55px] min-[992px]:pb-[90px] min-[992px]:pt-[70px] min-[1441px]:pb-[102px] min-[1441px]:pt-[90px]"
      >
        <Container>
          <div className="mx-auto max-w-[1365px]">
            <div className="mb-0 min-[992px]:mb-0">
              <h4 className="mb-[18px] text-left text-[22px] font-bold leading-[28px] text-black min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:mb-[35px] min-[992px]:text-center min-[992px]:text-[37px] min-[992px]:font-normal min-[992px]:leading-[38px]">
                A Fully Equipped, In-House Modular Furniture Factory
              </h4>
              <p className="text-justify text-[15px] leading-[22px] text-[#4c4c4c] min-[576px]:leading-[26px] min-[1200px]:text-base">
                Inside our Chettikulam factory, every order moves from a digital drawing to a finished module without leaving
                the building. CNC routers, cold-press lamination, nesting, edge banding and side boring work together under
                one roof, so panels are cut, edged and drilled to 0.1 mm precision before assembly. Our own team handles each
                stage, from the first quality check on raw board to the final inspection before dispatch, keeping timelines
                predictable and finishes consistent.
              </p>
            </div>
            <FactoryPhotoGrid
              className="mt-[18px] min-[576px]:mt-[25px] min-[992px]:mt-[35px] min-[1441px]:mt-10"
              images={factoryPhotos.map((photo, i) => ({
                media: photo,
                alt: photo.alt || 'Inside the Gracewood Industry factory',
                label: 'Gracewood factory',
                seed: `about-factory-${i}`,
              }))}
            />
          </div>
        </Container>
      </section>

      {/* 6. Factory-direct comparison */}
      <section
        id="FactoryDiscount"
        className="bg-white pb-[30px] pt-[38px] min-[576px]:pb-[50px] min-[576px]:pt-[50px] min-[992px]:pb-20 min-[992px]:pt-[68px] min-[1441px]:pb-[116px] min-[1441px]:pt-[88px]"
      >
        <Container>
          <div className="mx-auto flex max-w-[1320px] flex-wrap items-center">
            <Reveal className="mx-auto mb-[30px] w-full max-w-[360px] min-[576px]:w-[375px] min-[576px]:max-w-none min-[992px]:mb-0 min-[992px]:w-[395px] min-[1441px]:w-[410px]">
              <div className="flex h-[506px] w-full flex-col overflow-hidden bg-white px-[45px] py-[46px] shadow-[0_3px_30px_rgba(0,0,0,0.08)] min-[576px]:px-[50px] min-[992px]:px-[65px] min-[992px]:py-[60px]">
                <div className="flex h-full flex-col" style={POSTER_FONT}>
                  <p className="text-[27px] uppercase leading-[0.98] text-black min-[992px]:text-[30px]">
                    Buy Direct
                    <br />
                    From
                  </p>
                  <p className="mt-1 text-[54px] uppercase leading-[0.88] text-black min-[992px]:text-[57px]">Gracewood</p>
                  <p className="text-[64px] uppercase leading-[0.88] text-black min-[992px]:text-[68px]">Factory</p>
                  <div className="mt-3 w-fit bg-[#814882] px-3 py-2">
                    <span className="block text-[40px] uppercase leading-[0.9] text-white min-[992px]:text-[44px]">No Dealer</span>
                  </div>
                  <p className="mt-1 text-[62px] uppercase leading-[0.9] text-black min-[992px]:text-[66px]">Margins</p>
                  <div className="mt-auto border-t border-[#e5e5e5] pt-3" style={{ fontFamily: 'var(--font-roboto), Roboto, sans-serif' }}>
                    <p className="text-[11px] font-semibold uppercase leading-[1.4] tracking-[0.12em] text-[#814882]">
                      Gracewood Industry · Nagercoil
                    </p>
                    <p className="mt-1 text-[12px] leading-[1.45] text-[#4c4c4c]">
                      Designed, machined and finished in our own factory.
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.08} className="flex w-full flex-1 items-center justify-center pl-0 min-[768px]:pl-[60px] min-[992px]:pl-[95px] min-[1441px]:pl-[144px]">
              <div className="w-full max-w-[500px] min-[576px]:max-w-[610px] min-[992px]:max-w-[640px] min-[1441px]:max-w-[768px]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#814882]">Factory-direct, explained</p>
                <p className="mt-2 text-[20px] font-normal leading-[1.25] text-black min-[576px]:text-[24px] min-[992px]:text-[26px]">
                  What you pay for: dealer route vs Gracewood direct
                </p>

                <div className="mt-6 flex gap-3" role="img" aria-label="Illustrative bar chart comparing a typical dealer route with Gracewood factory-direct pricing">
                  {/* Y axis */}
                  <div className="relative h-[230px] w-7 shrink-0 min-[576px]:h-[270px] min-[992px]:h-[290px]">
                    {[5, 4, 3, 2, 1].map((tick, index) => (
                      <span
                        key={tick}
                        className="absolute right-0 -translate-y-1/2 text-[12px] leading-none text-[#4c4c4c]"
                        style={{ top: `${index * 25}%` }}
                      >
                        {tick}
                      </span>
                    ))}
                    <span className="absolute bottom-0 right-[-1px] top-0 w-px bg-[#bdbdbd]" aria-hidden="true" />
                  </div>

                  {/* Plot area */}
                  <div className="relative h-[230px] flex-1 border-b border-[#bdbdbd] min-[576px]:h-[270px] min-[992px]:h-[290px]">
                    {[25, 50, 75].map((pct) => (
                      <span key={pct} className="absolute inset-x-0 h-px bg-[#ececec]" style={{ top: `${pct}%` }} aria-hidden="true" />
                    ))}
                    <div className="absolute inset-0 flex items-end justify-center gap-[16%] px-[8%]">
                      {/* Typical dealer route — stacked illustrative layers */}
                      <div className="flex h-[88%] w-[42%] max-w-[120px] flex-col overflow-hidden" title="Typical dealer route (illustrative)">
                        <div className="h-[11%] w-full bg-[#d6d6d6]" />
                        <div className="h-[16%] w-full border-t border-white bg-[#bdbdbd]" />
                        <div className="h-[23%] w-full border-t border-white bg-[#8a8a8a]" />
                        <div className="h-[50%] w-full border-t border-white bg-[#4c4c4c]" />
                      </div>
                      {/* Gracewood factory-direct */}
                      <div className="flex h-[58%] w-[42%] max-w-[120px] flex-col overflow-hidden" title="Gracewood factory-direct (illustrative)">
                        <div className="h-[24%] w-full bg-[#814882]" />
                        <div className="h-[76%] w-full border-t border-white bg-[#4c4c4c]" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bar labels */}
                <div className="ml-10 mt-3 grid grid-cols-2 gap-4 text-center">
                  <div>
                    <p className="text-[14px] font-medium leading-[1.3] text-black min-[576px]:text-[15px]">Typical dealer route</p>
                    <p className="mt-1 text-[11px] leading-[16px] text-[#818285] min-[576px]:text-[12px] min-[576px]:leading-[18px]">
                      Dealer margin, showroom overhead and franchise layers
                    </p>
                  </div>
                  <div>
                    <p className="text-[14px] font-medium leading-[1.3] text-black min-[576px]:text-[15px]">Gracewood factory-direct</p>
                    <p className="mt-1 text-[11px] leading-[16px] text-[#818285] min-[576px]:text-[12px] min-[576px]:leading-[18px]">
                      Design, production and installation by one in-house team
                    </p>
                  </div>
                </div>

                {/* Legend + disclaimer */}
                <div className="ml-10 mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] leading-[16px] text-[#4c4c4c]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="size-2.5 bg-[#4c4c4c]" aria-hidden="true" /> Material &amp; production
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="size-2.5 bg-[#814882]" aria-hidden="true" /> Gracewood in-house margin
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="size-2.5 bg-[#bdbdbd]" aria-hidden="true" /> Dealer layers
                  </span>
                </div>
                <p className="ml-10 mt-2 text-[11px] leading-[16px] text-[#818285]">
                  Illustrative comparison only, not a quotation. Your final price depends on scope, materials, site
                  conditions and finish choices.
                </p>
              </div>
            </Reveal>
          </div>

          <div className="mt-[50px] flex justify-center min-[992px]:mt-[90px]">
            <EnquiryButton
              title="Get Factory-Direct Pricing"
              interestLabel="About: Get Factory-Direct Pricing"
              contact={contact}
            >
              Get Factory-Direct Pricing
            </EnquiryButton>
          </div>
        </Container>
      </section>

      {/* 7. Branch / factory visit split */}
      <section
        id="BranchLocation"
        className="overflow-x-clip bg-[#f8f8f8] pb-8 pt-0 min-[576px]:pb-12 min-[1200px]:pb-[72px] min-[1200px]:pt-20"
      >
        <div className="relative h-[255px] w-full overflow-hidden min-[576px]:h-[300px] min-[992px]:h-[390px] min-[1200px]:hidden">
          <SmartImage
            media={branchImage}
            alt="Gracewood Industry factory and experience centre in Nagercoil"
            label="Factory & experience centre"
            seed="about-branch"
            sizes="100vw"
          />
        </div>
        <Container>
          <div className="flex flex-col min-[1200px]:flex-row min-[1200px]:items-start min-[1200px]:gap-4">
            <Reveal className="w-full pt-10 min-[1200px]:w-1/2 min-[1200px]:pt-0">
              <h3 className="mb-[22px] text-left text-[22px] font-medium leading-[28px] text-black min-[1200px]:text-[34px] min-[1200px]:font-normal min-[1200px]:leading-[38px]">
                Visit Our Factory &amp; Experience Centre in Nagercoil
              </h3>
              <p className="mb-7 text-justify text-[15px] leading-[22px] text-[#4c4c4c] min-[576px]:leading-[26px] min-[1200px]:text-base">
                Our factory and experience centre sit on Rajjakamangalam Road in Chettikulam, Nagercoil. Walk through the
                machines that cut and edge every panel, touch the materials and finishes in person, and meet the designers
                and craftspeople who will build your home. We serve homes across Kanyakumari district, Tirunelveli and
                Thiruvananthapuram, and you are welcome to book a visit any working day, Monday to Saturday, 9 AM to 7 PM.
              </p>
              <div className="flex justify-center min-[992px]:justify-start">
                <Link href="/locations" className={cn(DL_BTN_SWEEP, 'min-[992px]:mx-0')}>
                  Explore Our Factory &amp; Locations
                </Link>
              </div>
            </Reveal>
            <Reveal delay={0.08} className="hidden min-[1200px]:block min-[1200px]:w-1/2">
              <div className="relative h-[390px] w-full overflow-hidden">
                <SmartImage
                  media={branchImage}
                  alt="Gracewood Industry factory and experience centre in Nagercoil"
                  label="Factory & experience centre"
                  seed="about-branch"
                  sizes="(min-width: 1200px) 50vw, 100vw"
                />
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* 8. Customer support */}
      <section
        id="customerSupport"
        className="bg-white pb-[46px] pt-[46px] min-[576px]:pb-[62px] min-[576px]:pt-[60px] min-[992px]:pb-[86px] min-[992px]:pt-[86px] min-[1441px]:pb-[86px] min-[1441px]:pt-[108px]"
      >
        <Container>
          <div className="mx-auto max-w-[1455px]">
            <h3 className="mb-4 text-left text-[22px] font-medium leading-[28px] text-black min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:mb-7 min-[992px]:text-center min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px] min-[992px]:text-[#4c4c4c] min-[1441px]:text-[40px] min-[1441px]:leading-[45px]">
              Customer Support &amp; After Sales Service
            </h3>
            <p className="mb-[35px] text-justify text-[15px] leading-[22px] text-[#4c4c4c] min-[576px]:leading-[26px] min-[1200px]:text-base">
              We understand that durable furniture and a long-term relationship go hand in hand. Every Gracewood project
              carries a 10-year warranty on woodwork, a written handover checklist and a care guide for daily use. If a hinge
              needs adjustment, a drawer needs attention or you simply want advice on caring for your finishes, our own
              service team is a call away. Because the people who answer your call are the same team that designed and built
              your interiors, support stays fast, accountable and personal long after the last module is fitted.
            </p>
            <div className="flex justify-center">
              <EnquiryButton
                title="Meet Our Design Consultant"
                interestLabel="About: Meet Our Design Consultant"
                contact={contact}
              >
                Meet Our Design Consultant
              </EnquiryButton>
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}
