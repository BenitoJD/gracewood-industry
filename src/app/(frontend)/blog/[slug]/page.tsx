import { ArrowLeft, ArrowRight, Check, Clock, MessageCircle, Phone } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PostCard } from '@/components/cards/Cards'
import { CtaBand } from '@/components/sections/CtaBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { RichText } from '@/components/seo/RichText'
import { Accordion } from '@/components/ui/Accordion'
import { Badge } from '@/components/ui/Badge'
import { ButtonLink } from '@/components/ui/Button'
import { Container, Section } from '@/components/ui/Section'
import { SmartImage } from '@/components/ui/SmartImage'
import { getBlogPosts, getPostBySlug, getSiteSettings, many, one } from '@/lib/data'
import { formatDate, initials, waLink } from '@/lib/format'
import { articleSchema, breadcrumbSchema, buildMetadata, faqSchema } from '@/lib/seo'


type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const posts = await getBlogPosts({ limit: 50, page: 1 })
  return posts.docs.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  if (!post) return {}
  return buildMetadata({
    title: post.seo?.title || post.title,
    description: post.seo?.description || post.excerpt || undefined,
    path: `/blog/${post.slug}`,
    image: post.seo?.image || post.heroImage,
    type: 'article',
    noIndex: post.seo?.noIndex,
  })
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  const [post, site, latest] = await Promise.all([getPostBySlug(slug), getSiteSettings(), getBlogPosts({ limit: 4, page: 1 })])
  if (!post) notFound()

  const category = one(post.category)
  const author = one(post.author)
  const linkedFaqs = many(post.faqs)
  const updated =
    post.updatedAt && post.publishedAt && new Date(post.updatedAt).getTime() - new Date(post.publishedAt).getTime() > 24 * 60 * 60 * 1000
      ? post.updatedAt
      : null
  const related = (post.relatedPosts?.length ? post.relatedPosts.map((r) => one(r)).filter(Boolean) : latest.docs.filter((p) => p.id !== post.id)).slice(0, 3)
  const path = `/blog/${post.slug}`
  const crumbs = [
    { name: 'Blog', path: '/blog' },
    ...(category ? [{ name: category.name, path: `/blog/category/${category.slug}` }] : []),
    { name: post.title, path },
  ]

  const shareText = encodeURIComponent(`${post.title}: ${site.siteName}`)
  const shareUrl = encodeURIComponent(`${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}${path}`)

  return (
    <>
      <JsonLd
        id="article-schema"
        data={[
          articleSchema(post, `${process.env.NEXT_PUBLIC_SITE_URL || ''}${path}`, site),
          breadcrumbSchema([{ name: 'Home', path: '/' }, ...crumbs]),
          ...(linkedFaqs.length ? [faqSchema(linkedFaqs)] : []),
        ]}
      />

      {/* Article header */}
      <article>
        <header className="relative overflow-hidden bg-evergreen-deep text-canvas">
          <div className="pointer-events-none absolute -right-24 -top-24 size-[24rem] rounded-full bg-brass/15 blur-3xl" aria-hidden="true" />
          <Container className="relative py-10 md:py-14">
            <nav aria-label="Breadcrumb" className="text-xs text-canvas/55">
              <Link href="/blog" className="hover:text-brass-light">Blog</Link>
              {category ? (
                <>
                  {' '}/{' '}
                  <Link href={`/blog/category/${category.slug}`} className="hover:text-brass-light">{category.name}</Link>
                </>
              ) : null}
            </nav>
            <h1 className="mt-4 max-w-4xl font-display text-[2rem] leading-[1.1] text-canvas sm:text-4xl md:text-[3rem]">{post.title}</h1>
            {post.excerpt ? <p className="mt-4 max-w-2xl text-canvas/70 md:text-lg">{post.excerpt}</p> : null}
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-canvas/65">
              {author ? (
                <span className="inline-flex items-center gap-2">
                  <span className="grid size-8 place-items-center rounded-full bg-brass/25 text-xs font-semibold text-brass-light">{initials(author.name)}</span>
                  <span className="font-medium text-canvas/90">{author.name}</span>
                </span>
              ) : null}
              <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
              {updated ? <span className="text-brass-light">· Updated {formatDate(updated)}</span> : null}
              {post.readTimeMinutes ? (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-4" aria-hidden="true" /> {post.readTimeMinutes} min read
                </span>
              ) : null}
            </div>
          </Container>
        </header>

        <Section tone="canvas" className="py-10 md:py-14">
          <Container className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="min-w-0">
              <div className="relative aspect-[16/9] overflow-hidden rounded-panel">
                <SmartImage media={post.heroImage} label={post.title} seed={post.slug} sizes="(min-width: 1024px) 65vw, 100vw" priority />
              </div>
              {/* GEO: answer-first summary for readers and answer engines */}
              {post.quickAnswer ? (
                <div className="mt-8 max-w-[68ch] rounded-card border-l-4 border-brass bg-sand/70 p-5 md:p-6">
                  <p className="eyebrow mb-2">Quick answer</p>
                  <p className="font-display text-xl leading-snug text-ink md:text-[1.35rem]">{post.quickAnswer}</p>
                </div>
              ) : null}
              {post.keyTakeaways?.length ? (
                <div className="mt-4 max-w-[68ch] rounded-card border border-line bg-card p-5 md:p-6">
                  <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-muted">Key takeaways</p>
                  <ul className="space-y-2 text-[0.9375rem] text-body">
                    {post.keyTakeaways.map((k) => (
                      <li key={k} className="flex items-start gap-2.5">
                        <Check className="mt-1 size-4 shrink-0 text-success" aria-hidden="true" /> {k}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="mt-8 max-w-[68ch]">
                <RichText data={post.content} />
              </div>

              {linkedFaqs.length ? (
                <div className="mt-10 max-w-[68ch]">
                  <h2 className="mb-4 font-display text-2xl text-ink">Frequently asked questions</h2>
                  <Accordion
                    items={linkedFaqs.map((f) => ({ id: String(f.id), question: f.question, answer: f.answer }))}
                    name="post-faq"
                  />
                </div>
              ) : null}

              {/* share */}
              <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-line pt-6">
                <span className="text-sm font-medium text-ink">Found this useful? Share it:</span>
                <a
                  href={`https://wa.me/?text=${shareText}%20${shareUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-whatsapp px-4 text-sm font-semibold text-white"
                >
                  <MessageCircle className="size-4" aria-hidden="true" /> WhatsApp
                </a>
                <Link href="/blog" className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-4 text-sm font-medium text-evergreen hover:bg-sand">
                  <ArrowLeft className="size-4" aria-hidden="true" /> All articles
                </Link>
              </div>
            </div>

            {/* Sidebar */}
            <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
              <div className="rounded-card border border-brass/40 bg-sand/70 p-6">
                <p className="eyebrow mb-2">Free tool</p>
                <h2 className="font-display text-xl text-ink">Know your budget before you call</h2>
                <p className="mt-2 text-sm text-body">Pick a package, your home size and city: get an indicative price with EMI in under a minute.</p>
                <ButtonLink href="/estimate" variant="primary" size="md" className="mt-4 w-full">
                  Get a free estimate <ArrowRight className="size-4" aria-hidden="true" />
                </ButtonLink>
                <a href={`tel:${site.phoneE164}`} className="mt-3 inline-flex w-full items-center justify-center gap-2 text-sm font-medium text-evergreen hover:underline">
                  <Phone className="size-4" aria-hidden="true" /> {site.phone}
                </a>
              </div>
              {author ? (
                <div className="rounded-card border border-line bg-card p-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Written by</p>
                  <div className="mt-3 flex items-center gap-3">
                    <span className="grid size-11 place-items-center rounded-full bg-sand font-semibold text-evergreen">{initials(author.name)}</span>
                    <div>
                      <p className="font-medium text-ink">{author.name}</p>
                      {author.role ? <p className="text-xs text-muted">{author.role}</p> : null}
                    </div>
                  </div>
                  {author.bio ? <p className="mt-3 text-sm leading-relaxed text-body">{author.bio}</p> : null}
                </div>
              ) : null}
              {category ? (
                <div className="rounded-card border border-line bg-card p-6">
                  <Badge tone="sand">{category.name}</Badge>
                  {category.description ? <p className="mt-2 text-sm text-body">{category.description}</p> : null}
                  <Link href={`/blog/category/${category.slug}`} className="mt-3 inline-flex text-sm font-semibold text-evergreen link-underline">
                    More in {category.name} →
                  </Link>
                </div>
              ) : null}
            </aside>
          </Container>
        </Section>
      </article>

      {related.length ? (
        <Section tone="sand">
          <Container>
            <div className="mb-8">
              <p className="eyebrow mb-2">Keep reading</p>
              <h2 className="font-display text-3xl text-ink">Related articles</h2>
            </div>
            <div className={related.length <= 2 ? 'grid gap-6 md:grid-cols-2' : 'grid gap-6 md:grid-cols-2 lg:grid-cols-3'}>
              {related.map((p) => (p ? <PostCard key={p.id} post={p} /> : null))}
            </div>
          </Container>
        </Section>
      ) : null}

      <div className="hidden">
        <a href={waLink(site.whatsappNumber, site.whatsappMessage)}>WhatsApp</a>
      </div>
      <CtaBand eyebrow="Planning a project?" title="Get a free estimate, or talk to a designer first." />
    </>
  )
}

export const dynamic = 'force-dynamic'
