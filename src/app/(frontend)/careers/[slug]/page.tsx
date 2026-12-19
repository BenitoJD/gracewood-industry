import { ArrowLeft, Briefcase, MapPin } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { jobQualification, jobSpecialization } from '@/components/careers/jobDisplay'
import { ApplyForm } from '@/components/forms/ApplyForm'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { RichText } from '@/components/seo/RichText'
import { Container } from '@/components/ui/Section'
import { getJobBySlug, getJobs, getSiteSettings } from '@/lib/data'
import { lexicalToText } from '@/lib/lexical-text'
import { absoluteUrl, breadcrumbSchema, buildMetadata } from '@/lib/seo'

function salarySchema(range?: string | null) {
  if (!range) return null
  const values = Array.from(range.matchAll(/\d[\d,]*/g))
    .map((m) => Number(m[0].replace(/,/g, '')))
    .filter((n) => Number.isFinite(n) && n > 0)
  if (!values.length) return null
  const min = Math.min(...values)
  const max = Math.max(...values)
  const unitText = /year|annual|annum/i.test(range) ? 'YEAR' : 'MONTH'
  return {
    '@type': 'MonetaryAmount',
    currency: 'INR',
    value: {
      '@type': 'QuantitativeValue',
      ...(min === max ? { value: min } : { minValue: min, maxValue: max }),
      unitText,
    },
  }
}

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
    title: job.seo?.title || `${job.title}: Careers`,
    description:
      job.seo?.description ||
      `Apply for the ${job.title} role at Gracewood Industry, ${job.location}. ${job.experience ? `${job.experience} experience.` : ''}`,
    path: `/careers/${job.slug}`,
  })
}

