import Link from 'next/link'
import { cn } from '@/lib/format'

function LampArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 90 148" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true" focusable="false">
      <path d="M45 0v34" stroke="#814882" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M30 34h30l16 36H14l16-36Z" fill="#e8d9eb" stroke="#814882" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M14 70h62" stroke="#814882" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M45 70v7" stroke="#814882" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="45" cy="83" r="6" fill="#f6eef7" stroke="#814882" strokeWidth="1.6" />
      <path d="M26 96l-5 9M45 100v10M64 96l5 9" stroke="#814882" strokeWidth="1.3" strokeLinecap="round" opacity="0.55" />
      <path d="M36 76c0 8 4 12 9 12s9-4 9-12" stroke="#814882" strokeWidth="1.1" opacity="0.35" />
    </svg>
  )
}

function ArmchairArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 300 190" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true" focusable="false">
      {/* floor line */}
      <path d="M18 178h264" stroke="#814882" strokeWidth="1.2" strokeLinecap="round" opacity="0.28" />
      {/* side table left */}
      <rect x="34" y="112" width="62" height="8" rx="2" fill="#e8d9eb" stroke="#814882" strokeWidth="1.6" />
      <path d="M42 120l-5 56M88 120l5 56M42 142h46" stroke="#814882" strokeWidth="1.6" strokeLinecap="round" />
      <rect x="56" y="86" width="30" height="26" rx="3" fill="#f6eef7" stroke="#814882" strokeWidth="1.4" />
      <path d="M71 86V70" stroke="#814882" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M58 70h26l8 16H50l8-16Z" fill="#e8d9eb" stroke="#814882" strokeWidth="1.4" strokeLinejoin="round" />
      {/* armchair */}
      <rect x="128" y="48" width="148" height="102" rx="26" fill="#f0e4f2" stroke="#814882" strokeWidth="1.8" />
      <rect x="142" y="62" width="120" height="72" rx="16" fill="#faf6fb" stroke="#814882" strokeWidth="1.4" />
      <rect x="108" y="86" width="34" height="76" rx="15" fill="#e8d9eb" stroke="#814882" strokeWidth="1.8" />
      <rect x="262" y="86" width="34" height="76" rx="15" fill="#e8d9eb" stroke="#814882" strokeWidth="1.8" />
      <rect x="126" y="122" width="152" height="42" rx="12" fill="#e8d9eb" stroke="#814882" strokeWidth="1.8" />
      <path d="M162 164l-6 22M242 164l6 22" stroke="#814882" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M182 88c10-8 24-8 34 0" stroke="#814882" strokeWidth="1.3" strokeLinecap="round" opacity="0.4" />
    </svg>
  )
}

/**
 * D'LIFE lavender #PlanningSec CTA banner ("Start Planning Your Home Interiors Now").
 * Illustration accents are original line art (hanging lamp left, armchair right).
 */
export function PlanningCta({
  heading = 'Start Planning Your Home Interiors Now',
  copy = '',
  ctaLabel = 'Get a Quick Estimate',
  href = '/estimate',
  className,
  id,
}: {
  heading?: string
  copy?: string
  ctaLabel?: string
  href?: string
  className?: string
  id?: string
}) {
  return (
    <section id={id} className={cn('bg-white pb-[28px] min-[992px]:pb-[98px]', className)}>
      <div className="container-page">
        <div className="relative overflow-hidden rounded-[10px] bg-[rgba(129,72,130,0.1)] px-[35px] pb-[195px] pt-[165px] text-center min-[992px]:px-0 min-[992px]:pb-[120px] min-[992px]:pt-[150px]">
          <LampArt className="pointer-events-none absolute left-[70px] top-0 h-[125px] w-[76px] min-[992px]:left-[105px] min-[992px]:h-[148px] min-[992px]:w-[90px]" />
          <ArmchairArt className="pointer-events-none absolute bottom-[25px] right-[16px] h-auto w-[190px] min-[992px]:bottom-[60px] min-[992px]:right-[32px] min-[992px]:w-[300px]" />

          <h2 className="relative z-10 mx-auto mb-[22px] max-w-[560px] font-display text-[26px] font-medium leading-[28.8px] text-black min-[992px]:mb-[25px] min-[992px]:text-[30px] min-[992px]:leading-[33.6px]">
            {heading}
          </h2>
          {copy ? (
            <p className="relative z-10 mx-auto mb-[22px] max-w-[560px] text-[15px] leading-[22px] text-[#4c4c4c] min-[992px]:mb-[26px] min-[992px]:text-[16px] min-[992px]:leading-[26px]">
              {copy}
            </p>
          ) : null}
          <Link href={href} className="dl-btn-main btn-sweep relative z-10">
            {ctaLabel}
          </Link>
        </div>
      </div>
    </section>
  )
}
