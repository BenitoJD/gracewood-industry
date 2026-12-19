import { Search } from 'lucide-react'
import Link from 'next/link'
import { SmartImage } from '@/components/ui/SmartImage'
import { cn, formatDate, formatLakh } from '@/lib/format'
import type { BlogCategory, PackageDoc, Post } from '@/lib/types'

/**
 * D'LIFE `.BlogSecRit` — square white sidebar boxes on the `#f8f8f8` shell:
 * Search, Categories, Most Popular Post, Recent Posts, Offer Package.
 */
export function BlogSidebar({
  categories,
  posts,
  pkg,
  activeCategory,
}: {
  categories: BlogCategory[]
  posts: Post[]
  pkg?: PackageDoc | null
  activeCategory?: string
}) {
  const popular = [...posts].sort((a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured))).slice(0, 3)
  const recent = posts.slice(0, 5)

  return (
    <div>
      {/* Search */}
      <section
        className="mb-[15px] bg-white px-5 pb-9 pt-6 min-[1200px]:mb-6 min-[1200px]:px-[26px] min-[1200px]:pb-[44px] min-[1200px]:pl-7 min-[1200px]:pt-[30px] min-[1551px]:pb-[62px] min-[1551px]:pl-[38px] min-[1551px]:pr-[34px] min-[1551px]:pt-[38px]"
        aria-labelledby="sidebar-search"
      >
        <h2 id="sidebar-search" className="text-[22px] font-medium leading-5 text-[#191919]">
          Search
        </h2>
        <form action="/search" method="get" role="search" className="relative mt-3 min-[1200px]:mt-[15px] min-[1551px]:mt-[18px]">
          <label htmlFor="blog-search" className="sr-only">
            Search here
          </label>
          <input
            id="blog-search"
            name="q"
            type="search"
            placeholder="Search here"
            className="h-12 w-full rounded-none border border-[#707070] bg-white py-2.5 pl-5 pr-14 text-[14px] text-[#4c4c4c] placeholder:text-[#6c757d] focus:border-[#814882] focus:outline-none min-[1200px]:h-[53px] min-[1200px]:pl-[25px] min-[1200px]:text-[15px] min-[1551px]:h-[58px] min-[1551px]:pl-[30px]"
          />
          <button
            type="submit"
            aria-label="Search"
            className="absolute right-0 top-0 flex h-full w-[50px] items-center justify-center text-[#b1b1b1] transition-colors hover:text-[#814882] min-[1200px]:w-[56px] min-[1551px]:w-[65px]"
          >
            <Search className="size-[18px] min-[1200px]:size-[21px] min-[1551px]:size-[25px]" aria-hidden="true" />
          </button>
        </form>
      </section>

      {/* Categories */}
      <section
        className="mb-[15px] bg-white px-5 pb-[30px] pt-[25px] min-[1200px]:mb-[18px] min-[1200px]:px-[34px] min-[1200px]:pb-[44px] min-[1200px]:pl-[27px] min-[1200px]:pt-8 min-[1551px]:mb-[22px] min-[1551px]:px-[50px] min-[1551px]:pb-[62px] min-[1551px]:pl-[35px] min-[1551px]:pt-10"
        aria-labelledby="sidebar-categories"
      >
        <h2 id="sidebar-categories" className="text-[22px] font-medium leading-5 text-[#191919]">
          Categories
        </h2>
        <ul className="mt-[18px] min-[1200px]:mt-[22px] min-[1551px]:mt-[28px]">
          <li className="border-b border-[#e2e2e2]">
            <Link
              href="/blog"
              className={cn(
                'flex py-3 pb-[14px] text-[15px] leading-[normal] text-[#4c4c4c] transition-colors duration-300 hover:text-[#814882] min-[1200px]:py-[13px] min-[1200px]:pb-[15px] min-[1200px]:text-[16px] min-[1441px]:text-[17px] min-[1551px]:py-[14px] min-[1551px]:pb-4 min-[1551px]:text-[18px]',
                !activeCategory && 'font-medium text-[#814882]',
              )}
            >
              All articles
            </Link>
          </li>
          {categories.map((c) => (
            <li key={c.id} className="border-b border-[#e2e2e2] last:border-b-0">
              <Link
                href={`/blog/category/${c.slug}`}
                className={cn(
                  'flex py-3 pb-[14px] text-[15px] leading-[normal] text-[#4c4c4c] transition-colors duration-300 hover:text-[#814882] min-[1200px]:py-[13px] min-[1200px]:pb-[15px] min-[1200px]:text-[16px] min-[1441px]:text-[17px] min-[1551px]:py-[14px] min-[1551px]:pb-4 min-[1551px]:text-[18px]',
                  activeCategory === c.slug && 'font-medium text-[#814882]',
                )}
              >
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Most Popular Post */}
      {popular.length ? (
        <section
          className="mb-5 bg-white px-5 pb-[38px] pt-[30px] min-[1200px]:mb-[25px] min-[1200px]:px-[25px] min-[1200px]:pb-[44px] min-[1200px]:pl-6 min-[1200px]:pt-8 min-[1551px]:mb-[30px] min-[1551px]:px-[45px] min-[1551px]:pb-[50px] min-[1551px]:pl-10 min-[1551px]:pt-[34px]"
          aria-labelledby="sidebar-popular"
        >
          <h2 id="sidebar-popular" className="mb-4 text-[22px] font-medium leading-5 text-[#191919] min-[1200px]:mb-[19px] min-[1551px]:mb-[22px]">
            Most Popular Post
          </h2>
          <div className="-my-[11px]">
            {popular.map((post) => (
              <div key={post.id} className="py-[11px]">
                <Link href={`/blog/${post.slug}`} className="group flex">
                  <span className="relative block w-[140px] shrink-0 overflow-hidden bg-[#f5f4f5] min-[1551px]:w-[175px]">
                    <SmartImage
                      media={post.heroImage}
                      label={post.title}
                      seed={post.slug}
                      sizes="(min-width: 1551px) 175px, 140px"
                      className="object-cover transition-transform duration-[600ms] ease-out group-hover:scale-[1.08]"
                    />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col items-start pl-[18px] min-[1551px]:pl-[28px]">
                    <span className="mb-1.5 line-clamp-3 text-[15px] font-normal leading-[21px] text-black transition-colors group-hover:text-[#814882] min-[1200px]:mb-3">
                      {post.title}
                    </span>
                    <span className="mb-[15px] text-[14px] leading-[normal] text-[#4c4c4c] min-[1200px]:mb-5 min-[1551px]:mb-[26px]">
                      {formatDate(post.publishedAt)}
                    </span>
                    <span className="btn-sweep mt-auto inline-flex h-7 min-w-[86px] items-center justify-center bg-[#814882] px-2 text-[12px] leading-none text-white [--sweep-color:#996c9a]">
                      Read More
                    </span>
                  </span>
                </Link>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Recent Posts */}
      {recent.length ? (
        <section
          className="mb-[22px] bg-white pb-[35px] pl-6 pr-[30px] pt-7 min-[1200px]:px-10 min-[1200px]:pb-[44px] min-[1200px]:pl-[30px] min-[1200px]:pt-[34px] min-[1551px]:mb-8 min-[1551px]:pb-14 min-[1551px]:pl-[38px] min-[1551px]:pr-16 min-[1551px]:pt-10"
          aria-labelledby="sidebar-recent"
        >
          <h2 id="sidebar-recent" className="text-[22px] font-medium leading-5 text-[#191919]">
            Recent Posts
          </h2>
          <ul className="mt-[25px] min-[1551px]:mt-[38px]">
            {recent.map((post) => (
              <li key={post.id} className="relative mb-2 pl-5 last:mb-0 min-[1551px]:mb-2.5 min-[1551px]:pl-[22px]">
                <span className="absolute left-0 top-[11px] size-[7px] rounded-full bg-[#814882]" aria-hidden="true" />
                <Link
                  href={`/blog/${post.slug}`}
                  className="text-[14px] leading-[26px] text-black transition-colors hover:text-[#814882] min-[1551px]:text-[15px] min-[1551px]:leading-[30px]"
                >
                  {post.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Offer Package */}
      {pkg ? (
        <section
          className="bg-white px-[18px] pb-9 pt-[22px] min-[1441px]:px-[30px] min-[1441px]:pb-[70px] min-[1441px]:pt-9"
          aria-labelledby="sidebar-offer"
        >
          <h2 id="sidebar-offer" className="mb-4 text-center text-[22px] font-medium leading-5 text-[#191919] min-[1441px]:mb-[22px]">
            Offer Package
          </h2>
          <Link href={`/offers/${pkg.slug}`} className="group block">
            <div className="relative h-[220px] w-full overflow-hidden bg-[#f5f4f5] min-[1441px]:h-[270px] min-[1551px]:h-[320px]">
              <SmartImage
                media={pkg.heroImage}
                label={pkg.title}
                seed={pkg.slug}
                sizes="(min-width: 1441px) 369px, 393px"
                className="object-cover transition-transform duration-[600ms] ease-out group-hover:scale-[1.06]"
              />
              <span className="absolute bottom-0 left-1/2 flex h-[85px] w-[220px] -translate-x-1/2 flex-col items-center justify-center bg-white/65 px-[13px] pb-[10px] pt-[18px] text-center uppercase text-black min-[1441px]:h-[100px] min-[1441px]:w-[265px]">
                {pkg.eyebrow ? (
                  <span className="text-[18px] font-normal leading-[22px] min-[1441px]:text-[22px]">{pkg.eyebrow}</span>
                ) : null}
                <span className="text-[24px] font-black leading-[29px] min-[1441px]:text-[29px] min-[1441px]:leading-[35px]">
                  {pkg.title}
                </span>
              </span>
            </div>
          </Link>
          <div className="bg-white px-[15px] pb-[35px] pt-[25px] text-center shadow-[0_3px_25px_rgba(0,0,0,0.1)]">
            <div className="flex flex-wrap items-center justify-center gap-y-0.5">
              <span className="mr-[15px] text-[12px] uppercase leading-6 text-[#4c4c4c] min-[1441px]:text-[14px]">Offer</span>
              <span className="relative mr-2 inline-block text-[20px] leading-6 text-[#4c4c4c] min-[1441px]:text-[22px]">
                {formatLakh(pkg.originalPrice)}
                <span
                  className="absolute left-0 top-1/2 h-[2px] w-full -translate-y-1/2 rotate-[10deg] bg-[#dc3545]"
                  aria-hidden="true"
                />
              </span>
              <span className="text-[22px] font-semibold leading-[27px] text-[#814882] min-[1441px]:text-[27px]">
                {formatLakh(pkg.offerPrice)}*
              </span>
            </div>
            <p className="mt-1.5 text-[13px] uppercase leading-[normal] text-black">{pkg.tagline}</p>
            <Link
              href={`/offers/${pkg.slug}`}
              className="btn-sweep mx-auto mt-4 flex h-[45px] w-fit min-w-[208px] items-center justify-center rounded-lg bg-[#814882] px-5 text-center text-[13px] font-medium leading-[normal] text-white"
            >
              Discuss Your Home Interiors
            </Link>
          </div>
        </section>
      ) : null}
    </div>
  )
}
