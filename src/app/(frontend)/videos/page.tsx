import { ArrowRight, MessageCircle, Play } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { ButtonLink } from '@/components/ui/Button'
import { Container, LineHeading, Section } from '@/components/ui/Section'
import { VideoGallery, type VideoItem } from '@/components/videos/VideoGallery'
import { normalizeMediaUrl } from '@/lib/format'
import { getSiteSettings, getVideos, one } from '@/lib/data'
import { breadcrumbSchema, buildMetadata, SITE_URL } from '@/lib/seo'
import { youtubeId, youtubeThumb } from '@/lib/video'

function isoDuration(duration?: string | null): string | undefined {
  if (!duration) return undefined
  const parts = duration.split(':').map((p) => Number(p))
  if (parts.some((n) => !Number.isFinite(n))) return undefined
  if (parts.length === 2) return `PT${parts[0]}M${parts[1]}S`
  if (parts.length === 3) return `PT${parts[0]}H${parts[1]}M${parts[2]}S`
  return `PT${parts[0]}S`
}

function absoluteUrl(url?: string | null): string | undefined {
  if (!url) return undefined
  return /^https?:\/\//.test(url) ? url : `${SITE_URL}${url.startsWith('/') ? '' : '/'}${url}`
}

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: 'Video Gallery: Factory Reels & CNC Clips',
    description:
      'Watch Gracewood Industry factory reels and CNC workshop clips from our own production floor in Nagercoil, Tamil Nadu.',
    path: '/videos',
  })
}

export default async function VideosPage() {
  const [videos, site] = await Promise.all([getVideos(), getSiteSettings()])

  const items: VideoItem[] = []
  for (const v of videos) {
    const projectSlug = one(v.project)?.slug
    const packageSlug = one(v.packageRef)?.slug
    if ((v.source ?? 'youtube') === 'mp4' && v.videoUrl) {
      items.push({
        id: v.id,
        title: v.title,
        description: v.description,
        category: v.category,
        source: 'mp4',
        videoUrl: normalizeMediaUrl(v.videoUrl) || v.videoUrl,
        posterUrl: normalizeMediaUrl(v.posterUrl) || v.posterUrl || null,
        instagramUrl: v.instagramUrl || null,
        orientation: v.orientation === 'portrait' ? 'portrait' : 'landscape',
        duration: v.duration || null,
        projectSlug,
        packageSlug,
      })
      continue
    }
    const yt = youtubeId(v.youtubeUrl)
    if (!yt) continue
    items.push({
      id: v.id,
      title: v.title,
      description: v.description,
      category: v.category,
      source: 'youtube',
      youtubeId: yt,
      posterUrl: youtubeThumb(yt),
      orientation: 'landscape',
      duration: v.duration || null,
      projectSlug,
      packageSlug,
    })
  }
  const instagramUrl = site.instagram || 'https://www.instagram.com/gracewood_industry/'

  const categoryLabels: Record<string, string> = {
    walkthrough: 'Package walkthroughs',
    'project-tour': 'Project tours',
    factory: 'Factory & process',
    testimonial: 'Client stories',
    tips: 'Tips & ideas',
  }

  const uploadDates = new Map(
    videos.map((v) => [v.id, ((v as unknown as { updatedAt?: string }).updatedAt || new Date().toISOString()).slice(0, 10)]),
  )
  const videoGraph = items.slice(0, 20).map((v) => ({
    '@type': 'VideoObject',
    name: v.title,
    description: v.description || `${v.title}: Gracewood Industry`,
    thumbnailUrl: absoluteUrl(v.posterUrl),
    uploadDate: uploadDates.get(v.id) || new Date().toISOString().slice(0, 10),
    ...(v.source === 'youtube' && v.youtubeId
      ? { embedUrl: `https://www.youtube-nocookie.com/embed/${v.youtubeId}` }
      : { contentUrl: absoluteUrl(v.videoUrl), duration: isoDuration(v.duration) }),
    publisher: { '@id': `${SITE_URL}/#organization` },
  }))

  return (
    <>
      <JsonLd
        id="videos-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Video gallery', path: '/videos' }]),
          ...videoGraph,
        ]}
      />
      <PageHero
        ratio="videos"
        titleTag="div"
        title={
          <>
            <span className="border-b-2 border-white">Homes. Factory. Craft.</span>{' '}
            <em>See It All in Motion</em>
          </>
        }
      />

      <Section
        tone="canvas"
        className="pb-[50px] pt-[25px] min-[576px]:pb-[75px] min-[576px]:pt-[35px] min-[992px]:pb-[90px] min-[992px]:pt-[55px] min-[1441px]:pb-[115px] min-[1441px]:pt-[75px]"
      >
        <Container>
          <LineHeading
            as="h1"
            className="relative left-1/2 mb-[35px] w-screen -translate-x-1/2 min-[576px]:mb-[42px] min-[992px]:mb-[52px] min-[1200px]:mb-[60px]"
          >
            VIDEO GALLERY
          </LineHeading>
          {items.length ? (
            <VideoGallery
              videos={items}
              categoryLabels={categoryLabels}
              instagramUrl={instagramUrl}
              youtubeUrl={site.youtube || null}
            />
          ) : (
            <div className="mx-auto max-w-2xl rounded-panel border border-dashed border-line bg-card p-8 text-center md:p-12">
              <span className="mx-auto grid size-16 place-items-center rounded-full bg-[#f5eaf5] text-[#814882]">
                <Play className="ml-1 size-7 fill-current" aria-hidden="true" />
              </span>
              <h2 className="mt-5 font-display text-3xl text-ink">Our video gallery is being filmed</h2>
              <p className="mx-auto mt-3 max-w-lg text-body">
                We’re uploading fresh factory reels and workshop clips from our Nagercoil production floor. In the meantime, explore our completed homes or ask us for a video walkthrough on WhatsApp.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 min-[576px]:flex-row">
                <ButtonLink href="/projects" variant="primary" size="lg">
                  Explore projects <ArrowRight className="size-4" aria-hidden="true" />
                </ButtonLink>
                <ButtonLink href="/gallery" variant="outline" size="lg">
                  View gallery
                </ButtonLink>
                <ButtonLink
                  href={`https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent('Hi Gracewood Industry, could you share a video tour of your work?')}`}
                  variant="whatsapp"
                  size="lg"
                  external
                >
                  <MessageCircle className="size-4" aria-hidden="true" /> Ask for a video tour
                </ButtonLink>
              </div>
            </div>
          )}
        </Container>
      </Section>
    </>
  )
}
