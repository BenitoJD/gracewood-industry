import type { Metadata } from 'next'
import { CareersList } from '@/components/careers/CareersList'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { Container } from '@/components/ui/Section'
import { getJobs, getSiteSettings } from '@/lib/data'
import { breadcrumbSchema, buildMetadata } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: 'Careers: Join Our Factory & Design Team',
    description:
      'Open roles at Gracewood Industry in Nagercoil: design consultants, CNC operators, production and installation team members. Apply online in minutes.',
    path: '/careers',
  })
}

export default async function CareersPage() {
  const [jobs, site] = await Promise.all([getJobs(), getSiteSettings()])
  const contact = { email: site.email, phone: site.phone, phoneE164: site.phoneE164 }

  return (
    <>
      <JsonLd id="careers-schema" data={[breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Careers', path: '/careers' }])]} />
      <PageHero variant="plain" eyebrow="Careers" crumbs={[{ name: 'Careers', path: '/careers' }]} />

      <section className="bg-white pb-[50px] pt-12 min-[576px]:pb-[65px] min-[576px]:pt-[60px] min-[992px]:pb-[95px] min-[992px]:pt-[68px] min-[1441px]:pb-[125px] min-[1441px]:pt-20">
        <Container>
          <h1 className="mb-[15px] text-[22px] font-bold leading-7 text-black min-[576px]:mb-8 min-[576px]:text-[28px] min-[576px]:font-normal min-[576px]:leading-[34px] min-[992px]:mb-[38px] min-[992px]:text-[34px] min-[992px]:leading-[38px] min-[1441px]:mb-[45px] min-[1441px]:text-[40px] min-[1441px]:leading-[45px]">
            Current Job Vacancies
          </h1>

          {jobs.length ? (
            <CareersList jobs={jobs} contact={contact} />
          ) : (
            <div className="rounded-[5px] bg-white px-6 py-10 text-center shadow-[0_2px_6px_rgba(0,0,0,0.16)]">
              <p className="text-[22px] leading-7 text-black">No open positions right now</p>
              <p className="mx-auto mt-2 max-w-md text-[15px] leading-6 text-[#4c4c4c]">
                We’re always happy to meet good designers, CNC operators and installers. Email your CV to{' '}
                <a href={`mailto:${site.email}`} className="font-medium text-[#814882] underline">
                  {site.email}
                </a>
                .
              </p>
            </div>
          )}
        </Container>
      </section>
    </>
  )
}

export const dynamic = 'force-dynamic'
