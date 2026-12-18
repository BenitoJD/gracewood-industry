import { ArrowLeft, Briefcase, Check, MapPin } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ApplyForm } from '@/components/forms/ApplyForm'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { RichText } from '@/components/seo/RichText'
import { Container, Section } from '@/components/ui/Section'
import { getJobBySlug, getJobs } from '@/lib/data'
import { breadcrumbSchema, buildMetadata } from '@/lib/seo'


export async function generateStaticParams() {
  const jobs = await getJobs()
  return jobs.map((j) => ({ slug: j.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const job = await getJobBySlug(slug)
  if (!job) return {}
  return buildMetadata({
    title: job.seo?.title || `${job.title} — Careers at Gracewood Industry`,
    description: job.seo?.description || `Apply for the ${job.title} role at Gracewood Industry, ${job.location}. ${job.experience ? `${job.experience} experience.` : ''}`,
    path: `/careers/${job.slug}`,
  })
}

export default async function JobDetailPage({ params }: Props) {
  const { slug } = await params
  const job = await getJobBySlug(slug)
  if (!job) notFound()
  const crumbs = [
    { name: 'Careers', path: '/careers' },
    { name: job.title, path: `/careers/${job.slug}` },
  ]

  return (
    <>
      <JsonLd
        id="job-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, ...crumbs]),
          {
            '@type': 'JobPosting',
            title: job.title,
            description: job.description ? 'See job page for full description' : job.title,
            datePosted: job.postedAt,
            employmentType: job.employmentType === 'full-time' ? 'FULL_TIME' : job.employmentType?.toUpperCase(),
            hiringOrganization: { '@type': 'Organization', name: 'Gracewood Industry', sameAs: 'https://github.com/BenitoJD/gracewood-industry' },
            jobLocation: {
              '@type': 'Place',
              address: { '@type': 'PostalAddress', addressLocality: job.location || 'Nagercoil', addressRegion: 'Tamil Nadu', addressCountry: 'IN' },
            },
          },
        ]}
      />
      <PageHero eyebrow={`${job.department} · ${job.location}`} title={job.title || ''} crumbs={crumbs}>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-canvas/75">
          <span className="inline-flex items-center gap-1.5"><Briefcase className="size-4 text-brass-light" aria-hidden="true" /> <span className="capitalize">{job.employmentType?.replace('-', ' ')}</span></span>
          <span className="inline-flex items-center gap-1.5"><MapPin className="size-4 text-brass-light" aria-hidden="true" /> {job.location}</span>
          {job.experience ? <span>Experience: {job.experience}</span> : null}
          {job.salaryRange ? <span>{job.salaryRange}</span> : null}
        </div>
      </PageHero>

      <Section tone="canvas" className="py-10 md:py-16">
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_440px] lg:items-start">
          <div className="min-w-0">
            <Link href="/careers" className="inline-flex items-center gap-1.5 text-sm font-semibold text-evergreen link-underline">
              <ArrowLeft className="size-4" aria-hidden="true" /> All open roles
            </Link>
            <div className="mt-6 max-w-[68ch]">
              <h2 className="font-display text-2xl text-ink">About the role</h2>
              <RichText className="mt-3" data={job.description} />
            </div>
            {job.requirements?.length ? (
              <div className="mt-8 max-w-[68ch]">
                <h2 className="font-display text-2xl text-ink">What we’re looking for</h2>
                <ul className="mt-4 space-y-2.5 text-[0.9375rem] text-body">
                  {job.requirements.map((r) => (
                    <li key={r} className="flex items-start gap-2.5">
                      <Check className="mt-1 size-4 shrink-0 text-success" aria-hidden="true" /> {r}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <div id="apply" className="scroll-mt-28 lg:sticky lg:top-28">
            <ApplyForm jobId={job.id} jobTitle={job.title} />
          </div>
        </Container>
      </Section>
    </>
  )
}

export const dynamic = 'force-dynamic'
