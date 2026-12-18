import type { Metadata } from 'next'
import { ServiceCard } from '@/components/cards/Cards'
import { PageHero } from '@/components/layout/PageHero'
import { ProcessSteps } from '@/components/sections/ProcessSteps'
import { CtaBand } from '@/components/sections/CtaBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { Container, Section, SectionHeading } from '@/components/ui/Section'
import { getServices } from '@/lib/data'
import { breadcrumbSchema, buildMetadata } from '@/lib/seo'


export async function generateMetadata(): Promise<Metadata> {
  const services = await getServices()
  return buildMetadata({
    title: 'Services: CNC Cutting, Panel Processing & Furniture Manufacturing',
    description:
      'Gracewood Industry services: CNC cutting, panel processing, furniture manufacturing, kitchen & wardrobes, assembly and quality control: all under one roof in Nagercoil.',
    path: '/services',
    image: services[0]?.heroImage,
  })
}

export default async function ServicesPage() {
  const services = await getServices()
  return (
    <>
      <JsonLd
        id="services-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Services', path: '/services' }]),
          {
            '@type': 'ItemList',
            name: 'Gracewood Industry Services',
            itemListElement: services.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name, url: `/services/${s.slug}` })),
          },
        ]}
      />
      <PageHero
        eyebrow="What we do"
        title={
          <>
            Complete wood fabrication: <em className="font-light italic text-brass-light">under one roof.</em>
          </>
        }
        description="From a single CNC-cut panel to a fully installed home interior, every service runs through our own Nagercoil facility and our own team."
        crumbs={[{ name: 'Services', path: '/services' }]}
      />

      <Section tone="canvas">
        <Container>
          <SectionHeading
            eyebrow="Our expertise"
            title="Six services that build your home"
            description="Whether you are a homeowner planning interiors or an architect, builder or hotel sourcing precision components, and we handle the full chain."
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => (
              <ServiceCard key={s.id} service={s} index={i} />
            ))}
          </div>
        </Container>
      </Section>

      <Section tone="sand">
        <Container>
          <SectionHeading eyebrow="How we work" title="From brief to handover in five clear steps" align="center" />
          <ProcessSteps />
        </Container>
      </Section>

      <CtaBand eyebrow="Need components or a full interior?" title="Send us your drawings or requirements, and we’ll quote in 48 hours." points={['CNC cutting from CAD files', 'Bulk orders for builders, hotels and offices', 'Factory-direct rates, itemised quotes']} />
    </>
  )
}

export const dynamic = 'force-dynamic'
