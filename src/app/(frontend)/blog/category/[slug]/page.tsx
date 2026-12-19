import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { BlogList } from '@/components/blog/BlogList'
import { BlogSidebar } from '@/components/blog/BlogSidebar'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { Container } from '@/components/ui/Section'
import { getBlogCategories, getBlogPosts, getPackages } from '@/lib/data'
import { breadcrumbSchema, buildMetadata } from '@/lib/seo'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const cats = await getBlogCategories()
  const cat = cats.find((c) => c.slug === slug)
  if (!cat) return {}
  return buildMetadata({
    title: `${cat.name}: Articles & Guides`,
    description: cat.description || `Articles about ${cat.name.toLowerCase()} from Gracewood Industry.`,
    path: `/blog/category/${cat.slug}`,
  })
}

export default async function BlogCategoryPage({ params }: Props) {
  const { slug } = await params
  const [categories, packages] = await Promise.all([getBlogCategories(), getPackages()])
  const cat = categories.find((c) => c.slug === slug)
  if (!cat) notFound()
  const [posts, allPosts] = await Promise.all([
    getBlogPosts({ limit: 200, page: 1, category: slug }),
    getBlogPosts({ limit: 200, page: 1 }),
  ])

  return (
    <>
      <JsonLd
        id="blog-category-schema"
        data={[
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Blog', path: '/blog' },
            { name: cat.name, path: `/blog/category/${cat.slug}` },
          ]),
        ]}
      />
      <PageHero
        showBreadcrumbs={false}
        showEyebrow={false}
        showDescription={false}
        title={
          <>
            <strong className="border-b-2 border-white font-medium">The Gracewood journal:</strong>{' '}
            <em>{cat.name}</em>
          </>
        }
        crumbs={[
          { name: 'Blog', path: '/blog' },
          { name: cat.name, path: `/blog/category/${cat.slug}` },
        ]}
      />

      <section className="bg-white py-12 min-[992px]:bg-[#f8f8f8] min-[992px]:pb-20 min-[992px]:pt-[50px]">
        <Container>
          <div className="grid gap-4 min-[992px]:grid-cols-[minmax(0,1fr)_clamp(345px,32vw,429px)] min-[992px]:justify-center">
            <div className="min-w-0 bg-white min-[992px]:self-start min-[992px]:px-[25px] min-[992px]:pb-[60px] min-[992px]:pl-[18px] min-[992px]:pr-[25px] min-[992px]:pt-9">
              <BlogList
                posts={posts.docs}
                mode="archive"
                title={
                  <>
                    Category: <span>{cat.name}</span>
                  </>
                }
              />
            </div>
            <aside className="hidden min-[992px]:sticky min-[992px]:top-[85px] min-[992px]:block min-[992px]:self-start">
              <BlogSidebar categories={categories} posts={allPosts.docs} pkg={packages[0] ?? null} activeCategory={cat.slug} />
            </aside>
          </div>
        </Container>
      </section>
    </>
  )
}

export const dynamic = 'force-dynamic'
