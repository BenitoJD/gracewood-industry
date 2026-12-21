import { getBlogPosts, getSiteSettings, one } from '@/lib/data'
import { SITE_URL } from '@/lib/seo'

export const dynamic = 'force-dynamic'

function esc(s?: string | null): string {
  return (s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function safeDate(value?: string | null): Date | null {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

/** RSS 2.0 feed for Gracewood trade guides and job-work notes: helps syndication and discovery by crawlers and AI agents. */
export async function GET() {
  const [site, posts] = await Promise.all([getSiteSettings(), getBlogPosts({ limit: 30, page: 1 })])

  const items = posts.docs
    .map((post) => {
      const cat = one(post.category)
      const url = `${SITE_URL}/blog/${post.slug}`
      const published = safeDate(post.publishedAt)
      return [
        '    <item>',
        `      <title>${esc(post.title)}</title>`,
        `      <link>${esc(url)}</link>`,
        `      <guid isPermaLink="true">${esc(url)}</guid>`,
        published ? `      <pubDate>${published.toUTCString()}</pubDate>` : null,
        cat ? `      <category>${esc(cat.name)}</category>` : null,
        `      <description>${esc(post.quickAnswer || post.excerpt || post.title)}</description>`,
        '    </item>',
      ]
        .filter(Boolean)
        .join('\n')
    })
    .join('\n')

  const buildDates = posts.docs
    .map((post) => safeDate(post.updatedAt) || safeDate(post.publishedAt))
    .filter((date): date is Date => Boolean(date))
  const lastBuild = buildDates.length
    ? new Date(Math.max(...buildDates.map((date) => date.getTime())))
    : new Date()

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(site.siteName)}: Trade Guides &amp; Job-Work Notes</title>
    <link>${SITE_URL}/blog</link>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
    <description>${esc(site.description)}</description>
    <language>en-in</language>
    <lastBuildDate>${lastBuild.toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>
`
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=600, s-maxage=3600',
    },
  })
}
