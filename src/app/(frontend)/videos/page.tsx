import { ArrowRight, ClipboardList, Factory, Images, MessageCircle, Play } from 'lucide-react'
import type { Metadata } from 'next'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { ButtonLink } from '@/components/ui/Button'
import { Container, LineHeading, Section } from '@/components/ui/Section'
import { VideoGallery, type VideoItem } from '@/components/videos/VideoGallery'
import { normalizeMediaUrl } from '@/lib/format'
import { getGalleryAlbums, getSiteSettings, getShowrooms, getVideos, one } from '@/lib/data'
import { breadcrumbSchema, SITE_URL } from '@/lib/seo'
import type { Media } from '@/lib/types'
import { youtubeId, youtubeThumb } from '@/lib/video'
import { buildLocalizedMetadata } from '@/i18n/server'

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
  return buildLocalizedMetadata({
    title: 'Video Gallery: Inside Our CNC, Boring & Edge-Banding Floor',
    description:
      'Watch real reels from Gracewood Industry in Chettikulam, Nagercoil: CNC cutting, precision boring, automatic edge banding, custom panel batches and Onam 2026 at the workshop.',
    path: '/videos',
  })
}

export default async function VideosPage() {
  const [videos, site, showrooms, albums] = await Promise.all([
    getVideos(),
    getSiteSettings(),
    getShowrooms(),
    getGalleryAlbums(),
  ])
  const showroom = showrooms[0] || null
  const factoryVisitHref = showroom ? `/showrooms/${showroom.slug}#visit` : '/contact'

  // Hero art: the factory album's CNC nesting machine, so the banner shows a real machine on our floor.
  const factoryItems = albums.filter((a) => a.albumType === 'factory').flatMap((a) => a.images || [])
  const factoryImages = factoryItems
    .map((item) => one(item.image))
    .filter((media): media is Media => Boolean(media))
  const nestingImage =
    one(factoryItems.find((item) => /cnc nesting/i.test(item.caption || ''))?.image) ??
    factoryImages[1] ??
    factoryImages[0] ??
    null

  const items: VideoItem[] = []
  for (const v of videos) {
    const projectSlug = one(v.project)?.slug
    const packageSlug = one(v.packageRef)?.slug
    if ((v.source ?? 'youtube') === 'mp4' && v.videoUrl) {
      const instagramUrl = v.instagramUrl || null
      items.push({
        id: v.id,
        title: v.title,
        description: v.description,
        category: v.category,
        source: 'mp4',
        videoUrl: normalizeMediaUrl(v.videoUrl) || v.videoUrl,
        posterUrl: normalizeMediaUrl(v.posterUrl) || v.posterUrl || null,
        instagramUrl,
        orientation: v.orientation === 'portrait' ? 'portrait' : 'landscape',
        duration: v.duration || null,
        credit: instagramUrl ? 'Gracewood Industry original reel' : null,
        creditKind: instagramUrl ? 'own' : null,
        sourceUrl: instagramUrl,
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
    walkthrough: 'Machine walkthrough',
    'project-tour': 'Job-work batch tours',
    factory: 'Factory & machines',
    testimonial: 'Trade partner stories',
    tips: 'Trade tips & guides',
  }

  const uploadDates = new Map(
    videos.map((v) => [v.id, ((v as unknown as { updatedAt?: string }).updatedAt || new Date().toISOString()).slice(0, 10)]),
  )
  const videoGraph = items.slice(0, 20).map((v) => ({
    '@type': 'VideoObject',
    '@id': `${SITE_URL}/videos#video-${v.id}`,
    name: v.title,
    description: v.description || `${v.title}: CNC job work at Gracewood Industry`,
    thumbnailUrl: absoluteUrl(v.posterUrl),
    uploadDate: uploadDates.get(v.id) || new Date().toISOString().slice(0, 10),
    url: `${SITE_URL}/videos`,
    ...(v.source === 'youtube' && v.youtubeId
      ? { embedUrl: `https://www.youtube-nocookie.com/embed/${v.youtubeId}` }
      : { contentUrl: absoluteUrl(v.videoUrl), duration: isoDuration(v.duration) }),
    ...(v.credit ? { creditText: v.credit } : {}),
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
        image={nestingImage}
        titleTag="div"
        title={
          <>
            <span className="border-b-2 border-white">Machines. Panels. Job Work.</span>{' '}
            <em>See the Shop in Motion</em>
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
            className="relative left-[calc(50%_+_var(--rail-safe)_/_2)] mb-[18px] w-screen -translate-x-1/2 min-[576px]:mb-[22px] min-[992px]:mb-[26px] min-[1200px]:mb-[30px]"
          >
            VIDEO GALLERY
          </LineHeading>
          <p className="mx-auto mb-[30px] max-w-3xl text-center text-[15px] leading-[24px] text-body min-[576px]:mb-[36px] min-[576px]:text-[16px] min-[576px]:leading-[26px] min-[992px]:mb-[44px] min-[1200px]:mb-[50px]">
            Real reels filmed on our Chettikulam job-work floor: CNC cutting and nesting, precision boring,
            automatic edge banding, custom panel batches and Onam 2026 with the team. Every clip has sound on.
          </p>
          {items.length ? (
            <>
              <VideoGallery
                videos={items}
                categoryLabels={categoryLabels}
                instagramUrl={instagramUrl}
                youtubeUrl={site.youtube || null}
              />
              <div className="mx-auto mt-12 max-w-5xl border-y border-line bg-sand min-[576px]:mt-16 min-[992px]:mt-20">
                <div className="grid divide-y divide-line min-[992px]:grid-cols-3 min-[992px]:divide-x min-[992px]:divide-y-0">
                  {[
                    {
                      href: '/contact',
                      icon: ClipboardList,
                      title: 'Send your cut list',
                      copy: 'Share a cut list, DXF or drawings for a written quote.',
                    },
                    {
                      href: factoryVisitHref,
                      icon: Factory,
                      title: 'Book a factory visit',
                      copy: 'See the machines in Chettikulam, Nagercoil, by appointment.',
                    },
                    {
                      href: '/gallery',
                      icon: Images,
                      title: 'View machined gallery',
                      copy: 'Browse nested panels, pressed shutters and job-work batches.',
                    },
                  ].map(({ href, icon: Icon, title, copy }) => (
                    <Link
                      key={title}
                      href={href}
                      className="group flex items-start gap-3 px-5 py-4 transition-colors duration-300 hover:bg-[#efe6d8] min-[992px]:px-6 min-[992px]:py-5"
                    >
                      <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-[#5a3522] text-white transition-colors duration-300 group-hover:bg-[#7a5235]">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5 font-display text-[16px] font-medium leading-snug text-ink transition-colors duration-300 group-hover:text-evergreen">
                          {title}
                          <ArrowRight
                            className="size-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </span>
                        <span className="mt-1 block text-[13.5px] leading-[20px] text-body">{copy}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="mx-auto max-w-2xl rounded-panel border border-dashed border-line bg-card p-8 text-center md:p-12">
              <span className="mx-auto grid size-16 place-items-center rounded-full bg-[#efe6d8] text-[#5a3522]">
                <Play className="ml-1 size-7 fill-current" aria-hidden="true" />
              </span>
              <h2 className="mt-5 font-display text-3xl text-ink">See the shop floor in motion</h2>
              <p className="mx-auto mt-3 max-w-lg text-body">
                Browse our job-work case studies and machined gallery, or message us on WhatsApp for a recent shop-floor
                clip from our Nagercoil job-work floor.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 min-[576px]:flex-row">
                <ButtonLink href="/projects" variant="primary" size="lg">
                  View job-work case studies <ArrowRight className="size-4" aria-hidden="true" />
                </ButtonLink>
                <ButtonLink href="/gallery" variant="outline" size="lg">
                  View machined gallery
                </ButtonLink>
                <ButtonLink
                  href={`https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent('Hi Gracewood Industry, could you share a video of your machines at work?')}`}
                  variant="whatsapp"
                  size="lg"
                  external
                >
                  <MessageCircle className="size-4" aria-hidden="true" /> Ask for a shop-floor clip
                </ButtonLink>
              </div>
            </div>
          )}
        </Container>
      </Section>
    </>
  )
}
