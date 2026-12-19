import { MessageCircle } from 'lucide-react'
import type { Metadata } from 'next'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { sourceLabelFor, type TestimonialView } from '@/components/testimonials/TestimonialCard'
import { TestimonialsListing } from '@/components/testimonials/TestimonialsListing'
import { VideoTestimonials, type VideoShowcaseItem } from '@/components/testimonials/VideoTestimonials'
import { Container, LineHeading } from '@/components/ui/Section'
import { getPackages, getSiteSettings, getTestimonials, getVideos, one } from '@/lib/data'
import { normalizeMediaUrl, waLink } from '@/lib/format'
import { breadcrumbSchema, buildMetadata } from '@/lib/seo'
import { youtubeId, youtubeThumb } from '@/lib/video'

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: 'Client Reviews & Testimonials',
    description: 'Read client feedback shared with Gracewood Industry across Nagercoil, Kanyakumari and Tirunelveli.',
    path: '/testimonials',
  })
}

export default async function TestimonialsPage() {
  const [testimonials, videos, packages, site] = await Promise.all([
    getTestimonials(),
    getVideos(),
    getPackages(),
    getSiteSettings(),
  ])

  const list: TestimonialView[] = testimonials.map((t) => ({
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
  }))

  const videoItems: VideoShowcaseItem[] = []
  for (const v of videos) {
    if (v.orientation === 'portrait') continue
    if ((v.source ?? 'youtube') === 'mp4' && v.videoUrl) {
      videoItems.push({
        id: v.id,
        title: v.title,
        description: v.description,
        source: 'mp4',
        videoUrl: normalizeMediaUrl(v.videoUrl) || v.videoUrl,
        posterUrl: normalizeMediaUrl(v.posterUrl) || v.posterUrl || null,
        duration: v.duration || null,
      })
      continue
    }
    const yt = youtubeId(v.youtubeUrl)
    if (!yt) continue
    videoItems.push({
      id: v.id,
      title: v.title,
      description: v.description,
      source: 'youtube',
      youtubeId: yt,
      posterUrl: youtubeThumb(yt),
      duration: v.duration || null,
    })
  }

  const bannerPkg = packages.find((p) => p.slug === 'signature-luxe') ?? packages[0]
  const banner = one(bannerPkg?.heroImage)

  return (
    <>
      <JsonLd
        id="testimonials-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Testimonials', path: '/testimonials' }]),
          { '@type': 'CollectionPage', name: 'Gracewood Industry Client Reviews' },
        ]}
      />

      <PageHero
        eyebrow="Testimonials"
        showBreadcrumbs={false}
        showEyebrow={false}
        showDescription={false}
        image={banner}
        title={
          <>
            <span className="border-b-2 border-white">Trusted in Homes Across</span>{' '}
            <em>Kanyakumari &amp; Tirunelveli</em>
          </>
        }
      />

      {videoItems.length ? <VideoTestimonials videos={videoItems} /> : null}

      <section
        className={
          videoItems.length
            ? 'bg-white pb-[30px] pt-0 min-[576px]:pb-[55px] min-[992px]:pb-20 min-[1441px]:pb-[105px]'
            : 'bg-white pb-[30px] pt-11 min-[576px]:pb-[55px] min-[992px]:pb-20 min-[992px]:pt-[60px] min-[1441px]:pb-[105px]'
        }
      >
        {/* Full-bleed hairline heading */}
        <div className="px-3">
          <LineHeading as="h2" className="mb-4! min-[992px]:mb-10!">
            <span className="font-medium min-[576px]:font-normal min-[992px]:font-light">
              Customer <span className="font-medium">Testimonials</span>
            </span>
          </LineHeading>
        </div>

        <Container>
          <TestimonialsListing testimonials={list} />

          <div className="mt-9 flex flex-col items-center justify-center gap-2 text-center text-[14px] text-[#818285] min-[576px]:flex-row min-[576px]:gap-3">
            <span>Client feedback shared with the Gracewood team.</span>
            <a
              href={waLink(
                site.whatsappNumber,
                "Hi Gracewood Industry, I'm an existing client and would like to share my feedback about my project.",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-[#814882] transition-colors duration-300 hover:text-[#fcc524]"
            >
              <MessageCircle className="size-4" aria-hidden="true" /> Share your experience on WhatsApp
            </a>
          </div>
        </Container>
      </section>
    </>
  )
}

export const dynamic = 'force-dynamic'
