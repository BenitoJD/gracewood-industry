import { LocalizedDate } from '@/components/i18n/LocalizedDate'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { SmartImage } from '@/components/ui/SmartImage'
import type { Post } from '@/lib/types'

/** D'LIFE `.blogBox` - 192px overlay tile used in the pinned 3-up feature rows. */
export function BlogTile({ post }: { post: Post }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group relative flex h-[192px] items-end overflow-hidden bg-[#2a1e16]"
      aria-label={post.title}
    >
      <SmartImage
        media={post.heroImage}
        label={post.title}
        seed={post.slug}
        sizes="(min-width: 1200px) 280px, (min-width: 992px) 50vw, 100vw"
        className="object-cover transition-transform duration-[600ms] ease-out group-hover:scale-[1.06]"
      />
      <span
        className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/85 via-black/40 to-transparent"
        aria-hidden="true"
      />
      <span className="relative z-10 flex w-full flex-wrap items-end gap-y-1.5 px-[18px] py-[14px]">
        <span className="mb-1.5 line-clamp-2 w-full text-[16px] font-medium leading-[18px] text-white">{post.title}</span>
        <span className="gw-blog-tile-meta flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <LocalizedDate
            value={post.publishedAt}
            className="whitespace-nowrap text-[13px] font-medium leading-5 text-[#e8c892]"
          />
          <span className="shrink-0 whitespace-nowrap text-[12px] font-medium leading-5 text-white transition-colors duration-300 group-hover:text-[#e8c892]">
            Read guide
          </span>
        </span>
      </span>
    </Link>
  )
}
