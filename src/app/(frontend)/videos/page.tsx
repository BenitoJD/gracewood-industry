import { ArrowRight, MessageCircle, Play } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHero } from '@/components/layout/PageHero'
import { CtaBand } from '@/components/sections/CtaBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { ButtonLink } from '@/components/ui/Button'
import { Container, Section } from '@/components/ui/Section'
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
    title: 'Video Gallery — Home Tours, Package Walkthroughs & Factory Clips',
    description:
      'Watch Gracewood Industry videos: home interior walkthroughs, package previews, factory & CNC clips and client stories from Nagercoil and around Tamil Nadu.',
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

  const videoGraph = items.slice(0, 20).map((v) => ({
    '@type': 'VideoObject',
    name: v.title,
    description: v.description || `${v.title} — Gracewood Industry`,
    thumbnailUrl: absoluteUrl(v.posterUrl),
    uploadDate: new Date().toISOString().slice(0, 10),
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
        eyebrow="Video gallery"
        title={
          <>
            See the homes, the factory <em className="font-light italic text-brass-light">and the craft in motion.</em>
          </>
        }
        description="Walkthroughs of our packages and finished homes, clips from our Nagercoil factory and honest words from clients — all in one place."
        crumbs={[{ name: 'Video gallery', path: '/videos' }]}
      />

      <Section tone="canvas">
        <Container>
          {items.length ? (
            <VideoGallery videos={items} categoryLabels={categoryLabels} instagramUrl={instagramUrl} />
          ) : (
            <div className="mx-auto max-w-2xl rounded-panel border border-dashed border-line bg-card p-8 text-center md:p-12">
              <span className="mx-auto grid size-16 place-items-center rounded-full bg-brass/15 text-brass-dark">
                <Play className="ml-1 size-7 fill-current" aria-hidden="true" />
              </span>
              <h2 className="mt-5 font-display text-3xl text-ink">Our video gallery is being filmed</h2>
              <p className="mx-auto mt-3 max-w-lg text-body">
                We’re uploading package walkthroughs, project tours and factory clips. In the meantime, explore our completed homes or ask us for a video tour on WhatsApp.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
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
              <p className="mt-6 text-xs text-muted">
                Team member? Add YouTube or MP4/Instagram reel links in the admin under <Link href="/admin/collections/videos" className="link-underline text-evergreen">Content → Videos</Link>.
              </p>
            </div>
          )}
        </Container>
      </Section>

      <CtaBand eyebrow="Liked what you saw?" title="Let’s make your home the next one on camera." />
    </>
  )
}
