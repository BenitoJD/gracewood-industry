import { MessageCircle } from 'lucide-react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { BreadcrumbBar } from '@/components/layout/Breadcrumbs'
import { JsonLd } from '@/components/seo/JsonLd'
import { Container } from '@/components/ui/Section'
import { SmartImage } from '@/components/ui/SmartImage'
import { ModelGrid } from '@/components/products/ModelGrid'
import { ProductCtaButton } from '@/components/products/ProductCtaButton'
import { getProductCtaChannels } from '@/components/products/ctaConfig'
import { productDescription } from '@/components/products/copy'
import { getProductBySlugs } from '@/lib/data'
import { formatINR, waLink } from '@/lib/format'
import { breadcrumbSchema, buildMetadata, productSchema } from '@/lib/seo'
import type { Media } from '@/lib/types'

type Props = { params: Promise<{ room: string; type: string; model: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { room, type, model } = await params
  const data = await getProductBySlugs(room, type, model)
  if (!data) return {}
  const p = data.product
  return buildMetadata({
    title: p.seo?.title || `${p.name}: ${data.type.name}`,
    description: p.seo?.description || p.shortDescription || p.description?.slice(0, 155) || undefined,
    path: `/products/${room}/${type}/${model}`,
    image: p.seo?.image || p.gallery?.[0],
    noIndex: p.seo?.noIndex,
  })
}

export default async function ModelPage({ params }: Props) {
  const { room: roomSlug, type: typeSlug, model } = await params
  const data = await getProductBySlugs(roomSlug, typeSlug, model)
  if (!data) notFound()
  const { room, type, product, siblings } = data
  const channels = await getProductCtaChannels()

  const path = `/products/${room.slug}/${type.slug}/${product.slug}`
  const crumbs = [
    { name: room.name || '', path: `/products/${room.slug}` },
    { name: type.name || '', path: `/products/${room.slug}/${type.slug}` },
    { name: product.name || '', path },
  ]

  const gallery = product.gallery || []
  const description = productDescription(product, type, room)
  const paragraphs = description
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
  const snapshot = { kind: 'product', product: product.name, slug: product.slug, type: type.name, room: room.name }
  const interestLabel = `${product.name} (${type.name})`
  const waMessage = `Hi Gracewood Industry, I like the ${product.name} design (${type.name}). Please share the exact price for my space.`

  const siblingItems = siblings.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    href: `/products/${room.slug}/${type.slug}/${p.slug}`,
    media: p.gallery?.[0] as Media | undefined,
  }))

  return (
    <>
      <JsonLd
        id="product-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, ...crumbs]),
          productSchema(product, `${process.env.NEXT_PUBLIC_SITE_URL || ''}${path}`),
        ]}
      />

      <style>{`@media (max-width: 991px) { body:has(.product-model-page) > header.absolute { background-color: #f8f8f8; } }`}</style>
      <div className="product-model-page bg-[#f8f8f8] pt-[15px] min-[992px]:mt-10 min-[992px]:pt-10">
        <BreadcrumbBar items={crumbs} tone="sand" />

        <section className="pb-[55px] pt-[15px] min-[576px]:pb-[70px] min-[992px]:pb-[85px] min-[1441px]:pb-[100px]">
          <Container>
            {/* Contained hero photo */}
            <div className="relative mb-[22px] h-[200px] w-full overflow-hidden bg-[#ececec] min-[576px]:mb-7 min-[576px]:h-[320px] min-[768px]:mb-[34px] min-[768px]:h-[420px] min-[992px]:mb-10 min-[992px]:h-[510px] min-[1200px]:mb-[50px] min-[1200px]:h-[590px] min-[1441px]:mb-[58px] min-[1441px]:h-[680px] min-[1551px]:mb-[68px] min-[1551px]:h-[745px]">
              <SmartImage
                media={gallery[0]}
                alt={product.name}
                label={product.name}
                seed={product.slug}
                sizes="(min-width: 1200px) 1320px, 100vw"
                priority
              />
            </div>

            {/* White description card */}
            <div className="mb-5 bg-white px-[15px] pb-[55px] pt-[25px] min-[576px]:mb-10 min-[576px]:px-[30px] min-[576px]:pb-[60px] min-[576px]:pt-8 min-[992px]:mb-[60px] min-[992px]:px-[60px] min-[992px]:pb-[65px] min-[992px]:pt-10 min-[1441px]:mb-20 min-[1441px]:px-[90px] min-[1441px]:pb-[70px] min-[1441px]:pt-[50px]">
              <h1 className="mb-3 text-center text-[22px] font-bold leading-[28px] text-black min-[576px]:mb-[18px] min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:mb-6 min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px] min-[1441px]:mb-[30px] min-[1441px]:text-[40px] min-[1441px]:leading-[45px]">
                {product.name}
              </h1>
              <div className="pt-[3px] min-[576px]:pt-0 min-[768px]:pt-[7px] min-[992px]:pt-[1px] min-[1200px]:pt-[6px] min-[1441px]:pt-0">
                {paragraphs.map((para, i) => (
                  <p
                    key={i}
                    className="text-justify text-[15px] leading-[22px] text-[#4c4c4c] min-[576px]:text-[16px] min-[576px]:leading-[26px] [&+&]:mt-3"
                  >
                    {para}
                  </p>
                ))}
              </div>

              {/* Compact conversion strip (Gracewood price / lead time / quote actions) */}
              <div className="mt-7 border-t border-[#ececec] pt-6">
                <div className="flex flex-col items-center justify-center gap-x-7 gap-y-4 text-center min-[768px]:flex-row min-[768px]:flex-wrap">
                  <div>
                    <p className="text-[12px] uppercase tracking-[0.08em] text-[#818285]">Indicative starting price</p>
                    <p className="text-[22px] font-medium leading-tight text-[#814882]">
                      {product.startingPrice ? `From ${formatINR(product.startingPrice)}` : 'Price on request'}
                    </p>
                  </div>
                  <p className="max-w-[300px] text-[13px] leading-[20px] text-[#4c4c4c]">
                    {product.leadTimeDays
                      ? `Made in ${product.leadTimeDays}–${product.leadTimeDays + 4} working days`
                      : 'Made to your measurements'}
                    {product.warranty ? ` · ${product.warranty}` : ''} · Free site measurement
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <ProductCtaButton
                      label="Get exact price"
                      interestLabel={interestLabel}
                      snapshot={snapshot}
                      channels={channels}
                      className="h-[38px] min-h-0 rounded-[5px] px-4 text-[13px] min-[468px]:h-[38px] min-[468px]:rounded-[5px] min-[468px]:px-4 min-[468px]:text-[13px] min-[992px]:px-4"
                    />
                    <a
                      href={waLink(channels.whatsappNumber, waMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-[38px] items-center justify-center gap-1.5 rounded-[5px] border border-[#814882] px-4 text-[13px] font-medium text-[#814882] transition-colors hover:bg-[#814882] hover:text-white"
                    >
                      <MessageCircle className="size-4" aria-hidden="true" /> WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {siblings.length ? (
              <>
                <div className="relative mb-6 hidden text-center before:absolute before:left-0 before:top-1/2 before:h-px before:w-full before:bg-[#ddd] min-[576px]:block min-[992px]:mb-[35px] min-[1200px]:mb-[45px] min-[1441px]:mb-[55px]">
                  <h3 className="relative z-[1] mx-auto inline-block w-fit bg-[#f8f8f8] px-[30px] text-[20px] font-normal leading-[1.3] text-black min-[992px]:px-[38px] min-[1200px]:text-[26px] min-[1441px]:px-[48px] min-[1441px]:text-[30px]">
                    View More
                  </h3>
                </div>
                <ModelGrid
                  items={siblingItems}
                  initialDesktop={4}
                  initialMobile={6}
                  stepDesktop={4}
                  stepMobile={3}
                  ariaLabel={`More ${type.name} designs`}
                />
              </>
            ) : null}

            <div className="mt-[30px] flex justify-center min-[992px]:mt-[15px]">
              <ProductCtaButton
                label="Talk to an Interior Design Consultant"
                interestLabel={interestLabel}
                snapshot={snapshot}
                channels={channels}
              />
            </div>
          </Container>
        </section>
      </div>
    </>
  )
}

export const dynamic = 'force-dynamic'
