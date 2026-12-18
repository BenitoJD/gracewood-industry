import { Briefcase, MapPin } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHero } from '@/components/layout/PageHero'
import { CtaBand } from '@/components/sections/CtaBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { ButtonLink } from '@/components/ui/Button'
import { Container, Section, SectionHeading } from '@/components/ui/Section'
import { getJobs, getSiteSettings } from '@/lib/data'
import { breadcrumbSchema, buildMetadata } from '@/lib/seo'


export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: 'Careers at Gracewood Industry — Join Our Factory & Design Team',
    description:
      'Open roles at Gracewood Industry in Nagercoil — design consultants, CNC operators, production and installation team members. Apply online in minutes.',
    path: '/careers',
  })
}

export default async function CareersPage() {
  const [jobs, site] = await Promise.all([getJobs(), getSiteSettings()])
  return (
    <>
      <JsonLd id="careers-schema" data={[breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Careers', path: '/careers' }])]} />
      <PageHero
        eyebrow="Careers"
        title={
          <>
            Build a craft you’re <em className="font-light italic text-brass-light">proud of.</em>
          </>
        }
        description="We’re a small, hands-on team that designs, builds and installs interiors from our own factory in Nagercoil. If you care about getting details right, we’d like to meet you."
        crumbs={[{ name: 'Careers', path: '/careers' }]}
      />

      <Section tone="canvas">
        <Container>
          <SectionHeading eyebrow="Open roles" title={jobs.length ? `${jobs.length} open position${jobs.length === 1 ? '' : 's'}` : 'Current openings'} description="Don’t see your role? Send your CV and we’ll keep it on file for future openings." />

          {jobs.length ? (
            <div className="grid gap-4">
              {jobs.map((job) => (
                <Link
                  key={job.id}
                  href={`/careers/${job.slug}`}
                  className="group flex flex-col justify-between gap-4 rounded-card border border-line bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-brass/60 hover:shadow-soft sm:flex-row sm:items-center md:p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted">
                      <span className="inline-flex items-center gap-1"><Briefcase className="size-3.5 text-brass-dark" aria-hidden="true" /> {job.department}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1"><MapPin className="size-3.5 text-brass-dark" aria-hidden="true" /> {job.location}</span>
                      <span>·</span>
                      <span className="capitalize">{job.employmentType?.replace('-', ' ')}</span>
                    </div>
                    <h2 className="mt-2 font-display text-2xl text-ink group-hover:text-evergreen">{job.title}</h2>
                    <p className="mt-1 text-sm text-body">
                      {[job.experience ? `${job.experience} experience` : null, job.salaryRange].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  <span className="inline-flex h-11 shrink-0 items-center justify-center rounded-control border border-evergreen/20 px-5 text-sm font-semibold text-evergreen transition-colors group-hover:bg-evergreen group-hover:text-canvas">
                    View role & apply →
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-card border border-dashed border-line bg-card p-8 text-center md:p-10">
              <p className="font-display text-2xl text-ink">No open positions right now</p>
              <p className="mx-auto mt-2 max-w-md text-body">We’re always happy to meet good designers, CNC operators and installers. Email your CV to {site.email}.</p>
              <ButtonLink href={`mailto:${site.email}?subject=Career%20enquiry`} variant="primary" size="md" className="mt-5">
                Email your CV
              </ButtonLink>
            </div>
          )}
        </Container>
      </Section>

      <Section tone="sand" className="py-12 md:py-16">
        <Container className="grid gap-6 sm:grid-cols-3">
          {[
            { t: 'Real craft, real machines', d: 'Work with CNC routers, cold press and automated edge banding — not just desks and spreadsheets.' },
            { t: 'Grow with the company', d: 'We’re growing across Kanyakumari, Tirunelveli and Thiruvananthapuram — early team members grow fastest.' },
            { t: 'Fair, transparent pay', d: 'Clear salary bands, on-time salaries and honest feedback — no hidden deductions.' },
          ].map((b) => (
            <div key={b.t} className="rounded-card border border-line bg-card p-6">
              <h3 className="font-display text-xl text-ink">{b.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-body">{b.d}</p>
            </div>
          ))}
        </Container>
      </Section>

      <CtaBand eyebrow="Didn’t find your role?" title="Send us your CV anyway — we’re growing fast." points={['Email your CV to ' + site.email, 'Walk-ins welcome at our Nagercoil factory', 'Follow us on Instagram for updates']} />
    </>
  )
}

export const dynamic = 'force-dynamic'
