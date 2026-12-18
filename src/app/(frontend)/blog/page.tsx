import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { BlogList } from '@/components/blog/BlogList'
import { PageHero } from '@/components/layout/PageHero'
import { CtaBand } from '@/components/sections/CtaBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { Container, Section } from '@/components/ui/Section'
import { getBlogCategories, getBlogPosts } from '@/lib/data'
import { breadcrumbSchema, buildMetadata } from '@/lib/seo'


export async function generateMetadata(): Promise<Metadata> {
  const posts = await getBlogPosts({ limit: 1, page: 1 })
  return buildMetadata({
    title: 'Journal — Interior Cost Guides, Kitchen & Room Ideas',
    description:
      'Practical guides for Indian homes — interior costs, modular kitchen layouts, materials and a look inside our CNC factory in Nagercoil.',
    path: '/blog',
    image: posts.docs[0]?.heroImage,
  })
}

export default async function BlogIndexPage() {
  const [posts, categories] = await Promise.all([getBlogPosts({ limit: 9, page: 1 }), getBlogCategories()])
  if (posts.totalDocs === 0) notFound()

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
        eyebrow="The Gracewood journal"
        title={
          <>
            Ideas, costs & craft — <em className="font-light italic text-brass-light">for real Indian homes.</em>
          </>
        }
        description="Honest guides written by our design and production team: what interiors really cost, which kitchen layout suits you, and how quality furniture is made."
        crumbs={[{ name: 'Blog', path: '/blog' }]}
      />
      <Section tone="canvas">
        <Container>
          <BlogList posts={posts.docs} categories={categories} page={1} totalPages={posts.totalPages} />
        </Container>
      </Section>
      <CtaBand eyebrow="Reading is good. Estimating is better." title="Get a live estimate for your home in under a minute." />
    </>
  )
}

export const dynamic = 'force-dynamic'
