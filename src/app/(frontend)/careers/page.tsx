import { Factory, GraduationCap, Handshake, IndianRupee, Mail, MessageCircle } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import { CareersList } from '@/components/careers/CareersList'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { Container } from '@/components/ui/Section'
import { getJobs, getSiteSettings } from '@/lib/data'
import { waLink } from '@/lib/format'
import { breadcrumbSchema } from '@/lib/seo'
import { buildLocalizedMetadata } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  return buildLocalizedMetadata({
    title: 'Careers: Build Precision Panels With Us',
    description:
      'Open roles at Gracewood Industry in Nagercoil: CNC machine operators, edge banding and side boring operators. See why work at Gracewood, shop floor photos and how hiring works. Apply online in minutes.',
    path: '/careers',
  })
}

const WHY_WORK = [
  {
    icon: Factory,
    title: 'Four core machines',
    body: 'Work hands-on with cold press lamination, CNC nesting and cutting, edge banding and side boring on daily trade batches.',
  },
  {
    icon: GraduationCap,
    title: 'Training and skill growth',
    body: 'Learn nesting, machine setup, edge quality checks, boring patterns and part labelling from our production team.',
  },
  {
    icon: IndianRupee,
    title: 'Timely salary and clear payslips',
    body: 'Your monthly salary is paid on time, with clear payslips and proper records.',
  },
  {
    icon: Handshake,
    title: 'Trade-only workshop culture',
    body: 'A safety-first, straight-talking shop floor that serves carpenters, kitchen studios and interior trade partners.',
  },
]

const SHOP_FLOOR = [
  {
    src: '/cnc/cold-press.jpg',
    alt: 'LIGNAWOOD cold press machine used for laminate bonding at the Gracewood Industry shop floor in Nagercoil',
    title: 'Cold press lamination',
    caption: 'Our LIGNAWOOD cold press bonds laminate to boards under even pressure for flat, warp-free panels.',
  },
  {
    src: '/cnc/nesting.jpg',
    alt: 'SENBSEN CNC nesting router cutting a panel on the Gracewood Industry shop floor',
    title: 'CNC nesting and cutting',
    caption: 'The SENBSEN CNC router nests and cuts panels from 8×4 sheets to your approved cut list with 0.1 mm positioning accuracy.',
  },
  {
    src: '/cnc/edge-banding.jpg',
    alt: 'Edge banding machine with motors and trimming stations at the Gracewood Industry shop floor',
    title: 'Edge banding',
    caption: 'PVC edge tape in 0.8 mm, 1 mm and 2 mm is applied, trimmed and finished on our in-house edge banding machine.',
  },
  {
    src: '/cnc/side-boring.jpg',
    alt: 'Multi-spindle side boring machine with pneumatic hold-downs at the Gracewood Industry shop floor',
    title: 'Side boring',
    caption: 'Shelf-pin rows, hinge patterns and hardware holes are drilled on our multi-spindle side boring machine.',
  },
]

const HIRING_STEPS = [
  {
    title: 'Apply on WhatsApp or form',
    body: 'Send your CV on WhatsApp, email it to us, or tap Apply Now on any open role and complete the short form.',
  },
  {
    title: 'Shop-floor trial and skill check',
    body: 'Shortlisted candidates complete a practical machine, measurement and safety check with our production team.',
  },
  {
    title: 'Offer and joining',
    body: 'We confirm the role, salary and joining date in writing, then introduce you to the machines and your team.',
  },
]

const CAREERS_WHATSAPP_MESSAGE = 'Hi Gracewood Industry, I would like to apply for a job at your Nagercoil factory.'

