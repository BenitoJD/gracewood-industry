import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { BlogList } from '@/components/blog/BlogList'
import { BlogSidebar } from '@/components/blog/BlogSidebar'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { Container } from '@/components/ui/Section'
import { getBlogCategories, getBlogPosts, getPackages } from '@/lib/data'
import { breadcrumbSchema, buildMetadata } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const posts = await getBlogPosts({ limit: 1, page: 1 })
  return buildMetadata({
    title: 'Journal: Interior Cost Guides, Kitchen & Room Ideas',
    description:
      'Practical guides for Indian homes: interior costs, modular kitchen layouts, materials and a look inside our CNC factory in Nagercoil.',
    path: '/blog',
    image: posts.docs[0]?.heroImage,
  })
}

export default async function BlogIndexPage() {
  const [posts, categories, packages] = await Promise.all([
    getBlogPosts({ limit: 200, page: 1 }),
    getBlogCategories(),
    getPackages(),
  ])
  if (posts.totalDocs === 0) notFound()

  const sidebarPosts = posts.docs
  const pkg = packages[0] ?? null

  return (
    <>
      <JsonLd
        id="blog-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }]),
          { '@type': 'Blog', name: 'Gracewood Industry Journal', url: `${process.env.NEXT_PUBLIC_SITE_URL || ''}/blog` },
        ]}
      />
      <PageHero
        showBreadcrumbs={false}
        showEyebrow={false}
        showDescription={false}
        title={
          <>
            <strong className="border-b-2 border-white font-medium">Ideas, costs &amp; craft:</strong>{' '}
            <em>for real Indian homes.</em>
          </>
        }
        crumbs={[{ name: 'Blog', path: '/blog' }]}
      />

      <section className="bg-white py-12 min-[992px]:bg-[#f8f8f8] min-[992px]:pb-20 min-[992px]:pt-[50px]">
        <Container>
          <div className="grid gap-4 min-[992px]:grid-cols-[minmax(0,1fr)_clamp(345px,32vw,429px)] min-[992px]:justify-center">
            <div className="min-w-0 bg-white min-[992px]:self-start min-[992px]:px-[25px] min-[992px]:pb-[60px] min-[992px]:pl-[18px] min-[992px]:pr-[25px] min-[992px]:pt-9">
              <BlogList
                posts={posts.docs}
                mode="index"
                title="Practical guides for Indian homes"
              />
            </div>
            <aside className="hidden min-[992px]:sticky min-[992px]:top-[85px] min-[992px]:block min-[992px]:self-start">
              <BlogSidebar categories={categories} posts={sidebarPosts} pkg={pkg} />
            </aside>
          </div>
        </Container>
      </section>
    </>
  )
}

export const dynamic = 'force-dynamic'
