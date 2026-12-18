import type { ReactNode } from 'react'
import { Breadcrumbs, type Crumb } from '@/components/layout/Breadcrumbs'
import { Container } from '@/components/ui/Section'

export function PageHero({
  eyebrow,
  title,
  description,
  crumbs,
  children,
}: {
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  crumbs?: Crumb[]
  children?: ReactNode
}) {
  return (
    <section className="relative overflow-hidden bg-evergreen-deep text-canvas">
      <div className="pointer-events-none absolute -right-24 -top-24 size-[26rem] rounded-full bg-brass/15 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-32 bottom-0 size-[22rem] rounded-full bg-evergreen-soft/70 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 bg-grain opacity-25" aria-hidden="true" />
      <Container className="relative py-10 md:py-14">
        {crumbs?.length ? <Breadcrumbs items={crumbs} tone="dark" /> : null}
        {eyebrow ? <p className="eyebrow mt-6 text-brass-light">{eyebrow}</p> : null}
        <h1 className="mt-3 max-w-4xl font-display text-[2.15rem] leading-[1.08] text-canvas sm:text-4xl md:text-[3.1rem]">{title}</h1>
        {description ? <p className="mt-4 max-w-2xl text-[0.9375rem] leading-relaxed text-canvas/70 md:text-lg">{description}</p> : null}
        {children ? <div className="mt-6">{children}</div> : null}
      </Container>
    </section>
  )
}
