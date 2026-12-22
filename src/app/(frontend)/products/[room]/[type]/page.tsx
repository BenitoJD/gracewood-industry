import { ArrowRight, ArrowUpRight, CheckCircle2, Clock, FileUp, PackageCheck, ShieldCheck } from 'lucide-react'
import type { Metadata } from 'next'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { notFound } from 'next/navigation'
import { BreadcrumbBar } from '@/components/layout/Breadcrumbs'
import { JsonLd } from '@/components/seo/JsonLd'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Section'
import { SmartImage } from '@/components/ui/SmartImage'
import { ModelGrid } from '@/components/products/ModelGrid'
import { ProductBanner } from '@/components/products/ProductBanner'
import { ProductCtaButton } from '@/components/products/ProductCtaButton'
import { getProductCtaChannels } from '@/components/products/ctaConfig'
import { ROOM_CAPTIONS, productDescription, typeIntro } from '@/components/products/copy'
import { getProductsByRoom, getProductsByType, getRooms, getTypeBySlugs, getTypesForRoom, one } from '@/lib/data'
import { cn } from '@/lib/format'
import { absoluteUrl, breadcrumbSchema } from '@/lib/seo'
import type { Media } from '@/lib/types'
import { buildLocalizedMetadata } from '@/i18n/server'

export async function generateStaticParams() {
  const rooms = await getRooms()
  const pairs: { room: string; type: string }[] = []
  for (const room of rooms) {
    const types = await getTypesForRoom(room.id)
    types.forEach((t) => pairs.push({ room: room.slug, type: t.slug }))
  }
  return pairs
}

