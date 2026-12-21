import type { ReactNode } from 'react'
import { cn } from '@/lib/format'

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('container-page', className)}>{children}</div>
}

export function Section({
  children,
  className,
  tone = 'canvas',
  id,
}: {
  children: ReactNode
  className?: string
  tone?: 'canvas' | 'sand' | 'dark' | 'white'
  id?: string
}) {
  const tones = {
    canvas: 'bg-white text-body',
    sand: 'bg-sand text-body',
    dark: 'bg-[#4a4038] text-white/85',
    white: 'bg-white text-body',
  }
  return (
    <section id={id} className={cn('py-12 md:py-20', tones[tone], className)}>
      {children}
    </section>
  )
}

/** D'LIFE `.HeadingSec.cntr.linez` - centered heading sitting on a hairline rule. */
export function LineHeading({
  children,
  className,
  as: Tag = 'h2',
  wide = false,
  tone = 'white',
}: {
  children: ReactNode
  className?: string
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'div'
  wide?: boolean
  tone?: 'white' | 'sand'
}) {
  return (
    <div
      className={cn('dl-line-heading', wide && 'dl-line-heading-wide', className)}
      style={{ ['--dl-line-bg' as string]: tone === 'sand' ? '#f7f2e9' : '#fffdfa' }}
    >
      <Tag className="dl-line-heading-text">{children}</Tag>
    </div>
  )
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  tone = 'light',
  className,
  action,
}: {
  /** Accepted for call-site compatibility; D'LIFE-style section headings have no eyebrows. */
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  align?: 'left' | 'center'
  tone?: 'light' | 'dark'
  className?: string
  action?: ReactNode
}) {
  void eyebrow
  return (
    <div
      className={cn(
        'mb-8 flex flex-col gap-4 md:mb-11',
        align === 'center' ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between',
        className,
      )}
    >
      <div className={cn('max-w-3xl', align === 'center' && 'mx-auto')}>
        <h2
          className={cn(
            'font-display text-[22px] font-bold leading-[28px] text-black min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px]',
            tone === 'dark' && 'text-white',
          )}
        >
          {title}
        </h2>
        {description ? (
          <p className={cn('mt-3 text-[15px] leading-[22px] md:text-[16px] md:leading-[26px]', tone === 'dark' ? 'text-white/70' : 'text-body')}>
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}
