import { ArrowLeft, Check, MessageCircle } from 'lucide-react'
import type { Metadata } from 'next'
import { LocalizedDate } from '@/components/i18n/LocalizedDate'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { notFound } from 'next/navigation'
import { BlogSidebar } from '@/components/blog/BlogSidebar'
import { BlogTile } from '@/components/blog/BlogTile'
import postBody from '@/components/blog/post-body.module.css'
import { JsonLd } from '@/components/seo/JsonLd'
import { RichText } from '@/components/seo/RichText'
import { Accordion } from '@/components/ui/Accordion'
import { SmartImage } from '@/components/ui/SmartImage'
import { getBlogCategories, getBlogPosts, getPostBySlug, getSiteSettings, many, one } from '@/lib/data'
import { initials } from '@/lib/format'
import { articleSchema, breadcrumbSchema, faqSchema } from '@/lib/seo'
import { buildLocalizedMetadata, getRequestLocale } from '@/i18n/server'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const posts = await getBlogPosts({ limit: 50, page: 1, mode: 'sitemap' })
  return posts.docs.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  if (!post) return {}
  const author = one(post.author)
  const category = one(post.category)
  return buildLocalizedMetadata({
    title: post.seo?.title || post.title,
    description: post.seo?.description || post.excerpt || undefined,
    path: `/blog/${post.slug}`,
    image: post.seo?.image || post.heroImage,
    type: 'article',
    noIndex: post.seo?.noIndex,
    article: {
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt || post.publishedAt,
      authors: [author?.name],
      section: category?.name,
    },
  })
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  const [post, site, latest, categories, locale] = await Promise.all([
    getPostBySlug(slug),
    getSiteSettings(),
    getBlogPosts({ limit: 12, page: 1, mode: 'card' }),
    getBlogCategories(),
    getRequestLocale(),
  ])
  if (!post) notFound()

  const category = one(post.category)
  const author = one(post.author)
  const linkedFaqs = many(post.faqs)
  const updated =
    post.updatedAt && post.publishedAt && new Date(post.updatedAt).getTime() - new Date(post.publishedAt).getTime() > 24 * 60 * 60 * 1000
      ? post.updatedAt
      : null
  const related = (
    post.relatedPosts?.length
      ? post.relatedPosts.map((r) => one(r)).filter(Boolean)
      : latest.docs.filter((p) => p.id !== post.id)
  )
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .slice(0, 2)
  const path = `/blog/${post.slug}`
  const crumbs = [
    { name: 'Trade Guides', path: '/blog' },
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
          articleSchema(post, `${process.env.NEXT_PUBLIC_SITE_URL || ''}${path}`, site, locale),
          breadcrumbSchema([{ name: 'Home', path: '/' }, ...crumbs]),
          ...(linkedFaqs.length ? [faqSchema(linkedFaqs)] : []),
        ]}
      />

      <article className="bg-[#f7f2e9] pb-[38px] pt-12 min-[576px]:pb-[60px] min-[576px]:pt-9 min-[992px]:pb-20 min-[992px]:pt-[73px] min-[1200px]:pt-[90px] min-[1441px]:pt-[92px]">
        <div className="container-page">
          <div className="grid min-[992px]:grid-cols-[minmax(0,1fr)_clamp(345px,32vw,429px)] min-[992px]:justify-center min-[992px]:gap-4">
            <div className="min-w-0 bg-white px-3 pb-[15px] pt-[25px] min-[576px]:px-5 min-[576px]:pb-[25px] min-[576px]:pt-[30px] min-[992px]:self-start min-[992px]:px-[25px] min-[992px]:pb-[75px] min-[992px]:pl-7 min-[992px]:pt-[35px] min-[1200px]:pb-[95px] min-[1200px]:pl-9 min-[1200px]:pr-[29px] min-[1200px]:pt-10 min-[1441px]:px-[35px] min-[1441px]:pb-[110px] min-[1441px]:pl-[50px] min-[1441px]:pt-[45px]">
              <nav aria-label="Breadcrumb" className="mb-3 text-[12px] leading-5 text-muted">
                <Link href="/blog" className="transition-colors hover:text-[#5a3522]">
                  Trade Guides
                </Link>
                {category ? (
                  <>
                    {' / '}
                    <Link href={`/blog/category/${category.slug}`} className="transition-colors hover:text-[#5a3522]">
                      {category.name}
                    </Link>
                  </>
                ) : null}
              </nav>

              <div className="mb-[35px]">
                <h1 className="mb-2.5 text-[22px] font-medium leading-[33.6px] text-[#232323] min-[576px]:mb-3.5 min-[576px]:text-[24px] min-[992px]:text-[27px] min-[992px]:font-normal min-[992px]:leading-[38.4px] min-[1441px]:text-[30px]">
                  {post.title}
                </h1>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <LocalizedDate
                    value={post.publishedAt}
                    className="text-[18px] font-normal leading-[normal] text-[#5a3522]"
                  />
                  <span className="flex flex-wrap items-center gap-x-2 text-[12px] leading-5 text-muted">
                    {author ? (
                      <span className="inline-flex items-center gap-1.5" title={author.role || undefined}>
                        <span className="grid size-5 place-items-center rounded-full bg-[#efe6d8] text-[9px] font-semibold text-[#5a3522]">
                          {initials(author.name)}
                        </span>
                        {author.name}
                      </span>
                    ) : null}
                    {post.readTimeMinutes ? <span>· {post.readTimeMinutes} min read</span> : null}
                    {updated ? (
                      <span>
                        · Updated <LocalizedDate value={updated} />
                      </span>
                    ) : null}
                  </span>
                </div>
              </div>

              <div className="relative mb-[22px] aspect-[3/2] w-full overflow-hidden bg-[#f0e9de]">
                <SmartImage
                  media={post.heroImage}
                  label={post.title}
                  seed={post.slug}
                  sizes="(min-width: 992px) 810px, 100vw"
                  priority
                />
              </div>
              {/* GEO: answer-first summary for readers and answer engines */}
              {post.quickAnswer ? (
                <div className="mb-6 border-l-4 border-[#5a3522] bg-sand/70 p-5 min-[992px]:p-6">
                  <p className="mb-2 text-[13px] font-medium text-[#5a3522]">Quick answer</p>
                  <p className="font-display text-lg leading-snug text-ink md:text-[1.25rem]">{post.quickAnswer}</p>
                </div>
              ) : null}
              {post.keyTakeaways?.length ? (
                <div className="mb-8 border border-line bg-white p-5 min-[992px]:p-6">
                  <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-muted">Key takeaways</p>
                  <ul className="space-y-2 text-[15px] leading-[24px] text-body">
                    {post.keyTakeaways.map((k) => (
                      <li key={k} className="flex items-start gap-2.5">
                        <Check className="mt-1 size-4 shrink-0 text-evergreen" aria-hidden="true" /> {k}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className={postBody.body}>
                <RichText data={post.content} />
              </div>

              {linkedFaqs.length ? (
                <div className="mt-10">
                  <h2 className="mb-5 text-[18px] font-normal leading-6 text-black min-[576px]:text-[20px] min-[992px]:text-[22px] min-[992px]:leading-[33.6px]">Frequently asked questions</h2>
                  <Accordion
                    variant="dl"
                    numbered
                    items={linkedFaqs.map((f) => ({ id: String(f.id), question: f.question, answer: f.answer }))}
                    name="post-faq"
                  />
                </div>
              ) : null}

              {/* Internal links to money pages (SEO: contextual anchors + crawl paths for every guide) */}
              <div className="mt-10 border border-line bg-sand/50 p-5 min-[992px]:p-6">
                <h2 className="mb-3 text-[18px] font-normal leading-6 text-black min-[992px]:text-[22px]">Job-work pages for this topic</h2>
                <ul className="grid grid-cols-1 gap-x-6 gap-y-2 text-[15px] leading-[24px] min-[576px]:grid-cols-2">
                  <li>
                    <Link href="/services/cnc-cutting" className="text-[#5a3522] underline underline-offset-2 hover:text-black">
                      CNC cutting &amp; nesting in Nagercoil
                    </Link>
                  </li>
                  <li>
                    <Link href="/services/cold-press-lamination" className="text-[#5a3522] underline underline-offset-2 hover:text-black">
                      Cold press lamination for trade panels
                    </Link>
                  </li>
                  <li>
                    <Link href="/services/edge-banding" className="text-[#5a3522] underline underline-offset-2 hover:text-black">
                      0.8 mm &amp; 2 mm edge banding
                    </Link>
                  </li>
                  <li>
                    <Link href="/services/side-boring" className="text-[#5a3522] underline underline-offset-2 hover:text-black">
                      Side boring &amp; 32 mm hinge drilling
                    </Link>
                  </li>
                  <li>
                    <Link href="/offers" className="text-[#5a3522] underline underline-offset-2 hover:text-black">
                      CNC job work price list
                    </Link>
                  </li>
                  <li>
                    <Link href="/products" className="text-[#5a3522] underline underline-offset-2 hover:text-black">
                      Machined kitchen, wardrobe &amp; furniture components
                    </Link>
                  </li>
                </ul>
              </div>

              {/* share */}
              <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-[#e4d9cb] pt-6">
                <span className="text-[14px] font-medium text-[#241c16]">Found this useful? Share it:</span>
                <a
                  href={`https://wa.me/?text=${shareText}%20${shareUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-1.5 rounded-full bg-whatsapp px-4 text-[13px] font-semibold text-white"
                >
                  <MessageCircle className="size-4" aria-hidden="true" /> WhatsApp
                </a>
                <Link
                  href="/blog"
                  className="inline-flex h-11 items-center gap-1.5 border border-[#5a3522] px-4 text-[13px] font-medium text-[#5a3522] transition-colors hover:bg-[#5a3522] hover:text-white"
                >
                  <ArrowLeft className="size-4" aria-hidden="true" /> All guides
                </Link>
              </div>

              {related.length ? (
                <div className="mt-10 border-t border-[#e4d9cb] pt-8">
                  <h2 className="mb-5 text-[18px] font-normal leading-6 text-black min-[576px]:text-[20px] min-[992px]:text-[22px] min-[992px]:leading-[33.6px]">Related guides</h2>
                  <div className={related.length === 1 ? 'grid grid-cols-1 gap-5 min-[576px]:max-w-[calc(50%-10px)]' : 'grid grid-cols-1 gap-5 min-[576px]:grid-cols-2'}>
                    {related.map((p) => (
                      <BlogTile key={p.id} post={p} />
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            <aside className="hidden min-[992px]:sticky min-[992px]:top-[85px] min-[992px]:block min-[992px]:self-start">
              <BlogSidebar categories={categories} posts={latest.docs} activeCategory={category?.slug} />
            </aside>
          </div>
        </div>
      </article>
    </>
  )
}

export const dynamic = 'force-dynamic'
