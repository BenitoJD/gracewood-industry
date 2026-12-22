import { ArrowRight, Calculator } from 'lucide-react'
import type { Metadata } from 'next'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Section'

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: true },
  description: 'This page seems to have moved, or was never cut. Return home or explore Gracewood Industry CNC job work.',
  openGraph: {
    title: 'Page not found | Gracewood Industry',
    description: 'This page seems to have moved, or was never cut. Return home or explore Gracewood Industry.',
    siteName: 'Gracewood Industry',
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Page not found | Gracewood Industry',
    description: 'This page seems to have moved, or was never cut. Return home or explore Gracewood Industry.',
  },
}

export default function NotFound() {
  return (
    <section className="bg-canvas py-20 md:py-28">
      <Container className="max-w-2xl text-center">
        <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-[#5a3522]">404 · Page not found</p>
        <h1 className="mt-4 font-display text-4xl text-ink md:text-5xl">This page seems to have moved, or was never cut.</h1>
        <p className="mx-auto mt-4 max-w-lg text-lg text-body">
          The link may be old or mistyped. Let’s get you back to something useful.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 min-[576px]:flex-row">
          <ButtonLink href="/" variant="primary" size="lg">
            Back to home
          </ButtonLink>
          <ButtonLink href="/estimate" variant="outline" size="lg">
            <Calculator className="size-4" aria-hidden="true" /> Get a job-work estimate
          </ButtonLink>
        </div>
        <nav aria-label="Helpful links" className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
          {[
            { label: 'Price list', href: '/offers' },
            { label: 'What we machine', href: '/products' },
            { label: 'Job-work case studies', href: '/projects' },
            { label: 'Services', href: '/services' },
            { label: 'Gallery', href: '/gallery' },
            { label: 'Contact', href: '/contact' },
            { label: 'Sitemap', href: '/sitemap' },
          ].map((l) => (
            <Link key={l.href} href={l.href} className="inline-flex items-center gap-1 font-semibold text-evergreen link-underline">
              {l.label} <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          ))}
        </nav>
      </Container>
    </section>
  )
}
