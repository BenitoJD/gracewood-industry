import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { Container } from '@/components/ui/Section'
import {
  getAllCategories,
  getAllProducts,
  getBlogCategories,
  getBlogPosts,
  getJobs,
  getLocations,
  getPackages,
  getProjects,
  getRooms,
  getServices,
  getShowrooms,
  getTestimonials,
  one,
} from '@/lib/data'
import { buildMetadata } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: 'Sitemap',
    description: 'Browse every page on Gracewood Industry: packages, products, projects, guides, services, locations and more.',
    path: '/sitemap',
  })
}

export default async function SitemapPage() {
  const [packages, rooms, allCats, products, services, projects, posts, blogCats, locations, showrooms, jobs, testimonials] =
    await Promise.all([
      getPackages(),
      getRooms(),
      getAllCategories(),
      getAllProducts(),
      getServices(),
      getProjects(),
      getBlogPosts({ limit: 500, page: 1 }),
      getBlogCategories(),
      getLocations(),
      getShowrooms(),
      getJobs(),
      getTestimonials(),
    ])

  const groups: { title: string; links: { label: string; href: string }[] }[] = [
    {
      title: 'Main pages',
      links: [
        { label: 'Home', href: '/' },
        { label: 'Package offers', href: '/offers' },
        { label: 'Instant estimate', href: '/estimate' },
        { label: 'Style quiz', href: '/style-quiz' },
        { label: 'Products', href: '/products' },
        { label: 'Projects', href: '/projects' },
        { label: 'Gallery', href: '/gallery' },
        { label: 'Testimonials', href: '/testimonials' },
        { label: 'Blog', href: '/blog' },
        { label: 'About us', href: '/about' },
        { label: 'Design ’N’ Build', href: '/design-and-build' },
        { label: 'Factory & quality', href: '/factory' },
        { label: 'Services', href: '/services' },
        { label: 'Video gallery', href: '/videos' },
        { label: 'Refer a friend', href: '/referrals' },
        { label: 'Careers', href: '/careers' },
        { label: 'FAQ', href: '/faq' },
        { label: 'Contact', href: '/contact' },
        { label: 'Locations', href: '/locations' },
      ],
    },
    { title: 'Package offers', links: packages.map((p) => ({ label: `${p.title} (${p.bhk})`, href: `/offers/${p.slug}` })) },
    {
      title: 'Products',
      links: rooms.flatMap((room) => {
        const types = allCats.filter(
          (c) => one(c.parent)?.id === room.id && products.some((p) => one(p.category)?.id === c.id),
        )
        return [
          { label: room.name || '', href: `/products/${room.slug}` },
          ...types.flatMap((t) => [
            { label: t.name || '', href: `/products/${room.slug}/${t.slug}` },
            ...products
              .filter((p) => one(p.category)?.id === t.id)
              .map((p) => ({ label: p.name, href: `/products/${room.slug}/${t.slug}/${p.slug}` })),
          ]),
        ]
      }),
    },
    { title: 'Services', links: services.map((s) => ({ label: s.name || '', href: `/services/${s.slug}` })) },
    { title: 'Projects', links: projects.map((p) => ({ label: p.title, href: `/projects/${p.slug}` })) },
    {
      title: 'Journal',
      links: [
        ...blogCats.map((c) => ({ label: `Journal: ${c.name}`, href: `/blog/category/${c.slug}` })),
        ...posts.docs.map((p) => ({ label: p.title, href: `/blog/${p.slug}` })),
      ],
    },
    {
      title: 'Client stories',
      links: testimonials.map((t) => ({ label: t.authorName || 'Client story', href: `/testimonials/${t.slug}` })),
    },
    {
      title: 'Locations',
      links: [
        ...locations.map((l) => ({ label: `Interiors in ${l.city}`, href: `/locations/${l.slug}` })),
        ...locations.flatMap((l) =>
          services.map((s) => ({ label: `${s.name} in ${l.city}`, href: `/locations/${l.slug}/services/${s.slug}` })),
        ),
        ...showrooms.map((s) => ({ label: s.name || 'Experience Centre', href: `/showrooms/${s.slug}` })),
      ],
    },
    { title: 'Careers', links: jobs.map((j) => ({ label: j.title, href: `/careers/${j.slug}` })) },
    {
      title: 'Legal',
      links: [
        { label: 'Privacy Policy', href: '/privacy-policy' },
        { label: 'Terms of Service', href: '/terms' },
      ],
    },
  ]

  // D'LIFE-style flat, alphabetical link list with no group headings.
  const seen = new Set<string>()
  const links = groups
    .flatMap((g) => g.links)
    .filter((l) => l.label && !seen.has(l.href) && (seen.add(l.href), true))
    .sort((a, b) => a.label.localeCompare(b.label, 'en', { sensitivity: 'base' }))

  const bannerPkg = packages.find((p) => p.slug === 'signature') ?? packages[0]
  const banner = one(bannerPkg?.heroImage)

  return (
    <>
      <JsonLd
        id="sitemap-schema"
        data={{
          '@type': 'WebPage',
          name: 'Sitemap',
          url: `${process.env.NEXT_PUBLIC_SITE_URL || ''}/sitemap`,
        }}
      />
      <PageHero
        titleTag="div"
        showBreadcrumbs={false}
        showEyebrow={false}
        showDescription={false}
        image={banner}
        title={
          <>
            <span className="border-b-2 border-white">Gracewood Industry</span>{' '}
            <em>Built for the Way You Live</em>
          </>
        }
      />

      <section className="bg-white pb-[50px] pt-12 min-[576px]:pb-[90px] min-[576px]:pt-[70px]">
        <Container>
          <h1 className="mb-5 text-center text-[22px] font-bold leading-[28px] text-black min-[576px]:mb-[35px] min-[576px]:text-[28px] min-[576px]:font-normal min-[576px]:leading-[34px] min-[992px]:mb-[55px] min-[992px]:text-[34px] min-[992px]:leading-[38px] min-[1441px]:mb-[70px] min-[1441px]:text-[40px] min-[1441px]:leading-[45px]">
            Sitemap
          </h1>

          <ul className="columns-1 gap-x-0 min-[992px]:columns-2 min-[1200px]:columns-3">
            {links.map((l) => (
              <li
                key={l.href}
                className="relative mb-5 break-inside-avoid pl-10 before:absolute before:left-0 before:top-[8px] before:size-1.5 before:rounded-full before:bg-[#814882] before:content-[''] min-[576px]:pr-10 min-[576px]:before:top-[9px] min-[1441px]:before:top-[10px]"
              >
                <Link
                  href={l.href}
                  className="text-[18px] font-medium leading-[1.4] text-[#4c4c4c] transition-colors duration-500 hover:text-[#814882] min-[576px]:text-[19px] min-[1441px]:text-[20px]"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  )
}

export const dynamic = 'force-dynamic'
