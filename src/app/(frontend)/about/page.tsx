import type { Metadata } from 'next'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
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
import { absoluteUrl, breadcrumbSchema, SITE_URL } from '@/lib/seo'
import type { Media } from '@/lib/types'
import { buildLocalizedMetadata } from '@/i18n/server'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageBySlug('about')
  return buildLocalizedMetadata({
    title: page?.seo?.title || 'About Gracewood Industry: Trade-Only CNC Job Work in Nagercoil',
    description:
      page?.seo?.description ||
      page?.heroSubheading ||
      'Gracewood Industry is a trade-only CNC panel-processing and job-work partner in Chettikulam, Nagercoil, serving carpenters, kitchen and wardrobe studios, designers and builders.',
    path: '/about',
    image: page?.seo?.image || page?.heroImage,
  })
}

const WELCOME_FALLBACK = [
  'Gracewood Industry is a trade-only CNC panel-processing and job-work partner in Chettikulam, Nagercoil. Carpenters, modular kitchen and wardrobe studios, interior designers, architects, furniture makers and fit-out contractors bring us their blueprints, cut lists and DXF or DWG files, and we return machined components: pressed, nested, edge-banded, bored, labelled and packed.',
  'We do not design or finish furniture or interiors. You keep your client, your drawings and your margin. We run cold press lamination, CNC nesting and cutting, edge banding and side boring on our own machines, with factory assembling and on-site installation available at listed rates, and the option of bringing your own boards, laminate and edge tape, or asking us to quote material separately.',
]

