import { ArrowRight, MessageCircle, Play } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHero } from '@/components/layout/PageHero'
import { CtaBand } from '@/components/sections/CtaBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { ButtonLink } from '@/components/ui/Button'
import { Container, Section } from '@/components/ui/Section'
import { VideoGallery, type VideoItem } from '@/components/videos/VideoGallery'
import { getSiteSettings, getVideos, one } from '@/lib/data'
import { breadcrumbSchema, buildMetadata, SITE_URL } from '@/lib/seo'
import { youtubeId, youtubeThumb } from '@/lib/video'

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
    const yt = youtubeId(v.youtubeUrl)
    if (!yt) continue
    items.push({
      id: v.id,
      title: v.title,
      description: v.description,
      category: v.category,
      youtubeId: yt,
      projectSlug: one(v.project)?.slug,
      packageSlug: one(v.packageRef)?.slug,
    })
  }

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
    thumbnailUrl: youtubeThumb(v.youtubeId),
    uploadDate: new Date().toISOString().slice(0, 10),
    embedUrl: `https://www.youtube-nocookie.com/embed/${v.youtubeId}`,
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
            <VideoGallery videos={items} categoryLabels={categoryLabels} />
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
                Team member? Add YouTube links in the admin under <Link href="/admin/collections/videos" className="link-underline text-evergreen">Content → Videos</Link>.
              </p>
            </div>
          )}
        </Container>
      </Section>

      <CtaBand eyebrow="Liked what you saw?" title="Let’s make your home the next one on camera." />
    </>
  )
}
