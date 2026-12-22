import type { ReactNode } from 'react'
import { cn } from '@/lib/format'

/** D'LIFE long-form body copy: 16/26 justified, 15/22 on phones. */
export const DL_BODY = 'text-[15px] leading-[22px] text-[#4a4038] text-justify min-[992px]:text-[16px] min-[992px]:leading-[26px]'

/** D'LIFE centered sentence-case section heading: 34/38 fw400 desktop, 22/28 fw500 mobile. */
export function DlHeading({
  children,
  as: Tag = 'h2',
  className,
  align = 'center',
  bold = false,
}: {
  children: ReactNode
  as?: 'h2' | 'h3' | 'h4'
  className?: string
  align?: 'center' | 'left'
  bold?: boolean
}) {
  return (
    <Tag
      className={cn(
        'font-display normal-case text-black',
        bold
          ? 'text-[22px] font-bold leading-[28px] min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px]'
          : 'text-[22px] font-medium leading-[28px] min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px]',
        align === 'center' ? 'text-center' : 'text-left',
        className,
      )}
    >
      {children}
    </Tag>
  )
}

/** D'LIFE white-cutout uppercase heading sitting on a hairline rule (mosaic section). */
export function CutoutHeading({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('relative mb-[25px] text-center min-[992px]:mb-[70px]', className)}>
      <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-[#e4d9cb]" aria-hidden="true" />
      <h2 className="relative inline-block bg-white px-2 text-[26px] font-normal uppercase leading-[28px] text-black min-[390px]:px-5 min-[992px]:px-10 min-[992px]:text-[28px] min-[992px]:leading-[normal]">
        {children}
      </h2>
    </div>
  )
}

/** D'LIFE thin purple map link row ("Location Map" with pin icon). */
export function MapLink({
  href,
  label = 'Location Map',
  className,
}: {
  href: string
  label?: string
  className?: string
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'inline-flex items-center gap-2 text-[16px] font-medium leading-none text-[#5a3522] transition-colors hover:text-[#4b3929] min-[992px]:text-[17px]',
        className,
      )}
    >
      <MapPinIcon />
      {label}
    </a>
  )
}

function MapPinIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-[21px] shrink-0"
      aria-hidden="true"
    >
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  )
}
