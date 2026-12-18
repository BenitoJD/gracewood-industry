import { ArrowUpRight, Check, MapPin, Quote, ShieldCheck, Star } from 'lucide-react'
import Link from 'next/link'
import { Badge } from '@/components/ui/Badge'
import { SmartImage } from '@/components/ui/SmartImage'
import { one, many } from '@/lib/data'
import { cn, formatDate, formatINR, formatLakh, initials, savingPercent } from '@/lib/format'
import { BUDGET_LABELS, PROPERTY_LABELS } from '@/lib/labels'
import type { Location, PackageDoc, Post, Product, ProductCategory, Project, Service, Testimonial } from '@/lib/types'

/* ------------------------------ Package ------------------------------ */

export function PackageCard({ pkg, featured = false }: { pkg: PackageDoc; featured?: boolean }) {
  const save = savingPercent(pkg.originalPrice, pkg.offerPrice)
  const itemCount = (pkg.rooms || []).reduce((sum, r) => sum + (r.items?.length || 0), 0)
  return (
    <article
      className={cn(
        'group relative flex h-full flex-col bg-white shadow-[0_3px_25px_rgba(0,0,0,0.1)] transition-shadow duration-300 hover:shadow-[0_12px_40px_rgba(0,0,0,0.16)]',
        featured && 'ring-1 ring-brass/50',
      )}
    >
      <Link href={`/offers/${pkg.slug}`} className="pack-shine relative block aspect-[536/358] overflow-hidden bg-[#2b172c]" aria-label={`View ${pkg.title} package`}>
        <span className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.06]">
          <SmartImage
            media={pkg.heroImage}
            label={pkg.title}
            seed={pkg.slug}
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
          />
        </span>
        <span className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" aria-hidden="true" />
        <span className="absolute left-4 top-4 z-10 flex flex-wrap gap-2">
          <Badge tone="brass">Offer</Badge>
          {pkg.badge ? <Badge tone="evergreen">{pkg.badge}</Badge> : null}
        </span>
        {save ? (
          <span className="absolute right-4 top-4 z-10 bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#814882] shadow-soft">
            Save {save}%
          </span>
        ) : null}
        <span className="absolute inset-x-0 bottom-0 z-10 mx-auto flex min-h-[84px] w-fit min-w-[210px] max-w-[84%] flex-col items-center justify-center bg-white/70 px-5 py-2.5 text-center uppercase text-black">
          {pkg.eyebrow ? <span className="text-[13px] font-light leading-snug sm:text-[15px]">{pkg.eyebrow}</span> : null}
          <h3 className="mt-0.5 text-[23px] font-medium leading-tight tracking-[0.01em] text-black sm:text-[27px]">{pkg.title}</h3>
        </span>
      </Link>
      <div className="flex flex-1 flex-col px-5 pb-6 pt-5 text-center">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span className="text-[13px] uppercase tracking-[0.04em] text-[#4c4c4c]">Offer</span>
          <span className="text-[18px] text-[#4c4c4c] line-through decoration-1">{formatLakh(pkg.originalPrice)}</span>
          <span className="text-[22px] font-semibold text-[#814882]">{formatLakh(pkg.offerPrice)}*</span>
        </div>
        <p className="mt-2 text-[13.5px] leading-relaxed text-[#4c4c4c]">{pkg.tagline}</p>
        <p className="mt-1 text-[12px] text-[#818285]">
          {pkg.bhk}
          {pkg.people ? ` · ${pkg.people}` : ''} · {itemCount}+ inclusions across {pkg.rooms?.length || 0} rooms
        </p>

        {pkg.highlights?.length ? (
          <ul className="mx-auto mt-4 space-y-1.5 text-left text-[13px] text-[#4c4c4c]">
            {pkg.highlights.slice(0, 3).map((h) => (
              <li key={h} className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-[#814882]" aria-hidden="true" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-auto flex flex-wrap items-center justify-center gap-3 pt-6">
          <Link
            href={`/offers/${pkg.slug}`}
            className="inline-flex min-h-10 items-center justify-center border border-[#814882] px-5 py-2 text-[13px] font-medium text-[#814882] transition-colors duration-300 hover:bg-[#814882] hover:text-white"
          >
            View details
          </Link>
          <Link
            href={`/contact?package=${pkg.slug}#enquiry`}
            className="btn-sweep inline-flex min-h-10 items-center justify-center bg-[#814882] px-5 py-2 text-[13px] font-medium text-white [--sweep-color:#996c9a]"
          >
            Get quote
          </Link>
        </div>
      </div>
    </article>
  )
}

/* ------------------------------- Room -------------------------------- */

export function RoomCard({ room, typesCount, index = 0 }: { room: ProductCategory; typesCount?: number; index?: number }) {
  return (
    <Link
      href={`/products/${room.slug}`}
      className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-card p-3.5 text-canvas sm:p-5 md:p-6"
    >
      <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.04]">
        <SmartImage media={room.heroImage} label={room.name} seed={room.slug} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 50vw" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-evergreen-deep/90 via-evergreen-deep/25 to-transparent" />
      <div className="relative">
        <span className="hidden font-display text-xs text-brass-light sm:block">0{index + 1}</span>
        <h3 className="font-display text-[1.05rem] leading-tight text-canvas sm:mt-1 sm:text-2xl">{room.name}</h3>
        {room.tagline ? <p className="mt-1 hidden line-clamp-2 text-sm text-canvas/75 sm:block">{room.tagline}</p> : null}
        <span className="mt-2 inline-flex items-center gap-1 text-[0.6875rem] font-semibold text-brass-light min-[380px]:text-xs sm:mt-4 sm:gap-1.5 sm:text-sm">
          Explore{typesCount ? <span className="hidden min-[380px]:inline">· {typesCount} types</span> : null}
          <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:size-4" aria-hidden="true" />
        </span>
      </div>
    </Link>
  )
}

/* ------------------------------ Project ------------------------------ */

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link href={`/projects/${project.slug}`} className="group flex h-full flex-col overflow-hidden rounded-card border border-line bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-overlay">
      <div className="relative aspect-[4/3] overflow-hidden">
        <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-[1.04]">
          <SmartImage media={project.heroImage} label={project.title} seed={project.slug} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
        </div>
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {project.bhk ? <Badge tone="brass">{project.bhk}</Badge> : null}
          {project.style ? <Badge tone="evergreen">{project.style}</Badge> : null}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-muted">
          <MapPin className="size-3.5 text-brass-dark" aria-hidden="true" />
          {project.city}
          {project.areaSqft ? <span>· {project.areaSqft.toLocaleString('en-IN')} sq ft</span> : null}
        </div>
        <h3 className="mt-2 font-display text-xl text-ink transition-colors group-hover:text-evergreen">{project.title}</h3>
        {project.challenge ? <p className="mt-1.5 line-clamp-2 text-sm text-body">{project.challenge}</p> : null}
        <div className="mt-auto flex items-center justify-between pt-5 text-sm">
          <span className="font-medium text-evergreen">{project.budgetBand ? BUDGET_LABELS[project.budgetBand] : PROPERTY_LABELS[project.propertyType || ''] || 'View case study'}</span>
          <span className="inline-flex items-center gap-1 font-semibold text-brass-dark">
            View project <ArrowUpRight className="size-4" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  )
}

/* ------------------------------ Product ------------------------------ */

export function ProductCard({
  product,
  href,
  fromPrice = true,
}: {
  product: Product
  href: string
  fromPrice?: boolean
}) {
  const cover = product.gallery?.[0]
  return (
    <Link href={href} className="group flex h-full flex-col overflow-hidden rounded-card border border-line bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-soft">
      <div className="relative aspect-square overflow-hidden">
        <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-[1.04]">
          <SmartImage media={cover} label={product.name} seed={product.slug} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw" />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display text-lg leading-snug text-ink transition-colors group-hover:text-evergreen">{product.name}</h3>
        {product.materials?.length ? <p className="mt-1 line-clamp-1 text-xs text-muted">{product.materials.slice(0, 3).join(' · ')}</p> : null}
        {fromPrice ? (
          <p className="mt-auto pt-3 text-sm font-semibold text-evergreen">
            {product.startingPrice ? `From ${formatINR(product.startingPrice)}` : 'Price on request'}
          </p>
        ) : null}
      </div>
    </Link>
  )
}

/* ------------------------------- Post -------------------------------- */

export function PostCard({ post, featured = false }: { post: Post; featured?: boolean }) {
  const cat = one(post.category)
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-card border border-line bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-overlay',
        featured && 'md:col-span-2 md:flex-row',
      )}
    >
      <div className={cn('relative aspect-[16/10] overflow-hidden', featured && 'md:aspect-auto md:w-1/2')}>
        <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-[1.04]">
          <SmartImage media={post.heroImage} label={post.title} seed={post.slug} sizes="(min-width: 1024px) 33vw, 100vw" />
        </div>
        {cat ? <span className="absolute left-3 top-3 rounded-full bg-card/95 px-3 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-evergreen">{cat.name}</span> : null}
      </div>
      <div className={cn('flex flex-1 flex-col p-5', featured && 'md:justify-center md:p-8')}>
        <div className="flex items-center gap-2 text-xs text-muted">
          <span>{formatDate(post.publishedAt)}</span>
          {post.readTimeMinutes ? <span>· {post.readTimeMinutes} min read</span> : null}
        </div>
        <h3 className={cn('mt-2 font-display text-xl leading-snug text-ink transition-colors group-hover:text-evergreen', featured && 'md:text-3xl')}>{post.title}</h3>
        {post.excerpt ? <p className="mt-2 line-clamp-2 text-sm text-body">{post.excerpt}</p> : null}
        <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-brass-dark">
          Read article <ArrowUpRight className="size-4" aria-hidden="true" />
        </span>
      </div>
    </Link>
  )
}

