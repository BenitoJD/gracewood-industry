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
        title: 'Factory-made interiors, built to fit your home.',
        badge: 'Starting at {lowestPrice}*',
        note: '*T&C Apply',
        href: '/offers',
      },
      {
        title: 'Spaces that feel like you — designed, built and installed by one team.',
        badge: 'Book a Free Consultation',
        note: 'Free site measurement across Nagercoil & Kanyakumari district',
        href: '/contact',
      },
      {
        title: 'Modular kitchens, wardrobes & complete home interiors. Honest, itemised pricing.',
        badge: 'Get a Free Estimate',
        note: 'Transparent factory-direct pricing with EMI options',
        href: '/estimate',
      },
    ],
  },
  { blockType: 'stats', heading: 'Professional Home Interior Design Company' },
  {
    blockType: 'packages',
    heading: 'Package Offers',
    limit: 3,
    ctaLabel: 'Compare All Packages',
    ctaHref: '/offers',
  },
  { blockType: 'rooms', heading: 'What We Do', ctaLabel: 'Talk to Our Design Consultant', ctaHref: '/contact' },
  {
    blockType: 'process',
    headingPrefix: 'Project Completion in',
    headingAccent: '40 Working Days*',
    note: '*Indicative timeline for standard 2BHK & 3BHK packages; final schedule depends on scope, site readiness and material selection.',
    steps: [
      { title: 'Talk to our Interior Designer & Get an Estimate', icon: 'design' },
      { title: 'Detailed Drawings & Approval', icon: 'drawing' },
      { title: 'Production at Our Own Factory', icon: 'factory' },
      { title: 'Material Delivery & Execution', icon: 'delivery' },
      { title: 'On-Time Project Handover', icon: 'handover' },
    ],
  },
  {
    blockType: 'editorial',
    rows: [
      {
        heading: 'Contemporary Home Interior Designers and Contractors in Nagercoil',
        body: 'Gracewood Industry is a factory-direct home interior company in Chettikulam, Nagercoil, designing and building complete interiors across Nagercoil and the Kanyakumari district. From modular kitchens and fitted wardrobes to TV units, pooja units and full-home woodwork, every panel is cut on our own CNC machines to 0.1 mm precision.\n\nWith in-house design, manufacturing and installation, there are no middlemen and no franchise markups. You get a clear, itemised quote, factory-finished modules and one accountable team from the first site visit to final handover.',
        ctaLabel: 'Book a Free Consultation',
        ctaHref: '/contact',
      },
      {
        heading: 'Custom-made Home Interiors',
        body: 'Every home is different, so every Gracewood interior is made to measure. Choose your layouts, materials, finishes and hardware — our designers turn them into detailed drawings and a transparent itemised quote before anything is cut.\n\nYour kitchen, wardrobes and furniture are then produced at our Nagercoil factory, quality-checked at every stage and installed by our own assembly team. One team, one clear process, from first sketch to handover.',
        imageCaption: 'Own Factory. Own Team.',
        ctaLabel: 'Book a Free Consultation',
        ctaHref: '/contact',
      },
    ],
  },
  { blockType: 'testimonials', countLabel: '', title: 'Satisfied Customers', limit: 6 },
  { blockType: 'video', enabled: true, description: '' },
  {
    blockType: 'factory',
    heading: 'Large Modular Furniture Factories',
    body: 'At Gracewood, we design and manufacture high-quality furniture and interior modules at our own facility in Chettikulam, Nagercoil. Our factory is equipped for precise panel processing — cold press, nesting, edge banding and side boring — so every cabinet, wardrobe and kitchen unit is built to exact measurement.\n\nFrom raw board to finished module, our team runs multi-stage quality checks before dispatch. Because we control design, production and installation under one roof, your interiors are delivered on schedule and finished to last.',
    checklist: [
      { text: '0.1 mm CNC cutting precision' },
      { text: 'Own factory & installation team in Nagercoil' },
      { text: 'No middlemen. No franchise markups.' },
    ],
    ctaLabel: 'Contact for Customized Home Interiors',
    ctaHref: '/contact',
  },
  { blockType: 'blogs', heading: 'Latest Blogs', buttonLabel: 'View All Blog', buttonHref: '/blog', limit: 3 },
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
