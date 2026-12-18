import type { HomePage, Media, Video } from '@/payload-types'
import { one } from './relations'

export type HomeStepIcon = 'design' | 'drawing' | 'factory' | 'delivery' | 'handover'

export type HomeBlock =
  | {
      type: 'hero'
      autoplay: boolean
      slides: { image: Media | null; title: string; badge?: string | null; note?: string | null; href?: string | null }[]
    }
  | { type: 'stats'; heading: string }
  | {
      type: 'packages'
      heading: string
      intro?: string | null
      limit: number
      ctaLabel?: string | null
      ctaHref?: string | null
    }
  | { type: 'rooms'; heading: string; ctaLabel?: string | null; ctaHref?: string | null }
  | {
      type: 'process'
      headingPrefix: string
      headingAccent: string
      note?: string | null
      steps: { title: string; icon: HomeStepIcon }[]
    }
  | {
      type: 'editorial'
      rows: {
        heading: string
        body: string
        image: Media | null
        imageCaption?: string | null
        ctaLabel?: string | null
        ctaHref?: string | null
      }[]
    }
  | { type: 'testimonials'; countLabel?: string | null; title: string; limit: number }
  | { type: 'video'; enabled: boolean; video: Video | null; description?: string | null }
  | {
      type: 'factory'
      heading: string
      body: string
      checklist: string[]
      ctaLabel?: string | null
      ctaHref?: string | null
      images: { image: Media | null; caption?: string | null }[]
    }
  | { type: 'blogs'; heading: string; buttonLabel?: string | null; buttonHref?: string | null; limit: number }

/** Turn the saved Payload Home Page global into a predictable, render-ready list of blocks. */
export function normalizeHomeBlocks(doc: HomePage | null | undefined): HomeBlock[] {
  const sections = doc?.sections
  if (!sections?.length) return []
  const out: HomeBlock[] = []
  for (const b of sections) {
    switch (b.blockType) {
      case 'hero':
        out.push({
          type: 'hero',
          autoplay: b.autoplay !== false,
          slides: (b.slides || []).map((s) => ({
            image: one(s.image),
            title: s.title,
            badge: s.badge,
            note: s.note,
            href: s.href || '/offers',
          })),
        })
        break
      case 'stats':
        out.push({ type: 'stats', heading: b.heading || 'Professional Home Interior Design Company' })
        break
      case 'packages':
        out.push({
          type: 'packages',
          heading: b.heading || 'Package Offers',
          intro: b.intro,
          limit: b.limit ?? 3,
          ctaLabel: b.ctaLabel || 'Compare All Packages',
          ctaHref: b.ctaHref || '/offers',
        })
        break
      case 'rooms':
        out.push({
          type: 'rooms',
          heading: b.heading || 'What We Do',
          ctaLabel: b.ctaLabel || 'Talk to Our Design Consultant',
          ctaHref: b.ctaHref || '/contact',
        })
        break
      case 'process':
        out.push({
          type: 'process',
          headingPrefix: b.headingPrefix || 'Project Completion in',
          headingAccent: b.headingAccent || '40 Working Days*',
          note: b.note,
          steps:
            b.steps?.length
              ? b.steps.map((s) => ({ title: s.title, icon: (s.icon || 'design') as HomeStepIcon }))
              : DEFAULT_PROCESS_STEPS,
        })
        break
      case 'editorial':
        out.push({
          type: 'editorial',
          rows: (b.rows || []).map((r) => ({
            heading: r.heading,
            body: r.body,
            image: one(r.image),
            imageCaption: r.imageCaption,
            ctaLabel: r.ctaLabel || 'Book a Free Consultation',
            ctaHref: r.ctaHref || '/contact',
          })),
        })
        break
      case 'testimonials':
        out.push({
          type: 'testimonials',
          countLabel: b.countLabel || null,
          title: b.title || 'Satisfied Customers',
          limit: b.limit ?? 6,
        })
        break
      case 'video':
        out.push({
          type: 'video',
          enabled: b.enabled !== false,
          video: one(b.video),
          description: b.description,
        })
        break
      case 'factory':
        out.push({
          type: 'factory',
          heading: b.heading || 'Large Modular Furniture Factories',
          body: b.body || '',
          checklist: (b.checklist || []).map((c) => c.text),
          ctaLabel: b.ctaLabel || 'Contact for Customized Home Interiors',
          ctaHref: b.ctaHref || '/contact',
          images: (b.images || []).map((i) => ({ image: one(i.image), caption: i.caption })),
        })
        break
      case 'blogs':
        out.push({
          type: 'blogs',
          heading: b.heading || 'Latest Blogs',
          buttonLabel: b.buttonLabel || 'View All Blog',
          buttonHref: b.buttonHref || '/blog',
          limit: b.limit ?? 3,
        })
        break
    }
  }
  return out
}

