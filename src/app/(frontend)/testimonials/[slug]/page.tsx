import { ArrowLeft, ArrowRight, MapPin, MessageCircle, ShieldCheck, Star } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Stars, TestimonialCard } from '@/components/cards/Cards'
import { PageHero } from '@/components/layout/PageHero'
import { CtaBand } from '@/components/sections/CtaBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { Badge } from '@/components/ui/Badge'
import { ButtonLink } from '@/components/ui/Button'
import { Container, Section } from '@/components/ui/Section'
import { SmartImage } from '@/components/ui/SmartImage'
import { getTestimonialBySlug, getTestimonials, getSiteSettings, one } from '@/lib/data'
import { formatDate, initials, waLink } from '@/lib/format'
import { breadcrumbSchema, buildMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const t = await getTestimonialBySlug(slug)
  if (!t) return {}
  const snippet = t.quote.length > 120 ? `${t.quote.slice(0, 117)}…` : t.quote
  return buildMetadata({
    title: t.seo?.title || `${t.authorName} — Client Review${t.city ? `, ${t.city}` : ''}`,
    description: t.seo?.description || snippet,
    path: `/testimonials/${t.slug}`,
    image: t.seo?.image || t.photo,
    type: 'article',
    noIndex: t.seo?.noIndex,
  })
}

