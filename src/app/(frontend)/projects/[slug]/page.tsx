import { ArrowRight, Calendar, Check, MapPin, Quote, Ruler, Wallet } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ProjectCard, Stars } from '@/components/cards/Cards'
import { PageHero } from '@/components/layout/PageHero'
import { BeforeAfter } from '@/components/projects/BeforeAfter'
import { ProjectGallery, type ProjectGalleryItem } from '@/components/projects/ProjectGallery'
import { JsonLd } from '@/components/seo/JsonLd'
import { ButtonLink } from '@/components/ui/Button'
import { Container, Section, SectionHeading } from '@/components/ui/Section'
import { SmartImage } from '@/components/ui/SmartImage'
import { getProjectBySlug, getProjects, mediaUrl, one } from '@/lib/data'
import { cn, formatDate } from '@/lib/format'
import { BUDGET_LABELS, PROPERTY_LABELS } from '@/lib/labels'
import { breadcrumbSchema, buildMetadata, projectSchema } from '@/lib/seo'
import { youtubeEmbed, youtubeId } from '@/lib/video'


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
    title: project.seo?.title || `${project.title}: ${project.bhk || ''} ${project.style || ''} Interiors in ${project.city}`.trim(),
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
  const galleryItems: ProjectGalleryItem[] = gallery.map((g, i) => ({
    src: mediaUrl(g.image) as string,
    alt: g.caption || g.room || `${project.title} interior ${i + 1}`,
    caption: g.caption || null,
    room: g.room || null,
  }))
  const ytId = youtubeId(project.videoUrl)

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
      <PageHero title={project.title} image={project.heroImage} />

      {facts.length ? (
        <section className="border-b border-[#ececec] bg-[#f8f8f8]">
          <Container>
            <dl className="grid grid-cols-2 md:grid-cols-4">
              {facts.map((f) => (
                <div key={f.label} className="border-[#e6e6e6] px-2 py-4 md:border-l md:px-6 md:py-5 md:first:border-l-0">
                  <dt className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#818285]">
                    <f.icon className="size-3.5 text-[#814882]" aria-hidden="true" /> {f.label}
                  </dt>
                  <dd className="mt-1 text-[17px] font-medium text-[#212529] md:text-[19px]">{f.value}</dd>
                </div>
              ))}
            </dl>
          </Container>
        </section>
      ) : null}

      <Section tone="canvas" className="py-10 min-[992px]:py-16">
        <Container className="grid gap-10 min-[992px]:grid-cols-[minmax(0,1fr)_320px]">
          <div>
            <div className="relative aspect-[16/10] overflow-hidden rounded-panel">
              <SmartImage media={project.heroImage} label={project.title} seed={project.slug} sizes="(min-width: 1024px) 65vw, 100vw" priority />
            </div>

            {/* Story */}
            <div className="mt-10 grid gap-8">
              {project.challenge ? (
                <div>
                  <h2 className="mb-2 font-display text-[20px] font-medium leading-[1.2] text-ink">The brief</h2>
                  <p className="text-[1.0625rem] leading-relaxed text-body">{project.challenge}</p>
                </div>
              ) : null}
              {project.approach ? (
                <div>
                  <h2 className="mb-2 font-display text-[20px] font-medium leading-[1.2] text-ink">Our approach</h2>
                  <p className="text-[1.0625rem] leading-relaxed text-body">{project.approach}</p>
                </div>
              ) : null}
              {project.outcome ? (
                <div className="rounded-card border-l-4 border-[#814882] bg-sand/70 p-6">
                  <h2 className="mb-2 font-display text-[20px] font-medium leading-[1.2] text-ink">The result</h2>
                  <p className="text-[1.0625rem] leading-relaxed text-ink">{project.outcome}</p>
                </div>
              ) : null}
            </div>

            {/* Before / After */}
            {beforeUrl && afterUrl ? (
              <div className="mt-10">
                <h2 className="mb-4 font-display text-2xl text-ink">See the transformation</h2>
                <BeforeAfter beforeSrc={beforeUrl} afterSrc={afterUrl} alt={project.title} />
              </div>
            ) : null}

            {/* Walkthrough video */}
            {project.videoUrl ? (
              <div className="mt-10">
                <h2 className="mb-4 font-display text-2xl text-ink">See the home on video</h2>
                {ytId ? (
                  <div className="relative aspect-video w-full overflow-hidden rounded-panel bg-black">
                    <iframe
                      src={youtubeEmbed(ytId)}
                      title={`${project.title} walkthrough`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      className="absolute inset-0 h-full w-full"
                    />
                  </div>
                ) : (
                  <video
                    src={project.videoUrl}
                    poster={afterUrl || undefined}
                    controls
                    playsInline
                    className="aspect-video w-full overflow-hidden rounded-panel bg-black object-cover"
                  />
                )}
              </div>
            ) : null}

            {/* Gallery by room — D'LIFE-style click-to-zoom gallery */}
            {galleryItems.length ? (
              <div className="mt-10">
                <h2 className="mb-4 font-display text-2xl text-ink">Room by room</h2>
                <ProjectGallery items={galleryItems} />
              </div>
            ) : null}

            {/* Testimonial */}
            {testimonial ? (
              <figure className="mt-10 rounded-card border border-line bg-card p-6 md:p-8">
                <div className="flex items-center justify-between">
                  <Stars rating={testimonial.rating} />
                  <Quote className="size-6 text-[#814882]/40" aria-hidden="true" />
                </div>
                <blockquote className="mt-4 font-display text-xl leading-relaxed text-ink md:text-2xl">“{testimonial.quote}”</blockquote>
                <figcaption className="mt-4 text-sm text-muted">
                  <span className="font-semibold text-ink">{testimonial.authorName}</span> · {[testimonial.homeType, testimonial.city].filter(Boolean).join(', ')}
                  {testimonial.verified ? <span className="ml-2 rounded-full bg-[#f5eaf5] px-2 py-0.5 text-xs font-medium text-[#814882]">Verified client</span> : null}
                </figcaption>
              </figure>
            ) : null}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6 min-[992px]:sticky min-[992px]:top-[76px] min-[992px]:self-start">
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
                    <dd className="text-right font-medium text-evergreen">
                      <Link href={`/offers/${pkg.slug}`} className="text-[#814882] transition-colors hover:text-[#fcc524]">
                        {pkg.title}
                      </Link>
                    </dd>
                  </div>
                ) : null}
              </dl>
              <ButtonLink href="/estimate" variant="primary" size="md" className="mt-5 w-full">
                Get a similar estimate
              </ButtonLink>
            </div>

            {project.scope?.length ? (
              <div className="rounded-card border border-line bg-card p-6">
                <h2 className="font-display text-xl text-ink">Scope of work</h2>
                <ul className="mt-3 space-y-2 text-sm text-body">
                  {project.scope.map((s) => (
                    <li key={s} className="flex items-start gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-evergreen" aria-hidden="true" /> {s}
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
                <Link
                  href="/projects"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#814882] transition-colors hover:text-[#fcc524]"
                >
                  All projects <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              }
            />
            <div
              className={cn(
                'grid gap-6',
                relatedProjects.length >= 3
                  ? 'min-[992px]:grid-cols-3'
                  : relatedProjects.length === 2
                    ? 'min-[768px]:grid-cols-2'
                    : '',
              )}
            >
              {relatedProjects.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          </Container>
        </Section>
      ) : null}
    </>
  )
}

export const dynamic = 'force-dynamic'
