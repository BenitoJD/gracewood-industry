import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { BlogList } from '@/components/blog/BlogList'
import { PageHero } from '@/components/layout/PageHero'
import { CtaBand } from '@/components/sections/CtaBand'
import { Container, Section } from '@/components/ui/Section'
import { getBlogCategories, getBlogPosts } from '@/lib/data'
import { buildMetadata } from '@/lib/seo'


type Props = { params: Promise<{ page: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await params
  return buildMetadata({
    title: `Journal — Page ${page}`,
    description: 'Practical guides for Indian homes from the Gracewood Industry design and production team.',
    path: `/blog/page/${page}`,
  })
}

export default async function BlogPaginatedPage({ params }: Props) {
  const { page: pageParam } = await params
  const page = Number(pageParam)
  if (!Number.isInteger(page) || page < 2) notFound()
  const [posts, categories] = await Promise.all([getBlogPosts({ limit: 9, page }), getBlogCategories()])
  if (posts.totalDocs === 0 || page > posts.totalPages) notFound()

  return (
    <>
      <PageHero
        eyebrow="The Gracewood journal"
        title={`Ideas, costs & craft — page ${page}`}
        crumbs={[{ name: 'Blog', path: '/blog' }, { name: `Page ${page}`, path: `/blog/page/${page}` }]}
      />
      <Section tone="canvas">
        <Container>
          <BlogList posts={posts.docs} categories={categories} page={page} totalPages={posts.totalPages} showFeaturedOnFirstPage={false} />
        </Container>
      </Section>
      <CtaBand eyebrow="Reading is good. Estimating is better." title="Get a live estimate for your home in under a minute." />
    </>
  )
}

export const dynamic = 'force-dynamic'
