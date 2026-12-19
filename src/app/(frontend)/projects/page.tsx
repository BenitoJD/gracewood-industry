import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHero } from '@/components/layout/PageHero'
import { ProjectFilters, type ProjectFilterGroup } from '@/components/projects/ProjectFilters'
import { ProjectShowcase, type ShowcaseProject } from '@/components/projects/ProjectShowcase'
import { JsonLd } from '@/components/seo/JsonLd'
import { Container } from '@/components/ui/Section'
import { getProjects, mediaUrl } from '@/lib/data'
import { breadcrumbSchema, buildMetadata } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const projects = await getProjects()
  return buildMetadata({
    title: 'Project Case Studies: Home Interior Design Concepts',
    description:
      'Explore Gracewood Industry home interior case studies across Nagercoil, Kanyakumari and Tirunelveli: design concepts, materials, planned timelines and details.',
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

  const filterGroups: ProjectFilterGroup[] = [
    {
      label: 'Style',
      allHref: buildHref({ style: undefined }),
      allActive: !sp.style,
      options: styles.map((opt) => ({
        label: opt,
        href: buildHref({ style: sp.style === opt ? undefined : opt }),
        active: sp.style === opt,
      })),
    },
    {
      label: 'City',
      allHref: buildHref({ city: undefined }),
      allActive: !sp.city,
      options: cities.map((opt) => ({
        label: opt,
        href: buildHref({ city: sp.city === opt ? undefined : opt }),
        active: sp.city === opt,
      })),
    },
    {
      label: 'Size',
      allHref: buildHref({ bhk: undefined }),
      allActive: !sp.bhk,
      options: bhks.map((opt) => ({
        label: opt,
        href: buildHref({ bhk: sp.bhk === opt ? undefined : opt }),
        active: sp.bhk === opt,
      })),
    },
  ]

  const showcase: ShowcaseProject[] = filtered.map((p) => {
    const urls = [
      mediaUrl(p.heroImage),
      mediaUrl(p.afterImage),
      ...(p.gallery || []).map((g) => mediaUrl(g.image)),
    ].filter((u): u is string => Boolean(u))
    const unique = Array.from(new Set(urls))
    return {
      id: p.id,
      slug: p.slug,
      title: p.title,
      city: p.city,
      images: unique.map((src, i) => ({ src, alt: `${p.title} interior ${i + 1}` })),
    }
  })

  return (
    <>
      <JsonLd
        id="projects-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Projects', path: '/projects' }]),
          {
            '@type': 'CollectionPage',
            name: 'Gracewood Industry Projects',
            description: 'Completed home interior projects across Tamil Nadu and Kerala.',
          },
        ]}
      />
      <PageHero
        titleTag="div"
        title={
          <>
            <span className="border-b-2 border-white">Timely Project Completion</span>{' '}
            <em>Ensuring Satisfaction</em>
          </>
        }
      />

      <section className="bg-white pt-[35px] min-[992px]:pt-[70px]">
        <Container className="mb-6 min-[992px]:mb-0">
          <h1 className="mb-[25px] text-center text-[22px] font-bold leading-[28px] text-black min-[992px]:mb-[35px] min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px]">
            {projects.length} Project Case Studies Across Tamil Nadu &amp; Kerala
          </h1>
          <p className="mx-auto max-w-[1320px] text-justify text-[15px] leading-[22px] text-[#4c4c4c] min-[576px]:text-base min-[576px]:leading-[26px]">
            The case studies below show how we plan compact 2BHK apartments, spacious independent houses and coastal
            villas, handling design, factory production and installation under one roof so interiors are delivered on
            time and finished to last. Each concept is planned around how a family lives, manufactured on our own CNC
            lines in Nagercoil and installed by our in-house team. Open a case study to see the brief, materials, planned
            timeline and design approach, then book a free consultation to start planning yours. Images are design
            visuals; final finishes and site conditions may vary. You can also filter the showcase by style, city or home
            size to find a concept close to your own plan.
          </p>
          <div className="mt-8 flex justify-center">
            <Link href="/contact#enquiry" className="dl-btn-main btn-sweep [--sweep-color:#996c9a]">
              Get a Free Design Consultation
            </Link>
          </div>
        </Container>
      </section>

      {filtered.length ? (
        <>
          {styles.length > 1 || cities.length > 1 || bhks.length > 1 ? (
            <ProjectFilters
              groups={filterGroups}
              activeCount={[sp.style, sp.city, sp.bhk].filter(Boolean).length}
            />
          ) : null}
          <ProjectShowcase projects={showcase} />
        </>
      ) : (
        <Container className="pb-16">
          <div className="rounded-card border border-dashed border-line bg-card p-10 text-center">
            <p className="font-display text-xl text-ink">No projects match those filters yet.</p>
            <Link
              href="/projects"
              className="mt-3 inline-flex text-sm font-semibold text-[#814882] transition-colors hover:text-[#fcc524]"
            >
              Clear filters
            </Link>
          </div>
        </Container>
      )}
    </>
  )
}

export const dynamic = 'force-dynamic'
