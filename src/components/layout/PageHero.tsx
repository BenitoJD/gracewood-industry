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
    <section className="relative isolate overflow-hidden bg-[#2b172c] text-white">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_88%_15%,rgba(129,72,130,0.65),transparent_48%),radial-gradient(circle_at_8%_95%,rgba(252,197,36,0.14),transparent_42%)]"
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute inset-0 bg-grain opacity-30" aria-hidden="true" />
      <Container className="relative py-9 md:py-14">
        {crumbs?.length ? <Breadcrumbs items={crumbs} tone="dark" /> : null}
        {eyebrow ? (
          <p className="mt-4 text-[11px] font-medium uppercase tracking-[0.22em] text-brass md:mt-6 md:text-[12px]">{eyebrow}</p>
        ) : null}
        <h1 className="mt-2 max-w-4xl text-display-lg text-white">{title}</h1>
        {description ? <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-white/75 md:mt-4 md:text-[17px]">{description}</p> : null}
        {children ? <div className="mt-5 md:mt-6">{children}</div> : null}
      </Container>
    </section>
  )
}