type Props = { params: Promise<{ room: string; type: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { room: roomSlug, type: typeSlug } = await params
  const pair = await getTypeBySlugs(roomSlug, typeSlug)
  if (!pair) return {}
  const typeProducts = await getProductsByType(pair.type.id)
  const hasModels = typeProducts.length > 0
  return buildLocalizedMetadata({
    title: pair.type.seo?.title || (hasModels ? `${pair.type.name}: Machined Components` : `${pair.type.name}: Component Options`),
    description:
      pair.type.seo?.description ||
      pair.type.description ||
      pair.type.tagline ||
      ROOM_CAPTIONS[pair.room.slug || '']?.strong ||
      `CNC-machined ${pair.type.name.toLowerCase()} in Nagercoil: send your cut list, blueprint or DXF/DWG and Gracewood Industry returns labelled panels cut, pressed, banded and bored to your drawing.`,
    path: `/products/${pair.room.slug}/${pair.type.slug}`,
    image: pair.type.seo?.image || pair.type.heroImage,
    noIndex: pair.type.seo?.noIndex || !hasModels,
  })
}

export default async function TypePage({ params }: Props) {
  const { room: roomSlug, type: typeSlug } = await params
  const pair = await getTypeBySlugs(roomSlug, typeSlug)
  if (!pair) notFound()
  const { room, type } = pair
  const [products, channels, roomTypes] = await Promise.all([
    getProductsByType(type.id),
    getProductCtaChannels(),
    getTypesForRoom(room.id),
  ])

  const crumbs = [
    { name: room.name || '', path: `/products/${room.slug}` },
    { name: type.name || '', path: `/products/${room.slug}/${type.slug}` },
  ]
  const baseHref = `/products/${room.slug}/${type.slug}`
  const items = products.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    href: `${baseHref}/${p.slug}`,
    media: p.gallery?.[0] as Media | undefined,
  }))

  // Caption-less natural-ratio banner: type hero, else lead model photo, else room hero.
  const bannerImage = (type.heroImage as Media | null) ?? (products[0]?.gallery?.[0] as Media | undefined) ?? (room.heroImage as Media | null)

  // Single-product types get a feature row plus up to three other components from the same room.
  const single = products.length === 1 ? products[0] : null
  const roomProducts = single && roomTypes.length ? await getProductsByRoom(room.id, roomTypes.map((t) => t.id)) : []
  const typeSlugById = new Map(roomTypes.map((t) => [t.id, t.slug]))
  const otherItems = single
    ? roomProducts
        .filter((p) => p.id !== single.id)
        .slice(0, 3)
        .map((p) => {
          const category = one(p.category)
          const categoryId = category?.id ?? (typeof p.category === 'number' ? p.category : null)
          const modelTypeSlug = (categoryId != null ? typeSlugById.get(categoryId) : undefined) ?? category?.slug ?? type.slug
          return {
            id: p.id,
            slug: p.slug,
            name: p.name,
            href: `/products/${room.slug}/${modelTypeSlug}/${p.slug}`,
            media: (p.gallery?.[0] as Media | undefined) ?? null,
          }
        })
    : []

  const featureDescription = single
    ? (single.shortDescription || '').trim() ||
      (single.description || '').trim() ||
      productDescription(single, type, room)
    : ''
  const featureMaterials = (single?.materials ?? []).filter((value): value is string => Boolean(value))
  const featureFinishes = (single?.finishes ?? []).filter((value): value is string => Boolean(value))
  const featureSpecs = (single?.specs ?? [])
    .filter((spec) => Boolean(spec.label && spec.value) && !/lead\s*time/i.test(spec.label))
    .slice(0, 2)
  const materialChips = featureMaterials.slice(0, 3)
  const finishChips = featureFinishes.slice(0, 2)
  const extraMaterials = featureMaterials.length - materialChips.length
  const extraFinishes = featureFinishes.length - finishChips.length

  return (
    <>
      <JsonLd
        id="type-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, ...crumbs]),
          {
            '@type': 'CollectionPage',
            '@id': `${absoluteUrl(baseHref)}#collection`,
            name: `${type.name}: Machined Components`,
            url: absoluteUrl(baseHref),
            isPartOf: { '@id': `${absoluteUrl('/')}#website` },
            inLanguage: 'en-IN',
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: products.map((p, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                name: p.name,
                url: `${baseHref}/${p.slug}`,
              })),
            },
          },
        ]}
      />

      <ProductBanner variant="subcategory" image={bannerImage} seed={`type-${type.slug}`} />

      <BreadcrumbBar items={crumbs} />

      <section className="bg-white pb-[50px] pt-[30px] min-[576px]:pb-[80px] min-[576px]:pt-[35px]">
        <Container>
          <div className="mb-[55px] text-center min-[576px]:mb-[64px] min-[992px]:mb-[72px] min-[1441px]:mb-[80px]">
            <h1 className="mb-[15px] text-center text-[22px] font-bold leading-[28px] text-black min-[576px]:mb-[20px] min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:mb-[25px] min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px] min-[1441px]:mb-[30px] min-[1441px]:text-[40px] min-[1441px]:leading-[45px]">
              {type.name}
            </h1>
            <p className="text-justify text-[15px] leading-[22px] text-[#4a4038] min-[576px]:text-[16px] min-[576px]:leading-[26px]">
              {typeIntro(type, room.name)}
            </p>
          </div>

          {single ? (
            <>
              <div className="grid items-center gap-6 min-[992px]:grid-cols-12 min-[992px]:gap-8 min-[1200px]:gap-12">
                <div className="min-[992px]:col-span-7">
                  <div className="relative mx-auto aspect-square w-full max-w-[520px] overflow-hidden bg-[#14110d] shadow-[0_24px_50px_-28px_rgba(36,28,22,0.55)] ring-1 ring-[#2a1e16]/10 min-[992px]:max-w-none min-[1200px]:max-w-[600px] min-[1441px]:max-w-[640px]">
                    <SmartImage
                      media={single.gallery?.[0] as Media | undefined}
                      alt={one(single.gallery?.[0])?.alt || `${single.name} reference photo`}
                      label={single.name}
                      seed={single.slug}
                      sizes="(min-width: 1441px) 640px, (min-width: 1200px) 600px, (min-width: 992px) 50vw, (min-width: 576px) 520px, 100vw"
                    />
                  </div>
                </div>

                <div className="min-[992px]:col-span-5">
                  <div className="border border-[#e4d9cb] bg-[#fdfbf7] p-5 min-[576px]:p-7 min-[992px]:p-7 min-[1200px]:p-9">
                    <p className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8c5e1f]">
                      <span className="h-px w-5 bg-[#d9a441]" aria-hidden="true" />
                      {type.name}
                    </p>
                    <h2 className="font-display text-[26px] font-medium leading-[1.15] text-[#241c16] min-[576px]:text-[30px] min-[992px]:text-[30px] min-[1441px]:text-[36px]">
                      {single.name}
                    </h2>
                    <p className="mt-3 text-[15px] leading-[24px] text-[#4a4038] min-[576px]:text-[16px] min-[576px]:leading-[26px]">
                      {featureDescription}
                    </p>

                    {materialChips.length || finishChips.length || featureSpecs.length || single.leadTimeDays || single.warranty ? (
                      <div className="mt-5 space-y-4 border-t border-[#e4d9cb] pt-5">
                        {materialChips.length ? (
                          <div>
                            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6e665c]">Materials we machine</p>
                            <ul className="flex flex-wrap gap-1.5">
                              {materialChips.map((material) => (
                                <li
                                  key={material}
                                  className="inline-flex items-center rounded-full border border-[#e4d9cb] bg-[#f5efe6] px-2.5 py-1 text-[12px] leading-[1.35] text-[#241c16]"
                                >
                                  {material}
                                </li>
                              ))}
                              {extraMaterials > 0 ? (
                                <li className="inline-flex items-center rounded-full border border-dashed border-[#d8c9b5] px-2.5 py-1 text-[12px] leading-[1.35] text-[#6e665c]">
                                  +{extraMaterials} more
                                </li>
                              ) : null}
                            </ul>
                          </div>
                        ) : null}

                        {finishChips.length ? (
                          <div>
                            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6e665c]">Finish options</p>
                            <ul className="flex flex-wrap gap-1.5">
                              {finishChips.map((finish) => (
                                <li
                                  key={finish}
                                  className="inline-flex items-center rounded-full border border-[#e4d9cb] bg-[#f5efe6] px-2.5 py-1 text-[12px] leading-[1.35] text-[#241c16]"
                                >
                                  {finish}
                                </li>
                              ))}
                              {extraFinishes > 0 ? (
                                <li className="inline-flex items-center rounded-full border border-dashed border-[#d8c9b5] px-2.5 py-1 text-[12px] leading-[1.35] text-[#6e665c]">
                                  +{extraFinishes} more
                                </li>
                              ) : null}
                            </ul>
                          </div>
                        ) : null}

                        {featureSpecs.length || single.leadTimeDays || single.warranty ? (
                          <div>
                            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6e665c]">Machining specifications</p>
                            <ul className="flex flex-wrap gap-1.5">
                              {featureSpecs.map((spec) => (
                                <li
                                  key={`${spec.label}-${spec.value}`}
                                  className="inline-flex items-center gap-1.5 rounded-full border border-[#5a3522]/15 bg-[#5a3522]/[0.06] px-2.5 py-1 text-[12px] leading-[1.35]"
                                >
                                  <span className="text-[#5d6f64]">{spec.label}</span>
                                  <span className="font-medium text-[#5a3522]">{spec.value}</span>
                                </li>
                              ))}
                              {single.leadTimeDays ? (
                                <li className="inline-flex items-center gap-1.5 rounded-full border border-[#5a3522]/15 bg-[#5a3522]/[0.06] px-2.5 py-1 text-[12px] font-medium leading-[1.35] text-[#5a3522]">
                                  <Clock className="size-3.5 shrink-0" aria-hidden="true" />
                                  Lead time: {single.leadTimeDays} working days after cut-list approval
                                </li>
                              ) : null}
                              {single.warranty ? (
                                <li className="inline-flex items-center gap-1.5 rounded-full border border-[#5a3522]/15 bg-[#5a3522]/[0.06] px-2.5 py-1 text-[12px] leading-[1.35] text-[#5a3522]">
                                  <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
                                  {single.warranty}
                                </li>
                              ) : null}
                            </ul>
                          </div>
                        ) : null}
                      </div>
                    ) : null}

                    <div className="mt-6 flex flex-col items-start gap-3 min-[468px]:flex-row min-[468px]:flex-wrap min-[468px]:items-center">
                      <ProductCtaButton
                        label="Get a Quote for This Component"
                        interestLabel={`${single.name} (${type.name})`}
                        snapshot={{ kind: 'product', product: single.name, slug: single.slug, type: type.name, room: room.name }}
                        channels={channels}
                        className="mx-0"
                      />
                      <ButtonLink href={`${baseHref}/${single.slug}`} variant="outline" size="md" className="gap-1.5">
                        View full specifications
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </ButtonLink>
                    </div>
                  </div>
                </div>
              </div>

              {otherItems.length ? (
                <div className="mt-12 border-t border-[#e4d9cb] pt-9 min-[992px]:mt-16 min-[992px]:pt-12">
                  <div className="mb-6 flex flex-col gap-3 min-[576px]:flex-row min-[576px]:items-end min-[576px]:justify-between min-[992px]:mb-8">
                    <h2 className="font-display text-[24px] font-medium leading-tight text-[#241c16] min-[576px]:text-[28px]">
                      More components in {room.name}
                    </h2>
                    <Link
                      href={`/products/${room.slug}`}
                      className="group inline-flex w-fit items-center gap-1.5 text-[14px] font-medium text-[#5a3522] transition-colors duration-300 hover:text-[#7a5235]"
                    >
                      View all {room.name}
                      <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
                    </Link>
                  </div>
                  <div
                    className={cn(
                      'grid gap-x-2 gap-y-5 min-[576px]:gap-x-4 min-[992px]:gap-x-6',
                      otherItems.length === 1
                        ? 'max-w-[320px] grid-cols-1'
                        : otherItems.length === 2
                          ? 'grid-cols-2 min-[992px]:max-w-[820px]'
                          : 'grid-cols-3',
                    )}
                  >
                    {otherItems.map((item) => (
                      <Link
                        key={item.id}
                        href={item.href}
                        className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5a3522]"
                      >
                        <div className="relative aspect-square w-full overflow-hidden bg-[#14110d] ring-1 ring-[#2a1e16]/10">
                          <SmartImage
                            media={item.media}
                            alt={one(item.media)?.alt || `${item.name} reference photo`}
                            label={item.name}
                            seed={item.slug}
                            sizes="(min-width: 1200px) 430px, (min-width: 992px) 33vw, (min-width: 576px) 33vw, 33vw"
                            className="transition-transform duration-[600ms] ease-out group-hover:scale-[1.02]"
                          />
                        </div>
                        <div className="mt-2.5 flex items-start justify-between gap-1.5">
                          <span className="line-clamp-4 font-display text-[12px] font-medium leading-snug text-[#241c16] transition-colors duration-300 group-hover:text-[#5a3522] min-[576px]:line-clamp-2 min-[576px]:text-[15px] min-[992px]:text-[17px] min-[1200px]:text-[19px]">
                            {item.name}
                          </span>
                          <ArrowUpRight
                            className="mt-0.5 hidden size-3.5 shrink-0 text-[#8c5e1f] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 min-[576px]:block min-[576px]:size-4"
                            aria-hidden="true"
                          />
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              ) : null}
            </>
          ) : products.length ? (
            <ModelGrid items={items} initialDesktop={4} initialMobile={6} stepDesktop={3} stepMobile={3} ariaLabel={`${type.name} components`} />
          ) : (
            <div className="mx-auto max-w-xl text-center">
              <p className="text-[18px] font-medium leading-[1.4] text-black">Machined to your cut list</p>
              <p className="mt-2 text-[15px] leading-[24px] text-[#4a4038]">
                We machine every {type.name?.toLowerCase()} type to your cut list. Send your drawing or cut list and we will
                confirm the process, material options and a quote.
              </p>
            </div>
          )}

          <div className={cn('flex justify-center', single ? 'mt-10 min-[992px]:mt-12' : 'mt-[30px] min-[992px]:mt-[15px]')}>
            <ProductCtaButton
              label="Send Your Cut List for a Quote"
              interestLabel={`${type.name}: ${room.name}`}
              snapshot={{ kind: 'type', type: type.name, slug: type.slug, room: room.name }}
              channels={channels}
            />
          </div>

          <div className="mt-12 grid gap-6 border-t border-[#e4d9cb] pt-8 text-left min-[768px]:grid-cols-3 min-[992px]:mt-16 min-[992px]:gap-8 min-[992px]:pt-10">
            {[
              {
                icon: FileUp,
                title: 'Send your cut list',
                body: `Share DXF, DWG, PDF, Excel or a dimensioned sketch for your ${type.name?.toLowerCase()} with part names, finished sizes, board thickness, edge-band sides, grain direction and boring notes.`,
              },
              {
                icon: CheckCircle2,
                title: 'We check before machining',
                body: 'We review nesting layout, cut versus finished sizes, banding allowance, board grade and hardware pattern, then confirm the process, price and lead time in writing.',
              },
              {
                icon: PackageCheck,
                title: 'Collect labelled parts',
                body: 'Parts are checked against your approved list, labelled and packed by batch. Pick up at our Chettikulam factory, or we arrange delivery or Porter at actuals.',
              },
            ].map((item) => (
              <div key={item.title} className="flex flex-col">
                <span className="mb-3 grid size-10 place-items-center rounded-full bg-[#efe6d8] text-[#5a3522]">
                  <item.icon className="size-[18px]" aria-hidden="true" />
                </span>
                <h2 className="mb-2 font-display text-[21px] font-medium leading-tight text-[#241c16] min-[992px]:text-[23px]">{item.title}</h2>
                <p className="text-[14px] leading-[23px] text-[#4a4038] min-[576px]:text-[15px] min-[576px]:leading-[25px]">{item.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>
    </>
  )
}

export const dynamic = 'force-dynamic'
