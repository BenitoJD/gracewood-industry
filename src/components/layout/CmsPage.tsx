import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PageHero } from '@/components/layout/PageHero'
import { CtaBand } from '@/components/sections/CtaBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { RichText } from '@/components/seo/RichText'
import { ButtonLink } from '@/components/ui/Button'
import { Container, Section } from '@/components/ui/Section'
import { getPageBySlug } from '@/lib/data'
import { breadcrumbSchema } from '@/lib/seo'

/** Renders a long-form CMS page (About, Privacy Policy, Terms) in a clean editorial layout. */
export async function CmsPage({ slug, legal = false }: { slug: string; legal?: boolean }) {
  const page = await getPageBySlug(slug)
  if (!page) notFound()
  const crumbs = [{ name: page.title, path: `/${page.slug}` }]

  return (
    <>
      <JsonLd
        id="page-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, ...crumbs]),
          { '@type': legal ? 'WebPage' : 'AboutPage', name: page.title, url: `${process.env.NEXT_PUBLIC_SITE_URL || ''}/${page.slug}` },
        ]}
      />
      <PageHero eyebrow={page.eyebrow || undefined} title={page.heroHeading || page.title} description={page.heroSubheading || undefined} crumbs={crumbs} />
      <Section tone="canvas">
        <Container className={legal ? 'max-w-3xl' : 'grid gap-12 lg:grid-cols-[minmax(0,1fr)_300px]'}>
          <div className="min-w-0 max-w-[68ch]">
            {page.seo?.noIndex ? null : null}
            <RichText data={page.content} />
          </div>
          {!legal ? (
            <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
              <div className="rounded-card border border-[#e2e2e2] bg-[#f8f0e7] p-6">
                <p className="eyebrow mb-2">Free estimate</p>
                <h2 className="font-display text-xl text-ink">Know your budget in under a minute</h2>
                <p className="mt-2 text-sm text-body">Pick a package, home size and city — see an indicative price with EMI instantly.</p>
                <ButtonLink href="/estimate" variant="primary" size="md" className="mt-4 w-full">
                  Start estimate <ArrowRight className="size-4" aria-hidden="true" />
                </ButtonLink>
              </div>
              <div className="rounded-card border border-line bg-card p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Explore</p>
                <ul className="mt-3 space-y-2 text-sm">
                  {[
                    { label: 'Package offers', href: '/offers' },
                    { label: 'Our factory & quality', href: '/factory' },
                    { label: 'Completed projects', href: '/projects' },
                    { label: 'Services', href: '/services' },
                    { label: 'Contact us', href: '/contact' },
                  ].map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="text-evergreen link-underline">{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          ) : null}
        </Container>
      </Section>
      {!legal ? <CtaBand eyebrow="Let’s talk" title="Have a floor plan or an idea? We’d love to hear it." /> : null}
    </>
  )
}