export default async function TestimonialDetailPage({ params }: Props) {
  const { slug } = await params
  const [t, all, site] = await Promise.all([getTestimonialBySlug(slug), getTestimonials(), getSiteSettings()])
  if (!t) notFound()

  const photo = one(t.photo)
  const project = one(t.project)
  const pkg = one(t.packageUsed)
  const others = all.filter((x) => x.id !== t.id).slice(0, 3)
  const crumbs = [
    { name: 'Testimonials', path: '/testimonials' },
    { name: t.authorName, path: `/testimonials/${t.slug}` },
  ]
  const sourceLabel = t.source && t.source !== 'direct' ? t.source.charAt(0).toUpperCase() + t.source.slice(1) : null

  return (
    <>
      <JsonLd
        id="testimonial-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, ...crumbs]),
          {
            '@type': 'WebPage',
            name: `${t.authorName} — Client Review`,
            url: `${process.env.NEXT_PUBLIC_SITE_URL || ''}/testimonials/${t.slug}`,
            ...(t.verified ? { about: { '@id': `${process.env.NEXT_PUBLIC_SITE_URL || ''}/#organization` } } : {}),
          },
        ]}
      />
      <PageHero
        eyebrow={`Client story · ${[t.homeType, t.city].filter(Boolean).join(' · ') || 'Gracewood client'}`}
        title={t.authorName}
        crumbs={crumbs}
      />

      <Section tone="canvas" className="py-10 md:py-16">
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* Main review card */}
          <div>
            <article className="overflow-hidden rounded-panel border border-line bg-card shadow-soft">
              <div className="grid gap-0 sm:grid-cols-[220px_1fr]">
                <div className="relative min-h-[220px] sm:min-h-full">
                  {photo?.url ? (
                    <SmartImage media={photo} alt={t.authorName} seed={t.slug} sizes="(min-width: 640px) 220px, 100vw" priority />
                  ) : (
                    <div className="flex h-full min-h-[220px] items-center justify-center bg-gradient-to-br from-evergreen to-evergreen-soft font-display text-6xl text-brass-light">
                      {initials(t.authorName)}
                    </div>
                  )}
                </div>
                <div className="flex flex-col p-6 md:p-8">
                  <div className="flex flex-wrap items-center gap-3">
                    <Stars rating={t.rating} />
                    {t.verified ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2.5 py-1 text-xs font-semibold text-success">
                        <ShieldCheck className="size-3.5" aria-hidden="true" /> Verified client
                      </span>
                    ) : (
                      <Badge tone="sand">Client review</Badge>
                    )}
                  </div>
                  <blockquote className="mt-5 font-display text-[1.5rem] leading-snug text-ink md:text-[1.9rem]">
                    “{t.quote}”
                  </blockquote>
                  <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-5 text-sm text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <Star className="size-4 fill-brass text-brass" aria-hidden="true" />
                      {t.rating}.0 / 5
                    </span>
                    {t.homeType ? (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="size-4 text-brass-dark" aria-hidden="true" /> {t.homeType}{t.city ? `, ${t.city}` : ''}
                      </span>
                    ) : null}
                    {sourceLabel ? <span>Source: {sourceLabel}</span> : null}
                    {t.verifiedAt ? <span>Verified {formatDate(t.verifiedAt)}</span> : null}
                    {t.verifiedMethod ? <span>{t.verifiedMethod}</span> : null}
                  </div>
                  {t.sourceUrl ? (
                    <a href={t.sourceUrl} target="_blank" rel="noopener noreferrer nofollow" className="mt-4 inline-flex text-sm font-semibold text-evergreen link-underline">
                      View original review on {sourceLabel || 'source'} →
                    </a>
                  ) : null}
                </div>
              </div>
            </article>

            {/* Linked project */}
            {project ? (
              <div className="mt-8">
                <p className="eyebrow mb-3">The home behind this review</p>
                <div className="grid gap-4 overflow-hidden rounded-card border border-line bg-card sm:grid-cols-[260px_1fr]">
                  <div className="relative aspect-[4/3] sm:aspect-auto">
                    <SmartImage media={project.heroImage} label={project.title} seed={project.slug} sizes="(min-width: 640px) 260px, 100vw" />
                  </div>
                  <div className="flex flex-col p-5 md:p-6">
                    <p className="text-xs font-medium text-muted">{[project.bhk, project.style, project.city].filter(Boolean).join(' · ')}</p>
                    <h2 className="mt-1 font-display text-2xl text-ink">{project.title}</h2>
                    {project.challenge ? <p className="mt-2 line-clamp-2 text-sm text-body">{project.challenge}</p> : null}
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      <ButtonLink href={`/projects/${project.slug}`} variant="primary" size="sm">
                        View case study <ArrowRight className="size-4" aria-hidden="true" />
                      </ButtonLink>
                      {pkg ? (
                        <ButtonLink href={`/offers/${pkg.slug}`} variant="outline" size="sm">
                          {pkg.title} package
                        </ButtonLink>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            ) : null}

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link href="/testimonials" className="inline-flex items-center gap-1.5 text-sm font-semibold text-evergreen link-underline">
                <ArrowLeft className="size-4" aria-hidden="true" /> All client stories
              </Link>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-card border border-brass/40 bg-sand/70 p-6">
              <p className="eyebrow mb-2">Your home next?</p>
              <h2 className="font-display text-xl text-ink">Get a free estimate for your space</h2>
              <p className="mt-2 text-sm text-body">Know your budget in under a minute — or talk to a designer.</p>
              <ButtonLink href="/estimate" variant="primary" size="md" className="mt-4 w-full">
                Start free estimate
              </ButtonLink>
              <ButtonLink
                href={waLink(site.whatsappNumber, `Hi Gracewood Industry, I read ${t.authorName}'s review and would like a quote for my home.`)}
                variant="whatsapp"
                size="md"
                className="mt-2.5 w-full"
                external
              >
                <MessageCircle className="size-4" aria-hidden="true" /> WhatsApp us
              </ButtonLink>
            </div>
            {others.length ? (
              <div className="rounded-card border border-line bg-card p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">More client stories</p>
                <ul className="mt-3 space-y-3">
                  {others.map((o) => (
                    <li key={o.id}>
                      <Link href={`/testimonials/${o.slug}`} className="group block">
                        <p className="text-sm font-semibold text-ink group-hover:text-evergreen">{o.authorName}</p>
                        <p className="line-clamp-1 text-xs text-muted">{[o.homeType, o.city].filter(Boolean).join(' · ')}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href="/testimonials" className="mt-4 inline-flex text-sm font-semibold text-evergreen link-underline">
                  Read all reviews →
                </Link>
              </div>
            ) : null}
          </aside>
        </Container>
      </Section>

      {others.length ? (
        <Section tone="sand" className="py-12 md:py-16">
          <Container>
            <div className="mb-8 flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow mb-2">More stories</p>
                <h2 className="font-display text-3xl text-ink">What other families say</h2>
              </div>
              <Link href="/testimonials" className="hidden text-sm font-semibold text-evergreen link-underline sm:block">
                View all
              </Link>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {others.map((o) => (
                <TestimonialCard key={o.id} t={o} compact link={false} />
              ))}
            </div>
          </Container>
        </Section>
      ) : null}

      <CtaBand eyebrow="Ready when you are" title="Let’s plan a home you’ll love reviewing too." />
    </>
  )
}
