import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CtaBand } from '@/components/sections/CtaBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { sourceLabelFor, TestimonialCard, type TestimonialView } from '@/components/testimonials/TestimonialCard'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Section'
import { getTestimonialBySlug, getTestimonials, one } from '@/lib/data'
import { breadcrumbSchema } from '@/lib/seo'
import type { Testimonial } from '@/lib/types'
import { buildLocalizedMetadata } from '@/i18n/server'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const t = await getTestimonialBySlug(slug)
  if (!t) return {}
  const snippet = t.quote.length > 120 ? `${t.quote.slice(0, 117)}…` : t.quote
  return buildLocalizedMetadata({
    title: t.seo?.title || `${t.authorName}: Trade Partner Review${t.city ? `, ${t.city}` : ''}`,
    description: t.seo?.description || snippet,
    path: `/testimonials/${t.slug}`,
    image: t.seo?.image || t.photo,
    type: 'article',
    noIndex: t.seo?.noIndex,
  })
}

function toView(t: Testimonial): TestimonialView {
  return {
    id: t.id,
    slug: t.slug,
    authorName: t.authorName,
    quote: t.quote,
    rating: t.rating || 5,
    city: t.city,
    homeType: t.homeType,
    sourceLabel: sourceLabelFor(t.source),
    sourceUrl: t.sourceUrl,
    photo: one(t.photo),
    verified: t.verified,
  }
}

export default async function TestimonialDetailPage({ params }: Props) {
  const { slug } = await params
  const t = await getTestimonialBySlug(slug)
  if (!t) notFound()

  const allTestimonials = await getTestimonials()
  const moreTestimonials = allTestimonials.filter((item) => item.id !== t.id && item.slug !== t.slug).slice(0, 2)

  const crumbs = [
    { name: 'Testimonials', path: '/testimonials' },
    { name: t.authorName, path: `/testimonials/${t.slug}` },
  ]
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '')

  return (
    <>
      <JsonLd
        id="testimonial-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, ...crumbs]),
          {
            '@type': 'WebPage',
            name: `${t.authorName}: Trade Partner Review`,
            url: `${siteUrl}/testimonials/${t.slug}`,
            ...(t.verified ? { about: { '@id': `${siteUrl}/#organization` } } : {}),
          },
        ]}
      />

      {/* D'LIFE noBanner detail template: grey wrapper (40px desktop offset), white header, centred heading, single wide card */}
      <div className="bg-[#f7f2e9] min-[992px]:mt-10">
        <section className="pb-[45px] pt-[35px] min-[992px]:pb-[70px] min-[992px]:pt-[65px]">
          <Container>
            <h1 className="mb-[18px] text-center text-[22px] font-medium leading-[28px] text-black min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:mb-[55px] min-[992px]:text-[34px] min-[992px]:font-light min-[992px]:leading-[38px]">
              TRADE PARTNER <span className="min-[992px]:font-medium">TESTIMONIALS</span>
            </h1>

            <TestimonialCard t={toView(t)} detail />
          </Container>
        </section>

        {moreTestimonials.length ? (
          <section className="pb-[55px] min-[992px]:pb-[90px]" aria-labelledby="more-feedback-heading">
            <Container>
              <h2
                id="more-feedback-heading"
                className="mb-6 text-center font-display text-[22px] font-bold leading-[28px] text-black min-[576px]:mb-8 min-[576px]:text-[26px] min-[576px]:leading-[32px] min-[992px]:mb-10 min-[992px]:text-[30px] min-[992px]:font-normal min-[992px]:leading-[36px]"
              >
                More trade partner feedback
              </h2>
              <div
                className={
                  moreTestimonials.length === 1
                    ? 'mx-auto grid max-w-[760px] grid-cols-1'
                    : 'grid grid-cols-1 gap-3 min-[1200px]:grid-cols-2 min-[1200px]:gap-4'
                }
              >
                {moreTestimonials.map((item) => (
                  <TestimonialCard key={item.id} t={toView(item)} />
                ))}
              </div>
              <div className="mt-7 flex justify-center min-[992px]:mt-9">
                <ButtonLink href="/testimonials" variant="outline" size="md">
                  View all trade partner feedback
                </ButtonLink>
              </div>
            </Container>
          </section>
        ) : null}
      </div>

      <CtaBand
        eyebrow="Have a cut list ready?"
        title="Have a cut list or DXF? Send it across and we’ll get it machined."
      />
    </>
  )
}
