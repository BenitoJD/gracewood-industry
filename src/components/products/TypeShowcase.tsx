import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { Container } from '@/components/ui/Section'
import { SmartImage } from '@/components/ui/SmartImage'
import type { Product, ProductCategory } from '@/lib/types'
import { cn } from '@/lib/format'
import { ModelCard } from './ModelCard'
import { TypeDisclosure } from './TypeDisclosure'

export type TypeShowcaseRow = {
  type: ProductCategory
  products: Product[]
  intro: string
}

/**
 * D'LIFE category template rows:
 * - ≥992px: alternating full-bleed #f7f2e9 / white rows; left copy + square purple View More,
 *   right 2-up preview tiles of the first two components (no labels).
 * - <992px: collapsible #f3ede3 accordion (open header #7a5235) with copy, all components in a
 *   3-col grid of 126px photo tiles (name visible), and a centered #7a5235 View More.
 * Types with zero products keep copy + View More and hide the empty preview grid.
 */
export function TypeShowcase({ room, rows }: { room: ProductCategory; rows: TypeShowcaseRow[] }) {
  if (!rows.length) return null

  return (
    <div className="mb-[30px] mt-[70px] space-y-2 min-[992px]:mb-[55px] min-[992px]:mt-[80px]">
      {rows.map(({ type, products, intro }, index) => {
        const href = `/products/${room.slug}/${type.slug}`
        const mobileItems = products.map((p) => ({
          id: p.id,
          slug: p.slug,
          name: p.name,
          href: `${href}/${p.slug}`,
          media: p.gallery?.[0],
        }))

        return (
          <section key={type.id} className={cn('w-full', index % 2 === 0 ? 'min-[992px]:bg-[#f7f2e9]' : 'min-[992px]:bg-white')}>
            <Container>
              <TypeDisclosure title={type.name || 'Components'}>
                {/* Mobile / tablet accordion body */}
                <div className="rounded-b-[5px] bg-[#f3ede3] px-5 pb-[30px] pt-[30px] min-[992px]:hidden">
                  <p className="mb-[20px] text-justify text-[15px] leading-[22px] text-[#4a4038]">{intro}</p>

                  {products.length ? (
                    <>
                      <h4 className="mb-[18px] text-[18px] font-medium leading-[20.5px] text-black">Available Components</h4>
                      <div className="-mx-[2px] -mt-[2px] mb-[22px] flex flex-wrap">
                        {mobileItems.map((item) => (
                          <div key={item.id} className={products.length === 1 ? 'w-1/2 p-[2px]' : 'w-1/3 p-[2px]'}>
                            <ModelCard
                              item={item}
                              heightClass={products.length === 1 ? 'h-[170px]' : 'h-[126px]'}
                              nameClass="pb-2 text-[12px]"
                              sizes={products.length === 1 ? '50vw' : '33vw'}
                            />
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="relative mb-[22px] h-[170px] w-full overflow-hidden bg-[#f0e9de] min-[576px]:h-[240px]">
                        <SmartImage
                          media={room.heroImage}
                          alt={`${room.name} by Gracewood Industry`}
                          label={type.name}
                          seed={`type-${type.slug}`}
                          sizes="(min-width: 576px) 640px, 100vw"
                        />
                      </div>
                      <p className="mb-[22px] text-[14px] leading-[22px] text-[#4a4038]">
                        Every part is machined to your approved cut list or drawing. Send yours for a nesting review and
                        written quote.
                      </p>
                    </>
                  )}

                  <Link
                    href={href}
                    className="btn-sweep relative mx-auto flex min-h-[44px] min-w-[120px] max-w-full items-center justify-center overflow-hidden rounded-[5px] bg-[#7a5235] px-4 py-2 text-center text-[17px] font-normal leading-tight text-white [--sweep-color:#7a5235] hover:text-white"
                  >
                    <span className="relative z-[1]">View More</span>
                  </Link>
                </div>

                {/* Desktop alternating row */}
                <div className="hidden min-[992px]:-mx-2 min-[992px]:grid min-[992px]:grid-cols-12 min-[992px]:pb-[50px] min-[992px]:pt-[70px]">
                  {/* Laptop screens (<1441px) give the copy 5 of 12 columns so long intros don't
                      get squeezed into a narrow justified strip; 4/8 matches D'LIFE from 1441px up. */}
                  <div className="col-span-5 min-w-0 pl-2 pr-5 min-[1200px]:pr-7 min-[1441px]:col-span-4 min-[1441px]:pr-12">
                    <h3 className="mb-[30px] text-[26px] font-bold leading-[30px] text-black min-[1200px]:text-[30px] min-[1200px]:leading-[33.6px]">{type.name}</h3>
                    <p className="mb-[30px] text-left text-[16px] leading-[26px] text-[#4a4038] min-[1441px]:text-justify">{intro}</p>
                    <Link
                      href={href}
                      className="btn-sweep relative inline-flex min-h-[44px] min-w-[120px] max-w-full items-center justify-center overflow-hidden rounded-none bg-evergreen px-4 py-2 text-center text-[17px] font-normal leading-tight text-white [--sweep-color:#7a5235] hover:text-white"
                    >
                      <span className="relative z-[1]">View More</span>
                    </Link>
                  </div>

                  <div className="col-span-7 min-w-0 pl-2 pr-2 min-[1200px]:pl-[30px] min-[1441px]:col-span-8 min-[1441px]:pl-[50px]">
                    {products.length ? (
                      <div className="-m-1 flex flex-wrap">
                        {products.slice(0, 2).map((p) => {
                          const isSingle = products.length === 1
                          const cover = p.gallery?.[0]
                          const coverAlt =
                            cover && typeof cover === 'object' && 'alt' in cover && typeof cover.alt === 'string' && cover.alt
                              ? cover.alt
                              : `${p.name} reference photo`
                          return (
                            <div key={p.id} className={isSingle ? 'w-full p-1' : 'w-1/2 p-1'}>
                              <Link
                                href={`${href}/${p.slug}`}
                                aria-label={p.name}
                                className="group relative block h-[230px] w-full overflow-hidden bg-[#f0e9de] min-[1200px]:h-[260px] min-[1340px]:h-[290px] min-[1441px]:h-[340px] min-[1551px]:h-[396px]"
                              >
                                <SmartImage
                                  media={cover}
                                  alt={coverAlt}
                                  label={p.name}
                                  seed={p.slug}
                                  sizes={
                                    isSingle
                                      ? '(min-width: 1551px) 860px, (min-width: 1200px) 844px, (min-width: 992px) 60vw, 100vw'
                                      : '(min-width: 1551px) 430px, (min-width: 1441px) 420px, (min-width: 1200px) 422px, 50vw'
                                  }
                                  className="transition-transform duration-[600ms] ease-out group-hover:scale-[1.06]"
                                />
                              </Link>
                            </div>
                          )
                        })}
                      </div>
                    ) : (
                      <div className="relative block h-[230px] w-full overflow-hidden bg-[#f0e9de] min-[1200px]:h-[260px] min-[1340px]:h-[290px] min-[1441px]:h-[340px] min-[1551px]:h-[396px]">
                        <SmartImage
                          media={room.heroImage}
                          alt={`${room.name} by Gracewood Industry`}
                          label={type.name}
                          seed={`type-${type.slug}`}
                          sizes="(min-width: 1551px) 860px, (min-width: 1200px) 844px, 60vw"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </TypeDisclosure>
            </Container>
          </section>
        )
      })}
    </div>
  )
}
