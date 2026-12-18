import { ArrowRight, Check, ClipboardList, Factory, Handshake, PencilRuler, Wrench } from 'lucide-react'
import type { Metadata } from 'next'
import { CtaBand } from '@/components/sections/CtaBand'
import { PROCESS_STEPS, ProcessSteps } from '@/components/sections/ProcessSteps'
import { PageHero } from '@/components/layout/PageHero'
import { JsonLd } from '@/components/seo/JsonLd'
import { ButtonLink } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { Container, Section, SectionHeading } from '@/components/ui/Section'
import { breadcrumbSchema, buildMetadata, howToSchema } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: 'Design ’N’ Build — One Team From First Sketch to Handover',
    description:
      'Gracewood Industry’s Design ’N’ Build model: design, factory production, installation and handover — all by one accountable team. Free consultation, 3D layouts and itemised quotes.',
    path: '/design-and-build',
  })
}

const PILLARS = [
  {
    icon: PencilRuler,
    title: 'Design',
    tagline: 'Layouts that work for how you actually live',
    points: ['Free consultation at home, at our centre or on WhatsApp', 'Site measurement and detailed drawings', '3D views, material and finish selection', 'Transparent, itemised quotation'],
  },
  {
    icon: Factory,
    title: 'Production',
    tagline: 'Precision manufacturing at our own factory',
    points: ['CAD drawings straight to the CNC router', 'Cold press lamination, nesting, edge banding and side boring', '710-grade Gurjan and BWP plywood options', 'Multi-stage quality checks before dispatch'],
  },
  {
    icon: Wrench,
    title: 'Execution',
    tagline: 'Delivered on time, fitted by our own team',
    points: ['Factory-finished modules arrive ready to install', 'Assembly and hardware fitting by trained in-house technicians', 'Dust control, daily clean-up and site care', 'Fitment, alignment and finish checks at every step'],
  },
  {
    icon: Handshake,
    title: 'Handover',
    tagline: 'A walkthrough, not a vanishing act',
    points: ['Final walkthrough with a signed handover checklist', 'Warranty documents and care guide', '10-year warranty on woodwork', 'Lifetime service support from the same team'],
  },
]

const COMPARISON = [
  { label: 'Accountability', integrated: 'One team owns design, production and installation', typical: 'Designer, contractor and carpenter blame each other' },
  { label: 'Quality control', integrated: 'Checked on our own machines, before dispatch', typical: 'Cut and finished at unknown workshops' },
  { label: 'Timeline', integrated: 'Factory scheduling keeps installation moving', typical: 'Delays whenever a vendor is late' },
  { label: 'Pricing', integrated: 'Factory-direct, itemised and transparent', typical: 'Dealer margins and surprise extras' },
  { label: 'After handover', integrated: 'Lifetime service support from the same team', typical: 'You chase whoever is still reachable' },
]

