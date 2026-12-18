import { ArrowRight, Calendar, Check, MapPin, Quote, Ruler, Wallet } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ProjectCard, Stars } from '@/components/cards/Cards'
import { PageHero } from '@/components/layout/PageHero'
import { BeforeAfter } from '@/components/projects/BeforeAfter'
import { CtaBand } from '@/components/sections/CtaBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { ButtonLink } from '@/components/ui/Button'
import { Container, Section, SectionHeading } from '@/components/ui/Section'
import { SmartImage } from '@/components/ui/SmartImage'
import { getProjectBySlug, getProjects, mediaUrl, one } from '@/lib/data'
import { formatDate } from '@/lib/format'
import { BUDGET_LABELS, PROPERTY_LABELS } from '@/lib/labels'
import { breadcrumbSchema, buildMetadata, projectSchema } from '@/lib/seo'


type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const projects = await getProjects()
  return projects.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const project = await getProjectBySlug(slug)
  if (!project) return {}
  return buildMetadata({
    title: project.seo?.title || `${project.title} — ${project.bhk || ''} ${project.style || ''} Interiors in ${project.city}`.trim(),
    description: project.seo?.description || project.challenge || project.outcome || undefined,
    path: `/projects/${project.slug}`,
    image: project.seo?.image || project.heroImage,
    type: 'article',
    noIndex: project.seo?.noIndex,
  })
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params
  const project = await getProjectBySlug(slug)
  if (!project) notFound()
  const all = await getProjects()
  const related = all.filter((p) => p.id !== project.id && (p.style === project.style || p.city === project.city)).slice(0, 3)
  const fallbackRelated = all.filter((p) => p.id !== project.id).slice(0, 3)
  const relatedProjects = related.length ? related : fallbackRelated

  const crumbs = [
    { name: 'Projects', path: '/projects' },
    { name: project.title, path: `/projects/${project.slug}` },
  ]
  const testimonial = one(project.testimonial)
  const pkg = one(project.packageUsed)
  const beforeUrl = mediaUrl(project.beforeImage)
  const afterUrl = mediaUrl(project.afterImage) || mediaUrl(project.heroImage)
  const gallery = (project.gallery || []).filter((g) => mediaUrl(g.image))

  const facts = [
    project.propertyType ? { icon: MapPin, label: 'Property', value: PROPERTY_LABELS[project.propertyType] || project.propertyType } : null,
    project.areaSqft ? { icon: Ruler, label: 'Area', value: `${project.areaSqft.toLocaleString('en-IN')} sq ft` } : null,
    project.budgetBand ? { icon: Wallet, label: 'Budget band', value: BUDGET_LABELS[project.budgetBand] || project.budgetBand } : null,
    project.handoverDate ? { icon: Calendar, label: 'Handed over', value: formatDate(project.handoverDate) } : null,
  ].filter((f): f is { icon: typeof MapPin; label: string; value: string } => Boolean(f))

  return (
    <>
      <JsonLd
        id="project-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, ...crumbs]),
          projectSchema(project, `${process.env.NEXT_PUBLIC_SITE_URL || ''}/projects/${project.slug}`),
        ]}
      />
      <PageHero
        eyebrow={`${project.city} · ${project.style || 'Custom'} interiors${project.bhk ? ` · ${project.bhk}` : ''}`}
        title={project.title}
        description={project.challenge || project.outcome || undefined}
        crumbs={crumbs}
      >
        {facts.length ? (
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {facts.map((f) => (
              <div key={f.label} className="rounded-card border border-canvas/10 bg-canvas/[0.05] px-4 py-3">
                <dt className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-brass-light">{f.label}</dt>
                <dd className="mt-1 text-sm font-medium text-canvas">{f.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </PageHero>

      <Section tone="canvas" className="py-10 md:py-16">
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div>
            <div className="relative aspect-[16/10] overflow-hidden rounded-panel">
              <SmartImage media={project.heroImage} label={project.title} seed={project.slug} sizes="(min-width: 1024px) 65vw, 100vw" priority />
            </div>

            {/* Story */}
            <div className="mt-10 grid gap-8">
              {project.challenge ? (
                <div>
                  <p className="eyebrow mb-2">The brief</p>
                  <p className="text-[1.0625rem] leading-relaxed text-body">{project.challenge}</p>
                </div>
              ) : null}
              {project.approach ? (
                <div>
                  <p className="eyebrow mb-2">Our approach</p>
                  <p className="text-[1.0625rem] leading-relaxed text-body">{project.approach}</p>
                </div>
              ) : null}
              {project.outcome ? (
                <div className="rounded-card border-l-4 border-brass bg-sand/70 p-6">
                  <p className="eyebrow mb-2">The result</p>
                  <p className="text-[1.0625rem] leading-relaxed text-ink">{project.outcome}</p>
                </div>
              ) : null}
            </div>

            {/* Before / After */}
            {beforeUrl && afterUrl ? (
              <div className="mt-10">
                <p className="eyebrow mb-2">Before / after</p>
                <h2 className="mb-4 font-display text-2xl text-ink">See the transformation</h2>
                <BeforeAfter beforeSrc={beforeUrl} afterSrc={afterUrl} alt={project.title} />
              </div>
            ) : null}

            {/* Gallery by room */}
            {gallery.length ? (
              <div className="mt-10">
                <p className="eyebrow mb-2">Inside the home</p>
                <h2 className="mb-4 font-display text-2xl text-ink">Room by room</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {gallery.map((g, i) => (
                    <figure key={i} className="overflow-hidden rounded-card border border-line bg-card">
                      <div className="relative aspect-[4/3]">
                        <SmartImage media={g.image} label={g.room || g.caption || project.title} seed={`${project.slug}-${i}`} sizes="(min-width: 640px) 35vw, 100vw" />
                      </div>
                      {(g.caption || g.room) && (
                        <figcaption className="px-4 py-3 text-sm text-body">
                          {g.room ? <span className="mr-1.5 font-semibold text-evergreen">{g.room} ·</span> : null}
                          {g.caption}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Testimonial */}
            {testimonial ? (
              <figure className="mt-10 rounded-card border border-line bg-card p-6 md:p-8">
                <div className="flex items-center justify-between">
                  <Stars rating={testimonial.rating} />
                  <Quote className="size-6 text-brass/60" aria-hidden="true" />
                </div>
                <blockquote className="mt-4 font-display text-xl leading-relaxed text-ink md:text-2xl">“{testimonial.quote}”</blockquote>
                <figcaption className="mt-4 text-sm text-muted">
                  <span className="font-semibold text-ink">{testimonial.authorName}</span> · {[testimonial.homeType, testimonial.city].filter(Boolean).join(', ')}
                  {testimonial.verified ? <span className="ml-2 rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success">Verified client</span> : null}
                </figcaption>
              </figure>
            ) : null}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-card border border-line bg-card p-6">
              <h2 className="font-display text-xl text-ink">Project snapshot</h2>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-muted">Client</dt><dd className="text-right font-medium text-ink">{project.client || 'Private residence'}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted">Location</dt><dd className="text-right font-medium text-ink">{project.city}</dd></div>
                {project.bhk ? <div className="flex justify-between gap-3"><dt className="text-muted">Configuration</dt><dd className="text-right font-medium text-ink">{project.bhk}</dd></div> : null}
                {project.style ? <div className="flex justify-between gap-3"><dt className="text-muted">Style</dt><dd className="text-right font-medium text-ink">{project.style}</dd></div> : null}
                {project.startDate ? <div className="flex justify-between gap-3"><dt className="text-muted">Started</dt><dd className="text-right font-medium text-ink">{formatDate(project.startDate)}</dd></div> : null}
                {project.handoverDate ? <div className="flex justify-between gap-3"><dt className="text-muted">Handover</dt><dd className="text-right font-medium text-ink">{formatDate(project.handoverDate)}</dd></div> : null}
                {pkg ? (
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">Package</dt>
                    <dd className="text-right font-medium text-evergreen"><Link href={`/offers/${pkg.slug}`} className="link-underline">{pkg.title}</Link></dd>
                  </div>
                ) : null}
              </dl>
              <ButtonLink href="/estimate" variant="brass" size="md" className="mt-5 w-full">
                Get a similar estimate
              </ButtonLink>
            </div>

            {project.scope?.length ? (
              <div className="rounded-card border border-line bg-card p-6">
                <h2 className="font-display text-xl text-ink">Scope of work</h2>
                <ul className="mt-3 space-y-2 text-sm text-body">
                  {project.scope.map((s) => (
                    <li key={s} className="flex items-start gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" /> {s}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {project.materials?.length ? (
              <div className="rounded-card border border-line bg-card p-6">
                <h2 className="font-display text-xl text-ink">Materials & finishes</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {project.materials.map((m) => (
                    <span key={m} className="rounded-full bg-sand px-3 py-1 text-xs font-medium text-evergreen">{m}</span>
                  ))}
                </div>
              </div>
            ) : null}
          </aside>
        </Container>
      </Section>

      {relatedProjects.length ? (
        <Section tone="sand">
          <Container>
            <SectionHeading
              eyebrow="More case studies"
              title="Explore other homes"
              action={
                <Link href="/projects" className="inline-flex items-center gap-1 text-sm font-semibold text-evergreen link-underline">
                  All projects <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              }
            />
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {relatedProjects.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          </Container>
        </Section>
      ) : null}

      <CtaBand eyebrow="Want a home like this?" title={`Let’s plan your ${project.style?.toLowerCase() || 'dream'} home — starting with a free estimate.`} />
    </>
  )
}

export const dynamic = 'force-dynamic'
