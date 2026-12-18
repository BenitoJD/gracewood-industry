import { ArrowRight, Check, Factory, ShieldCheck } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import { LeadForm } from '@/components/forms/LeadForm'
import { PageHero } from '@/components/layout/PageHero'
import { PROCESS_STEPS, ProcessSteps } from '@/components/sections/ProcessSteps'
import { JsonLd } from '@/components/seo/JsonLd'
import { ButtonLink } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { Container, Section, SectionHeading } from '@/components/ui/Section'
import { Placeholder } from '@/components/ui/SmartImage'
import { getGalleryAlbums, getLeadSettings, getServices, getSiteSettings, mediaUrl } from '@/lib/data'
import { breadcrumbSchema, buildMetadata, howToSchema } from '@/lib/seo'


export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: 'Our Factory & Quality — Inside Gracewood Industry',
    description:
      'Inside our Nagercoil factory: CNC routers, cold press, nesting, edge banding and side boring machines, multi-stage quality checks and our own installation team.',
    path: '/factory',
  })
}

const MACHINES = [
  { name: 'Cold Press Machine', desc: 'Bonds veneers and laminates evenly under sustained pressure for a flawless, warp-free finish — even in coastal humidity.' },
  { name: 'Nesting Machine', desc: 'Optimises panel layouts and cuts multiple parts in a single automated run — less waste, faster delivery, sharper pricing.' },
  { name: 'Edge Banding Machine', desc: 'Applies smooth, durable PVC or laminate edges that match your panel finish for a seamless, sealed look.' },
  { name: 'Side Boring Machine', desc: 'Drills hinge, dowel and fitting holes with perfect alignment, so doors hang straight and drawers glide evenly.' },
]

