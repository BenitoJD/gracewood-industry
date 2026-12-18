import { ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { PostCard } from '@/components/cards/Cards'
import { cn } from '@/lib/format'
import type { BlogCategory, Post } from '@/lib/types'

export function BlogList({
  posts,
  categories,
  page,
  totalPages,
  activeCategory,
  basePath = '/blog',
  showFeaturedOnFirstPage = true,
}: {
  posts: Post[]
  categories: BlogCategory[]
  page: number
  totalPages: number
  activeCategory?: string
  basePath?: string
  showFeaturedOnFirstPage?: boolean
}) {
  const featured = showFeaturedOnFirstPage && page === 1 && posts.length > 2 ? posts.find((p) => p.isFeatured) || posts[0] : null
  const rest = featured ? posts.filter((p) => p.id !== featured.id) : posts

  return (
    <div>
      {/* categories */}
      <div className="flex flex-wrap gap-2">
        <Link
          href="/blog"
          className={cn(
            'inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium transition-colors',
            !activeCategory ? 'border-evergreen bg-evergreen text-canvas' : 'border-line bg-card text-body hover:border-evergreen/40',
          )}
        >
          All articles
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/blog/category/${c.slug}`}
            className={cn(
              'inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium transition-colors',
              activeCategory === c.slug ? 'border-evergreen bg-evergreen text-canvas' : 'border-line bg-card text-body hover:border-evergreen/40',
            )}
          >
            {c.name}
          </Link>
        ))}
      </div>

      {posts.length === 0 ? (
        <div className="mt-8 rounded-card border border-dashed border-line bg-card p-10 text-center">
          <p className="font-display text-2xl text-ink">No articles here yet</p>
          <p className="mt-2 text-body">New guides are on the way. In the meantime, browse the latest articles.</p>
          <Link href="/blog" className="mt-4 inline-flex text-sm font-semibold text-evergreen link-underline">
            View all articles
          </Link>
        </div>
      ) : (
        <>
          {featured ? (
            <div className="mt-8">
              <PostCard post={featured} featured />
            </div>
          ) : null}
          {rest.length ? (
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {rest.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          ) : null}
        </>
      )}

      {totalPages > 1 ? (
        <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
          {page > 1 ? (
            <Link
              href={page === 2 ? basePath : `${basePath}/page/${page - 1}`}
              className="inline-flex h-10 items-center gap-1 rounded-control border border-line bg-card px-4 text-sm font-medium text-evergreen hover:border-evergreen/40"
            >
              <ChevronLeft className="size-4" aria-hidden="true" /> Newer
            </Link>
          ) : null}
          {Array.from({ length: totalPages }).map((_, i) => {
            const n = i + 1
            const href = n === 1 ? basePath : `${basePath}/page/${n}`
            return (
              <Link
                key={n}
                href={href}
                aria-current={n === page ? 'page' : undefined}
                className={cn(
                  'grid size-10 place-items-center rounded-control border text-sm font-semibold',
                  n === page ? 'border-evergreen bg-evergreen text-canvas' : 'border-line bg-card text-body hover:border-evergreen/40',
                )}
              >
                {n}
              </Link>
            )
          })}
          {page < totalPages ? (
            <Link
              href={`${basePath}/page/${page + 1}`}
              className="inline-flex h-10 items-center gap-1 rounded-control border border-line bg-card px-4 text-sm font-medium text-evergreen hover:border-evergreen/40"
            >
              Older <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
          ) : null}
        </nav>
      ) : null}
    </div>
  )
}