export default async function CareersPage() {
  const [jobs, site] = await Promise.all([getJobs(), getSiteSettings()])
  const contact = { email: site.email, phone: site.phone, phoneE164: site.phoneE164 }

  return (
    <>
      <JsonLd id="careers-schema" data={[breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Careers', path: '/careers' }])]} />
      <PageHero variant="plain" eyebrow="Careers" crumbs={[{ name: 'Careers', path: '/careers' }]} />

      <section className="bg-white pb-[50px] pt-12 min-[576px]:pb-[65px] min-[576px]:pt-[60px] min-[992px]:pb-[70px] min-[992px]:pt-[68px] min-[1441px]:pb-[80px] min-[1441px]:pt-20">
        <Container>
          <h1 className="mb-[15px] text-[22px] font-bold leading-7 text-black min-[576px]:mb-8 min-[576px]:text-[28px] min-[576px]:font-normal min-[576px]:leading-[34px] min-[992px]:mb-[38px] min-[992px]:text-[34px] min-[992px]:leading-[38px] min-[1441px]:mb-[45px] min-[1441px]:text-[40px] min-[1441px]:leading-[45px]">
            Current Job Vacancies
          </h1>

          {jobs.length ? (
            <CareersList jobs={jobs} contact={contact} />
          ) : (
            <div className="rounded-[5px] bg-white px-6 py-10 text-center shadow-[0_2px_6px_rgba(0,0,0,0.16)]">
              <p className="text-[22px] leading-7 text-black">No open positions right now</p>
              <p className="mx-auto mt-2 max-w-md text-[15px] leading-6 text-[#4a4038]">
                We’re always happy to meet CNC operators, edge banding and side boring hands, and production helpers. Email your CV to{' '}
                <a href={`mailto:${site.email}`} className="font-medium text-[#5a3522] underline">
                  {site.email}
                </a>
                .
              </p>
            </div>
          )}
        </Container>
      </section>

      <section className="bg-[#f7f2e9] pb-[50px] pt-12 min-[576px]:pb-[65px] min-[576px]:pt-[60px] min-[992px]:pb-[70px] min-[992px]:pt-[68px] min-[1441px]:pb-[90px] min-[1441px]:pt-20">
        <Container>
          <div className="max-w-3xl">
            <h2 className="text-[22px] font-bold leading-7 text-black min-[576px]:text-[28px] min-[576px]:font-normal min-[576px]:leading-[34px] min-[992px]:text-[34px] min-[992px]:leading-[38px] min-[1441px]:text-[40px] min-[1441px]:leading-[45px]">
              Why work at Gracewood
            </h2>
            <p className="mt-[15px] max-w-2xl text-[15px] leading-[22px] text-[#4a4038] min-[576px]:leading-[26px] min-[1200px]:text-base">
              Steady job-work batches, four machines under one roof and a team that trains you on the floor. Here is what a
              career at Gracewood looks like.
            </p>
          </div>
          <div className="mt-8 grid gap-5 min-[576px]:grid-cols-2 min-[992px]:mt-10 min-[992px]:grid-cols-4">
            {WHY_WORK.map((item) => (
              <div
                key={item.title}
                className="flex h-full flex-col rounded-[10px] bg-white p-6 shadow-[0_2px_6px_rgba(0,0,0,0.16)] min-[992px]:p-7"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#efe6d8] text-[#5a3522]">
                  <item.icon className="size-6" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-[18px] font-medium leading-[24px] text-black min-[576px]:text-[19px]">{item.title}</h3>
                <p className="mt-2 text-[15px] leading-[24px] text-[#4a4038] min-[576px]:leading-[26px]">{item.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-white pb-[50px] pt-12 min-[576px]:pb-[65px] min-[576px]:pt-[60px] min-[992px]:pb-[70px] min-[992px]:pt-[68px] min-[1441px]:pb-[90px] min-[1441px]:pt-20">
        <Container>
          <div className="max-w-3xl">
            <h2 className="text-[22px] font-bold leading-7 text-black min-[576px]:text-[28px] min-[576px]:font-normal min-[576px]:leading-[34px] min-[992px]:text-[34px] min-[992px]:leading-[38px] min-[1441px]:text-[40px] min-[1441px]:leading-[45px]">
              Life on the shop floor
            </h2>
            <p className="mt-[15px] max-w-2xl text-[15px] leading-[22px] text-[#4a4038] min-[576px]:leading-[26px] min-[1200px]:text-base">
              These are the four machines you will run at our Chettikulam factory in Nagercoil, exactly as they stand on the
              shop floor.
            </p>
          </div>
          <div className="mt-8 grid gap-5 min-[576px]:grid-cols-2 min-[992px]:mt-10 min-[992px]:grid-cols-4">
            {SHOP_FLOOR.map((photo) => (
              <figure key={photo.src} className="flex h-full flex-col">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[10px] bg-[#efe6d8] shadow-[0_2px_6px_rgba(0,0,0,0.16)]">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(min-width: 992px) 25vw, (min-width: 576px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="mt-4">
                  <p className="text-[17px] font-medium leading-[24px] text-black">{photo.title}</p>
                  <p className="mt-1.5 text-[15px] leading-[24px] text-[#4a4038] min-[576px]:leading-[26px]">{photo.caption}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-[#f7f2e9] pb-[50px] pt-12 min-[576px]:pb-[65px] min-[576px]:pt-[60px] min-[992px]:pb-[70px] min-[992px]:pt-[68px] min-[1441px]:pb-[90px] min-[1441px]:pt-20">
        <Container>
          <div className="max-w-3xl">
            <h2 className="text-[22px] font-bold leading-7 text-black min-[576px]:text-[28px] min-[576px]:font-normal min-[576px]:leading-[34px] min-[992px]:text-[34px] min-[992px]:leading-[38px] min-[1441px]:text-[40px] min-[1441px]:leading-[45px]">
              How hiring works
            </h2>
            <p className="mt-[15px] max-w-2xl text-[15px] leading-[22px] text-[#4a4038] min-[576px]:leading-[26px] min-[1200px]:text-base">
              Three simple steps from your first message to your first day on the shop floor.
            </p>
          </div>
          <ol className="mt-8 grid gap-5 min-[768px]:grid-cols-3 min-[992px]:mt-10">
            {HIRING_STEPS.map((step, i) => (
              <li
                key={step.title}
                className="flex h-full flex-col rounded-[10px] bg-white p-6 shadow-[0_2px_6px_rgba(0,0,0,0.16)] min-[576px]:p-7"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#5a3522] font-display text-lg leading-none text-white">
                  {i + 1}
                </span>
                <h3 className="mt-5 text-[18px] font-medium leading-[24px] text-black min-[576px]:text-[19px]">{step.title}</h3>
                <p className="mt-2 text-[15px] leading-[24px] text-[#4a4038] min-[576px]:leading-[26px]">{step.body}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="relative isolate overflow-hidden bg-evergreen py-14 text-white md:py-20">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_90%_10%,rgba(255,255,255,0.16),transparent_42%),radial-gradient(circle_at_5%_95%,rgba(217,164,65,0.18),transparent_40%)]"
          aria-hidden="true"
        />
        <div className="pointer-events-none absolute inset-0 bg-grain opacity-30" aria-hidden="true" />
        <Container className="relative">
          <div className="max-w-3xl">
            <h2 className="font-display text-[22px] font-bold leading-[28px] text-white min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px]">
              Ready to join the shop floor?
            </h2>
            <p className="mt-3 max-w-2xl text-[15px] leading-[24px] text-white/85 min-[576px]:text-[16px] min-[576px]:leading-[26px]">
              Email your CV to {site.email} or message us on WhatsApp at {site.phone}. Shortlisted candidates are contacted
              within 7 working days.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={waLink(site.whatsappNumber, CAREERS_WHATSAPP_MESSAGE)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-[45px] items-center gap-2 rounded-[8px] bg-whatsapp px-5 text-[14px] font-medium text-white"
              >
                <MessageCircle className="size-4" aria-hidden="true" /> Apply on WhatsApp
              </a>
              <a
                href={`mailto:${site.email}?subject=${encodeURIComponent('Career application at Gracewood Industry')}`}
                className="inline-flex h-[45px] items-center gap-2 rounded-[8px] border border-white/50 px-5 text-[14px] font-medium text-white transition-colors hover:bg-white/10"
              >
                <Mail className="size-4" aria-hidden="true" /> Email your CV
              </a>
            </div>
            <p className="mt-5 text-xs text-white/65">
              {site.addressLines.join(', ')} · {site.hours}
            </p>
          </div>
        </Container>
      </section>
    </>
  )
}

export const dynamic = 'force-dynamic'