export default async function JobDetailPage({ params }: Props) {
  const { slug } = await params
  const [job, site] = await Promise.all([getJobBySlug(slug), getSiteSettings()])
  if (!job) notFound()
  const crumbs = [
    { name: 'Careers', path: '/careers' },
    { name: job.title, path: `/careers/${job.slug}` },
  ]
  const qualification = jobQualification(job)
  const specialization = jobSpecialization(job)
  const descriptionText =
    [
      lexicalToText(job.description),
      job.experience ? `Experience: ${job.experience}` : '',
      job.requirements?.length ? `Requirements: ${job.requirements.join('; ')}` : '',
    ]
      .filter(Boolean)
      .join('\n\n') || job.title
  const qualifications = [qualification, specialization ? `Specialization: ${specialization}` : ''].filter(Boolean).join('; ')
  const socials = [site.instagram, site.facebook, site.youtube, site.linkedin].filter((url): url is string => Boolean(url))
  const baseSalary = salarySchema(job.salaryRange)
  const postedTime = job.postedAt ? Date.parse(job.postedAt) : NaN
  const validThrough = Number.isFinite(postedTime) ? new Date(postedTime + 90 * 24 * 60 * 60 * 1000).toISOString() : undefined

  return (
    <>
      <JsonLd
        id="job-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, ...crumbs]),
          {
            '@type': 'JobPosting',
            title: job.title,
            description: descriptionText,
            datePosted: job.postedAt,
            ...(validThrough ? { validThrough } : {}),
            employmentType: job.employmentType === 'full-time' ? 'FULL_TIME' : job.employmentType?.toUpperCase(),
            hiringOrganization: {
              '@type': 'Organization',
              name: 'Gracewood Industry',
              url: absoluteUrl('/'),
              ...(socials.length ? { sameAs: socials } : {}),
            },
            jobLocation: {
              '@type': 'Place',
              address: {
                '@type': 'PostalAddress',
                addressLocality: job.location || 'Nagercoil',
                addressRegion: 'Tamil Nadu',
                addressCountry: 'IN',
              },
            },
            ...(baseSalary ? { baseSalary } : {}),
            ...(qualifications ? { qualifications } : {}),
            ...(job.experience ? { experienceRequirements: job.experience } : {}),
          },
        ]}
      />
      <PageHero
        title={job.title || ''}
        crumbs={crumbs}
      >
        <div className="flex flex-wrap gap-2 text-[13px] font-medium leading-normal text-white">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/65 px-3 py-1.5 [text-shadow:0_1px_2px_rgba(0,0,0,0.45)]">
            <Briefcase className="size-4 text-brass-light" aria-hidden="true" />
            <span className="capitalize">{job.employmentType?.replace('-', ' ')}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/65 px-3 py-1.5 [text-shadow:0_1px_2px_rgba(0,0,0,0.45)]">
            <MapPin className="size-4 text-brass-light" aria-hidden="true" />
            {job.location}
          </span>
          {job.experience ? (
            <span className="inline-flex items-center rounded-full bg-black/65 px-3 py-1.5 [text-shadow:0_1px_2px_rgba(0,0,0,0.45)]">
              Experience: {job.experience}
            </span>
          ) : null}
          {job.salaryRange ? (
            <span className="inline-flex items-center rounded-full bg-black/65 px-3 py-1.5 [text-shadow:0_1px_2px_rgba(0,0,0,0.45)]">
              {job.salaryRange}
            </span>
          ) : null}
        </div>
      </PageHero>

      <section className="bg-white py-[46px] pb-[50px] min-[576px]:pb-[65px] min-[576px]:pt-[50px] min-[992px]:pb-[95px] min-[992px]:pt-[68px] min-[1441px]:pb-[125px] min-[1441px]:pt-20">
        <Container className="grid gap-8 min-[992px]:grid-cols-[minmax(0,1fr)_450px] min-[992px]:items-start">
          <div className="min-w-0 rounded-[10px] bg-white p-6 shadow-[0_2px_6px_rgba(0,0,0,0.16)] min-[768px]:p-8 min-[992px]:p-10">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <Link
                href="/careers"
                className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#814882] transition-colors hover:underline"
              >
                <ArrowLeft className="size-4" aria-hidden="true" /> All open roles
              </Link>
              <a
                href="#apply"
                className="btn-sweep inline-flex h-[38px] items-center justify-center rounded-lg border border-[#814882] bg-[#814882] px-4 text-[15px] font-normal text-white min-[576px]:text-[16px]"
              >
                Apply Now
              </a>
            </div>

            <div className="mt-6">
              <h2 className="text-[22px] font-normal leading-[33.6px] text-black">About the role</h2>
              <RichText className="mt-2" data={job.description} />
            </div>

            <div className="mt-4">
              <h2 className="text-[22px] font-normal leading-[33.6px] text-black">Role summary</h2>
              <ul className="mt-3 list-disc space-y-[14px] pl-5 text-[15px] leading-[24px] text-[#4c4c4c] min-[576px]:text-[16px] min-[576px]:leading-[26px]">
                <li>Qualification : {qualification}</li>
                <li>Experience : {job.experience || 'Fresher'}</li>
                {specialization ? <li>Specialization : {specialization}</li> : null}
                {job.location ? <li>Location : {job.location}</li> : null}
                {job.salaryRange ? <li>Salary : {job.salaryRange}</li> : null}
              </ul>
            </div>

            {job.requirements?.length ? (
              <div className="mt-8">
                <h2 className="text-[22px] font-normal leading-[33.6px] text-black">What we’re looking for</h2>
                <ul className="mt-3 list-disc space-y-2.5 pl-5 text-[15px] leading-[24px] text-[#4c4c4c] min-[576px]:text-[16px] min-[576px]:leading-[26px]">
                  {job.requirements.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <div id="apply" className="min-[992px]:sticky min-[992px]:top-[117px]">
            <ApplyForm jobId={job.id} jobTitle={job.title} />
          </div>
        </Container>
      </section>
    </>
  )
}

export const dynamic = 'force-dynamic'
