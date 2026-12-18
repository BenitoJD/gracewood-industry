import { ArrowRight, ArrowUpRight, Calculator, Check, Factory, MessageCircle, Ruler, ShieldCheck, Sparkles } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { PackageCard, PostCard, ProjectCard, RoomCard, TestimonialCard } from '@/components/cards/Cards'
import { CtaBand } from '@/components/sections/CtaBand'
import { ProcessSteps } from '@/components/sections/ProcessSteps'
import { JsonLd } from '@/components/seo/JsonLd'
import { Accordion } from '@/components/ui/Accordion'
import { ButtonLink } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { Container, Section, SectionHeading } from '@/components/ui/Section'
import { SmartImage } from '@/components/ui/SmartImage'
import { getBlogPosts, getFAQs, getPackages, getProjects, getRooms, getAllCategories, getSiteSettings, getTestimonials } from '@/lib/data'
import { one } from '@/lib/data'
import { buildMetadata, faqSchema, itemListSchema } from '@/lib/seo'


export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteSettings()
  return buildMetadata({
    title: site.seo.defaultTitle,
    description: site.seo.defaultDescription || site.description,
    path: '/',
    image: site.seo.defaultOgImage,
  })
}

const MACHINES = [
  { name: 'Cold Press', desc: 'Veneers and laminates bonded evenly under sustained pressure for a warp-free finish.' },
  { name: 'Nesting Machine', desc: 'Optimised panel layouts cut in one automated run — less waste, faster delivery.' },
  { name: 'Edge Banding', desc: 'Clean, durable PVC and laminate edges matched to every panel finish.' },
  { name: 'Side Boring', desc: 'Hinge, dowel and fitting holes drilled to exact alignment for flawless assembly.' },
]

