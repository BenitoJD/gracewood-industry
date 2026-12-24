import { LocalizedDate } from '@/components/i18n/LocalizedDate'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { SmartImage } from '@/components/ui/SmartImage'
import type { Post } from '@/lib/types'

/**
 * D'LIFE `.blogCard` - compact horizontal row (115px thumb on desktop, stacked 210px image on mobile).
 * Server-safe so it can render inside the client `LoadMorePosts` stream.
 */
export function BlogRow({ post }: { post: Post }) {
  return (
    <Link href={`/blog/${post.slug}`} className="group flex h-full flex-col min-[992px]:flex-row">
      <span className="relative block h-[210px] w-full shrink-0 overflow-hidden bg-[#f0e9de] min-[992px]:h-auto min-[992px]:w-[115px] min-[1441px]:w-[130px]">
        <SmartImage
          media={post.heroImage}
          label={post.title}
          seed={post.slug}
          sizes="(min-width: 1441px) 130px, (min-width: 992px) 115px, 100vw"
          className="object-cover transition-transform duration-[600ms] ease-out group-hover:scale-[1.08]"
        />
      </span>
      <div className="flex min-w-0 flex-1 flex-col items-start pt-4 min-[992px]:pl-[14px] min-[992px]:pr-[6px] min-[992px]:pt-0 min-[1441px]:pl-[22px] min-[1441px]:pr-[22px] min-[1441px]:max-[1551px]:pl-[18px] min-[1441px]:max-[1551px]:pr-3">
        <h3 className="mb-2 line-clamp-2 text-[18px] font-medium leading-[22px] text-black min-[1200px]:text-[17px] min-[1441px]:text-[18px]">{post.title}</h3>
        <p className="mb-[18px] text-[14px] leading-[normal] text-[#4a4038] min-[1200px]:mb-3.5 min-[1441px]:mb-[18px]">
          <LocalizedDate value={post.publishedAt} />
        </p>
        {post.excerpt ? (
          <p className="mb-3 line-clamp-3 text-justify text-[14px] leading-5 text-[#4a4038]">{post.excerpt}</p>
        ) : null}
        <span className="btn-sweep mt-auto inline-flex h-7 min-w-[86px] items-center justify-center bg-[#5a3522] px-2 text-[12px] leading-none text-white [--sweep-color:#7a5235]">
          Read Guide
        </span>
      </div>
    </Link>
  )
}
