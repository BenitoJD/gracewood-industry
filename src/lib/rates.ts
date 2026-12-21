export type RateCategoryId =
  | 'laminate-finishes'
  | 'cutting-machining'
  | 'edgeband-lipping'
  | 'drilling-assembly'
  | 'assembly-installation'

export type RateItem = {
  id: string
  category: RateCategoryId
  label: string
  price: number
  /** Display suffix exactly as published on the rate card (blank when no unit is stated). */
  unit?: string
  /** Short card caption — kept factual and free of derived units. */
  note: string
  image: string
  alt: string
}

export type RateCategory = {
  id: RateCategoryId
  name: string
  eyebrow: string
  items: RateItem[]
}

export const RATE_CATEGORIES: RateCategory[] = [
  {
    id: 'laminate-finishes',
    name: 'Laminate Finishes',
    eyebrow: 'Laminate finishes',
    items: [
      {
        id: 'double-side-laminate',
        category: 'laminate-finishes',
        label: 'Double Side Laminate',
        price: 340,
        note: 'Laminate pressed on both faces',
        image: '/rates/laminate-samples.jpg',
        alt: 'Double side laminate pressed wardrobe shutters',
      },
      {
        id: 'single-side-laminate',
        category: 'laminate-finishes',
        label: 'Single Side Laminate',
        price: 170,
        note: 'Single-face laminate finish',
        image: '/cnc/real-photos/laminate-shutter-blank-1.jpg',
        alt: 'Laminate swatches for single side lamination',
      },
      {
        id: 'acrylic-single-side',
        category: 'laminate-finishes',
        label: 'Acrylic – Single Side Laminated',
        price: 500,
        note: 'Acrylic finish, single side',
        image: '/rates/acrylic-kitchen.jpg',
        alt: 'Glossy acrylic-finish kitchen shutters',
      },
      {
        id: 'multiwood-laminated',
        category: 'laminate-finishes',
        label: 'Multiwood – Laminated',
        price: 700,
        note: 'Multiwood laminated finish',
        image: '/cnc/extra/wood-samples.jpg',
        alt: 'Wood-grain laminate samples for multiwood finishing',
      },
    ],
  },
  {
    id: 'cutting-machining',
    name: 'Cutting & Machining',
    eyebrow: 'Cutting & machining',
    items: [
      {
        id: 'cutting-charge',
        category: 'cutting-machining',
        label: 'Cutting Charge',
        price: 350,
        note: 'Panel cutting & machining',
        image: '/rates/cnc-cutting.jpg',
        alt: 'CNC cutting head machining a panel sheet',
      },
      {
        id: 'acrylic-cutting-charge',
        category: 'cutting-machining',
        label: 'Acrylic Cutting Charge',
        price: 450,
        note: 'Acrylic sheet cutting & machining',
        image: '/rates/cnc-routing.jpg',
        alt: 'CNC router cutting an acrylic sheet',
      },
    ],
  },
  {
    id: 'edgeband-lipping',
    name: 'Edgeband Lipping',
    eyebrow: 'Edgeband lipping',
    items: [
      {
        id: 'edgeband-2mm',
        category: 'edgeband-lipping',
        label: '2MM Edgeband Lipping',
        price: 9,
        unit: '/R.ft',
        note: '2 mm edgeband lipping',
        image: '/cnc/real-photos/edge-banding-real.jpg',
        alt: 'Edge banding on a machined panel',
      },
      {
        id: 'edgeband-0-8mm',
        category: 'edgeband-lipping',
        label: '0.8MM Edgeband Lipping',
        price: 8,
        unit: '/R.ft',
        note: '0.8 mm edgeband lipping',
        image: '/cnc/edge-banding.jpg',
        alt: 'Edge banding line finishing panel edges',
      },
    ],
  },
  {
    id: 'drilling-assembly',
    name: 'Drilling & Assembly',
    eyebrow: 'Drilling & assembly',
    items: [
      {
        id: 'holes',
        category: 'drilling-assembly',
        label: 'Holes',
        price: 25,
        note: 'Panel drilling charge',
        image: '/rates/drilling-panel.jpg',
        alt: 'Side boring machine drilling panel holes',
      },
      {
        id: 'connector-drill-charge',
        category: 'drilling-assembly',
        label: 'Connector Drill Charge',
        price: 25,
        note: 'Connector hole drilling',
        image: '/rates/drilling-worker.jpg',
        alt: 'Hinge and connector drilling on a wardrobe side panel',
      },
    ],
  },
  {
    id: 'assembly-installation',
    name: 'Assembly & Installation',
    eyebrow: 'Assembly & installation',
    items: [
      {
        id: 'factory-assembling',
        category: 'assembly-installation',
        label: 'Factory Assembling',
        price: 150,
        unit: '/Sq.ft',
        note: 'Assembly at our factory',
        image: '/rates/furniture-assembly.jpg',
        alt: 'Gracewood workshop team assembling panel components',
      },
      {
        id: 'installation-on-site',
        category: 'assembly-installation',
        label: 'Installation Charge - On Site',
        price: 450,
        unit: '/Sq.ft',
        note: 'On-site installation',
        image: '/rates/cabinet-assembly.jpg',
        alt: 'Gracewood factory floor and modular panel assembly',
      },
    ],
  },
]

export const RATE_ITEMS: RateItem[] = RATE_CATEGORIES.flatMap((category) => category.items)

export const RATE_FOOTNOTE =
  'All prices are indicative and GST extra. Final quote is confirmed in writing after cut-list / site review.'

export function rateAmount(item: Pick<RateItem, 'price'>): string {
  return `₹${new Intl.NumberFormat('en-IN').format(item.price)}`
}

export function formatRate(item: Pick<RateItem, 'price' | 'unit'>): string {
  return `${rateAmount(item)}${item.unit ? ` ${item.unit}` : ''}`
}

export function rateItemById(id: string): RateItem | undefined {
  return RATE_ITEMS.find((item) => item.id === id)
}

/** Compact text lines used by llms.txt, JSON-LD and quote descriptions. */
export function rateSummaryLines(): string[] {
  return RATE_CATEGORIES.flatMap((category) => [
    `${category.name}:`,
    ...category.items.map((item) => `- ${item.label}: ${formatRate(item)}`),
  ])
}