export default async function HomePage() {
  const [site, packages, rooms, allCats, projects, testimonials, blog, faqs] = await Promise.all([
    getSiteSettings(),
    getPackages(),
    getRooms(),
    getAllCategories(),
    getProjects(),
    getTestimonials(),
    getBlogPosts({ limit: 3 }),
    getFAQs(),
  ])

  const featuredProjects = (projects.filter((p) => p.isFeatured).length ? projects.filter((p) => p.isFeatured) : projects).slice(0, 3)
  const featuredTestimonials = (testimonials.filter((t) => t.isFeatured).length ? testimonials.filter((t) => t.isFeatured) : testimonials).slice(0, 3)
  const homeFaqs = faqs.slice(0, 5)
  const roomTypeCounts = new Map<number, number>()
  allCats.forEach((c) => {
    const parent = one(c.parent)
    if (parent) roomTypeCounts.set(parent.id, (roomTypeCounts.get(parent.id) || 0) + 1)
  })

  const homeGraph: Record<string, unknown>[] = [
    itemListSchema(
      packages.slice(0, 3).map((p) => ({ name: `${p.title} — ${p.bhk} interior package`, url: `/offers/${p.slug}`, description: p.tagline })),
      'Gracewood Industry package offers',
    ),
    ...(homeFaqs.length ? [faqSchema(homeFaqs)] : []),
  ]

  return (
    <>
      <JsonLd id="home-schema" data={homeGraph} />
      {/* ============================== HERO ============================== */}
      <section className="relative overflow-hidden bg-evergreen-deep text-canvas">
        <div className="pointer-events-none absolute -left-40 top-0 size-[34rem] rounded-full bg-brass/10 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-24 bottom-0 size-[30rem] rounded-full bg-evergreen-soft/60 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 bg-grain opacity-30" aria-hidden="true" />

        <Container className="relative grid gap-12 py-14 md:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-brass-light/30 bg-brass/10 px-3.5 py-1.5 text-xs font-medium tracking-wide text-brass-light">
              <Factory className="size-3.5" aria-hidden="true" />
              Own CNC factory · Nagercoil
            </p>
            <h1 className="text-display-xl mt-5 text-canvas md:mt-6">
              Factory-made interiors,
              <br className="hidden min-[420px]:inline" />{' '}
              <em className="font-light italic text-brass-light">built to fit your home.</em>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-canvas/75 md:text-lg">
              Modular kitchens, wardrobes and complete home interiors — designed for your space, cut on our own CNC machines and installed by our own team. No dealers. No markups.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/estimate" variant="brass" size="lg">
                <Calculator className="size-4" aria-hidden="true" /> Get a free estimate
              </ButtonLink>
              <ButtonLink href="/offers" variant="outline" size="lg" className="border-canvas/30 text-canvas hover:bg-canvas hover:text-evergreen">
                Explore package offers <ArrowRight className="size-4" aria-hidden="true" />
              </ButtonLink>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-canvas/70">
              {['Precision within 0.1 mm', 'Transparent itemised quotes', 'Own installation team'].map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <Check className="size-4 text-brass-light" aria-hidden="true" /> {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Hero visual */}
          <div className="relative mx-auto w-full max-w-[500px] pb-6 lg:max-w-none lg:pb-0">
            <div className="pointer-events-none absolute -inset-3 rounded-[2rem] border border-brass-light/20 md:-inset-4 md:rounded-[2.2rem]" aria-hidden="true" />
            <div className="pointer-events-none absolute -right-12 -top-12 size-64 rounded-full bg-brass/20 blur-3xl" aria-hidden="true" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-panel border border-canvas/10 shadow-overlay">
              <SmartImage
                media={site.heroImage}
                alt="Modular kitchen interior by Gracewood Industry"
                label=""
                seed="hero-gracewood-warm-kitchen"
                sizes="(min-width: 1024px) 46vw, (min-width: 768px) 500px, 92vw"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-evergreen-deep/60 via-evergreen-deep/5 to-transparent" aria-hidden="true" />
              <div className="absolute right-4 top-4 rounded-full border border-canvas/20 bg-evergreen-deep/75 px-3.5 py-1.5 text-xs font-medium text-brass-light backdrop-blur">
                Gracewood Industry · Nagercoil
              </div>
            </div>
            <div className="absolute -bottom-1 -left-2 w-[15rem] rounded-card border border-line/60 bg-card p-4 text-ink shadow-overlay sm:-left-6 sm:w-[17rem] lg:-bottom-5">
              <div className="flex items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-sand text-evergreen">
                  <Ruler className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-2xl leading-none text-evergreen">0.1 mm</p>
                  <p className="mt-1 text-xs text-muted">CNC cutting tolerance</p>
                </div>
              </div>
              <div className="mt-3 h-px bg-line" />
              <p className="mt-3 hidden text-xs leading-relaxed text-body min-[380px]:block">Every panel is nested, laminated, edged and bored in-house before it reaches your home.</p>
            </div>
          </div>
        </Container>

        {/* Trust stats strip */}
        <div className="relative border-t border-canvas/10 bg-evergreen-deep/60">
          <Container className="grid grid-cols-2 gap-6 py-7 md:grid-cols-4">
            {site.trustStats.slice(0, 4).map((stat) => (
              <div key={stat.label}>
                <p className="font-display text-3xl text-brass-light md:text-4xl" style={{ fontVariantNumeric: 'lining-nums' }}>
                  {stat.value}
                </p>
                <p className="mt-1 text-sm font-medium text-canvas/90">{stat.label}</p>
                {stat.note ? <p className="mt-0.5 text-xs text-canvas/50">{stat.note}</p> : null}
              </div>
            ))}
          </Container>
        </div>
      </section>

      {/* ============================ PACKAGES ============================ */}
      {packages.length ? (
        <Section id="offers" tone="canvas">
          <Container>
            <SectionHeading
              eyebrow="Package offers"
              title={
                <>
                  Clear packages. <span className="text-brass-dark">Honest prices.</span>
                </>
              }
              description="Start from a ready-made package, then make it yours — swap materials, add rooms or remove what you don’t need. Every quote is itemised."
              action={
                <ButtonLink href="/offers" variant="outline" size="md">
                  Compare all packages <ArrowRight className="size-4" aria-hidden="true" />
                </ButtonLink>
              }
            />
            <div className="snap-rail">
              {packages.slice(0, 3).map((pkg, i) => (
                <Reveal key={pkg.id} delay={i * 0.06} className="h-full">
                  <PackageCard pkg={pkg} featured={Boolean(pkg.badge)} />
                </Reveal>
              ))}
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-muted lg:hidden" aria-hidden="true">
              <span className="inline-block h-px w-6 bg-brass" /> Swipe to compare packages
            </p>
            <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-card border border-dashed border-brass/50 bg-sand/60 px-5 py-4 sm:flex-row md:mt-8 md:px-6">
              <p className="text-sm text-body">
                <strong className="font-semibold text-ink">Not sure which fits?</strong> Build your own package and see a live estimate with EMI in under a minute.
              </p>
              <ButtonLink href="/estimate" variant="primary" size="md" className="shrink-0">
                <Sparkles className="size-4" aria-hidden="true" /> Build my package
              </ButtonLink>
            </div>
          </Container>
        </Section>
      ) : null}

      {/* ============================== ROOMS ============================= */}
      {rooms.length ? (
        <Section tone="sand">
          <Container>
            <SectionHeading
              eyebrow="What we make"
              title="Every room, made to measure"
              description="From modular kitchens to decorative units — browse designs by room, then customise dimensions, materials and finishes for your space."
              action={
                <ButtonLink href="/products" variant="outline" size="md">
                  All products <ArrowRight className="size-4" aria-hidden="true" />
                </ButtonLink>
              }
            />
            <div className="grid grid-cols-2 gap-3 min-[360px]:gap-4 lg:grid-cols-4">
              {rooms.slice(0, 4).map((room, i) => (
                <Reveal key={room.id} delay={i * 0.05}>
                  <RoomCard room={room} index={i} typesCount={roomTypeCounts.get(room.id)} />
                </Reveal>
              ))}
            </div>
            {rooms.length > 4 ? (
              <div className="mt-3 grid gap-3 sm:mt-4 sm:grid-cols-2">
                {rooms.slice(4).map((room) => (
                  <Link
                    key={room.id}
                    href={`/products/${room.slug}`}
                    className="group flex items-center justify-between rounded-card border border-line bg-card px-5 py-4 transition-colors hover:border-brass/60"
                  >
                    <div>
                      <p className="font-display text-lg text-ink group-hover:text-evergreen">{room.name}</p>
                      {room.tagline ? <p className="line-clamp-1 text-xs text-muted">{room.tagline}</p> : null}
                    </div>
                    <ArrowUpRight className="size-4 shrink-0 text-brass" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            ) : null}
          </Container>
        </Section>
      ) : null}

      {/* ============================= FACTORY ============================ */}
      <Section tone="dark" className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-32 top-1/3 size-[26rem] rounded-full bg-brass/10 blur-3xl" aria-hidden="true" />
        <Container className="relative grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div>
            <p className="eyebrow mb-4 text-brass-light">Inside our factory</p>
            <h2 className="font-display text-3xl text-canvas md:text-[2.75rem] md:leading-[1.08]">
              Your interiors never leave our hands — <span className="text-brass-light">because we own every machine.</span>
            </h2>
            <p className="mt-5 text-base leading-relaxed text-canvas/70">
              Most interior companies outsource production. At Gracewood, design, CNC cutting, lamination, edge banding, boring and assembly all happen at our Nagercoil facility — so quality, timing and price stay under our control.
            </p>
            <ul className="mt-6 space-y-3 text-canvas/80">
              {['CAD/CAM drawings straight to the CNC router', 'Multi-stage quality checks before dispatch', 'Factory-finished modules — minimal dust and delay at home'].map((t) => (
                <li key={t} className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 size-5 shrink-0 text-brass-light" aria-hidden="true" /> {t}
                </li>
              ))}
            </ul>
            <ButtonLink href="/factory" variant="light" size="md" className="mt-8">
              Take a look inside <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {MACHINES.map((m, i) => (
              <Reveal key={m.name} delay={i * 0.05}>
                <div className="h-full rounded-card border border-canvas/10 bg-canvas/[0.04] p-5">
                  <span className="font-display text-sm text-brass-light">0{i + 1}</span>
                  <h3 className="mt-2 font-display text-xl text-canvas">{m.name}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-canvas/65">{m.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* ============================= PROCESS ============================ */}
      <Section tone="canvas">
        <Container>
          <SectionHeading
            eyebrow="How it works"
            title="From first call to handover, without surprises"
            description="One team, one clear process — you always know what is happening and what comes next."
            align="center"
          />
          <ProcessSteps />
        </Container>
      </Section>

      {/* ============================ PROJECTS ============================ */}
      {featuredProjects.length ? (
        <Section tone="sand">
          <Container>
            <SectionHeading
              eyebrow="Recent work"
              title="Homes we’ve delivered"
              description="Real projects from Nagercoil and around Tamil Nadu — with scope, materials and timelines shared openly."
              action={
                <ButtonLink href="/projects" variant="outline" size="md">
                  All projects <ArrowRight className="size-4" aria-hidden="true" />
                </ButtonLink>
              }
            />
            <div className="snap-rail">
              {featuredProjects.map((p, i) => (
                <Reveal key={p.id} delay={i * 0.06} className="h-full">
                  <ProjectCard project={p} />
                </Reveal>
              ))}
            </div>
          </Container>
        </Section>
      ) : null}

      {/* =========================== TESTIMONIALS ========================= */}
      {featuredTestimonials.length ? (
        <Section tone="canvas">
          <Container>
            <SectionHeading
              eyebrow="Client stories"
              title="What families say about us"
              action={
                <ButtonLink href="/testimonials" variant="outline" size="md">
                  Read all reviews <ArrowRight className="size-4" aria-hidden="true" />
                </ButtonLink>
              }
            />
            <div className="snap-rail">
              {featuredTestimonials.map((t, i) => (
                <Reveal key={t.id} delay={i * 0.06} className="h-full">
                  <TestimonialCard t={t} />
                </Reveal>
              ))}
            </div>
          </Container>
        </Section>
      ) : null}

      {/* ============================ QUIZ TEASER ========================= */}
      <section className="bg-sand py-14 md:py-20">
        <Container>
          <div className="relative overflow-hidden rounded-panel bg-evergreen px-6 py-10 text-canvas md:px-12 md:py-14">
            <div className="pointer-events-none absolute -right-16 -top-20 size-72 rounded-full bg-brass/20 blur-3xl" aria-hidden="true" />
            <div className="relative grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
              <div>
                <p className="eyebrow mb-3 text-brass-light">Style quiz</p>
                <h2 className="max-w-2xl font-display text-3xl text-canvas md:text-4xl">Not sure what your style is? Find out in 60 seconds.</h2>
                <p className="mt-3 max-w-xl text-canvas/70">
                  Answer six quick questions and get your style mix, matching project ideas and finishes — shareable on WhatsApp.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-stretch">
                <ButtonLink href="/style-quiz" variant="brass" size="lg">
                  Take the style quiz <ArrowRight className="size-4" aria-hidden="true" />
                </ButtonLink>
                <a
                  href={`https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent('Hi Gracewood Industry, I would like to talk to a design consultant.')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-control border border-canvas/25 px-6 text-sm font-medium text-canvas transition-colors hover:bg-canvas/10"
                >
                  <MessageCircle className="size-4" aria-hidden="true" /> Or just WhatsApp us
                </a>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ============================== BLOG ============================== */}
      {blog.docs.length ? (
        <Section tone="canvas">
          <Container>
            <SectionHeading
              eyebrow="Ideas & guides"
              title="From the Gracewood journal"
              description="Cost guides, material explainers and design ideas for Indian homes."
              action={
                <ButtonLink href="/blog" variant="outline" size="md">
                  View all articles <ArrowRight className="size-4" aria-hidden="true" />
                </ButtonLink>
              }
            />
            <div className="snap-rail">
              {blog.docs.map((post, i) => (
                <Reveal key={post.id} delay={i * 0.06} className="h-full">
                  <PostCard post={post} />
                </Reveal>
              ))}
            </div>
          </Container>
        </Section>
      ) : null}

      {/* =============================== FAQ ============================== */}
      {homeFaqs.length ? (
        <Section tone="sand">
          <Container className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="eyebrow mb-3">Good to know</p>
              <h2 className="font-display text-3xl text-ink md:text-[2.5rem] md:leading-[1.1]">Questions people ask before they start</h2>
              <p className="mt-4 text-body">Can’t find your answer? Call us at {site.phone} or drop by our Nagercoil centre.</p>
              <ButtonLink href="/faq" variant="outline" size="md" className="mt-6">
                Read all FAQs <ArrowRight className="size-4" aria-hidden="true" />
              </ButtonLink>
            </div>
            <Accordion items={homeFaqs.map((f) => ({ id: String(f.id), question: f.question, answer: f.answer }))} name="home-faq" defaultFirst />
          </Container>
        </Section>
      ) : null}

      {/* ============================== CTA =============================== */}
      <CtaBand />
    </>
  )
}

export const dynamic = 'force-dynamic'
