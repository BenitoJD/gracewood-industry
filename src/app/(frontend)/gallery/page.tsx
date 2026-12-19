import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { GalleryGrid, type GalleryImage } from '@/components/gallery/GalleryGrid'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { Container, LineHeading, Section } from '@/components/ui/Section'
import { getGalleryAlbums, getProjects, mediaUrl, one } from '@/lib/data'
import { breadcrumbSchema, buildMetadata, gallerySchema } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const albums = await getGalleryAlbums()
  return buildMetadata({
    title: 'Gallery: Interiors, Kitchens, Wardrobes & Factory',
    description:
      'Browse design visuals of Gracewood Industry interiors, modular kitchens, wardrobes, living rooms and our CNC factory in Nagercoil. Filter by room, style and city.',
    path: '/gallery',
    image: albums[0]?.cover,
  })
}

type Props = { searchParams: Promise<{ room?: string; style?: string; city?: string }> }

export default async function GalleryPage({ searchParams }: Props) {
  const sp = await searchParams
  const [albums, projects] = await Promise.all([getGalleryAlbums(), getProjects()])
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
  // Include completed-project photography so the gallery reflects real delivered homes too.
  projects.forEach((p) => {
    const shots = [p.heroImage, p.afterImage, ...(p.gallery || []).map((g) => g.image)]
    const seen = new Set<string>()
    shots.forEach((media, i) => {
      const m = one(media)
      const url = mediaUrl(media)
      if (!m || !url || seen.has(url)) return
      seen.add(url)
      images.push({
        src: url,
        alt: m.alt || `${p.title} interior ${i + 1}`,
        caption: [p.title, p.city].filter(Boolean).join(' · '),
        room: (p.gallery || [])[Math.max(0, i - 2)]?.room || null,
        style: p.style || null,
        city: p.city || null,
        album: `${p.title} project`,
      })
    })
  })

  const hubImages = [
    images[0]?.src || mediaUrl(projects[0]?.heroImage),
    images[1]?.src || mediaUrl(projects[1]?.heroImage) || images[0]?.src,
    images[2]?.src || mediaUrl(projects[2]?.heroImage) || images[0]?.src,
  ]

  const hubCards = [
    {
      href: '/videos',
      image: hubImages[0],
      titleTop: 'Video',
      titleBottom: 'Gallery',
      copy: 'If you are looking for clear answers and realistic inspiration for your interiors, the design process and how our clients feel about their homes, watch our home tours, package walkthroughs and factory stories straight from our Nagercoil floor.',
      play: true,
    },
    {
      href: '#interior-gallery',
      image: hubImages[1],
      titleTop: 'Interior',
      titleBottom: 'Gallery',
      copy: 'We have worked on a wide range of residential projects including compact apartments, family homes and independent villas. Browse kitchens, wardrobes and living rooms we have designed and built across Nagercoil and nearby districts.',
      play: false,
    },
    {
      href: '/projects',
      image: hubImages[2],
      titleTop: 'Project-wise',
      titleBottom: 'Gallery',
      copy: 'We have designed interiors for modern families to spacious independent homes. From the first consultation to a finished home, see each project story with its rooms, materials and final outcome, complete with the brief, timeline and design visuals from every delivered home.',
      play: false,
    },
  ]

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
        titleTag="div"
        title={
          <>
            <span className="border-b-2 border-white">Your Home. Our Designs</span>{' '}
            <em>Expertly Crafted Interiors by Professionals</em>
          </>
        }
      />

      <Section
        tone="canvas"
        className="pb-[35px] pt-[35px] min-[576px]:pb-[55px] min-[576px]:pt-[45px] min-[768px]:pb-[75px] min-[768px]:pt-[55px] min-[992px]:pb-[85px] min-[992px]:pt-[65px] min-[1441px]:pb-[95px] min-[1441px]:pt-[75px]"
      >
        <Container>
          {/* Hub cards — D'LIFE .ProjectSec */}
          <div className="mb-11 min-[576px]:mb-[60px] min-[992px]:mb-[75px] min-[1200px]:mb-[90px] min-[1441px]:mb-[110px]">
            <LineHeading
              as="h1"
              className="relative left-1/2 mb-[22px] w-screen -translate-x-1/2 min-[576px]:mb-8 min-[992px]:mb-[45px]"
            >
              DESIGN &amp; FACTORY GALLERY
            </LineHeading>
            <div className="grid gap-4 min-[768px]:grid-cols-2 min-[1200px]:grid-cols-3">
              {hubCards.map((card, index) => (
                <Link
                  key={card.titleTop}
                  href={card.href}
                  className="group flex h-full flex-col bg-white shadow-[0_3px_25px_rgba(0,0,0,0.1)]"
                >
                  <div className="relative aspect-[786/758] w-full overflow-hidden bg-sand">
                    {card.image ? (
                      <Image
                        src={card.image}
                        alt={`${card.titleTop} ${card.titleBottom}`}
                        fill
                        sizes="(min-width: 1200px) 33vw, (min-width: 768px) 50vw, 100vw"
                        className="object-cover transition-transform duration-[600ms] ease-out group-hover:scale-[1.08]"
                      />
                    ) : null}
                    {card.play ? (
                      <span className="absolute left-1/2 top-1/2 block size-[56px] -translate-x-1/2 -translate-y-1/2 min-[576px]:size-[72px] min-[992px]:size-[82px] min-[1441px]:size-[100px]">
                        <svg viewBox="0 0 120 120" className="size-full" aria-hidden="true" focusable="false">
                          <circle cx="60" cy="60" r="58" fill="none" stroke="#fff" strokeWidth="4" />
                          <path d="M37 26.5 L93.1 60 L37 93.6 Z" fill="#fff" />
                        </svg>
                      </span>
                    ) : null}
                  </div>
                  <div className="flex flex-1 flex-col px-[30px] pb-[40px] pt-[30px] text-center min-[992px]:pb-[42px] min-[992px]:pt-[35px]">
                    <h2 className="mb-[22px] text-[24px] font-normal uppercase leading-[29px] text-black min-[576px]:text-[26px] min-[576px]:leading-[31px] min-[992px]:text-[29px] min-[992px]:leading-[34px] min-[1200px]:text-[32px] min-[1200px]:leading-[38px] min-[1441px]:text-[35px] min-[1441px]:leading-[42px]">
                      {card.titleTop}
                      <br className="hidden min-[992px]:block" />{' '}
                      <span className="font-black">{card.titleBottom}</span>
                    </h2>
                    <p
                      className={`mb-[22px] text-[15px] leading-[22px] text-[#4c4c4c] text-justify min-[576px]:mb-[25px] min-[576px]:text-base min-[576px]:leading-[26px] min-[992px]:min-h-[130px] ${
                        index === 2 ? 'min-[992px]:min-h-[156px]' : ''
                      }`}
                    >
                      {card.copy}
                    </p>
                    <span className="btn-sweep mx-auto mt-auto inline-flex h-9 min-w-[60px] items-center justify-center rounded-[5px] bg-[#814882] px-[15px] text-[13px] font-normal text-white [--sweep-color:#996c9a] min-[576px]:h-[38px] min-[576px]:min-w-[79px] min-[576px]:rounded-[8px] min-[576px]:px-5 min-[576px]:text-[17px]">
                      View
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Interior gallery — D'LIFE .interiorGalSec */}
          <div>
            <LineHeading
              as="h2"
              wide
              className="[&>h2]:text-[24px] [&>h2]:font-normal [&>h2]:leading-[28px] [&>h2>strong]:font-bold min-[576px]:[&>h2]:text-[28px] min-[576px]:[&>h2]:leading-[34px] min-[992px]:[&>h2]:text-[34px] min-[992px]:[&>h2]:leading-[38px] min-[1441px]:[&>h2]:text-[40px] min-[1441px]:[&>h2]:leading-[45px]"
            >
              Interior <strong className="font-bold">Gallery</strong>
            </LineHeading>
            {images.length ? (
              <GalleryGrid images={images} initial={{ room: sp.room, style: sp.style, city: sp.city }} />
            ) : (
              <div className="rounded-card border border-dashed border-line bg-card p-10 text-center">
                <p className="font-display text-2xl text-ink">Photos coming soon</p>
                <p className="mt-2 text-body">
                  We’re uploading our latest project photos. Meanwhile, see our completed projects for full case studies.
                </p>
              </div>
            )}
          </div>
        </Container>
      </Section>
    </>
  )
}

export const dynamic = 'force-dynamic'