const COMPANY_STEPS: CompanyStep[] = [
  {
    label: 'Cut List & Files',
    text: 'You send the cut list, DXF or DWG files, board thickness, laminate choice and edge-tape details by WhatsApp or at our counter. We check finished versus cut sizes, grain direction and any boring pattern or hardware template before quoting.',
  },
  {
    label: 'Written Quote',
    text: 'We prepare a nesting layout and a written quote with each rate listed separately: laminate finishes, cutting, edgeband lipping, drilling, factory assembling or on-site installation, GST extra. Nothing is cut until you approve the scope and the material option.',
  },
  {
    label: 'Machining',
    text: 'Cold press lamination, CNC nesting and cutting, edge banding and side boring run on our own machines in Chettikulam. CNC cutting holds 0.1 mm positioning accuracy, and edge banding adds 0.8–2 mm per edge as confirmed on your cut list.',
  },
  {
    label: 'QC & Labelling',
    text: 'Every batch gets a first-piece check against your approved cut list. Each panel is labelled with part name, size and batch, then packed bundle-wise with edge protection for safe transport.',
  },
  {
    label: 'Pickup & Delivery',
    text: 'Collect your labelled panels from our Chettikulam factory, or we arrange delivery and Porter at actuals across Nagercoil, Kanyakumari district and Tirunelveli. Rush slots are subject to the production queue.',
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
  const splitImage = serviceMedia(services, 'cnc-cutting') ?? factoryImages[0] ?? interiorImages[0] ?? null
  const branchImage = showroomImage ?? serviceMedia(services, 'cnc-cutting') ?? factoryImages[0] ?? interiorImages[0] ?? null
  const factoryPhotos = [
    ...factoryImages,
    serviceMedia(services, 'cnc-cutting'),
    serviceMedia(services, 'cold-press-lamination'),
    serviceMedia(services, 'edge-banding'),
    serviceMedia(services, 'side-boring'),
    serviceMedia(services, 'panel-processing'),
    serviceMedia(services, 'quality-control'),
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
            <h1 className="mb-[12px] text-[22px] font-bold leading-[28px] text-black min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:text-[34px] min-[992px]:font-light min-[992px]:leading-[38px] min-[992px]:text-[#4a4038] min-[1441px]:text-[40px] min-[1441px]:leading-[45px]">
              WELCOME TO <span className="font-bold">GRACEWOOD INDUSTRY</span>
            </h1>
            <p className="mb-4 text-[18px] font-medium leading-[1.2] text-[#5a3522] min-[576px]:mb-[18px] min-[576px]:text-[20px] min-[992px]:mb-[22px] min-[992px]:text-[22px] min-[1200px]:mb-[26px] min-[1200px]:text-[24px] min-[1441px]:mb-[28px] min-[1441px]:text-[26px]">
              #BuiltOnPrecision
            </p>
            <div className="space-y-[10px]">
              {welcomeParagraphs.map((paragraph) => (
                <p
                  key={paragraph.slice(0, 48)}
                  className="text-justify text-[15px] leading-[22px] text-[#4a4038] min-[576px]:leading-[26px] min-[1200px]:text-base"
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
        className="bg-[#f7f2e9] pb-[45px] pt-0 min-[576px]:pb-12 min-[1200px]:pb-[54px] min-[1200px]:pt-12 min-[1441px]:pb-[58px] min-[1441px]:pt-[72px]"
      >
        <div className="relative aspect-[763/481] w-full overflow-hidden min-[1200px]:hidden">
          <SmartImage
            media={splitImage}
            alt="CNC nesting machine cutting panels at the Gracewood job-work factory"
            label="CNC panel job work"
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
                  alt="CNC nesting machine cutting panels at the Gracewood job-work factory"
                  label="CNC panel job work"
                  seed="about-interior"
                  sizes="(min-width: 1200px) 50vw, 100vw"
                />
              </div>
            </Reveal>
            <Reveal
              delay={0.08}
              className="mt-[38px] w-full min-[1200px]:mt-0 min-[1200px]:w-1/2 min-[1200px]:pl-[52px] min-[1200px]:pr-[15px] min-[1441px]:pl-[74px] min-[1441px]:pr-[30px]"
            >
              <h3 className="mb-[30px] text-[22px] font-medium leading-[24px] text-[#241c16] min-[576px]:text-[24px] min-[992px]:text-[26px] min-[992px]:font-normal min-[1200px]:mb-[22px] min-[1200px]:text-[28px] min-[1200px]:leading-[1.2] min-[1441px]:text-[30px]">
                Trade-Only CNC Panel Processing, Under One Roof
              </h3>
              <p className="text-justify text-[15px] leading-[22px] text-[#4a4038] min-[576px]:leading-[26px] min-[1200px]:text-base">
                Gracewood Industry is a job-work partner for the trade in Chettikulam, Nagercoil. Our customers are
                carpenters, modular kitchen and wardrobe studios, interior designers and architects, furniture makers and
                fit-out contractors who bring their own cut lists and drawings. We run their parts through cold press
                lamination, CNC nesting and cutting, edge banding and side boring, and hand back labelled panels. Because we stick to machining and listed assembly/installation services, we never take your client or redesign your job. Bring your own boards, laminate and edge tape, or ask us to quote material separately.
              </p>
              <div className="mt-[25px] flex justify-center min-[468px]:mt-[35px] min-[992px]:mt-[55px] min-[992px]:justify-start">
                <EnquiryButton
                  title="Send Your Cut List"
                  interestLabel="About: Send Your Cut List"
                  contact={contact}
                  className="min-[992px]:mx-0"
                >
                  Send Your Cut List
                </EnquiryButton>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* 4. One company - 5-circle slider */}
      <section
        id="ImplementationSec"
        className="bg-white pb-10 pt-9 min-[576px]:pb-[52px] min-[576px]:pt-[50px] min-[992px]:pb-16 min-[992px]:pt-[68px] min-[1441px]:pb-[76px] min-[1441px]:pt-[88px]"
      >
        <Container>
          <h3 className="mx-auto mb-[30px] max-w-[960px] text-center text-[22px] font-bold leading-[28px] text-black min-[576px]:mb-14 min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px] min-[992px]:text-[#4a4038] min-[1441px]:text-[40px] min-[1441px]:leading-[45px]">
            Just One Partner for
            <br />
            Every Machined Batch
          </h3>
          <CompanyStepSlider steps={COMPANY_STEPS} />
          <p className="mt-16 text-justify text-[15px] leading-[25px] text-[#4a4038] min-[576px]:text-base min-[576px]:leading-[26px] min-[1200px]:text-[17px] min-[1200px]:leading-[28px]">
            It is not only about a good cut list or a well-equipped factory. It is about one accountable team that checks
            your files, nests the parts, runs the press, bands the edges, bores the holes and checks the panels before you
            collect them. Because all four machine processes stay under one roof, nothing is lost between a designer, a
            contractor and a carpenter. We machine and label the panels, and can also handle factory assembling and on-site installation at listed rates;
            design and finishing stay with you.
          </p>
        </Container>
      </section>

      {/* 5. Factory block + photo grid */}
      <section
        id="FactorySection"
        className="overflow-x-clip bg-[#f7f2e9] pb-0 pt-[38px] min-[576px]:pt-[55px] min-[992px]:pb-[90px] min-[992px]:pt-[70px] min-[1441px]:pb-[102px] min-[1441px]:pt-[90px]"
      >
        <Container>
          <div className="mx-auto max-w-[1365px]">
            <div className="mb-0 min-[992px]:mb-0">
              <h4 className="mb-[18px] text-left text-[22px] font-bold leading-[28px] text-black min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:mb-[35px] min-[992px]:text-center min-[992px]:text-[37px] min-[992px]:font-normal min-[992px]:leading-[38px]">
                Inside Our CNC Job-Work Factory
              </h4>
              <p className="text-justify text-[15px] leading-[22px] text-[#4a4038] min-[576px]:leading-[26px] min-[1200px]:text-base">
                Inside our Chettikulam factory, every batch moves from a cut list to labelled panels without leaving the
                building. Cold press lamination, CNC nesting and cutting, edge banding and side boring work together under
                one roof, so panels are pressed, cut, edged and drilled to your approved sizes before they are packed. Our
                own team handles each stage, from the intake check on boards and files to the first-piece check, part
                labelling and final inspection before dispatch, keeping batch times predictable and edge quality consistent.
              </p>
            </div>
            <FactoryPhotoGrid
              className="mt-[18px] min-[576px]:mt-[25px] min-[992px]:mt-[35px] min-[1441px]:mt-10"
              images={factoryPhotos.map((photo, i) => ({
                media: photo,
                alt: photo.alt || 'Inside the Gracewood Industry job-work factory',
                label: 'Gracewood job-work factory',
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
          <div className="mx-auto flex max-w-[1320px] flex-col items-center min-[992px]:flex-row">
            <Reveal className="mx-auto mb-[35px] w-full max-w-[360px] min-[768px]:max-w-[400px] min-[992px]:mb-0 min-[992px]:w-[395px] min-[992px]:max-w-none min-[1441px]:w-[410px]">
              <div className="gw-poster flex min-h-[506px] w-full flex-col bg-white px-[28px] py-[32px] shadow-[0_3px_30px_rgba(0,0,0,0.08)] min-[576px]:px-[45px] min-[576px]:py-[40px] min-[992px]:px-[55px] min-[992px]:py-[55px] min-[1441px]:px-[60px] min-[1441px]:py-[60px]">
                <div className="flex flex-1 flex-col" style={POSTER_FONT}>
                  <p className="gw-poster-line text-[24px] uppercase leading-[0.98] text-black min-[576px]:text-[28px] min-[992px]:text-[30px]">
                    Get It
                    <br />
                    Machined
                  </p>
                  <p className="gw-poster-line mt-1 text-[clamp(1.5rem,8.9vw,2.35rem)] uppercase leading-[0.9] text-black min-[576px]:text-[38px] min-[768px]:text-[42px] min-[992px]:text-[40px] min-[1441px]:text-[41px]">Gracewood</p>
                  <p className="gw-poster-line text-[clamp(1.45rem,8.2vw,2.3rem)] uppercase leading-[0.9] text-black min-[576px]:text-[56px] min-[768px]:text-[62px] min-[992px]:text-[58px] min-[1441px]:text-[60px]">Factory</p>
                  <div className="mt-3 w-fit max-w-full bg-[#5a3522] px-3 py-2">
                    <span className="gw-poster-line block text-[clamp(1.4rem,7.8vw,2.2rem)] uppercase leading-[0.9] text-white min-[576px]:text-[38px] min-[992px]:text-[40px] min-[1441px]:text-[42px]">Trade Only</span>
                  </div>
                  <p className="gw-poster-line mt-1 text-[clamp(1.4rem,8vw,2.25rem)] uppercase leading-[0.9] text-black min-[576px]:text-[56px] min-[768px]:text-[60px] min-[992px]:text-[56px] min-[1441px]:text-[60px]">Partner</p>
                  <div className="mt-4 border-t border-[#e9e0d3] pt-3" style={{ fontFamily: 'var(--font-roboto), Roboto, sans-serif' }}>
                    <p className="text-[10px] font-semibold uppercase leading-[1.4] tracking-[0.12em] text-[#6e665c]">
                      Four machines, one roof
                    </p>
                    <p className="mt-1 text-[12px] leading-[1.45] text-[#4a4038]">
                      Cold press lamination · CNC nesting &amp; cutting · Edge banding · Side boring
                    </p>
                  </div>
                  <div className="mt-auto border-t border-[#e9e0d3] pt-3" style={{ fontFamily: 'var(--font-roboto), Roboto, sans-serif' }}>
                    <p className="text-[11px] font-semibold uppercase leading-[1.4] tracking-[0.12em] text-[#5a3522]">
                      Gracewood Industry · Nagercoil
                    </p>
                    <p className="mt-1 text-[12px] leading-[1.45] text-[#4a4038]">
                      Pressed, nested, banded and bored in our own factory.
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.08} className="flex w-full flex-1 items-center justify-center pl-0 min-[992px]:pl-[95px] min-[1441px]:pl-[144px]">
              <div className="w-full max-w-[500px] min-[576px]:max-w-[610px] min-[992px]:max-w-[640px] min-[1441px]:max-w-[768px]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5a3522]">Job-work direct, explained</p>
                <p className="mt-2 text-[20px] font-normal leading-[1.25] text-black min-[576px]:text-[24px] min-[992px]:text-[26px]">
                  What you pay for: middleman route vs Gracewood job work
                </p>

                <div className="mt-6 flex gap-3" role="img" aria-label="Illustrative bar chart comparing a typical middleman route with Gracewood job-work rates">
                  {/* Y axis */}
                  <div className="relative h-[230px] w-7 shrink-0 min-[576px]:h-[270px] min-[992px]:h-[290px]">
                    {[5, 4, 3, 2, 1].map((tick, index) => (
                      <span
                        key={tick}
                        className="absolute right-0 -translate-y-1/2 text-[12px] leading-none text-[#4a4038]"
                        style={{ top: `${index * 25}%` }}
                      >
                        {tick}
                      </span>
                    ))}
                    <span className="absolute bottom-0 right-[-1px] top-0 w-px bg-[#b9ad9c]" aria-hidden="true" />
                  </div>

                  {/* Plot area */}
                  <div className="relative h-[230px] flex-1 border-b border-[#b9ad9c] min-[576px]:h-[270px] min-[992px]:h-[290px]">
                    {[25, 50, 75].map((pct) => (
                      <span key={pct} className="absolute inset-x-0 h-px bg-[#f0e9de]" style={{ top: `${pct}%` }} aria-hidden="true" />
                    ))}
                    <div className="absolute inset-0 flex items-end justify-center gap-[16%] px-[8%]">
                      {/* Typical middleman route - stacked illustrative layers */}
                      <div className="flex h-[88%] w-[42%] max-w-[120px] flex-col overflow-hidden" title="Typical middleman route (illustrative)">
                        <div className="h-[11%] w-full bg-[#d9cdbc]" />
                        <div className="h-[16%] w-full border-t border-white bg-[#b9ad9c]" />
                        <div className="h-[23%] w-full border-t border-white bg-[#8a8a8a]" />
                        <div className="h-[50%] w-full border-t border-white bg-[#4a4038]" />
                      </div>
                      {/* Gracewood job work */}
                      <div className="flex h-[58%] w-[42%] max-w-[120px] flex-col overflow-hidden" title="Gracewood job work (illustrative)">
                        <div className="h-[24%] w-full bg-[#5a3522]" />
                        <div className="h-[76%] w-full border-t border-white bg-[#4a4038]" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bar labels */}
                <div className="ml-10 mt-3 grid grid-cols-2 gap-4 text-center">
                  <div>
                    <p className="text-[14px] font-medium leading-[1.3] text-black min-[576px]:text-[15px]">Typical middleman route</p>
                    <p className="mt-1 text-[11px] leading-[16px] text-[#6e665c] min-[576px]:text-[12px] min-[576px]:leading-[18px]">
                      Dealer margin, transport layers and reseller overhead
                    </p>
                  </div>
                  <div>
                    <p className="text-[14px] font-medium leading-[1.3] text-black min-[576px]:text-[15px]">Gracewood job work</p>
                    <p className="mt-1 text-[11px] leading-[16px] text-[#6e665c] min-[576px]:text-[12px] min-[576px]:leading-[18px]">
                      Machined in-house from your cut list; you keep your client and your margin
                    </p>
                  </div>
                </div>

                {/* Legend + disclaimer */}
                <div className="ml-10 mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] leading-[16px] text-[#4a4038]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="size-2.5 bg-[#4a4038]" aria-hidden="true" /> Machine work
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="size-2.5 bg-[#5a3522]" aria-hidden="true" /> Gracewood in-house work
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="size-2.5 bg-[#b9ad9c]" aria-hidden="true" /> Middle layers
                  </span>
                </div>
                <p className="ml-10 mt-2 text-[11px] leading-[16px] text-[#6e665c]">
                  Illustrative comparison only, not a quotation. Indicative prices are listed separately on our price list, GST extra,
                  and depend on material option, quantities and scope.
                </p>
              </div>
            </Reveal>
          </div>

          <div className="mt-[50px] flex justify-center min-[992px]:mt-[90px]">
            <EnquiryButton
              title="Ask for a Job-Work Quote"
              interestLabel="About: Ask for a Job-Work Quote"
              contact={contact}
            >
              Ask for a Job-Work Quote
            </EnquiryButton>
          </div>
        </Container>
      </section>

      {/* 7. Branch / factory visit split */}
      <section
        id="BranchLocation"
        className="overflow-x-clip bg-[#f7f2e9] pb-8 pt-0 min-[576px]:pb-12 min-[1200px]:pb-[72px] min-[1200px]:pt-20"
      >
        <div className="relative h-[255px] w-full overflow-hidden min-[576px]:h-[300px] min-[992px]:h-[390px] min-[1200px]:hidden">
          <SmartImage
            media={branchImage}
            alt="Gracewood Industry job-work factory in Chettikulam, Nagercoil"
            label="Job-work factory"
            seed="about-branch"
            sizes="100vw"
          />
        </div>
        <Container>
          <div className="flex flex-col min-[1200px]:flex-row min-[1200px]:items-start min-[1200px]:gap-4">
            <Reveal className="w-full pt-10 min-[1200px]:w-1/2 min-[1200px]:pt-0">
              <h3 className="mb-[22px] text-left text-[22px] font-medium leading-[28px] text-black min-[1200px]:text-[34px] min-[1200px]:font-normal min-[1200px]:leading-[38px]">
                Visit Our Job-Work Factory in Nagercoil
              </h3>
              <p className="mb-7 text-justify text-[15px] leading-[22px] text-[#4a4038] min-[576px]:leading-[26px] min-[1200px]:text-base">
                Our factory sits on Rajjakamangalam Road in Chettikulam, Nagercoil. Walk through the machines that press,
                cut, band and bore every panel, see sample components and talk to the production team who will handle your
                cut list. We serve trade partners across Nagercoil, Kanyakumari district and Tirunelveli, and you are
                welcome to visit any working day, Monday to Saturday, 9 AM to 7 PM.
              </p>
              <div className="flex justify-center min-[992px]:justify-start">
                <Link href="/locations" className={cn(DL_BTN_SWEEP, 'min-[992px]:mx-0')}>
                  Explore Our Factory &amp; Service Areas
                </Link>
              </div>
            </Reveal>
            <Reveal delay={0.08} className="hidden min-[1200px]:block min-[1200px]:w-1/2">
              <div className="relative h-[390px] w-full overflow-hidden">
                <SmartImage
                  media={branchImage}
                  alt="Gracewood Industry job-work factory in Chettikulam, Nagercoil"
                  label="Job-work factory"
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
            <h3 className="mb-4 text-left text-[22px] font-medium leading-[28px] text-black min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:mb-7 min-[992px]:text-center min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px] min-[992px]:text-[#4a4038] min-[1441px]:text-[40px] min-[1441px]:leading-[45px]">
              Order Support &amp; Rework Policy
            </h3>
            <p className="mb-[35px] text-justify text-[15px] leading-[22px] text-[#4a4038] min-[576px]:leading-[26px] min-[1200px]:text-base">
              Every batch is checked against your approved cut list before it leaves the factory. If a machined panel does
              not match the approved cut list, drawing or boring pattern, tell us within 48 hours of pickup or delivery
              with the batch label intact so we can inspect it and put it right. Customer-supplied boards are machined at
              customer risk; board grade, thickness, laminate and edge tape are your responsibility unless material is
              quoted by us separately. Once a batch is cut, changes to sizes, banding or boring are treated as a new run.
              The people who answer your call are the production team that runs your job, so support stays direct.
            </p>
            <div className="flex justify-center">
              <EnquiryButton
                title="Talk to Our Production Team"
                interestLabel="About: Talk to Our Production Team"
                contact={contact}
              >
                Talk to Our Production Team
              </EnquiryButton>
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}
