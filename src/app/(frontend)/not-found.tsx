import { ArrowRight, Calculator } from 'lucide-react'
import Link from 'next/link'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Section'

export default function NotFound() {
  return (
    <section className="bg-canvas py-20 md:py-28">
      <Container className="max-w-2xl text-center">
        <p className="eyebrow justify-center">404 — Page not found</p>
        <h1 className="mt-4 font-display text-4xl text-ink md:text-5xl">This page seems to have moved — or was never cut.</h1>
        <p className="mx-auto mt-4 max-w-lg text-lg text-body">
          The link may be old or mistyped. Let’s get you back to something useful.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/" variant="primary" size="lg">
            Back to home
          </ButtonLink>
          <ButtonLink href="/estimate" variant="brass" size="lg">
            <Calculator className="size-4" aria-hidden="true" /> Get a free estimate
          </ButtonLink>
        </div>
        <nav aria-label="Helpful links" className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
          {[
            { label: 'Package offers', href: '/offers' },
            { label: 'Products', href: '/products' },
            { label: 'Projects', href: '/projects' },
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
