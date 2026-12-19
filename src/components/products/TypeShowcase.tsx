import Link from 'next/link'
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
 * - ≥992px: alternating full-bleed #f8f8f8 / white rows; left copy + square purple View More,
 *   right 2-up preview tiles of the first two models (no labels).
 * - <992px: collapsible #f2f2f2 accordion (open header #9a6c9a) with copy, all models in a
 *   3-col grid of 126px photo tiles (name visible), and a centered #9a6c9a View More.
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
          <section key={type.id} className={cn('w-full', index % 2 === 0 ? 'min-[992px]:bg-[#f8f8f8]' : 'min-[992px]:bg-white')}>
            <Container>
              <TypeDisclosure title={type.name || 'Designs'}>
                {/* Mobile / tablet accordion body */}
                <div className="rounded-b-[5px] bg-[#f2f2f2] px-5 pb-[30px] pt-[30px] min-[992px]:hidden">
                  <p className="mb-[20px] text-justify text-[15px] leading-[22px] text-[#4c4c4c]">{intro}</p>

                  {products.length ? (
                    <>
                      <h4 className="mb-[18px] text-[18px] font-medium leading-[20.5px] text-black">{type.name} Models</h4>
                      <div className="-mx-[2px] -mt-[2px] mb-[22px] flex flex-wrap">
                        {mobileItems.map((item) => (
                          <div key={item.id} className="w-1/3 p-[2px]">
                            <ModelCard item={item} heightClass="h-[126px]" nameClass="pb-2 text-[12px]" sizes="33vw" />
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <p className="mb-[22px] text-[14px] leading-[22px] text-[#4c4c4c]">
                      Designs coming soon: share your requirement and our designers will create options for your space.
                    </p>
                  )}

                  <Link
                    href={href}
                    className="btn-sweep relative mx-auto flex h-[38px] w-[120px] items-center justify-center overflow-hidden rounded-[5px] bg-[#9a6c9a] text-[17px] font-normal leading-none text-white [--sweep-color:#996c9a] hover:text-white"
                  >
                    <span className="relative z-[1]">View More</span>
                  </Link>
                </div>

                {/* Desktop alternating row */}
                <div className="hidden min-[992px]:-mx-2 min-[992px]:grid min-[992px]:grid-cols-12 min-[992px]:pb-[50px] min-[992px]:pt-[70px]">
                  <div className="col-span-4 min-w-0 pl-2 pr-7 min-[1441px]:pr-12">
                    <h3 className="mb-[30px] text-[30px] font-bold leading-[33.6px] text-black">{type.name}</h3>
                    <p className="mb-[30px] text-justify text-[16px] leading-[26px] text-[#4c4c4c]">{intro}</p>
                    <Link
                      href={href}
                      className="btn-sweep relative inline-flex h-[38px] w-[120px] items-center justify-center overflow-hidden rounded-none bg-evergreen text-[17px] font-normal leading-none text-white [--sweep-color:#996c9a] hover:text-white"
                    >
                      <span className="relative z-[1]">View More</span>
                    </Link>
                  </div>

                  <div className="col-span-8 min-w-0 pl-2 pr-2 min-[1200px]:pl-[30px] min-[1441px]:pl-[50px]">
                    {products.length ? (
                      <div className="-m-1 flex flex-wrap">
                        {products.slice(0, 2).map((p) => (
                          <div key={p.id} className="w-1/2 p-1">
                            <Link
                              href={`${href}/${p.slug}`}
                              aria-label={p.name}
                              className="group relative block h-[230px] w-full overflow-hidden bg-[#ececec] min-[1200px]:h-[290px] min-[1441px]:h-[340px] min-[1551px]:h-[396px]"
                            >
                              <SmartImage
                                media={p.gallery?.[0]}
                                alt={p.name}
                                label={p.name}
                                seed={p.slug}
                                sizes="(min-width: 1551px) 430px, (min-width: 1441px) 420px, (min-width: 1200px) 422px, 50vw"
                                className="transition-transform duration-[600ms] ease-out group-hover:scale-[1.08]"
                              />
                            </Link>
                          </div>
                        ))}
                      </div>
                    ) : null}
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
