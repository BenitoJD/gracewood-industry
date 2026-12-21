import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { BlogList } from '@/components/blog/BlogList'
import { BlogOfferCta } from '@/components/blog/BlogOfferCta'
import { BlogSidebar } from '@/components/blog/BlogSidebar'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { Container } from '@/components/ui/Section'
import { getBlogCategories, getBlogPosts, getGalleryAlbums, getPackages, one } from '@/lib/data'
import { breadcrumbSchema, buildMetadata } from '@/lib/seo'
import type { Media } from '@/lib/types'

type Props = { params: Promise<{ slug: string }> }

function hashString(value: string) {
  let h = 0
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) | 0
  return Math.abs(h)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const cats = await getBlogCategories()
  const cat = cats.find((c) => c.slug === slug)
  if (!cat) return {}
  return buildMetadata({
    title: `${cat.name}: Trade Guides & Job-Work Notes`,
    description: cat.description || `Trade guides on ${cat.name.toLowerCase()} from Gracewood Industry.`,
    path: `/blog/category/${cat.slug}`,
  })
}

export default async function BlogCategoryPage({ params }: Props) {
  const { slug } = await params
  const [categories, packages, albums] = await Promise.all([getBlogCategories(), getPackages(), getGalleryAlbums()])
  const cat = categories.find((c) => c.slug === slug)
  if (!cat) notFound()
  const [posts, allPosts] = await Promise.all([
    getBlogPosts({ limit: 200, page: 1, category: slug, mode: 'card' }),
    getBlogPosts({ limit: 12, page: 1, mode: 'card' }),
  ])

  // Explicit hero art from the factory album so topic banners always show a real machine photo.
  const factoryImages = albums
    .filter((a) => a.albumType === 'factory')
    .flatMap((a) => (a.images || []).map((item) => one(item.image)))
    .filter((media): media is Media => Boolean(media))
  const heroImage = factoryImages.length ? factoryImages[hashString(cat.slug) % factoryImages.length] : null

  return (
    <>
      <JsonLd
        id="blog-category-schema"
        data={[
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Trade Guides', path: '/blog' },
            { name: cat.name, path: `/blog/category/${cat.slug}` },
          ]),
        ]}
      />
      <PageHero
        image={heroImage}
        showBreadcrumbs={false}
        showEyebrow={false}
        showDescription={false}
        title={
          <>
            <strong className="border-b-2 border-white font-medium">The Gracewood trade guides:</strong>{' '}
            <em>{cat.name}</em>
          </>
        }
        crumbs={[
          { name: 'Trade Guides', path: '/blog' },
          { name: cat.name, path: `/blog/category/${cat.slug}` },
        ]}
      />

      <section className="bg-white py-12 min-[992px]:bg-[#f7f2e9] min-[992px]:pb-20 min-[992px]:pt-[50px]">
        <Container>
          <div className="grid gap-4 min-[992px]:grid-cols-[minmax(0,1fr)_clamp(345px,32vw,429px)] min-[992px]:items-start min-[992px]:justify-center">
            <div className="flex min-w-0 flex-col bg-white min-[992px]:px-[25px] min-[992px]:pb-[60px] min-[992px]:pl-[18px] min-[992px]:pr-[25px] min-[992px]:pt-9">
              <BlogList
                posts={posts.docs}
                mode="archive"
                title={
                  <>
                    Topic: <span>{cat.name}</span>
                  </>
                }
              />
              {packages[0] ? <BlogOfferCta pkg={packages[0]} /> : null}
            </div>
            <aside className="hidden min-[992px]:block min-[992px]:self-start">
              <BlogSidebar categories={categories} posts={allPosts.docs} pkg={packages[0] ?? null} activeCategory={cat.slug} variant="archive" />
            </aside>
          </div>
        </Container>
      </section>
    </>
  )
}

export const dynamic = 'force-dynamic'
