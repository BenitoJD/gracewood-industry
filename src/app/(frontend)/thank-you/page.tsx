import { CheckCircle2, MessageCircle, Phone } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Section'
import { getSiteSettings } from '@/lib/data'
import { waLink } from '@/lib/format'

export const metadata: Metadata = {
  title: 'Thank you — We’ve received your enquiry',
  description: 'Your enquiry has been received by Gracewood Industry.',
  robots: { index: false, follow: false },
}

export default async function ThankYouPage() {
  const site = await getSiteSettings()
  return (
    <section className="bg-canvas py-20 md:py-28">
      <Container className="max-w-2xl text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-success/10">
          <CheckCircle2 className="size-9 text-success" aria-hidden="true" />
        </span>
        <h1 className="mt-6 font-display text-4xl text-ink md:text-5xl">Thank you — we’re on it.</h1>
        <p className="mx-auto mt-4 max-w-lg text-lg text-body">
          Your enquiry has reached our design team. A Gracewood consultant will call or WhatsApp you within 5 minutes during business hours ({site.hours}).
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href={waLink(site.whatsappNumber, 'Hi Gracewood Industry, I just submitted an enquiry on your website.')} variant="whatsapp" size="lg" external>
            <MessageCircle className="size-4" aria-hidden="true" /> Continue on WhatsApp
          </ButtonLink>
          <ButtonLink href={`tel:${site.phoneE164}`} variant="outline" size="lg" external>
            <Phone className="size-4" aria-hidden="true" /> {site.phone}
          </ButtonLink>
        </div>
        <div className="mx-auto mt-12 grid max-w-xl gap-4 text-left sm:grid-cols-3">
          {[
            { t: '1. Designer call', d: 'We understand your rooms, budget and timeline.' },
            { t: '2. Free site visit', d: 'Measurements, 3D layouts and an itemised quote.' },
            { t: '3. Factory production', d: 'Your furniture is built and installed by our team.' },
          ].map((s) => (
            <div key={s.t} className="rounded-card border border-line bg-card p-5">
              <p className="font-display text-lg text-ink">{s.t}</p>
              <p className="mt-1 text-sm text-body">{s.d}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 text-sm text-muted">
          <Link href="/" className="link-underline text-evergreen">Back to home</Link> · <Link href="/offers" className="link-underline text-evergreen">Browse packages</Link>
        </p>
      </Container>
    </section>
  )
}

export const dynamic = 'force-dynamic'
