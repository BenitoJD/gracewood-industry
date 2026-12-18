import { Check, Clock, MessageCircle, Ruler, ShieldCheck } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ProductCard } from '@/components/cards/Cards'
import { LeadForm } from '@/components/forms/LeadForm'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { Badge } from '@/components/ui/Badge'
import { ButtonLink } from '@/components/ui/Button'
import { Container, Section } from '@/components/ui/Section'
import { SmartImage } from '@/components/ui/SmartImage'
import { getLeadSettings, getProductBySlugs, getSiteSettings } from '@/lib/data'
import { formatINR, waLink } from '@/lib/format'
import { breadcrumbSchema, buildMetadata, productSchema } from '@/lib/seo'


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
  const [site, leadSettings] = await Promise.all([getSiteSettings(), getLeadSettings()])

  const path = `/products/${room.slug}/${type.slug}/${product.slug}`
  const crumbs = [
    { name: 'Products', path: '/products' },
    { name: room.name || '', path: `/products/${room.slug}` },
    { name: type.name || '', path: `/products/${room.slug}/${type.slug}` },
    { name: product.name || '', path },
  ]
  const gallery = product.gallery || []
  const waMessage = `Hi Gracewood Industry, I like the ${product.name} design (${type.name}). Please share the exact price for my space.`

  return (
    <>
      <JsonLd
        id="product-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, ...crumbs]),
          productSchema(product, `${process.env.NEXT_PUBLIC_SITE_URL || ''}${path}`),
        ]}
      />
      <PageHero eyebrow={`${room.name} · ${type.name}`} title={product.name || ''} description={product.shortDescription} crumbs={crumbs} />

      <Section tone="canvas" className="py-10 md:py-16">
        <Container className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Gallery */}
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <div className="relative aspect-[4/3] overflow-hidden rounded-card border border-line">
              <SmartImage media={gallery[0]} label={product.name} seed={product.slug} sizes="(min-width: 1024px) 55vw, 100vw" priority />
            </div>
            {gallery.length > 1 ? (
              <div className="mt-3 grid grid-cols-4 gap-3">
                {gallery.slice(1, 5).map((g, i) => (
                  <div key={i} className="relative aspect-square overflow-hidden rounded-card border border-line">
                    <SmartImage media={g} label={product.name} seed={`${product.slug}-${i}`} sizes="200px" />
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          {/* Sticky purchase panel */}
          <aside className="min-w-0 lg:sticky lg:top-28 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
            <div className="rounded-card border border-line bg-card p-6 shadow-soft md:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brass-dark">{type.name}</p>
                  <h2 className="mt-1 font-display text-2xl text-ink">{product.name}</h2>
                </div>
                <Badge tone="evergreen">Custom-made</Badge>
              </div>

              <div className="mt-5 border-y border-line py-4">
                <p className="text-xs text-muted">Indicative starting price</p>
                <p className="mt-1 font-display text-3xl text-evergreen" style={{ fontVariantNumeric: 'lining-nums tabular-nums' }}>
                  {product.startingPrice ? `From ${formatINR(product.startingPrice)}` : 'Price on request'}
                </p>
              </div>

              <ul className="mt-4 space-y-2 text-sm text-body">
                {product.leadTimeDays ? (
                  <li className="flex items-center gap-2">
                    <Clock className="size-4 text-brass-dark" aria-hidden="true" /> Produced in {product.leadTimeDays}–{product.leadTimeDays + 4} working days
                  </li>
                ) : null}
                {product.warranty ? (
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="size-4 text-success" aria-hidden="true" /> {product.warranty}
                  </li>
                ) : null}
                <li className="flex items-center gap-2">
                  <Ruler className="size-4 text-brass-dark" aria-hidden="true" /> Free site measurement included
                </li>
              </ul>

              <div className="mt-5 space-y-2.5">
                <ButtonLink href="#product-enquiry" variant="brass" size="lg" className="w-full">
                  Get exact price for my space
                </ButtonLink>
                <a
                  href={waLink(site.whatsappNumber, waMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-control bg-whatsapp text-sm font-semibold text-white"
                >
                  <MessageCircle className="size-4" aria-hidden="true" /> Send this design on WhatsApp
                </a>
                <ButtonLink href={`/estimate?pkg=signature`} variant="ghost" size="md" className="w-full">
                  Or build a full-home package →
                </ButtonLink>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-muted">
                Prices depend on dimensions, materials and hardware. Share your wall size and we’ll send a written quote, free.
              </p>
            </div>
          </aside>
          {/* Details */}
          <div className="min-w-0 lg:col-start-1 lg:row-start-2">
            {product.description ? (
              <div>
                <h2 className="font-display text-2xl text-ink">About this design</h2>
                <p className="mt-3 text-[1.0625rem] leading-relaxed text-body">{product.description}</p>
              </div>
            ) : null}

            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              {product.materials?.length ? (
                <div className="rounded-card border border-line bg-card p-5">
                  <h3 className="flex items-center gap-2 font-display text-lg text-ink">
                    <Ruler className="size-4 text-brass-dark" aria-hidden="true" /> Materials
                  </h3>
                  <ul className="mt-3 space-y-1.5 text-sm text-body">
                    {product.materials.map((m) => (
                      <li key={m} className="flex items-start gap-2">
                        <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" /> {m}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {product.finishes?.length ? (
                <div className="rounded-card border border-line bg-card p-5">
                  <h3 className="font-display text-lg text-ink">Finishes available</h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {product.finishes.map((f) => (
                      <Badge key={f} tone="sand" className="normal-case tracking-normal">
                        {f}
                      </Badge>
                    ))}
                  </div>
                  <p className="mt-3 text-xs text-muted">Bring your own inspiration. We can match most laminate, veneer and PU shades.</p>
                </div>
              ) : null}
            </div>

            {product.specs?.length ? (
              <div className="mt-6 overflow-hidden rounded-card border border-line bg-card">
                <h3 className="border-b border-line bg-canvas/60 px-5 py-3.5 font-display text-lg text-ink">Specifications</h3>
                <dl className="divide-y divide-line/70 text-sm">
                  {product.specs.map((s, i) => (
                    <div key={i} className="grid grid-cols-[130px_1fr] gap-4 px-5 py-3">
                      <dt className="text-muted">{s.label}</dt>
                      <dd className="font-medium text-ink">{s.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null}
          </div>
        </Container>
      </Section>

      {/* Enquiry */}
      <Section tone="sand" id="product-enquiry" className="scroll-mt-24 py-12 md:py-20">
        <Container className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div>
            <p className="eyebrow mb-3">Get it made for your home</p>
            <h2 className="font-display text-3xl text-ink md:text-[2.4rem] md:leading-[1.1]">Like the {product.name}? Let’s size it for your space.</h2>
            <p className="mt-4 text-body">
              Leave your number and we’ll call you within {leadSettings.responseSlaMinutes || 5} minutes during business hours to confirm measurements and prepare your exact quote.
            </p>
          </div>
          <LeadForm
            source="product_enquiry"
            interestLabel={`${product.name} (${type.name})`}
            snapshot={{ kind: 'product', product: product.name, slug: product.slug, type: type.name, room: room.name }}
            title={`Enquire about ${product.name}`}
            variant="compact"
            submitLabel="Get exact price"
            slaMinutes={leadSettings.responseSlaMinutes || 5}
            phone={site.phone}
            phoneE164={site.phoneE164}
            whatsappNumber={site.whatsappNumber}
            turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
          />
        </Container>
      </Section>

      {siblings.length ? (
        <Section tone="canvas">
          <Container>
            <div className="mb-8 flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow mb-2">More {type.name?.toLowerCase()} designs</p>
                <h2 className="font-display text-3xl text-ink">You may also like</h2>
              </div>
              <Link href={`/products/${room.slug}/${type.slug}`} className="hidden text-sm font-semibold text-evergreen link-underline sm:block">
                View all
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
              {siblings.slice(0, 4).map((p) => (
                <ProductCard key={p.id} product={p} href={`/products/${room.slug}/${type.slug}/${p.slug}`} />
              ))}
            </div>
          </Container>
        </Section>
      ) : null}
    </>
  )
}

export const dynamic = 'force-dynamic'
