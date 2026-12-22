import { Check, ShieldCheck } from 'lucide-react'
import type { Metadata } from 'next'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { RateEstimator } from '@/components/estimate/RateEstimator'
import { PageHero } from '@/components/layout/PageHero'
import { CtaBand } from '@/components/sections/CtaBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { Accordion } from '@/components/ui/Accordion'
import { Container, Section } from '@/components/ui/Section'
import { getFAQs, getLeadSettings, getSiteSettings } from '@/lib/data'
import { breadcrumbSchema, faqSchema } from '@/lib/seo'
import { buildLocalizedMetadata } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  return buildLocalizedMetadata({
    title: 'Price Calculator: Lamination, Cutting, Edge Banding, Drilling & Assembly',
    description:
      'Build an indicative total from Gracewood Industry’s itemised price list: laminate finishes, cutting charges, edgeband lipping, drilling, factory assembling and on-site installation. GST extra; final quote after cut-list review.',
    path: '/estimate',
  })
}

export default async function EstimatePage() {
  const [site, leadSettings, faqs] = await Promise.all([getSiteSettings(), getLeadSettings(), getFAQs('cost')])
  const faqList = faqs.slice(0, 6)

  return (
    <>
      <JsonLd
        id="estimate-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Price calculator', path: '/estimate' }]),
          ...(faqList.length ? [faqSchema(faqList)] : []),
          { '@type': 'WebApplication', name: 'Gracewood Price Calculator', applicationCategory: 'BusinessApplication', operatingSystem: 'Web' },
        ]}
      />
      <PageHero
        image={site.heroImage}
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
              Enter quantities for anything on our price list — laminate finishes, cutting, edgeband lipping, drilling,
              factory assembling or on-site installation — to see an indicative total instantly. No phone number needed.
            </p>
            <ul className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-body">
              {['Every price listed separately', 'Live total as you type quantities', 'Share the estimate on WhatsApp or ask for a written quote'].map((t) => (
                <li key={t} className="inline-flex items-center gap-1.5">
                  <Check className="size-4 text-evergreen" aria-hidden="true" /> {t}
                </li>
              ))}
            </ul>
          </div>
          <RateEstimator
            whatsappNumber={site.whatsappNumber}
            phone={site.phone}
            phoneE164={site.phoneE164}
            slaMinutes={leadSettings.responseSlaMinutes || 5}
          />
        </Container>
      </Section>

      <Section tone="sand" className="py-12 min-[576px]:py-16">
        <Container className="grid gap-10 min-[992px]:grid-cols-3">
          {[
            { t: '1 · How the estimate is calculated', d: 'Each line multiplies the quantity you enter by the published rate for that item. Rates are indicative, GST extra, and confirmed in a written quote after we review your cut list or site details.' },
            { t: '2 · What’s not in the estimate', d: 'GST, material supply unless quoted separately, packing, delivery/Porter at actuals and design or finishing work are not included. Your written quote lists every inclusion and exclusion clearly.' },
            { t: '3 · What happens next', d: 'Ask for your exact quote and our team reviews your cut list, calls you within business hours, confirms quantities, material (yours or ours) and edge or boring notes, then sends a written quote. A first-article trial cut is available on request.' },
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
                Good to know about our rates
              </h2>
              <p className="mt-4 inline-flex items-center gap-2 text-sm text-body">
                <ShieldCheck className="size-4 text-evergreen" aria-hidden="true" /> No obligation · Cut-list review included
              </p>
              <Link href="/faq" className="mt-4 block text-sm font-semibold text-evergreen hover:text-[#d9a441]">
                Read all FAQs
              </Link>
              <div className="mt-6 rounded-card border border-line bg-sand/60 p-4 text-[13px] leading-[20px] text-body">
                <p className="font-medium text-ink">Have your cut list ready?</p>
                <p className="mt-1">
                  Send it on WhatsApp or call {site.phone} and we&apos;ll check the sizes, edge-band allowances and boring
                  notes before confirming your written quote.
                </p>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-medium text-evergreen">
                  <Link href="/contact#enquiry" className="hover:underline">
                    Send cut list →
                  </Link>
                  <Link href="/offers" className="hover:underline">
                    Full price list →
                  </Link>
                </div>
              </div>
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
