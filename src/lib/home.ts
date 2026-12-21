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
        out.push({ type: 'stats', heading: b.heading || 'B2B CNC Job Work & Panel Processing' })
        break
      case 'packages':
        out.push({
          type: 'packages',
          heading: b.heading && !/packages/i.test(b.heading) ? b.heading : 'Price List',
          intro: b.intro,
          limit: b.limit ?? 3,
          ctaLabel: b.ctaLabel || '',
          ctaHref: b.ctaHref || '/offers',
        })
        break
      case 'rooms':
        out.push({
          type: 'rooms',
          heading: b.heading || 'What We Machine',
          ctaLabel: b.ctaLabel || 'Send Your Cut List',
          ctaHref: b.ctaHref || '/contact',
        })
        break
      case 'process':
        out.push({
          type: 'process',
          headingPrefix: b.headingPrefix || 'From Blueprint to',
          headingAccent: b.headingAccent || 'Labelled Panels*',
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
            ctaLabel: r.ctaLabel || null,
            ctaHref: r.ctaHref || '/contact',
          })),
        })
        break
      case 'testimonials':
        out.push({
          type: 'testimonials',
          countLabel: b.countLabel || null,
          title: b.title || 'Jobs Machined',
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
          heading: b.heading || 'Inside our Nagercoil job-work factory',
          body: b.body || '',
          checklist: (b.checklist || []).map((c) => c.text),
          ctaLabel: b.ctaLabel || 'Send Your Cut List',
          ctaHref: b.ctaHref || '/contact',
          images: (b.images || []).map((i) => ({ image: one(i.image), caption: i.caption })),
        })
        break
      case 'blogs':
        out.push({
          type: 'blogs',
          heading: b.heading || 'Trade Guides & Job-Work Notes',
          buttonLabel: b.buttonLabel || 'View All Guides',
          buttonHref: b.buttonHref || '/blog',
          limit: b.limit ?? 5,
        })
        break
    }
  }
  return out
}

export const DEFAULT_PROCESS_STEPS: { title: string; icon: HomeStepIcon }[] = [
  { title: 'Send cut list / DXF\n& job details', icon: 'design' },
  { title: 'File check, nesting\n& written quote', icon: 'drawing' },
  { title: 'Press, nest, band\n& bore in-house', icon: 'factory' },
  { title: 'First-piece check,\nlabelling & packing', icon: 'delivery' },
  { title: 'Pickup at Nagercoil\nor delivery', icon: 'handover' },
]

/**
 * Built-in default layout: used when the Home Page global has no blocks yet (fresh installs / CI)
 * and mirrored in the seeded admin blocks so editors start from the current homepage content.
 */
export const DEFAULT_HOME_BLOCKS: HomeBlock[] = [
  {
    type: 'hero',
    autoplay: true,
    slides: [
      {
        image: null,
        title: 'You design it. We machine it.',
        badge: 'CNC job work in Nagercoil',
        note: 'Send your cut list or DXF. Get labelled panels back.',
        href: '/offers',
      },
      {
        image: null,
        title: 'Your cut list in. Machined panels out.',
        badge: 'Press · Nest · Band · Bore',
        note: 'Cold press lamination, nesting, edge banding and side boring under one roof.',
        href: '/services',
      },
      {
        image: null,
        title: 'Bring your own boards, or ask us to quote material.',
        badge: 'Trade-only job work',
        note: 'Customer-supplied or Gracewood-supplied material, priced separately.',
        href: '/offers',
      },
      {
        image: null,
        title: 'See the machines that make your panels.',
        badge: 'Visit our Nagercoil factory',
        note: 'Watch cold press, nesting, edge banding and side boring in action.',
        href: '/factory',
      },
    ],
  },
  { type: 'stats', heading: 'B2B CNC Job Work & Panel Processing' },
  {
    type: 'packages',
    heading: 'Price List',
    intro: null,
    limit: 3,
    ctaLabel: '',
    ctaHref: '/offers',
  },
  { type: 'rooms', heading: 'What We Machine', ctaLabel: 'Send Your Cut List', ctaHref: '/contact' },
  {
    type: 'process',
    headingPrefix: 'From Blueprint to',
    headingAccent: 'Labelled Panels*',
    note: 'Typical batch time 3–6 working days after cut-list approval; varies with queue and scope.',
    steps: DEFAULT_PROCESS_STEPS,
  },
  {
    type: 'editorial',
    rows: [
      {
        heading: 'CNC job work for carpenters, kitchen & wardrobe studios',
        body: 'Gracewood Industry is a trade-only job-work partner in Chettikulam, Nagercoil. Send your cut list, blueprint or DXF and our machines return machined components: nested and cut panels, cold-press laminated sheets, edge-banded parts and side-bored panels, labelled ready for your assembly line.\n\nYou keep the client, the design and the finished job. We run the machines, check the first piece and pack the batch. Gracewood does not design or sell finished furniture or interiors; factory assembling and on-site installation are available at listed rates.',
        image: null,
        imageCaption: null,
        ctaLabel: 'Send Your Cut List',
        ctaHref: '/contact',
      },
      {
        heading: 'Bring your own boards, or let us quote material separately',
        body: 'Run pure job work with your own boards, laminate and edge tape, or ask us to quote material separately. Customer-supplied boards are machined at customer risk after our incoming inspection; Gracewood-supplied material is quoted as a separate line.\n\nWe work to your approved cut list and drawings. There is no shop drawing or design service included: our job is accurate machining, clean edges and parts that match the labels.',
        image: null,
        imageCaption: null,
        ctaLabel: 'Send Your Cut List',
        ctaHref: '/contact',
      },
    ],
  },
  { type: 'testimonials', countLabel: '500+', title: 'Jobs Machined', limit: 6 },
  { type: 'video', enabled: true, video: null, description: 'See our machines at work' },
  {
    type: 'factory',
    heading: 'Inside our Nagercoil job-work factory',
    body: 'Our Chettikulam workshop runs four core machine processes: cold press lamination, CNC nesting and cutting, edge banding and side boring. Each batch is checked against your approved cut list, labelled part by part and packed for pickup or delivery.\n\nFrom the first nesting layout to the final labelled bundle, our team checks edges, boring patterns and panel counts before dispatch. You can visit the factory to see the machines and the first-article check in person.',
    checklist: [
      'Cold press lamination',
      'CNC nesting & cutting',
      'Edge banding',
      'Side boring',
      'QC & part labelling',
      'Pickup or delivery',
    ],
    ctaLabel: 'Send Your Cut List',
    ctaHref: '/contact',
    images: [],
  },
  { type: 'blogs', heading: 'Trade Guides & Job-Work Notes', buttonLabel: 'View All Guides', buttonHref: '/blog', limit: 5 },
]