/* ---------------------------- Testimonial ---------------------------- */

export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-0.5', className)} aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={cn('size-4', i < rating ? 'fill-brass text-brass' : 'text-line')} aria-hidden="true" />
      ))}
    </span>
  )
}

export function TestimonialCard({ t, compact = false, link = true }: { t: Testimonial; compact?: boolean; link?: boolean }) {
  const photo = one(t.photo)
  return (
    <figure className="flex h-full flex-col rounded-card border border-line bg-card p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft">
      <div className="flex items-center justify-between">
        <Stars rating={t.rating} />
        {t.verified ? (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
            <ShieldCheck className="size-4" aria-hidden="true" /> Verified client
          </span>
        ) : null}
      </div>
      <Quote className="mt-4 size-6 text-brass/60" aria-hidden="true" />
      <blockquote className={cn('mt-2 flex-1 text-[0.9375rem] leading-relaxed text-body', compact && 'line-clamp-5')}>
        {compact ? t.quote : `“${t.quote}”`}
      </blockquote>
      <figcaption className="mt-5 flex items-center gap-3 border-t border-line pt-4">
        {photo?.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo.url} alt={t.authorName} className="size-10 rounded-full object-cover" loading="lazy" />
        ) : (
          <span className="grid size-10 place-items-center rounded-full bg-sand text-sm font-semibold text-evergreen">{initials(t.authorName)}</span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink">{t.authorName}</p>
          <p className="truncate text-xs text-muted">
            {[t.homeType, t.city].filter(Boolean).join(' · ') || 'Gracewood client'}
          </p>
        </div>
        {link && t.slug && !compact ? (
          <Link
            href={`/testimonials/${t.slug}`}
            className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-brass-dark transition-colors hover:text-evergreen"
            aria-label={`Read the full review from ${t.authorName}`}
          >
            Read <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        ) : null}
      </figcaption>
    </figure>
  )
}

