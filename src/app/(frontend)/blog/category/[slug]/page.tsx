import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { BlogList } from '@/components/blog/BlogList'
import { PageHero } from '@/components/layout/PageHero'
import { CtaBand } from '@/components/sections/CtaBand'
import { Container, Section } from '@/components/ui/Section'
import { getBlogCategories, getBlogPosts } from '@/lib/data'
import { buildMetadata } from '@/lib/seo'


type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const cats = await getBlogCategories()
  const cat = cats.find((c) => c.slug === slug)
  if (!cat) return {}
  return buildMetadata({
    title: `${cat.name} — Articles & Guides`,
    description: cat.description || `Articles about ${cat.name.toLowerCase()} from Gracewood Industry.`,
    path: `/blog/category/${cat.slug}`,
  })
}

export default async function BlogCategoryPage({ params }: Props) {
  const { slug } = await params
  const categories = await getBlogCategories()
  const cat = categories.find((c) => c.slug === slug)
  if (!cat) notFound()
  const posts = await getBlogPosts({ limit: 9, page: 1, category: slug })

  return (
    <>
      <PageHero
        eyebrow="The Gracewood journal"
        title={cat.name}
        description={cat.description || undefined}
        crumbs={[
          { name: 'Blog', path: '/blog' },
          { name: cat.name, path: `/blog/category/${cat.slug}` },
        ]}
      />
      <Section tone="canvas">
        <Container>
          <BlogList
            posts={posts.docs}
            categories={categories}
            page={1}
            totalPages={posts.totalPages}
            activeCategory={cat.slug}
            basePath={`/blog/category/${cat.slug}`}
          />
        </Container>
      </Section>
      <CtaBand eyebrow="Reading is good. Estimating is better." title="Get a live estimate for your home in under a minute." />
    </>
  )
}

export const dynamic = 'force-dynamic'
