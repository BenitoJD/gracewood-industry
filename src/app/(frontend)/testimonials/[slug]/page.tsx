import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/seo/JsonLd'
import { sourceLabelFor, TestimonialCard, type TestimonialView } from '@/components/testimonials/TestimonialCard'
import { Container } from '@/components/ui/Section'
import { getTestimonialBySlug, one } from '@/lib/data'
import { breadcrumbSchema, buildMetadata } from '@/lib/seo'
import type { Testimonial } from '@/lib/types'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const t = await getTestimonialBySlug(slug)
  if (!t) return {}
  const snippet = t.quote.length > 120 ? `${t.quote.slice(0, 117)}…` : t.quote
  return buildMetadata({
    title: t.seo?.title || `${t.authorName}: Client Review${t.city ? `, ${t.city}` : ''}`,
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
            name: `${t.authorName}: Client Review`,
            url: `${siteUrl}/testimonials/${t.slug}`,
            ...(t.verified ? { about: { '@id': `${siteUrl}/#organization` } } : {}),
          },
        ]}
      />

      {/* D'LIFE noBanner detail template: grey wrapper (40px desktop offset), white header, centred heading, single wide card */}
      <div className="bg-[#f8f8f8] min-[992px]:mt-10">
        <section className="pb-[55px] pt-[35px] min-[992px]:pb-[130px] min-[992px]:pt-[65px]">
          <Container>
            <h1 className="mb-[18px] text-center text-[22px] font-medium leading-[28px] text-black min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:mb-[55px] min-[992px]:text-[34px] min-[992px]:font-light min-[992px]:leading-[38px]">
              CUSTOMER <span className="min-[992px]:font-medium">TESTIMONIALS</span>
            </h1>

            <TestimonialCard t={toView(t)} detail />
          </Container>
        </section>
      </div>
    </>
  )
}
