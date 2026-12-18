import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHero } from '@/components/layout/PageHero'
import { Container, Section } from '@/components/ui/Section'
import { getAllCategories, getLocations, getPackages, getProjects, getRooms, getServices } from '@/lib/data'
import { one } from '@/lib/data'
import { buildMetadata } from '@/lib/seo'


export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({ title: 'Sitemap', description: 'All pages on the Gracewood Industry website.', path: '/sitemap' })
}

export default async function SitemapPage() {
  const [packages, rooms, allCats, services, projects, locations] = await Promise.all([
    getPackages(),
    getRooms(),
    getAllCategories(),
    getServices(),
    getProjects(),
    getLocations(),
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
      links: rooms.flatMap((room) => [
        { label: room.name || '', href: `/products/${room.slug}` },
        ...allCats.filter((c) => one(c.parent)?.id === room.id).map((t) => ({ label: `${room.name} → ${t.name}`, href: `/products/${room.slug}/${t.slug}` })),
      ]),
    },
    { title: 'Services', links: services.map((s) => ({ label: s.name || '', href: `/services/${s.slug}` })) },
    { title: 'Projects', links: projects.map((p) => ({ label: p.title, href: `/projects/${p.slug}` })) },
    { title: 'Locations', links: locations.map((l) => ({ label: `Interiors in ${l.city}`, href: `/locations/${l.slug}` })) },
    {
      title: 'Legal',
      links: [
        { label: 'Privacy Policy', href: '/privacy-policy' },
        { label: 'Terms of Service', href: '/terms' },
      ],
    },
  ]

  return (
    <>
      <PageHero eyebrow="Sitemap" title="Every page, in one place" crumbs={[{ name: 'Sitemap', path: '/sitemap' }]} />
      <Section tone="canvas">
        <Container className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {groups.map((g) => (
            <div key={g.title}>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-brass-dark">{g.title}</h2>
              <ul className="space-y-2 text-[0.9375rem]">
                {g.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-body transition-colors hover:text-evergreen link-underline">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </Container>
      </Section>
    </>
  )
}

export const dynamic = 'force-dynamic'
