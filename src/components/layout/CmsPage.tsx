import { ArrowRight } from 'lucide-react'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { notFound } from 'next/navigation'
import { PageHero } from '@/components/layout/PageHero'
import { LegalBanner } from '@/components/legal/LegalBanner'
import { LegalProse } from '@/components/legal/LegalProse'
import { CtaBand } from '@/components/sections/CtaBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { RichText } from '@/components/seo/RichText'
import { ButtonLink } from '@/components/ui/Button'
import { Container, Section } from '@/components/ui/Section'
import { getPageBySlug } from '@/lib/data'
import { breadcrumbSchema } from '@/lib/seo'

/**
 * D'LIFE-like legal typography:
 * 16/26px black justified paragraphs (15/22 mobile), 35px paragraph rhythm (25 mobile),
 * uniform 24px/500 black headings with 10/22px padding, un-underlined purple links.
 */
const LEGAL_PROSE = [
  'max-w-none',
  'text-black! text-[15px]! leading-[22px]! min-[576px]:text-[16px]! min-[576px]:leading-[26px]!',
  '[&>*+*]:mt-0!',
  '[&_p]:mb-[25px]! [&_p]:text-justify! [&_p]:text-[15px]! [&_p]:leading-[22px]! [&_p]:text-black!',
  'min-[576px]:[&_p]:mb-[35px]! min-[576px]:[&_p]:text-[16px]! min-[576px]:[&_p]:leading-[26px]!',
  '[&_h2]:m-0! [&_h2]:p-[10px_0_15px]! [&_h2]:text-[24px]! [&_h2]:font-medium! [&_h2]:leading-[1.2]! [&_h2]:normal-case! [&_h2]:text-black!',
  '[&_h3]:m-0! [&_h3]:p-[10px_0_15px]! [&_h3]:text-[24px]! [&_h3]:font-medium! [&_h3]:leading-[1.2]! [&_h3]:normal-case! [&_h3]:text-black!',
  '[&_h4]:m-0! [&_h4]:p-[10px_0_15px]! [&_h4]:text-[24px]! [&_h4]:font-medium! [&_h4]:leading-[1.2]! [&_h4]:normal-case! [&_h4]:text-black!',
  'min-[576px]:[&_h2]:p-[10px_0_22px]! min-[576px]:[&_h3]:p-[10px_0_22px]! min-[576px]:[&_h4]:p-[10px_0_22px]!',
  '[&_a]:text-[#5a3522]! [&_a]:font-normal! [&_a]:no-underline! [&_a]:transition-colors [&_a]:duration-[400ms] [&_a:hover]:text-[#d9a441]!',
  '[&_p_a]:text-[16px]! [&_p_a]:font-normal!',
  '[&_a.legal-standalone]:text-[24px]! [&_a.legal-standalone]:font-medium! [&_a.legal-standalone]:leading-[1.4]! [&_a.legal-standalone]:no-underline!',
  '[&_ul]:mb-[25px]! [&_ul]:list-disc! [&_ul]:pl-6! [&_ol]:mb-[25px]! [&_ol]:list-decimal! [&_ol]:pl-6!',
  '[&_li]:text-[15px]! [&_li]:leading-[22px]! [&_li]:text-black! [&_li+li]:mt-[6px]!',
  'min-[576px]:[&_li]:text-[16px]! min-[576px]:[&_li]:leading-[26px]! min-[576px]:[&_ul]:mb-[35px]! min-[576px]:[&_ol]:mb-[35px]!',
  '[&_strong]:font-semibold! [&_blockquote]:text-black!',
].join(' ')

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
      {legal ? (
        <>
          <LegalBanner title={page.title} kind={slug === 'terms' ? 'terms' : 'privacy'} />
          <section className="bg-white text-black">
            <Container>
              <div className="pb-[50px] pt-[35px] min-[576px]:pb-16 min-[576px]:pt-10 min-[992px]:pb-20 min-[992px]:pt-[46px] min-[1441px]:pb-[98px] min-[1441px]:pt-[52px]">
                {page.updatedAt ? (
                  <p className="m-0 mb-[25px] text-[14px] leading-[1.5] text-[#4a4038] min-[576px]:mb-[35px]">
                    Last updated:{' '}
                    {new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
                      new Date(page.updatedAt),
                    )}
                  </p>
                ) : null}
                <LegalProse data={page.content} className={LEGAL_PROSE} />
              </div>
            </Container>
          </section>
        </>
      ) : (
        <>
          <PageHero
            variant="default"
            eyebrow={page.eyebrow || undefined}
            title={page.heroHeading || page.title}
            description={page.heroSubheading || undefined}
            crumbs={crumbs}
            image={page.heroImage ?? undefined}
            showBreadcrumbs
            showEyebrow
            showDescription
          />
          <Section tone="canvas">
            <Container className="grid gap-12 min-[992px]:grid-cols-[minmax(0,1fr)_300px]">
              <div className="min-w-0 max-w-[68ch]">
                <RichText data={page.content} />
              </div>
              <aside className="space-y-5 min-[992px]:sticky min-[992px]:top-[76px] min-[992px]:self-start">
                <div className="rounded-card border border-[#e4d9cb] bg-[#f7f2e9] p-6">
                  <h2 className="font-display text-xl text-ink">Get an indicative job-work estimate</h2>
                  <p className="mt-2 text-sm text-body">Pick a package, sheet count and city: see an indicative machine-work price for your cut list.</p>
                  <ButtonLink href="/estimate" variant="primary" size="md" className="mt-4 w-full">
                    Start job-work estimate <ArrowRight className="size-4" aria-hidden="true" />
                  </ButtonLink>
                </div>
                <div className="rounded-card border border-line bg-card p-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Explore</p>
                  <ul className="mt-3 space-y-2 text-sm">
                    {[
                      { label: 'Price list', href: '/offers' },
                      { label: 'Our factory & quality', href: '/factory' },
                      { label: 'Job-work case studies', href: '/projects' },
                      { label: 'Machine processes', href: '/services' },
                      { label: 'Contact us', href: '/contact' },
                    ].map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} className="text-evergreen link-underline">{l.label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </aside>
            </Container>
          </Section>
          <CtaBand eyebrow="Let’s talk" title="Have a cut list or DXF? Send it across and we’ll get it machined." />
        </>
      )}
    </>
  )
}
