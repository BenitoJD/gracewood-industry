import type { Metadata } from 'next'
import Link from 'next/link'
import { ProjectCard } from '@/components/cards/Cards'
import { PageHero } from '@/components/layout/PageHero'
import { CtaBand } from '@/components/sections/CtaBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { Container, Section } from '@/components/ui/Section'
import { getProjects } from '@/lib/data'
import { cn } from '@/lib/format'
import { breadcrumbSchema, buildMetadata } from '@/lib/seo'


export async function generateMetadata(): Promise<Metadata> {
  const projects = await getProjects()
  return buildMetadata({
    title: 'Completed Projects — Home Interiors Case Studies',
    description:
      'Explore Gracewood Industry home interior projects across Nagercoil, Kanyakumari and Tirunelveli — scope, materials, timelines and real outcomes.',
    path: '/projects',
    image: projects[0]?.heroImage,
  })
}

type Props = { searchParams: Promise<{ style?: string; city?: string; bhk?: string }> }

export default async function ProjectsPage({ searchParams }: Props) {
  const sp = await searchParams
  const projects = await getProjects()

  const uniq = (values: (string | null | undefined)[]) =>
    Array.from(new Set(values.filter((v): v is string => typeof v === 'string' && v.length > 0)))
  const styles = uniq(projects.map((p) => p.style))
  const cities = uniq(projects.map((p) => p.city))
  const bhks = uniq(projects.map((p) => p.bhk))

  const filtered = projects.filter(
    (p) => (!sp.style || p.style === sp.style) && (!sp.city || p.city === sp.city) && (!sp.bhk || p.bhk === sp.bhk),
  )

  const buildHref = (patch: Record<string, string | undefined>) => {
    const params = new URLSearchParams()
    const merged = { style: sp.style, city: sp.city, bhk: sp.bhk, ...patch }
    Object.entries(merged).forEach(([k, v]) => {
      if (v) params.set(k, v)
    })
    const qs = params.toString()
    return qs ? `/projects?${qs}` : '/projects'
  }

  return (
    <>
      <JsonLd
        id="projects-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Projects', path: '/projects' }]),
          { '@type': 'CollectionPage', name: 'Gracewood Industry Projects', description: 'Completed home interior projects across Tamil Nadu and Kerala.' },
        ]}
      />
      <PageHero
        eyebrow="Completed projects"
        title={
          <>
            Homes we’ve delivered — <em className="font-light italic text-brass-light">in their own words.</em>
          </>
        }
        description="Every project below is a real home (shared with our clients’ consent). Open a case study to see the brief, materials, timeline and outcome — not just pretty photos."
        crumbs={[{ name: 'Projects', path: '/projects' }]}
      />

      <Section tone="canvas">
        <Container>
          <div className="space-y-3">
            <FilterRow label="Style" options={styles} active={sp.style} buildHref={(v) => buildHref({ style: v })} paramKey="style" />
            <FilterRow label="City" options={cities} active={sp.city} buildHref={(v) => buildHref({ city: v })} paramKey="city" />
            <FilterRow label="Size" options={bhks} active={sp.bhk} buildHref={(v) => buildHref({ bhk: v })} paramKey="bhk" />
          </div>
          <p className="mt-5 text-sm text-muted">
            Showing {filtered.length} of {projects.length} projects
          </p>

          {filtered.length ? (
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-card border border-dashed border-line bg-card p-10 text-center">
              <p className="font-display text-xl text-ink">No projects match those filters yet.</p>
              <Link href="/projects" className="mt-3 inline-flex text-sm font-semibold text-evergreen link-underline">
                Clear filters
              </Link>
            </div>
          )}
        </Container>
      </Section>

      <CtaBand eyebrow="Your home next?" title="Let’s design a home you’ll want to show off too." />
    </>
  )
}

function FilterRow({
  label,
  options,
  active,
  buildHref,
  paramKey,
}: {
  label: string
  options: string[]
  active?: string
  buildHref: (value: string | undefined) => string
  paramKey: string
}) {
  if (!options.length) return null
  void paramKey
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-14 shrink-0 text-xs font-semibold uppercase tracking-[0.12em] text-muted">{label}</span>
      <Link
        href={buildHref(undefined)}
        className={cn(
          'inline-flex h-9 items-center rounded-full border px-3.5 text-sm font-medium transition-colors',
          !active ? 'border-evergreen bg-evergreen text-canvas' : 'border-line bg-card text-body hover:border-evergreen/40',
        )}
      >
        All
      </Link>
      {options.map((opt) => (
        <Link
          key={opt}
          href={buildHref(active === opt ? undefined : opt)}
          className={cn(
            'inline-flex h-9 items-center rounded-full border px-3.5 text-sm font-medium transition-colors',
            active === opt ? 'border-evergreen bg-evergreen text-canvas' : 'border-line bg-card text-body hover:border-evergreen/40',
          )}
        >
          {opt}
        </Link>
      ))}
    </div>
  )
}

export const dynamic = 'force-dynamic'