export default async function FactoryPage() {
  const [site, services, albums, leadSettings] = await Promise.all([getSiteSettings(), getServices(), getGalleryAlbums(), getLeadSettings()])
  const factoryAlbum = albums.find((a) => a.albumType === 'factory')
  const factoryImages: { url: string; caption: string | null }[] = []
  for (const item of factoryAlbum?.images || []) {
    const url = mediaUrl(item.image)
    if (url) factoryImages.push({ url, caption: item.caption ?? null })
  }
  void services

  return (
    <>
      <JsonLd
        id="factory-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Factory & quality', path: '/factory' }]),
          { '@type': 'AboutPage', name: 'Gracewood Industry Factory & Quality', url: `${process.env.NEXT_PUBLIC_SITE_URL || ''}/factory` },
          howToSchema({
            name: 'How Gracewood Industry designs, manufactures and installs custom home interiors',
            description: 'The five-step process from first consultation to handover at our Nagercoil factory.',
            steps: PROCESS_STEPS,
          }),
        ]}
      />
      <PageHero
        eyebrow="Factory & quality"
        title={
          <>
            Where your interiors are <em className="font-light italic text-brass-light">actually made.</em>
          </>
        }
        description="No outsourcing, no middlemen. Every Gracewood order is engineered, machined, finished and quality-checked at our own facility in Chettikulam, Nagercoil."
        crumbs={[{ name: 'Factory & quality', path: '/factory' }]}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="#visit" variant="brass" size="lg">
            Book a factory visit
          </ButtonLink>
          <ButtonLink href="/estimate" variant="outline" size="lg" className="border-canvas/30 text-canvas hover:bg-canvas hover:text-evergreen">
            Get a free estimate
          </ButtonLink>
        </div>
      </PageHero>

      {/* Stats */}
      <div className="border-b border-line bg-sand">
        <Container className="grid grid-cols-2 gap-6 py-7 md:grid-cols-4">
          {[
            { v: '0.1 mm', l: 'CNC cutting tolerance' },
            { v: '4', l: 'Core machines in-house' },
            { v: '100%', l: 'Quality-checked before dispatch' },
            { v: '8 days', l: 'Typical production window*' },
          ].map((s) => (
            <div key={s.l}>
              <p className="font-display text-3xl text-evergreen md:text-4xl">{s.v}</p>
              <p className="mt-1 text-sm text-body">{s.l}</p>
            </div>
          ))}
        </Container>
      </div>

      {/* Machines */}
      <Section tone="canvas">
        <Container>
          <SectionHeading
            eyebrow="Our machinery"
            title="The advanced equipment behind every finished piece"
            description="Each machine does one job exceptionally well — together they turn a stack of boards into furniture that fits to the millimetre."
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {MACHINES.map((m, i) => (
              <Reveal key={m.name} delay={i * 0.05}>
                <div className="flex h-full flex-col overflow-hidden rounded-card border border-line bg-card">
                  <div className="relative aspect-[4/3]">
                    {factoryImages[i]?.url ? (
                      <Image src={factoryImages[i].url!} alt={factoryImages[i].caption || m.name} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                    ) : (
                      <Placeholder seed={m.name} label={m.name} />
                    )}
                  </div>
                  <div className="p-5">
                    <span className="font-display text-sm text-brass">0{i + 1}</span>
                    <h3 className="mt-1.5 font-display text-xl text-ink">{m.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-body">{m.desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* Process */}
      <Section tone="sand">
        <Container>
          <SectionHeading eyebrow="From brief to handover" title="A process built to remove surprises" align="center" />
          <ProcessSteps />
          <p className="mt-6 text-center text-xs text-muted">*Typical production window for standard packages once drawings are approved and site is ready. Larger projects may take longer.</p>
        </Container>
      </Section>

      {/* Quality */}
      <Section tone="dark">
        <Container className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="eyebrow mb-4 text-brass-light">Quality control</p>
            <h2 className="font-display text-3xl text-canvas md:text-[2.6rem] md:leading-[1.08]">Checked at every stage — not just at the end</h2>
            <p className="mt-5 text-canvas/70">
              Our quality process follows the order from the day material arrives to the day your home is handed over. If something is off by even a millimetre, it does not leave the factory.
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {[
              { t: 'Material intake check', d: 'Board grade, thickness and moisture content verified before cutting.' },
              { t: 'Dimensional accuracy', d: 'Panels measured against approved CAD drawings.' },
              { t: 'Surface finish inspection', d: 'Scratches, finish consistency and colour matching checked under daylight.' },
              { t: 'Hardware trial fit', d: 'Hinges, channels and handles test-fitted before dispatch.' },
              { t: 'Protective packing', d: 'Edge-protected packing for damage-free transport to your site.' },
              { t: 'Handover checklist', d: 'A final walkthrough with you, signed off before we leave.' },
            ].map((q) => (
              <li key={q.t} className="rounded-card border border-canvas/10 bg-canvas/[0.04] p-5">
                <ShieldCheck className="size-5 text-brass-light" aria-hidden="true" />
                <h3 className="mt-3 font-display text-lg text-canvas">{q.t}</h3>
                <p className="mt-1 text-sm leading-relaxed text-canvas/65">{q.d}</p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      {/* Visit CTA */}
      <Section tone="canvas" id="visit" className="scroll-mt-24">
        <Container className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div>
            <p className="eyebrow mb-3">See it for yourself</p>
            <h2 className="font-display text-3xl text-ink md:text-[2.5rem] md:leading-[1.1]">Walk through our factory and experience centre</h2>
            <p className="mt-4 text-body">
              Touch the materials, see hardware demos and watch live CNC production. We’ll keep time aside for you — just tell us when you’d like to visit.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm text-body">
              <li className="flex items-start gap-2.5"><Factory className="mt-0.5 size-4 shrink-0 text-brass-dark" aria-hidden="true" /> {site.addressLines.join(', ')}</li>
              <li className="flex items-start gap-2.5"><Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" /> {site.hours}</li>
              <li className="flex items-start gap-2.5"><ArrowRight className="mt-0.5 size-4 shrink-0 text-brass-dark" aria-hidden="true" /> {site.phone}</li>
            </ul>
            <ButtonLink href={site.mapsUrl} variant="outline" size="md" className="mt-6" external>
              Open in Google Maps
            </ButtonLink>
          </div>
          <LeadForm
            source="contact"
            variant="compact"
            defaultCity="Nagercoil"
            interestLabel="Factory visit request"
            title="Book a factory visit"
            subtitle={`Leave your number — we’ll call within ${leadSettings.responseSlaMinutes || 5} minutes during business hours to confirm a slot.`}
            submitLabel="Request a visit"
            slaMinutes={leadSettings.responseSlaMinutes || 5}
            phone={site.phone}
            phoneE164={site.phoneE164}
            whatsappNumber={site.whatsappNumber}
            turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
          />
        </Container>
      </Section>
    </>
  )
}

export const dynamic = 'force-dynamic'
