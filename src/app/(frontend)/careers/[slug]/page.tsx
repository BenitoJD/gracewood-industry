import { ArrowLeft, Briefcase, Factory, MapPin } from 'lucide-react'
import type { Metadata } from 'next'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { notFound } from 'next/navigation'
import { jobQualification, jobSpecialization } from '@/components/careers/jobDisplay'
import { ApplyForm } from '@/components/forms/ApplyForm'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { RichText } from '@/components/seo/RichText'
import { Container } from '@/components/ui/Section'
import { getJobBySlug, getJobs, getSiteSettings } from '@/lib/data'
import { lexicalToText } from '@/lib/lexical-text'
import { absoluteUrl, breadcrumbSchema } from '@/lib/seo'
import { buildLocalizedMetadata } from '@/i18n/server'

const EMPLOYMENT_LABELS: Record<string, string> = {
  'full-time': 'Full time',
  'part-time': 'Part time',
  contract: 'Contract',
  internship: 'Internship',
}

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
  return buildLocalizedMetadata({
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
  const employmentLabel = job.employmentType
    ? (EMPLOYMENT_LABELS[job.employmentType] ?? job.employmentType.replace('-', ' '))
    : null
  const glanceFacts: { label: string; value: string }[] = []
  if (job.department) glanceFacts.push({ label: 'Department', value: job.department })
  if (job.location) glanceFacts.push({ label: 'Location', value: job.location })
  if (employmentLabel) glanceFacts.push({ label: 'Employment type', value: employmentLabel })
  glanceFacts.push({ label: 'Experience', value: job.experience || 'Fresher' })
  if (job.salaryRange) glanceFacts.push({ label: 'Salary', value: job.salaryRange })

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
                streetAddress: '26J, Rajjakamangalam Road, Chettikulam',
                addressLocality: job.location || 'Nagercoil',
                addressRegion: 'Tamil Nadu',
                addressCountry: 'IN',
              },
            },
            jobLocationType: 'ON-SITE',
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
          {job.department ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/65 px-3 py-1.5 [text-shadow:0_1px_2px_rgba(0,0,0,0.45)]">
              <Factory className="size-4 text-brass-light" aria-hidden="true" />
              {job.department}
            </span>
          ) : null}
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
        <Container>
          <div className="rounded-[10px] bg-[#f7f2e9] p-5 min-[576px]:p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5a3522]">At a glance</p>
            <dl className="mt-3 flex flex-wrap gap-x-10 gap-y-4">
              {glanceFacts.map((fact) => (
                <div key={fact.label}>
                  <dt className="text-[12px] leading-5 text-[#6e665c]">{fact.label}</dt>
                  <dd className="mt-0.5 text-[15px] font-medium leading-[22px] text-black">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="mt-8 grid gap-8 min-[992px]:grid-cols-[minmax(0,1fr)_450px] min-[992px]:items-start">
            <div className="min-w-0 rounded-[10px] bg-white p-6 shadow-[0_2px_6px_rgba(0,0,0,0.16)] min-[768px]:p-8 min-[992px]:p-10">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <Link
                  href="/careers"
                  className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#5a3522] transition-colors hover:underline"
                >
                  <ArrowLeft className="size-4" aria-hidden="true" /> All open roles
                </Link>
                <a
                  href="#apply"
                  className="btn-sweep inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#5a3522] bg-[#5a3522] px-4 py-2 text-center text-[15px] font-normal text-white min-[576px]:text-[16px]"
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
                <ul className="mt-3 list-disc space-y-[14px] pl-5 text-[15px] leading-[24px] text-[#4a4038] min-[576px]:text-[16px] min-[576px]:leading-[26px]">
                  <li>Qualification: {qualification}</li>
                  {specialization ? <li>Specialization: {specialization}</li> : null}
                </ul>
              </div>

              {job.requirements?.length ? (
                <div className="mt-8">
                  <h2 className="text-[22px] font-normal leading-[33.6px] text-black">What we’re looking for</h2>
                  <ul className="mt-3 list-disc space-y-2.5 pl-5 text-[15px] leading-[24px] text-[#4a4038] min-[576px]:text-[16px] min-[576px]:leading-[26px]">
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
          </div>
        </Container>
      </section>
    </>
  )
}

export const dynamic = 'force-dynamic'