export const DEFAULT_PROCESS_STEPS: { title: string; icon: HomeStepIcon }[] = [
  { title: 'Talk to our Interior Designer & Get an Estimate', icon: 'design' },
  { title: 'Detailed Drawings & Approval', icon: 'drawing' },
  { title: 'Production at Our Own Factory', icon: 'factory' },
  { title: 'Material Delivery & Execution', icon: 'delivery' },
  { title: 'On-Time Project Handover', icon: 'handover' },
]

/**
 * Built-in default layout — used when the Home Page global has no blocks yet (fresh installs / CI)
 * and mirrored in the seeded admin blocks so editors start from the current homepage content.
 */
export const DEFAULT_HOME_BLOCKS: HomeBlock[] = [
  {
    type: 'hero',
    autoplay: true,
    slides: [
      {
        image: null,
        title: 'Factory-made interiors, built to fit your home.',
        badge: 'Starting at ₹5.65 Lac*',
        note: '*T&C Apply',
        href: '/offers',
      },
      {
        image: null,
        title: 'Spaces that feel like you — designed, built and installed by one team.',
        badge: 'Book a Free Consultation',
        note: 'Free site measurement across Nagercoil & Kanyakumari district',
        href: '/contact',
      },
      {
        image: null,
        title: 'Modular kitchens, wardrobes & complete home interiors. Honest, itemised pricing.',
        badge: 'Get a Free Estimate',
        note: 'Transparent factory-direct pricing with EMI options',
        href: '/estimate',
      },
    ],
  },
  { type: 'stats', heading: 'Professional Home Interior Design Company' },
  {
    type: 'packages',
    heading: 'Package Offers',
    intro: null,
    limit: 3,
    ctaLabel: 'Compare All Packages',
    ctaHref: '/offers',
  },
  { type: 'rooms', heading: 'What We Do', ctaLabel: 'Talk to Our Design Consultant', ctaHref: '/contact' },
  {
    type: 'process',
    headingPrefix: 'Project Completion in',
    headingAccent: '40 Working Days*',
    note: '*Indicative timeline for standard 2BHK & 3BHK packages; final schedule depends on scope, site readiness and material selection.',
    steps: DEFAULT_PROCESS_STEPS,
  },
  {
    type: 'editorial',
    rows: [
      {
        heading: 'Contemporary Home Interior Designers and Contractors in Nagercoil',
        body: 'Gracewood Industry is a factory-direct home interior company in Chettikulam, Nagercoil, designing and building complete interiors across Nagercoil and the Kanyakumari district. From modular kitchens and fitted wardrobes to TV units, pooja units and full-home woodwork, every panel is cut on our own CNC machines to 0.1 mm precision.\n\nWith in-house design, manufacturing and installation, there are no middlemen and no franchise markups. You get a clear, itemised quote, factory-finished modules and one accountable team from the first site visit to final handover.',
        image: null,
        imageCaption: null,
        ctaLabel: 'Book a Free Consultation',
        ctaHref: '/contact',
      },
      {
        heading: 'Custom-made Home Interiors',
        body: 'Every home is different, so every Gracewood interior is made to measure. Choose your layouts, materials, finishes and hardware — our designers turn them into detailed drawings and a transparent itemised quote before anything is cut.\n\nYour kitchen, wardrobes and furniture are then produced at our Nagercoil factory, quality-checked at every stage and installed by our own assembly team. One team, one clear process, from first sketch to handover.',
        image: null,
        imageCaption: 'Own Factory. Own Team.',
        ctaLabel: 'Book a Free Consultation',
        ctaHref: '/contact',
      },
    ],
  },
  { type: 'testimonials', countLabel: null, title: 'Satisfied Customers', limit: 6 },
  { type: 'video', enabled: true, video: null, description: null },
  {
    type: 'factory',
    heading: 'Large Modular Furniture Factories',
    body: 'At Gracewood, we design and manufacture high-quality furniture and interior modules at our own facility in Chettikulam, Nagercoil. Our factory is equipped for precise panel processing — cold press, nesting, edge banding and side boring — so every cabinet, wardrobe and kitchen unit is built to exact measurement.\n\nFrom raw board to finished module, our team runs multi-stage quality checks before dispatch. Because we control design, production and installation under one roof, your interiors are delivered on schedule and finished to last.',
    checklist: ['0.1 mm CNC cutting precision', 'Own factory & installation team in Nagercoil', 'No middlemen. No franchise markups.'],
    ctaLabel: 'Contact for Customized Home Interiors',
    ctaHref: '/contact',
    images: [],
  },
  { type: 'blogs', heading: 'Latest Blogs', buttonLabel: 'View All Blog', buttonHref: '/blog', limit: 3 },
]
