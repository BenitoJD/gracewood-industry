import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { BlogList } from '@/components/blog/BlogList'
import { BlogSidebar } from '@/components/blog/BlogSidebar'
import { PageHero } from '@/components/layout/PageHero'
import { Container } from '@/components/ui/Section'
import { getBlogCategories, getBlogPosts, getPackages } from '@/lib/data'
import { buildMetadata } from '@/lib/seo'

type Props = { params: Promise<{ page: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await params
  return buildMetadata({
    title: `Journal: Page ${page}`,
    description: 'Practical guides for Indian homes from the Gracewood Industry design and production team.',
    path: `/blog/page/${page}`,
  })
}

export default async function BlogPaginatedPage({ params }: Props) {
  const { page: pageParam } = await params
  const page = Number(pageParam)
  if (!Number.isInteger(page) || page < 2) notFound()
  const [posts, categories, packages, allPosts] = await Promise.all([
    getBlogPosts({ limit: 9, page }),
    getBlogCategories(),
    getPackages(),
    getBlogPosts({ limit: 200, page: 1 }),
  ])
  if (posts.totalDocs === 0 || page > posts.totalPages) notFound()

  return (
    <>
      <PageHero
        showBreadcrumbs={false}
        showEyebrow={false}
        showDescription={false}
        title={
          <>
            <strong className="border-b-2 border-white font-medium">The Gracewood journal:</strong>{' '}
            <em>page {page}</em>
          </>
        }
        crumbs={[{ name: 'Blog', path: '/blog' }, { name: `Page ${page}`, path: `/blog/page/${page}` }]}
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
                    Page {page}: <span>Ideas, costs &amp; craft</span>
                  </>
                }
              />
            </div>
            <aside className="hidden min-[992px]:sticky min-[992px]:top-[85px] min-[992px]:block min-[992px]:self-start">
              <BlogSidebar categories={categories} posts={allPosts.docs} pkg={packages[0] ?? null} />
            </aside>
          </div>
        </Container>
      </section>
    </>
  )
}

export const dynamic = 'force-dynamic'
