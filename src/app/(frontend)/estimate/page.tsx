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
    title: 'Instant Estimate: Build Your Home Interior Package & See the Price',
    description:
      'Build your own interior package: choose a package, your home size and city, add or remove items and see an indicative price with EMI instantly. Free, no obligation.',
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
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Instant estimate', path: '/estimate' }]),
          ...(faqList.length ? [faqSchema(faqList)] : []),
          { '@type': 'WebApplication', name: 'Gracewood Instant Estimate', applicationCategory: 'BusinessApplication', operatingSystem: 'Web' },
        ]}
      />
      <PageHero
        eyebrow="Instant estimate"
        title={
          <>
            Know your budget <em className="font-light italic text-brass-light">in under a minute.</em>
          </>
        }
        description="Pick a package, tell us your home size and city, then add or remove items to make it yours. You’ll see an indicative price and EMI instantly, with no phone number needed."
        crumbs={[{ name: 'Instant estimate', path: '/estimate' }]}
      >
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-canvas/75">
          {['No login or phone number to see your price', 'Live add / remove customisation', 'Share on WhatsApp or get an exact quote'].map((t) => (
            <li key={t} className="inline-flex items-center gap-1.5">
              <Check className="size-4 text-brass-light" aria-hidden="true" /> {t}
            </li>
          ))}
        </ul>
      </PageHero>

      <Section tone="canvas" className="py-10 md:py-16">
        <Container>
          {estimatorPackages.length ? (
            <Estimator
              packages={estimatorPackages}
              settings={{
                bhkOptions: (settings.bhkOptions || []).map((b) => ({ label: b.label, factor: b.factor })),
                cityOptions: (settings.cityOptions || []).map((c) => ({ name: c.name, factor: c.factor })),
                emi: settings.emi || {},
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
              <Calculator className="mx-auto size-8 text-brass" aria-hidden="true" />
              <p className="mt-3 font-display text-2xl text-ink">The estimator is being updated</p>
              <p className="mt-2 text-body">Please call {site.phone} for a quote, or try again shortly.</p>
            </div>
          )}
        </Container>
      </Section>

      <Section tone="sand" className="py-12 md:py-16">
        <Container className="grid gap-10 lg:grid-cols-3">
          {[
            { t: '1 · How the estimate is calculated', d: 'We start from the package offer price, adjust it for your home size and city, then add or subtract the items you customise. EMI is calculated on the balance after a standard down payment at indicative terms.' },
            { t: '2 · What’s not in the estimate', d: 'GST, electrical and plumbing points, civil work, wall putty/painting outside the listed scope and site-specific carpentry are not included. Your written quote lists every inclusion and exclusion clearly.' },
            { t: '3 · What happens next', d: 'Ask for your exact quote and our designer calls you within 5 minutes during business hours. We schedule a free measurement visit, share 3D layouts and send a final itemised quote: with no obligation to proceed.' },
          ].map((c) => (
            <div key={c.t}>
              <h2 className="font-display text-xl text-ink">{c.t}</h2>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-body">{c.d}</p>
            </div>
          ))}
        </Container>
      </Section>

      {faqList.length ? (
        <Section tone="canvas" className="py-12 md:py-16">
          <Container className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="eyebrow mb-3">Pricing questions</p>
              <h2 className="font-display text-3xl text-ink md:text-[2.4rem] md:leading-[1.1]">Good to know about our estimates</h2>
              <p className="mt-4 inline-flex items-center gap-2 text-sm text-body">
                <ShieldCheck className="size-4 text-success" aria-hidden="true" /> No obligation · Free site measurement
              </p>
              <Link href="/faq" className="mt-4 block text-sm font-semibold text-evergreen link-underline">
                Read all FAQs
              </Link>
            </div>
            <Accordion items={faqList.map((f) => ({ id: String(f.id), question: f.question, answer: f.answer }))} name="estimate-faq" defaultFirst />
          </Container>
        </Section>
      ) : null}

      <CtaBand eyebrow="Prefer to talk it through?" title="Request a callback and we’ll walk you through the options." />
    </>
  )
}

export const dynamic = 'force-dynamic'
