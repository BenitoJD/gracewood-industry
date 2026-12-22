import type { Metadata } from 'next'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { PageHero } from '@/components/layout/PageHero'
import { ProjectFilters, type ProjectFilterGroup } from '@/components/projects/ProjectFilters'
import { ProjectShowcase, type ShowcaseProject } from '@/components/projects/ProjectShowcase'
import { JsonLd } from '@/components/seo/JsonLd'
import { collectGalleryPhotos } from '@/components/services/catalog'
import { Container } from '@/components/ui/Section'
import { getGalleryAlbums, getProjects, mediaUrl, one } from '@/lib/data'
import { breadcrumbSchema } from '@/lib/seo'
import { buildLocalizedMetadata } from '@/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  const projects = await getProjects()
  return buildLocalizedMetadata({
    title: 'Job-Work Case Studies: CNC Panels, Shutters & Kits',
    description:
      'Explore Gracewood Industry CNC job-work case studies across Nagercoil, Kanyakumari and Tirunelveli: cut-list briefs, processes, sheet batches, materials and outcomes.',
    path: '/projects',
    image: projects[0]?.heroImage,
  })
}

type Props = { searchParams: Promise<{ style?: string; city?: string; bhk?: string }> }

export default async function ProjectsPage({ searchParams }: Props) {
  const sp = await searchParams
  const [projects, albums] = await Promise.all([getProjects(), getGalleryAlbums()])
  const { factory, interiors } = collectGalleryPhotos(albums)
  const heroImage = factory[1] ?? factory[4] ?? factory[0] ?? interiors[0] ?? null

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
      label: 'Finish / workflow',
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
      label: 'Batch size',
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
    const mediaList = [p.heroImage, p.afterImage, ...(p.gallery || []).map((g) => g.image)]
    const seen = new Set<string>()
    const images: { src: string; alt: string }[] = []
    mediaList.forEach((media) => {
      const m = one(media)
      const url = mediaUrl(media)
      if (!url) return
      const file = url.split('?')[0].split('/').pop() || url
      const idKey = m?.id != null ? `id:${m.id}` : null
      const fileKey = `file:${file}`
      if ((idKey && seen.has(idKey)) || seen.has(fileKey)) return
      if (idKey) seen.add(idKey)
      seen.add(fileKey)
      images.push({
        src: url,
        alt: m?.alt || `${p.title} machined components`,
      })
    })
    return {
      id: p.id,
      slug: p.slug,
      title: p.title,
      city: p.city,
      images,
    }
  })

  return (
    <>
      <JsonLd
        id="projects-schema"
        data={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Job-Work Case Studies', path: '/projects' }]),
          {
            '@type': 'CollectionPage',
            name: 'Gracewood Industry Job-Work Case Studies',
            description: 'CNC panel job-work case studies: machined batches across Kanyakumari district and Tirunelveli.',
          },
        ]}
      />
      <PageHero
        titleTag="div"
        image={heroImage}
        title={
          <>
            <span className="border-b-2 border-white">Timely Panel Batches</span>{' '}
            <em>Machined, Checked &amp; Labelled</em>
          </>
        }
      />

      <section className="bg-white pt-[35px] min-[992px]:pt-[70px]">
        <Container className="mb-6 min-[992px]:mb-0">
          <h1 className="mb-[25px] text-center text-[22px] font-bold leading-[28px] text-black min-[992px]:mb-[35px] min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px]">
            {projects.length} Job-Work Case Studies Across Kanyakumari &amp; Tirunelveli
          </h1>
          <p className="mx-auto max-w-[1320px] text-justify text-[15px] leading-[22px] text-[#4a4038] min-[576px]:text-base min-[576px]:leading-[26px]">
            The case studies below show how trade partners such as kitchen studios, interior contractors and furniture
            makers send their cut lists, DXFs and batch details to our Chettikulam, Nagercoil job-work unit and get
            labelled, machined panels back. Each story covers the cut-list brief, processes run, batch size in sheets,
            finish or workflow and what we checked before packing. We do not design or finish interiors, so our trade partners keep their clients and their fit-out work; factory
            assembling and on-site installation are available at listed rates. Open a case study to see
            the brief, approach and outcome, then send your own cut list for a quote. Images show machined components and
            work in progress; finishes vary with the boards and laminate you supply. You can also filter the showcase by
            finish or workflow, city or batch size to find a job close to your own plan.
          </p>
          <div className="mt-8 flex justify-center">
            <Link href="/contact#enquiry" className="dl-btn-main btn-sweep [--sweep-color:#7a5235]">
              Send Your Cut List for a Quote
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
            <p className="font-display text-xl text-ink">No case studies match those filters yet.</p>
            <Link
              href="/projects"
              className="mt-3 inline-flex text-sm font-semibold text-[#5a3522] transition-colors hover:text-[#d9a441]"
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
