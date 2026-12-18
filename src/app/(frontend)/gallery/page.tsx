import type { Metadata } from 'next'
import { GalleryGrid, type GalleryImage } from '@/components/gallery/GalleryGrid'
import { PageHero } from '@/components/layout/PageHero'
import { CtaBand } from '@/components/sections/CtaBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { Container, Section } from '@/components/ui/Section'
import { getGalleryAlbums, mediaUrl, one } from '@/lib/data'
import { breadcrumbSchema, buildMetadata, gallerySchema } from '@/lib/seo'


export async function generateMetadata(): Promise<Metadata> {
  const albums = await getGalleryAlbums()
  return buildMetadata({
    title: 'Gallery: Interiors, Kitchens, Wardrobes & Factory',
    description:
      'Browse photos of Gracewood Industry interiors, modular kitchens, wardrobes, living rooms and our CNC factory in Nagercoil. Filter by room, style and city.',
    path: '/gallery',
    image: albums[0]?.cover,
  })
}

type Props = { searchParams: Promise<{ room?: string; style?: string; city?: string }> }

export default async function GalleryPage({ searchParams }: Props) {
  const sp = await searchParams
  const albums = await getGalleryAlbums()
  const images: GalleryImage[] = []
  albums.forEach((album) => {
    ;(album.images || []).forEach((item) => {
      const m = one(item.image)
      const url = mediaUrl(item.image)
      if (!m || !url) return
      images.push({
        src: url,
        alt: m.alt || item.caption || album.title,
        caption: item.caption,
        room: item.room,
        style: item.style,
        city: item.city,
        album: album.title,
      })
    })
  })

  return (
    <>
      <JsonLd
        id="gallery-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Gallery', path: '/gallery' }]),
          gallerySchema(albums, `${process.env.NEXT_PUBLIC_SITE_URL || ''}/gallery`),
        ]}
      />
      <PageHero
        eyebrow="Gallery"
        title={
          <>
            Real homes. <em className="font-light italic text-brass-light">Real factory floors.</em>
          </>
        }
        description="Photos from homes we have delivered and from the machines that build them. Filter by room, style or city to find ideas for your own space."
        crumbs={[{ name: 'Gallery', path: '/gallery' }]}
      />

      <Section tone="canvas">
        <Container>
          {images.length ? (
            <GalleryGrid images={images} initial={{ room: sp.room, style: sp.style, city: sp.city }} />
          ) : (
            <div className="rounded-card border border-dashed border-line bg-card p-10 text-center">
              <p className="font-display text-2xl text-ink">Photos coming soon</p>
              <p className="mt-2 text-body">We’re uploading our latest project photos. Meanwhile, see our completed projects for full case studies.</p>
            </div>
          )}
        </Container>
      </Section>

      <CtaBand eyebrow="See something you like?" title="Tell us which room caught your eye, and we’ll recreate the look for your home." defaultCity="" />
    </>
  )
}

export const dynamic = 'force-dynamic'
