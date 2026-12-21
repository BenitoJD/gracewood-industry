import { Calculator, Check, ShieldCheck } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Estimator, type EstimatorPackage } from '@/components/estimate/Estimator'
import { PageHero } from '@/components/layout/PageHero'
import { CtaBand } from '@/components/sections/CtaBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { Accordion } from '@/components/ui/Accordion'
import { Container, Section } from '@/components/ui/Section'
import { getEstimatorSettings, getFAQs, getLeadSettings, getPackages, getSiteSettings } from '@/lib/data'
import { breadcrumbSchema, buildMetadata, faqSchema } from '@/lib/seo'


export async function generateMetadata(): Promise<Metadata> {
  const packages = await getPackages()
  return buildMetadata({
    title: 'Instant Job-Work Estimate: CNC Panel Processing Rates',
    description:
      'Build an indicative CNC job-work estimate: choose a workflow, your sheet-count band and pickup/delivery zone, then add or remove process stages. Per-sheet rates, GST extra, final quote after cut-list review.',
    path: '/estimate',
    image: packages[0]?.heroImage,
  })
}

type Props = { searchParams: Promise<{ pkg?: string; bhk?: string; city?: string; removed?: string; added?: string }> }

export default async function EstimatePage({ searchParams }: Props) {
  const sp = await searchParams
  const [packages, settings, site, leadSettings, faqs] = await Promise.all([
    getPackages(),
    getEstimatorSettings(),
    getSiteSettings(),
    getLeadSettings(),
    getFAQs('cost'),
  ])

  const estimatorPackages: EstimatorPackage[] = packages.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    eyebrow: p.eyebrow,
    bhk: p.bhk,
    tagline: p.tagline,
    badge: p.badge,
    originalPrice: p.originalPrice,
    offerPrice: p.offerPrice,
    rooms: (p.rooms || []).map((r) => ({
      name: r.name || '',
      items: (r.items || []).map((i) => ({
        name: i.name,
        qty: i.qty,
        inclusionType: i.inclusionType,
        allowRemove: i.allowRemove,
        removalCredit: i.removalCredit,
        addOnPrice: i.addOnPrice,
        brand: i.brand,
      })),
    })),
  }))

  const initial = {
    pkg: typeof sp.pkg === 'string' ? sp.pkg : undefined,
    bhk: sp.bhk !== undefined && !Number.isNaN(Number(sp.bhk)) ? Number(sp.bhk) : undefined,
    city: sp.city !== undefined && !Number.isNaN(Number(sp.city)) ? Number(sp.city) : undefined,
    removed: typeof sp.removed === 'string' ? sp.removed : undefined,
    added: typeof sp.added === 'string' ? sp.added : undefined,
  }

  const faqList = faqs.slice(0, 6)

  return (
    <>
      <JsonLd
        id="estimate-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Job-work estimate', path: '/estimate' }]),
          ...(faqList.length ? [faqSchema(faqList)] : []),
          { '@type': 'WebApplication', name: 'Gracewood Instant Estimate', applicationCategory: 'BusinessApplication', operatingSystem: 'Web' },
        ]}
      />
      <PageHero
        image={packages[0]?.heroImage}
        title={
          <>
            <span className="border-b-2 border-white">Know your ballpark</span>{' '}
            <em>before you send your cut list.</em>
          </>
        }
      />

      <Section tone="canvas" className="py-10 min-[576px]:py-16">
        <Container>
          <div className="mx-auto mb-10 max-w-4xl text-center">
            <p className="text-[15px] leading-[24px] text-body min-[576px]:text-[16px] min-[576px]:leading-[26px]">
              Pick a job-work workflow, tell us your sheet-count band and pickup/delivery zone, then add or remove process
              stages to match your cut list. You’ll see an indicative per-sheet estimate instantly, with no phone number
              needed.
            </p>
            <ul className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-body">
              {['No login or phone number to see indicative rates', 'Live add / remove stage customisation', 'Share on WhatsApp or get an exact cut-list quote'].map((t) => (
                <li key={t} className="inline-flex items-center gap-1.5">
                  <Check className="size-4 text-evergreen" aria-hidden="true" /> {t}
                </li>
              ))}
            </ul>
          </div>
          {estimatorPackages.length ? (
            <Estimator
              packages={estimatorPackages}
              settings={{
                bhkOptions: (settings.bhkOptions || []).map((b) => ({ label: b.label, factor: b.factor })),
                cityOptions: (settings.cityOptions || []).map((c) => ({ name: c.name, factor: c.factor })),
                disclaimer: settings.disclaimer,
                whatsappTemplate: settings.whatsappTemplate,
              }}
              whatsappNumber={site.whatsappNumber}
              phone={site.phone}
              phoneE164={site.phoneE164}
              slaMinutes={leadSettings.responseSlaMinutes || 5}
              turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
              initial={initial}
            />
          ) : (
            <div className="rounded-card border border-dashed border-line bg-card p-10 text-center">
              <Calculator className="mx-auto size-8 text-evergreen" aria-hidden="true" />
              <p className="mt-3 font-display text-2xl text-ink">The estimator is temporarily unavailable</p>
              <p className="mt-2 text-body">Please call {site.phone} for a quote, or try again shortly.</p>
            </div>
          )}
        </Container>
      </Section>

      <Section tone="sand" className="py-12 min-[576px]:py-16">
        <Container className="grid gap-10 min-[992px]:grid-cols-3">
          {[
            { t: '1 · How the estimate is calculated', d: 'We start from the package per-sheet rate, apply the sheet-count band and pickup/delivery zone factor, then add or subtract the optional process stages you customise. Rates are indicative for customer-supplied boards, GST extra, and confirmed after cut-list review.' },
            { t: '2 · What’s not in the estimate', d: 'GST, material supply unless quoted separately, custom setup or hardware templates, packing and delivery at actuals, and design, assembly or installation are not included. Your written quote lists every inclusion and exclusion clearly.' },
            { t: '3 · What happens next', d: 'Ask for your exact quote and our job-work team reviews your cut list, calls you within business hours, confirms sheet count, material (yours or ours) and edge or boring notes, then sends a written quote. A first-article trial cut is available on request: no obligation to proceed.' },
          ].map((c) => (
            <div key={c.t}>
              <h2 className="font-display text-xl text-ink">{c.t}</h2>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-body">{c.d}</p>
            </div>
          ))}
        </Container>
      </Section>

      {faqList.length ? (
        <Section tone="canvas" className="py-12 min-[576px]:py-16">
          <Container className="grid gap-10 min-[992px]:grid-cols-[0.8fr_1.2fr]">
            <div>
              <h2 className="font-display text-[22px] font-bold leading-[28px] text-black min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px]">
                Good to know about job-work estimates
              </h2>
              <p className="mt-4 inline-flex items-center gap-2 text-sm text-body">
                <ShieldCheck className="size-4 text-evergreen" aria-hidden="true" /> No obligation · Cut-list review included
              </p>
              <Link href="/faq" className="mt-4 block text-sm font-semibold text-evergreen hover:text-[#d9a441]">
                Read all FAQs
              </Link>
            </div>
            <Accordion items={faqList.map((f) => ({ id: String(f.id), question: f.question, answer: f.answer }))} name="estimate-faq" defaultFirst />
          </Container>
        </Section>
      ) : null}

      <CtaBand
        eyebrow="Prefer to talk it through?"
        title="Send your cut list or request a callback and we’ll walk you through the options."
        points={['Cut-list review with every quote', 'Written quote with clear inclusions and exclusions', 'Bring your own boards or ask us to quote material']}
      />
    </>
  )
}

export const dynamic = 'force-dynamic'