/* ------------------------------ Service ------------------------------ */

export function ServiceCard({ service, index }: { service: Service; index?: number }) {
  return (
    <Link
      href={`/services/${service.slug}`}
      className="group relative flex h-full flex-col rounded-card border border-line bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brass/50 hover:shadow-soft"
    >
      <span className="font-display text-sm text-brass">0{(index ?? 0) + 1}</span>
      <h3 className="mt-3 font-display text-xl text-ink transition-colors group-hover:text-evergreen">{service.name}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-body">{service.tagline}</p>
      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-evergreen">
        Learn more <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
      </span>
    </Link>
  )
}

/* ------------------------------ Location ----------------------------- */

export function LocationCard({ location }: { location: Location }) {
  return (
    <Link
      href={`/locations/${location.slug}`}
      className="group flex items-center justify-between gap-4 rounded-card border border-line bg-card p-5 transition-all hover:border-brass/50 hover:shadow-soft"
    >
      <div>
        <p className="font-display text-xl text-ink group-hover:text-evergreen">{location.city}</p>
        <p className="mt-0.5 text-sm text-muted">
          {location.state} · {location.isServiceArea === false ? 'Showroom & factory' : 'Service area'}
        </p>
      </div>
      <ArrowUpRight className="size-5 shrink-0 text-brass transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
    </Link>
  )
}

export { many }
