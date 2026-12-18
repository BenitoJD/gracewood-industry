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
    canvas: 'bg-canvas text-body',
    sand: 'bg-sand text-body',
    dark: 'bg-dark text-canvas/80',
    white: 'bg-white text-body',
  }
  return (
    <section id={id} className={cn('py-14 md:py-24', tones[tone], className)}>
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
        'mb-8 flex flex-col gap-4 md:mb-12',
        align === 'center' ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between',
        className,
      )}
    >
      <div className={cn('max-w-2xl', align === 'center' && 'mx-auto')}>
        {eyebrow ? <p className={cn('eyebrow mb-3', tone === 'dark' && 'text-brass-light')}>{eyebrow}</p> : null}
        <h2 className={cn('text-3xl md:text-[2.75rem] md:leading-[1.08]', tone === 'dark' ? 'text-canvas' : 'text-ink')}>{title}</h2>
        {description ? (
          <p className={cn('mt-4 text-base md:text-lg', tone === 'dark' ? 'text-canvas/70' : 'text-body')}>{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}
