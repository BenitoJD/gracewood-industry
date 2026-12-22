import type { Metadata } from 'next'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { sourceLabelFor, type TestimonialView } from '@/components/testimonials/TestimonialCard'
import { TestimonialsListing } from '@/components/testimonials/TestimonialsListing'
import { VideoTestimonials, type VideoShowcaseItem } from '@/components/testimonials/VideoTestimonials'
import { Container, LineHeading } from '@/components/ui/Section'
import { getGalleryAlbums, getSiteSettings, getTestimonials, getVideos, one } from '@/lib/data'
import { normalizeMediaUrl, waLink } from '@/lib/format'
import { breadcrumbSchema } from '@/lib/seo'
import { youtubeId, youtubeThumb } from '@/lib/video'
import { buildLocalizedMetadata } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  return buildLocalizedMetadata({
    title: 'Trade Partner Testimonials & Feedback',
    description:
      'Read feedback from carpenters, kitchen and wardrobe studios, interior makers and contractors who send cut lists to Gracewood Industry for CNC job work.',
    path: '/testimonials',
  })
}

export default async function TestimonialsPage() {
  const [testimonials, videos, albums, site] = await Promise.all([
    getTestimonials(),
    getVideos(),
    getGalleryAlbums(),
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
    if ((v.source ?? 'youtube') === 'mp4' && v.videoUrl) {
      videoItems.push({
        id: v.id,
        title: v.title,
        description: v.description,
        source: 'mp4',
        videoUrl: normalizeMediaUrl(v.videoUrl) || v.videoUrl,
        posterUrl: normalizeMediaUrl(v.posterUrl) || v.posterUrl || null,
        orientation: v.orientation === 'portrait' ? 'portrait' : 'landscape',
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
      orientation: 'landscape',
      duration: v.duration || null,
    })
  }

  const factoryAlbum = albums.find((a) => a.albumType === 'factory') ?? albums[0]
  const banner = site.heroImage || one(factoryAlbum?.cover) || one(factoryAlbum?.images?.[0]?.image)

  return (
    <>
      <JsonLd
        id="testimonials-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Testimonials', path: '/testimonials' }]),
          { '@type': 'CollectionPage', name: 'Gracewood Industry Trade Partner Feedback' },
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
            <span className="border-b-2 border-white">Trusted by Trade Partners</span>{' '}
            <em>Across Nagercoil, Kanyakumari &amp; Tirunelveli</em>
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
              Trade Partner <span className="font-medium">Testimonials</span>
            </span>
          </LineHeading>
        </div>

        <Container>
          <TestimonialsListing
            testimonials={list}
            feedbackHref={waLink(
              site.whatsappNumber,
              "Hi Gracewood Industry, I'm a trade partner and would like to share feedback about a job-work batch.",
            )}
          />
        </Container>
      </section>
    </>
  )
}

export const dynamic = 'force-dynamic'
