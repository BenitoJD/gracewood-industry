import { ArrowRight, BadgeCheck, Check, MessageCircle, Phone, Sparkles, Star } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PackageCard } from '@/components/cards/Cards'
import { LeadForm } from '@/components/forms/LeadForm'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { Badge } from '@/components/ui/Badge'
import { ButtonLink } from '@/components/ui/Button'
import { Container, Section } from '@/components/ui/Section'
import { SmartImage } from '@/components/ui/SmartImage'
import { getFAQs, getLeadSettings, getPackageBySlug, getPackages, getSiteSettings } from '@/lib/data'
import { formatINR, formatLakh, savingPercent, slugify, waLink } from '@/lib/format'
import { breadcrumbSchema, buildMetadata, faqSchema, offerSchema } from '@/lib/seo'


export async function generateStaticParams() {
  const packages = await getPackages()
  return packages.map((p) => ({ slug: p.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const pkg = await getPackageBySlug(slug)
  if (!pkg) return {}
  return buildMetadata({
    title: pkg.seo?.title || `${pkg.title} Package (${pkg.bhk}): ${formatLakh(pkg.offerPrice)}`,
    description: pkg.seo?.description || `${pkg.title}: ${pkg.tagline}. Room-by-room inclusions, transparent pricing and free customisation. ${pkg.description || ''}`.slice(0, 160),
    path: `/offers/${pkg.slug}`,
    image: pkg.seo?.image || pkg.heroImage,
    noIndex: pkg.seo?.noIndex,
  })
}

export default async function PackageDetailPage({ params }: Props) {
  const { slug } = await params
  const [pkg, allPackages, faqs, site, leadSettings] = await Promise.all([
    getPackageBySlug(slug),
    getPackages(),
    getFAQs('cost'),
    getSiteSettings(),
    getLeadSettings(),
  ])
  if (!pkg) notFound()

  const save = savingPercent(pkg.originalPrice, pkg.offerPrice)
  const rooms = pkg.rooms || []
  const includedCount = rooms.reduce((sum, r) => sum + (r.items || []).filter((i) => i.inclusionType !== 'optional').length, 0)
  const others = allPackages.filter((p) => p.id !== pkg.id).slice(0, 2)
  const crumbs = [
    { name: 'Package offers', path: '/offers' },
    { name: pkg.title, path: `/offers/${pkg.slug}` },
  ]
  const pageFaqs = faqs.slice(0, 6)
  const graph: Record<string, unknown>[] = [
    offerSchema(pkg),
    breadcrumbSchema([{ name: 'Home', path: '/' }, ...crumbs]),
    ...(pageFaqs.length ? [faqSchema(pageFaqs)] : []),
  ]

  const waMessage = `Hi Gracewood Industry, I'm interested in the ${pkg.title} package (${pkg.bhk}) at ${formatLakh(pkg.offerPrice)}. Please share the details and next steps.`

  return (
    <>
      <JsonLd id="package-schema" data={graph} />
      <PageHero eyebrow={`${pkg.eyebrow || 'Package'} · ${pkg.bhk}`} title={pkg.title} description={pkg.tagline} crumbs={crumbs}>
        <div className="flex flex-wrap items-end gap-x-5 gap-y-2">
          <span className="font-display text-4xl text-brass-light md:text-5xl" style={{ fontVariantNumeric: 'lining-nums tabular-nums' }}>
            {formatLakh(pkg.offerPrice)}
          </span>
          <span className="pb-1.5 text-lg text-canvas/50 line-through">{formatLakh(pkg.originalPrice)}</span>
          {save ? <Badge tone="brass" className="mb-2.5">Save {save}%</Badge> : null}
          <span className="w-full text-xs text-canvas/55 sm:w-auto sm:pb-2">Starting price · {pkg.people || pkg.bhk} · excl. GST</span>
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={`/estimate?pkg=${pkg.slug}`} variant="brass" size="lg">
            <Sparkles className="size-4" aria-hidden="true" /> Customise & see live estimate
          </ButtonLink>
          <ButtonLink href="#enquiry" variant="outline" size="lg" className="border-canvas/30 text-canvas hover:bg-canvas hover:text-evergreen">
            Get exact quote
          </ButtonLink>
        </div>
      </PageHero>

      {/* Room anchor chips */}
      <div className="sticky top-16 z-30 border-b border-line bg-canvas/95 backdrop-blur md:top-[6.75rem]">
        <Container className="flex gap-2 overflow-x-auto py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <span className="hidden shrink-0 items-center pr-1 text-xs font-semibold uppercase tracking-[0.12em] text-muted md:inline-flex">Jump to</span>
          {rooms.map((room, i) => (
            <a
              key={i}
              href={`#${room.anchor || slugify(room.name || '')}`}
              className="inline-flex h-9 shrink-0 items-center rounded-full border border-line bg-card px-4 text-sm font-medium text-body transition-colors hover:border-evergreen hover:text-evergreen"
            >
              {room.name}
            </a>
          ))}
        </Container>
      </div>

      <Section tone="canvas" className="py-10 md:py-16">
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
          {/* Overview */}
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            {pkg.description ? <p className="max-w-3xl text-lg leading-relaxed text-body">{pkg.description}</p> : null}

            {pkg.gallery && pkg.gallery.length > 1 ? (
              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                <div className="relative aspect-[16/10] overflow-hidden rounded-card sm:col-span-2">
                  <SmartImage media={pkg.gallery[0]} label={`${pkg.title} preview`} seed={`${pkg.slug}-g1`} sizes="(min-width: 1024px) 60vw, 100vw" priority />
                </div>
                {pkg.gallery.slice(1, 3).map((g, i) => (
                  <div key={i} className="relative aspect-[16/10] overflow-hidden rounded-card">
                    <SmartImage media={g} label={`${pkg.title} detail`} seed={`${pkg.slug}-g${i + 2}`} sizes="(min-width: 1024px) 30vw, 50vw" />
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          {/* Right sticky card */}
          <aside className="min-w-0 lg:sticky lg:top-36 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
            <div className="overflow-hidden rounded-card border border-line bg-card shadow-soft">
              <div className="relative aspect-[16/10]">
                <SmartImage media={pkg.heroImage} label={pkg.title} seed={pkg.slug} sizes="360px" />
                {save ? <span className="absolute right-4 top-4 rounded-full bg-card px-3 py-1 text-xs font-bold text-evergreen shadow-soft">Save {save}%</span> : null}
              </div>
              <div className="p-5 md:p-6">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-brass-dark">
                  {pkg.eyebrow || 'Package'} <span className="text-muted/50">·</span> <span className="text-muted">{pkg.bhk}</span>
                </div>
                <h2 className="mt-1 font-display text-2xl text-ink">{pkg.title}</h2>
                <div className="mt-4 flex items-baseline gap-3">
                  <span className="font-display text-4xl text-evergreen" style={{ fontVariantNumeric: 'lining-nums tabular-nums' }}>
                    {formatLakh(pkg.offerPrice)}
                  </span>
                  <span className="text-sm text-muted line-through">{formatLakh(pkg.originalPrice)}</span>
                </div>
                <p className="mt-1 text-xs text-muted">Starting price · {includedCount} included items across {rooms.length} rooms</p>

                <ul className="mt-4 space-y-1.5 text-sm text-body">
                  <li className="flex items-center gap-2"><BadgeCheck className="size-4 text-success" aria-hidden="true" /> Free site measurement & 3D layouts</li>
                  <li className="flex items-center gap-2"><BadgeCheck className="size-4 text-success" aria-hidden="true" /> Itemised written quote</li>
                  <li className="flex items-center gap-2"><BadgeCheck className="size-4 text-success" aria-hidden="true" /> Own factory production & installation</li>
                </ul>

                <div className="mt-5 space-y-2.5">
                  <ButtonLink href="#enquiry" variant="primary" size="lg" className="w-full">
                    Get this package: exact quote
                  </ButtonLink>
                  <ButtonLink href={`/estimate?pkg=${pkg.slug}`} variant="outline" size="md" className="w-full">
                    <Sparkles className="size-4" aria-hidden="true" /> Customise & estimate
                  </ButtonLink>
                  <a
                    href={waLink(site.whatsappNumber, waMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-control bg-whatsapp text-sm font-semibold text-white"
                  >
                    <MessageCircle className="size-4" aria-hidden="true" /> Ask on WhatsApp
                  </a>
                  <a href={`tel:${site.phoneE164}`} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-control text-sm font-medium text-evergreen hover:bg-sand">
                    <Phone className="size-4" aria-hidden="true" /> {site.phone}
                  </a>
                </div>
                {pkg.videoUrl ? (
                  <a href={pkg.videoUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex text-sm font-semibold text-evergreen link-underline">
                    Watch the package walkthrough
                  </a>
                ) : null}
              </div>
            </div>
          </aside>
          {/* Rooms & inclusions */}
          <div className="min-w-0 lg:col-start-1 lg:row-start-2">
            {/* Rooms */}
            <div className="space-y-5">
              {rooms.map((room, i) => {
                const anchor = room.anchor || slugify(room.name || '')
                const items = room.items || []
                return (
                  <section key={i} id={anchor} className="scroll-mt-36 overflow-hidden rounded-card border border-line bg-card">
                    <div className="flex items-baseline justify-between gap-4 border-b border-line bg-canvas/60 px-5 py-4 md:px-6">
                      <h2 className="font-display text-2xl text-ink">{room.name}</h2>
                      <span className="shrink-0 text-xs font-medium text-muted">
                        {items.filter((x) => x.inclusionType !== 'optional').length} included
                      </span>
                    </div>
                    {room.note ? <p className="px-5 pt-4 text-sm text-muted md:px-6">{room.note}</p> : null}
                    <ul className="divide-y divide-line/70 px-5 md:px-6">
                      {items.map((item, ii) => {
                        const optional = item.inclusionType === 'optional'
                        return (
                          <li key={ii} className="flex items-start justify-between gap-4 py-3.5">
                            <div className="flex items-start gap-3">
                              {optional ? (
                                <Sparkles className="mt-1 size-4 shrink-0 text-brass" aria-hidden="true" />
                              ) : (
                                <Check className="mt-1 size-4 shrink-0 text-success" aria-hidden="true" />
                              )}
                              <div>
                                <p className="text-[0.9375rem] font-medium text-ink">
                                  {item.name}
                                  {item.qty ? <span className="font-normal text-muted"> · {item.qty}</span> : null}
                                </p>
                                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                  {item.brand ? <span className="rounded-full bg-sand px-2 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-wide text-evergreen">{item.brand}</span> : null}
                                  {item.warrantyNote ? <span className="text-xs text-muted">{item.warrantyNote}</span> : null}
                                </div>
                              </div>
                            </div>
                            <span className={`shrink-0 text-xs font-medium ${optional ? 'text-brass-dark' : 'text-muted'}`}>
                              {optional ? `Add-on${item.addOnPrice ? ` · +${formatINR(item.addOnPrice)}` : ''}` : 'Included'}
                            </span>
                          </li>
                        )
                      })}
                    </ul>
                  </section>
                )
              })}
            </div>

            {/* Customisation */}
            {pkg.customisationNote ? (
              <div className="mt-8 rounded-card border border-brass/40 bg-sand/70 p-6">
                <h2 className="font-display text-xl text-ink">Make it yours</h2>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-body">{pkg.customisationNote}</p>
              </div>
            ) : null}

            {/* Footnoted terms */}
            {pkg.footnotes?.length ? (
              <div className="mt-6 rounded-card border border-line bg-card p-6">
                <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Terms & notes</h2>
                <ul className="mt-3 space-y-2 text-sm text-body">
                  {pkg.footnotes.map((f, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="shrink-0 font-semibold text-brass-dark">{f.mark}</span>
                      <span>{f.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

        </Container>
      </Section>

      {/* Lead form */}
      <Section tone="sand" id="enquiry" className="scroll-mt-24">
        <Container className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div>
            <p className="eyebrow mb-3">Get an exact quote</p>
            <h2 className="font-display text-3xl text-ink md:text-[2.4rem] md:leading-[1.1]">Interested in {pkg.title}? Let’s price your home.</h2>
            <p className="mt-4 text-body">
              Share a few details and our designer will call you within {leadSettings.responseSlaMinutes || 5} minutes during business hours. We’ll arrange a free measurement visit and send a written, itemised quote.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm text-body">
              {['No obligation, no pressure', 'Free 3D layouts before you commit', 'Transparent, itemised pricing'].map((p) => (
                <li key={p} className="flex items-center gap-2">
                  <Star className="size-4 text-brass" aria-hidden="true" /> {p}
                </li>
              ))}
            </ul>
          </div>
          <LeadForm
            source="package_enquiry"
            packageInterest={pkg.id}
            interestLabel={`${pkg.title} (${pkg.bhk}): ${formatLakh(pkg.offerPrice)}`}
            snapshot={{ kind: 'package', package: pkg.title, slug: pkg.slug, offerPrice: pkg.offerPrice }}
            title={`Get the ${pkg.title} package`}
            subtitle="A few quick questions so we can prepare the right quote for your layout."
            submitLabel="Get my exact quote"
            slaMinutes={leadSettings.responseSlaMinutes || 5}
            phone={site.phone}
            phoneE164={site.phoneE164}
            whatsappNumber={site.whatsappNumber}
            turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
          />
        </Container>
      </Section>

      {pageFaqs.length ? (
        <Section tone="canvas">
          <Container className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="eyebrow mb-3">Common questions</p>
              <h2 className="font-display text-3xl text-ink md:text-[2.3rem] md:leading-[1.1]">Good to know before you book</h2>
              <Link href="/faq" className="mt-5 inline-flex text-sm font-semibold text-evergreen link-underline">
                Read all FAQs
              </Link>
            </div>
            <div className="space-y-3">
              {pageFaqs.map((f) => (
                <details key={f.id} name="pkg-faq" className="group rounded-card border border-line bg-card">
                  <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4 text-[0.9375rem] font-medium text-ink">
                    {f.question}
                    <span className="text-brass transition-transform group-open:rotate-45" aria-hidden="true">＋</span>
                  </summary>
                  <p className="px-5 pb-5 text-[0.9375rem] leading-relaxed text-body">{f.answer}</p>
                </details>
              ))}
            </div>
          </Container>
        </Section>
      ) : null}

      {others.length ? (
        <Section tone="sand">
          <Container>
            <div className="mb-8 flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow mb-2">Other packages</p>
                <h2 className="font-display text-3xl text-ink">Compare with other options</h2>
              </div>
              <Link href="/offers" className="hidden text-sm font-semibold text-evergreen link-underline sm:inline-flex sm:items-center sm:gap-1">
                Compare all <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              {others.map((p) => (
                <PackageCard key={p.id} pkg={p} />
              ))}
            </div>
          </Container>
        </Section>
      ) : null}
    </>
  )
}

export const dynamic = 'force-dynamic'
