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
    dark: 'bg-[#4c4c4c] text-white/85',
    white: 'bg-white text-body',
  }
  return (
    <section id={id} className={cn('py-12 md:py-20', tones[tone], className)}>
      {children}
    </section>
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
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  align?: 'left' | 'center'
  tone?: 'light' | 'dark'
  className?: string
  action?: ReactNode
}) {
  return (
    <div
      className={cn(
        'mb-8 flex flex-col gap-4 md:mb-11',
        align === 'center' ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between',
        className,
      )}
    >
      <div className={cn('max-w-3xl', align === 'center' && 'mx-auto')}>
        {eyebrow ? <p className={cn('eyebrow mb-2.5 text-evergreen', tone === 'dark' && 'text-brass')}>{eyebrow}</p> : null}
        <h2 className={cn('text-display-md font-normal uppercase', tone === 'dark' && 'text-white')}>{title}</h2>
        {description ? (
          <p className={cn('mt-3 text-[15px] leading-relaxed md:text-base', tone === 'dark' ? 'text-white/70' : 'text-body')}>
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}
