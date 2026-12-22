'use client'

import { useEffect, useState } from 'react'
import type { Post } from '@/lib/types'
import { BlogRow } from './BlogRow'

/**
 * D'LIFE `#blogList` load-more stream:
 * desktop shows 20 and adds 4 per click; mobile shows 6 and adds 2 per click.
 * The button hides when everything is visible (so it never renders with only 3 posts).
 * Initial items are server-rendered; items 6–19 stay visible on desktop without JS.
 */
export function LoadMorePosts({
  posts,
  gridClassName = 'grid grid-cols-1 gap-x-3 gap-y-8 min-[1200px]:grid-cols-2',
  streamId = 'blog-stream',
}: {
  posts: Post[]
  gridClassName?: string
  streamId?: string
}) {
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null)
  const [extra, setExtra] = useState(0)

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 992px)')
    const sync = () => {
      setIsDesktop(mq.matches)
    }
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  if (!posts.length) return null

  const initial = isDesktop ? 20 : 6
  const step = isDesktop ? 4 : 2
  const visible = isDesktop === null ? Math.min(posts.length, 20) : Math.min(posts.length, initial + extra)
  const showButton = isDesktop !== null && visible < posts.length

  return (
    <div>
      <div className={gridClassName} id={streamId}>
        {posts.map((post, i) => {
          let visibility = ''
          if (isDesktop === null) {
            visibility = i < 6 ? '' : i < 20 ? 'hidden min-[992px]:block' : 'hidden'
          } else {
            visibility = i < visible ? '' : 'hidden'
          }
          return (
            <div key={post.id} className={`min-w-0 ${visibility}`}>
              <BlogRow post={post} />
            </div>
          )
        })}
      </div>

      {showButton ? (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setExtra((n) => n + step)}
            aria-controls={streamId}
            className="btn-sweep mx-auto mt-7 flex w-fit items-center justify-center gap-2 text-[15px] text-[#5a3522] min-[576px]:mt-10 min-[992px]:mt-[55px] min-[992px]:h-[42px] min-[992px]:min-w-[144px] min-[992px]:rounded-none min-[992px]:bg-[#efe6d8] min-[992px]:text-[16px] min-[1200px]:mt-[75px] min-[1200px]:h-[43px] min-[1200px]:min-w-[165px] min-[1200px]:text-[18px] min-[1441px]:mt-[90px] min-[1441px]:h-[45px] min-[1441px]:min-w-[185px] min-[1441px]:text-[20px] [--sweep-color:#7a5235] min-[992px]:hover:text-white"
          >
            <span className="min-[576px]:pr-4 min-[992px]:pr-5 min-[1200px]:pr-[25px]">Load More Guides</span>
            <svg
              width="9"
              height="5"
              viewBox="0 0 13 8"
              fill="none"
              aria-hidden="true"
              className="min-[576px]:h-[6px] min-[576px]:w-[11px] min-[992px]:hidden"
            >
              <path d="M1 1l5.5 5.5L12 1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <svg
              width="13"
              height="8"
              viewBox="0 0 16 9"
              fill="none"
              aria-hidden="true"
              className="hidden min-[992px]:block min-[1441px]:h-[9px] min-[1441px]:w-4"
            >
              <path d="M1 1l7 7 7-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      ) : null}

      <p className="sr-only" aria-live="polite">
        Showing {visible} of {posts.length} guides
      </p>
    </div>
  )
}