export default function DesignAndBuildPage() {
  return (
    <>
      <JsonLd
        id="design-build-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Design ’N’ Build', path: '/design-and-build' }]),
          {
            '@type': 'Service',
            name: 'Design ’N’ Build Home Interiors',
            serviceType: 'Design and build home interiors',
            provider: { '@id': `${process.env.NEXT_PUBLIC_SITE_URL || ''}/#organization` },
            areaServed: [{ '@type': 'City', name: 'Nagercoil' }, { '@type': 'City', name: 'Kanyakumari' }, { '@type': 'City', name: 'Tirunelveli' }, { '@type': 'City', name: 'Thiruvananthapuram' }],
          },
          howToSchema({ name: 'How the Gracewood Design ’N’ Build process works', steps: PROCESS_STEPS }),
        ]}
      />
      <PageHero
        eyebrow="Design ’N’ Build"
        title={
          <>
            One team from first sketch <em className="font-light italic text-brass-light">to final handover.</em>
          </>
        }
        description="Most projects fail in the gaps between the designer, the factory and the installer. In our Design ’N’ Build model there are no gaps — we design it, we make it, we fit it, and we stand behind it."
        crumbs={[{ name: 'Design ’N’ Build', path: '/design-and-build' }]}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/estimate" variant="brass" size="lg">
            Get a free estimate
          </ButtonLink>
          <ButtonLink href="/contact" variant="outline" size="lg" className="border-canvas/30 text-canvas hover:bg-canvas hover:text-evergreen">
            Talk to a designer
          </ButtonLink>
        </div>
      </PageHero>

      <Section tone="canvas">
        <Container>
          <SectionHeading
            eyebrow="Four pillars"
            title="Design, production, execution, handover — under one roof"
            description="Each stage is handled by Gracewood’s own people and checked before it moves to the next."
          />
          <div className="grid gap-5 md:grid-cols-2">
            {PILLARS.map((p, i) => (
              <Reveal key={p.title} delay={i * 0.05}>
                <div className="flex h-full flex-col rounded-card border border-line bg-card p-6 md:p-8">
                  <div className="flex items-center gap-4">
                    <span className="grid size-12 shrink-0 place-items-center rounded-card bg-evergreen text-brass-light">
                      <p.icon className="size-6" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-display text-sm text-brass">0{i + 1}</p>
                      <h3 className="font-display text-2xl text-ink">{p.title}</h3>
                    </div>
                  </div>
                  <p className="mt-3 font-medium text-evergreen">{p.tagline}</p>
                  <ul className="mt-4 space-y-2.5 text-[0.9375rem] text-body">
                    {p.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5">
                        <Check className="mt-1 size-4 shrink-0 text-success" aria-hidden="true" /> {pt}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      <Section tone="sand">
        <Container>
          <SectionHeading eyebrow="How it works" title="From brief to handover in five clear steps" align="center" />
          <ProcessSteps />
        </Container>
      </Section>

      <Section tone="canvas">
        <Container>
          <SectionHeading
            eyebrow="Why it matters"
            title="Integrated beats assembled — every time"
            description="What changes when design and build live under the same roof."
          />
          <div className="overflow-x-auto rounded-card border border-line bg-card">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-canvas">
                  <th scope="col" className="w-44 px-5 py-4 text-xs font-semibold uppercase tracking-[0.12em] text-muted">What matters</th>
                  <th scope="col" className="px-5 py-4 font-display text-lg text-evergreen">Gracewood Design ’N’ Build</th>
                  <th scope="col" className="px-5 py-4 text-muted">Typical piecemeal approach</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((row) => (
                  <tr key={row.label} className="border-b border-line last:border-0">
                    <th scope="row" className="px-5 py-4 font-medium text-ink">{row.label}</th>
                    <td className="px-5 py-4">
                      <span className="flex items-start gap-2 text-ink">
                        <Check className="mt-1 size-4 shrink-0 text-success" aria-hidden="true" /> {row.integrated}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-muted">{row.typical}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-xs text-muted">On mobile, swipe the table sideways to compare.</p>
          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-card border border-dashed border-brass/50 bg-sand/60 px-5 py-4 sm:flex-row sm:items-center md:px-6">
            <p className="flex items-start gap-2.5 text-sm text-body">
              <ClipboardList className="mt-0.5 size-5 shrink-0 text-brass-dark" aria-hidden="true" />
              <span>
                Prefer a ready-made starting point? Compare our <strong className="text-ink">Craft</strong>,{' '}
                <strong className="text-ink">Signature</strong> and <strong className="text-ink">Signature Luxe</strong> packages.
              </span>
            </p>
            <ButtonLink href="/offers" variant="primary" size="md" className="shrink-0">
              View packages <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          </div>
        </Container>
      </Section>

      <CtaBand eyebrow="Start with a conversation" title="Tell us about your home — we’ll handle the rest, end to end." />
    </>
  )
}
