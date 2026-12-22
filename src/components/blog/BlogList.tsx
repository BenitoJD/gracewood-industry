import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import type { ReactNode } from 'react'
import { cn } from '@/lib/format'
import type { Post } from '@/lib/types'
import { BlogRow } from './BlogRow'
import { BlogTile } from './BlogTile'
import { LoadMorePosts } from './LoadMorePosts'

/**
 * Blog listing in two D'LIFE modes:
 * - `index`: desktop pinned 3 overlay tiles (≥1200) → 4 compact rows → next 3 tiles → load-more stream;
 *   mobile single stacked list (6 initial, +2 per click).
 * - `archive` (category / paginated): title + horizontal row list (2 columns ≥1200) + load-more.
 */
export function BlogList({
  posts,
  mode = 'index',
  title,
  titleAs = 'h2',
  desktopOnlyPinned = true,
}: {
  posts: Post[]
  mode?: 'index' | 'archive'
  title?: ReactNode
  titleAs?: 'h1' | 'h2' | 'div'
  desktopOnlyPinned?: boolean
}) {
  const TitleTag = titleAs

  if (!posts.length) {
    return (
      <div>
        {title ? <TitleTag className="mb-[30px] text-center text-[22px] font-medium leading-[25px] text-[#241c16] min-[1200px]:mb-0 min-[1200px]:font-normal">{title}</TitleTag> : null}
        <div className="py-12 text-center">
          <p className="text-[22px] leading-[28px] text-[#241c16]">No trade guides in this category yet</p>
          <p className="mt-2 text-[15px] text-[#4a4038]">Browse all trade guides for cut-list, material and job-work notes.</p>
          <Link href="/blog" className="mt-4 inline-flex text-[14px] font-medium text-[#5a3522] underline underline-offset-2">
            View all trade guides
          </Link>
        </div>
      </div>
    )
  }

  if (mode === 'archive') {
    return (
      <div>
        {title ? (
          <TitleTag className="mb-[30px] text-center text-[22px] font-medium leading-[22px] text-[#241c16] min-[992px]:mb-[35px] min-[992px]:text-[22px] min-[992px]:font-normal min-[992px]:leading-[25px]">
            {title}
          </TitleTag>
        ) : null}
        <LoadMorePosts posts={posts} />
      </div>
    )
  }

  const tiles1 = posts.slice(0, 3)
  const rows1 = posts.slice(3, 7)
  const tiles2 = posts.slice(7, 10)
  const stream = posts.slice(10)

  return (
    <div>
      {/* Desktop index: pinned tiles + 4 rows + next 3 tiles + load more stream */}
      <div className={cn(desktopOnlyPinned && 'hidden min-[1200px]:block')}>
        {title ? (
          <TitleTag className="mb-0 text-center text-[22px] font-normal leading-[25px] text-[#241c16]">{title}</TitleTag>
        ) : null}

        {tiles1.length ? (
          <div className="grid grid-cols-2 gap-x-[11px] gap-y-[11px] pb-[2px] pt-5 min-[1200px]:grid-cols-3 min-[1441px]:pb-8 min-[1441px]:pt-7">
            {tiles1.map((post) => (
              <BlogTile key={post.id} post={post} />
            ))}
          </div>
        ) : null}

        {rows1.length ? (
          <div className="grid grid-cols-1 gap-x-3 gap-y-8 pb-4 pt-5 min-[1200px]:grid-cols-2">
            {rows1.map((post) => (
              <BlogRow key={post.id} post={post} />
            ))}
            {rows1.length % 2 === 1 ? <BlogHelpCard /> : null}
          </div>
        ) : null}

        {tiles2.length ? (
          <div className="grid grid-cols-2 gap-x-[11px] gap-y-[11px] pb-[22px] pt-5 min-[1200px]:grid-cols-3 min-[1441px]:pb-8 min-[1441px]:pt-7">
            {tiles2.map((post) => (
              <BlogTile key={post.id} post={post} />
            ))}
          </div>
        ) : null}

        {stream.length ? (
          <div className={cn(tiles1.length || rows1.length || tiles2.length ? 'pt-4' : 'pt-5')}>
            <LoadMorePosts posts={stream} streamId="blog-stream-desktop" />
          </div>
        ) : null}
      </div>

      {/* Mobile index: single column cards, 6 initial + 2 per click */}
      <div className="min-[1200px]:hidden">
        {title ? (
          <TitleTag className="mb-[30px] text-center text-[22px] font-medium leading-[22px] text-[#241c16]">{title}</TitleTag>
        ) : null}
        <LoadMorePosts posts={posts} gridClassName="grid grid-cols-1 gap-y-8" streamId="blog-stream-mobile" />
      </div>
    </div>
  )
}

/** Fills the empty cell when the desktop row list has an odd number of guides. */
function BlogHelpCard() {
  return (
    <article className="flex h-full flex-col justify-center border border-[#e4d9cb] bg-[#f7f2e9] p-5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5a3522]">Need a hand?</p>
      <h3 className="mt-2 font-display text-[19px] font-medium leading-[24px] text-black">
        Not sure what your cut list needs?
      </h3>
      <p className="mt-2 text-[14px] leading-[21px] text-[#4a4038]">
        Send your sheet count, board grade, laminate and edge-tape details for a free nesting review and written quote from
        our Chettikulam job-work team.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] font-medium text-[#5a3522]">
        <Link href="/contact#enquiry" className="hover:underline">
          Send your cut list →
        </Link>
        <Link href="/offers" className="hover:underline">
          View price list →
        </Link>
      </div>
    </article>
  )
}
