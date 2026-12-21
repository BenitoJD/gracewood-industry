/**
 * Seeds the Home Page builder global with the current default homepage layout as editable blocks.
 * Safe to re-run: it replaces the global's sections with the defaults below.
 *
 *   npm run seed:home
 */
import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'

const sections = [
  {
    blockType: 'hero',
    autoplay: true,
    slides: [
      {
        title: 'You design it. We machine it.',
        badge: 'CNC job work in Nagercoil',
        note: 'Send your cut list or DXF. Get labelled panels back.',
        href: '/offers',
      },
      {
        title: 'Your cut list in. Machined panels out.',
        badge: 'Press · Nest · Band · Bore',
        note: 'Cold press lamination, nesting, edge banding and side boring under one roof.',
        href: '/services',
      },
      {
        title: 'Bring your own boards, or ask us to quote material.',
        badge: 'Trade-only job work',
        note: 'Customer-supplied or Gracewood-supplied material, priced separately.',
        href: '/offers',
      },
      {
        title: 'See the machines that make your panels.',
        badge: 'Visit our Nagercoil factory',
        note: 'Watch cold press, nesting, edge banding and side boring in action.',
        href: '/factory',
      },
    ],
  },
  { blockType: 'stats', heading: 'B2B CNC Job Work & Panel Processing' },
  {
    blockType: 'packages',
    heading: 'Price List',
    limit: 3,
    ctaLabel: '',
    ctaHref: '/offers',
  },
  { blockType: 'rooms', heading: 'What We Machine', ctaLabel: 'Send Your Cut List', ctaHref: '/contact' },
  {
    blockType: 'process',
    headingPrefix: 'From Blueprint to',
    headingAccent: 'Labelled Panels*',
    note: 'Typical batch time 3–6 working days after cut-list approval; varies with queue and scope.',
    steps: [
      { title: 'Send cut list / DXF\n& job details', icon: 'design' },
      { title: 'File check, nesting\n& written quote', icon: 'drawing' },
      { title: 'Press, nest, band\n& bore in-house', icon: 'factory' },
      { title: 'First-piece check,\nlabelling & packing', icon: 'delivery' },
      { title: 'Pickup at Nagercoil\nor delivery', icon: 'handover' },
    ],
  },
  {
    blockType: 'editorial',
    rows: [
      {
        heading: 'CNC job work for carpenters, kitchen & wardrobe studios',
        body: 'Gracewood Industry is a trade-only job-work partner in Chettikulam, Nagercoil. Send your cut list, blueprint or DXF and our machines return machined components: nested and cut panels, cold-press laminated sheets, edge-banded parts and side-bored panels, labelled ready for your assembly line.\n\nYou keep the client, the design and the finished job. We run the machines, check the first piece and pack the batch. Gracewood does not design or sell finished furniture or interiors; factory assembling and on-site installation are available at listed rates.',
        ctaLabel: 'Send Your Cut List',
        ctaHref: '/contact',
      },
      {
        heading: 'Bring your own boards, or let us quote material separately',
        body: 'Run pure job work with your own boards, laminate and edge tape, or ask us to quote material separately. Customer-supplied boards are machined at customer risk after our incoming inspection; Gracewood-supplied material is quoted as a separate line.\n\nWe work to your approved cut list and drawings. There is no shop drawing or design service included: our job is accurate machining, clean edges and parts that match the labels.',
        ctaLabel: 'Send Your Cut List',
        ctaHref: '/contact',
      },
    ],
  },
  { blockType: 'testimonials', countLabel: '500+', title: 'Jobs Machined', limit: 12 },
  { blockType: 'video', enabled: true, description: 'See our machines at work' },
  {
    blockType: 'factory',
    heading: 'Inside our Nagercoil job-work factory',
    body: 'Our Chettikulam workshop runs four core machine processes: cold press lamination, CNC nesting and cutting, edge banding and side boring. Each batch is checked against your approved cut list, labelled part by part and packed for pickup or delivery.\n\nFrom the first nesting layout to the final labelled bundle, our team checks edges, boring patterns and panel counts before dispatch. You can visit the factory to see the machines and the first-article check in person.',
    checklist: [
      { text: 'Cold press lamination' },
      { text: 'CNC nesting & cutting' },
      { text: 'Edge banding' },
      { text: 'Side boring' },
      { text: 'QC & part labelling' },
      { text: 'Pickup or delivery' },
    ],
    ctaLabel: 'Send Your Cut List',
    ctaHref: '/contact',
  },
  { blockType: 'blogs', heading: 'Trade Guides & Job-Work Notes', buttonLabel: 'View All Guides', buttonHref: '/blog', limit: 5 },
]

async function main() {
  const payload = await getPayload({ config })
  await payload.updateGlobal({
    slug: 'home-page',
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data: { sections: sections as any },
  })
  console.log('✓ Home Page global seeded with', sections.length, 'editable blocks')
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
