import { lexicalDoc } from './lexical'

/* ------------------------------------------------------------------ */
/* Packages                                                            */
/* ------------------------------------------------------------------ */

type SeedItem = {
  name: string
  qty?: string
  inclusionType?: 'included' | 'optional' | 'upgrade'
  brand?: string
  warrantyNote?: string
  allowRemove?: boolean
  removalCredit?: number
  addOnPrice?: number
}

const inc = (name: string, qty: string, removalCredit: number, extra: Partial<SeedItem> = {}): SeedItem => ({
  name,
  qty,
  inclusionType: 'included',
  allowRemove: true,
  removalCredit,
  ...extra,
})
const locked = (name: string, qty: string, extra: Partial<SeedItem> = {}): SeedItem => ({
  name,
  qty,
  inclusionType: 'included',
  allowRemove: false,
  ...extra,
})
const opt = (name: string, qty: string, addOnPrice: number): SeedItem => ({
  name,
  qty,
  inclusionType: 'optional',
  addOnPrice,
})

export const PACKAGES = [
  {
    title: 'Craft',
    slug: 'craft',
    eyebrow: 'Everything you need',
    bhk: '2BHK',
    badge: '',
    people: 'Ideal for a young family or first home',
    tagline: 'Essential woodwork for a 2BHK',
    originalPrice: 785000,
    offerPrice: 565000,
    sortOrder: 1,
    isFeatured: true,
    description:
      'The essentials, done properly. A complete 2BHK woodwork package built from moisture-resistant plywood with soft-close hardware, factory-finished and installed by our own team.',
    highlights: ['5 rooms covered', 'Soft-close hardware as standard', 'Built-in wardrobe + modular kitchen', 'Factory-direct pricing'],
    customisationNote:
      'Every package is fully customisable. Remove items you don’t need for a credit, add products from our catalogue, or upgrade materials and finishes. Additions are quoted after site measurement.',
    footnotes: [
      { mark: '*', text: 'Prices are indicative starting prices for the listed BHK configuration and exclude GST, electrical points and site-specific civil work.' },
      { mark: '*', text: 'Hettich hardware carries the manufacturer’s warranty; terms apply.' },
      { mark: '**', text: 'Offer valid for a limited period and subject to site measurement and final scope confirmation.' },
    ],
    rooms: [
      {
        name: 'Foyer',
        anchor: 'foyer',
        items: [inc('Shoe rack unit with cabinets & shutters', '1 No', 14000)],
      },
      {
        name: 'Living Room',
        anchor: 'living-room',
        items: [
          inc('TV display unit with profile lighting & glass shutter', '1 No', 32000),
          opt('Pooja unit with open storage', '1 No', 22000),
        ],
      },
      {
        name: 'Dining Room',
        anchor: 'dining-room',
        items: [
          inc('Teak Groove 6-seater dining table', '1 No', 30000),
          inc('Dining chairs', '3 Nos', 12000),
          inc('3-seater dining bench', '1 No', 8000),
        ],
      },
      {
        name: 'Master Bedroom',
        anchor: 'master-bedroom',
        items: [
          inc('Soft-close 3-door hinged wardrobe with premium handles', '1 No', 42000),
          inc('Queen bed with headboard', '1 No', 26000),
          inc('Open bedside tables', '2 Nos', 6000),
          opt('Loft storage above wardrobe', '1 No', 15000),
        ],
      },
      {
        name: 'Modular Kitchen',
        anchor: 'kitchen',
        items: [
          inc('Overhead cabinets with soft-close shutters', 'As per layout', 28000),
          inc('Base cabinets & drawers', 'As per layout', 40000),
          locked('Hettich soft-close hardware & accessories', '6 Nos', { brand: 'Hettich', warrantyNote: '15-year manufacturer warranty*' }),
          opt('Chimney & hob', '1 Set', 38000),
        ],
      },
    ],
  },
  {
    title: 'Signature',
    slug: 'signature',
    eyebrow: 'Most popular',
    bhk: '3BHK',
    badge: 'Most popular',
    people: 'Ideal for a family of 4–5',
    tagline: 'Detailed woodwork for a 3BHK',
    originalPrice: 1580000,
    offerPrice: 1140000,
    sortOrder: 2,
    isFeatured: true,
    description:
      'Our most requested package. Complete woodwork for every room in a 3BHK — wardrobes in all bedrooms, a full modular kitchen, TV and prayer units, a partition and dining furniture.',
    highlights: ['7 rooms covered', 'Wardrobes in all 3 bedrooms', 'Chimney, hob & Hettich hardware included', 'Save 28% on MRP'],
    customisationNote:
      'Swap any item for a credit or upgrade it. Popular upgrades include a king-size bed with storage, a dressing unit, wallpapers and Roman blinds — see Signature Luxe for the fully dressed version.',
    footnotes: [
      { mark: '*', text: 'Prices are indicative starting prices for the listed BHK configuration and exclude GST, electrical points and site-specific civil work.' },
      { mark: '*', text: 'Hettich hardware carries the manufacturer’s warranty; terms apply.' },
      { mark: '**', text: 'Offer valid for a limited period and subject to site measurement and final scope confirmation.' },
    ],
    rooms: [
      {
        name: 'Foyer',
        anchor: 'foyer',
        items: [inc('Shoe rack unit with cabinets & shutters', '1 No', 16000), opt('Round mirror & wall ledge', '1 No', 9000)],
      },
      {
        name: 'Living Room',
        anchor: 'living-room',
        items: [
          inc('TV display unit with profile lighting & glass shutter', '1 No', 38000),
          inc('Pooja unit with open storage', '1 No', 22000),
          opt('Lined curtains', 'As per windows', 26000),
          opt('Accent wall panelling', '1 Wall', 34000),
        ],
      },
      {
        name: 'Dining Room',
        anchor: 'dining-room',
        items: [
          inc('Teak Groove 6-seater dining table', '1 No', 34000),
          inc('Dining chairs', '3 Nos', 14000),
          inc('3-seater dining bench', '1 No', 8000),
          inc('Custom living–dining partition', '1 No', 26000),
        ],
      },
      {
        name: 'Master Bedroom',
        anchor: 'master-bedroom',
        items: [
          inc('Soft-close 4-door hinged wardrobe with premium handles', '1 No', 48000),
          inc('Dressing unit with cabinet & drawer', '1 No', 28000),
          inc('Custom study table', '1 No', 16000),
          inc('Queen bed with headboard', '1 No', 28000),
          inc('Bedside tables', '2 Nos', 7000),
        ],
      },
      {
        name: 'Kids Room',
        anchor: 'kids-room',
        items: [
          inc('Soft-close hinged wardrobe up to ceiling', '1 No', 40000),
          inc('Custom study table with shelves', '1 No', 14000),
          inc('Queen bed with headboard', '1 No', 26000),
          inc('Bedside table', '1 No', 5000),
        ],
      },
      {
        name: 'Guest Bedroom',
        anchor: 'guest-bedroom',
        items: [
          inc('Soft-close hinged wardrobe up to ceiling', '1 No', 40000),
          inc('Queen bed with headboard', '1 No', 26000),
          inc('Bedside table', '1 No', 5000),
        ],
      },
      {
        name: 'Modular Kitchen',
        anchor: 'kitchen',
        items: [
          inc('Overhead cabinets with soft-close shutters', 'As per layout', 30000),
          inc('Base cabinets & drawers', 'As per layout', 44000),
          locked('Hettich soft-close hardware & accessories', '6 Nos', { brand: 'Hettich', warrantyNote: '15-year manufacturer warranty*' }),
          locked('Chimney & hob', '1 Set', { brand: 'Faber', warrantyNote: 'Manufacturer warranty applies' }),
        ],
      },
    ],
  },
  {
    title: 'Signature Luxe',
    slug: 'signature-luxe',
    eyebrow: 'The complete home',
    bhk: '3BHK',
    badge: '',
    people: 'Ideal for families who want a move-in-ready home',
    tagline: 'Woodwork & beautification for a 3BHK',
    originalPrice: 2380000,
    offerPrice: 1650000,
    sortOrder: 3,
    isFeatured: true,
    description:
      'Everything in Signature, plus the details that make a home feel finished — sofa, centre table, mattresses, wallpapers, blinds, panelling, bed linen and a designer carpet.',
    highlights: ['7 rooms, fully dressed', 'Furniture, soft furnishing & décor included', 'Premium panelling & wallpapers', 'Save 31% on MRP'],
    customisationNote:
      'Want the Signature woodwork without soft furnishing? Remove individual items for a credit, or talk to a designer about a phased plan (woodwork first, furnishing later).',
    footnotes: [
      { mark: '*', text: 'Prices are indicative starting prices for the listed BHK configuration and exclude GST, electrical points and site-specific civil work.' },
      { mark: '*', text: 'Hettich hardware carries the manufacturer’s warranty; terms apply.' },
      { mark: '**', text: 'Offer valid for a limited period and subject to site measurement and final scope confirmation.' },
      { mark: '***', text: 'Paint scope covers one coat of primer and two coats of premium emulsion on specified walls only.' },
    ],
    rooms: [
      {
        name: 'Foyer',
        anchor: 'foyer',
        items: [
          inc('Shoe rack unit with ledges', '1 No', 18000),
          inc('Round mirror', '1 No', 5000),
          inc('Cement-texture accent wall', '1 Wall', 14000),
        ],
      },
      {
        name: 'Living Room',
        anchor: 'living-room',
        items: [
          inc('TV display unit with profile lighting & glass shutter', '1 No', 40000),
          inc('Pooja unit with open storage', '1 No', 22000),
          inc('Lined curtains', 'As per windows', 30000),
          inc('Premium wall panelling', '1 Wall', 46000),
          inc('3-seater sofa + lounge chair', '1 Set', 68000),
          inc('Cushion set', '4 Nos', 6000),
          inc('Designer carpet', '1 No', 14000),
          inc('Centre table (large)', '1 No', 18000),
        ],
      },
      {
        name: 'Dining Room',
        anchor: 'dining-room',
        items: [
          inc('Teak Groove 6-seater dining table', '1 No', 36000),
          inc('Dining chairs', '3 Nos', 14000),
          inc('3-seater dining bench', '1 No', 8000),
          inc('Custom living–dining partition', '1 No', 26000),
          inc('Wash basin with frameless mirror', '1 No', 24000),
          inc('Cement-texture wall', '1 Wall', 12000),
        ],
      },
      {
        name: 'Master Bedroom',
        anchor: 'master-bedroom',
        items: [
          inc('Soft-close hinged wardrobe with premium handles', '1 No', 52000),
          inc('Dressing unit with cabinet & drawer', '1 No', 30000),
          inc('Custom study unit', '1 No', 18000),
          inc('King bed with headboard & storage drawer', '1 No', 42000),
          inc('Double-drawer bedside tables', '2 Nos', 12000),
          inc('Premium Roman blinds', 'As per windows', 16000),
          inc('Accent chair', '1 No', 18000),
          inc('Wallpaper', '3 Rolls', 12000),
          inc('Mattress — 6 inch', '1 No', 18000),
          inc('Bed linen set', '1 Set', 6000),
        ],
      },
      {
        name: 'Kids Room',
        anchor: 'kids-room',
        items: [
          inc('Queen bed with headboard', '1 No', 26000),
          inc('Bedside tables', '2 Nos', 7000),
          inc('Bed linen set', '1 Set', 5000),
          inc('Mattress — 6 inch', '1 No', 16000),
          inc('Soft-close hinged wardrobe', '1 No', 44000),
          inc('Custom study unit', '1 No', 18000),
          inc('Wallpaper', '3 Rolls', 12000),
        ],
      },
      {
        name: 'Guest Bedroom',
        anchor: 'guest-bedroom',
        items: [
          inc('Queen bed with headboard', '1 No', 26000),
          inc('Bedside tables', '2 Nos', 6000),
          inc('Premium Roman blinds', 'As per windows', 12000),
          inc('Wallpaper', '3 Rolls', 12000),
          inc('Mattress — 6 inch', '1 No', 18000),
          inc('Bed linen set', '1 Set', 5000),
          inc('Soft-close hinged wardrobe', '1 No', 44000),
          inc('Ceiling primer + 2 coats premium emulsion**', 'As per scope', 16000),
        ],
      },
      {
        name: 'Modular Kitchen',
        anchor: 'kitchen',
        items: [
          inc('Overhead cabinets with soft-close shutters', 'As per layout', 32000),
          inc('Base cabinets & drawers', 'As per layout', 46000),
          locked('Hettich soft-close hardware & accessories', '6 Nos', { brand: 'Hettich', warrantyNote: '15-year manufacturer warranty*' }),
          locked('Chimney & hob', '1 Set', { brand: 'Faber', warrantyNote: 'Manufacturer warranty applies' }),
        ],
      },
    ],
  },
]

/* ------------------------------------------------------------------ */
/* Product catalog                                                     */
/* ------------------------------------------------------------------ */

export const ROOMS = [
  { name: 'Kitchen', slug: 'kitchen', tagline: 'Modular kitchens engineered for Indian cooking', description: 'Layouts built around your cooking style — with smart storage, easy-clean surfaces and hardware that lasts.', sortOrder: 1 },
  { name: 'Bedroom', slug: 'bedroom', tagline: 'Wardrobes and beds that use every inch well', description: 'From soft-close hinged wardrobes to storage beds and dressing units — made to measure for your room.', sortOrder: 2 },
  { name: 'Living Room', slug: 'living-room', tagline: 'TV units, partitions and storage that lift the room', description: 'A living room should feel open yet practical. We build TV units, partitions, pooja units and more to fit your wall.', sortOrder: 3 },
  { name: 'Dining Room', slug: 'dining-room', tagline: 'Made for long meals and louder conversations', description: 'Dining tables, crockery units, wash counters and bar counters crafted for everyday use and special occasions.', sortOrder: 4 },
  { name: 'Kids Room', slug: 'kids-room', tagline: 'Safe, durable and playful — built to grow with them', description: 'Study tables, wardrobes and beds designed with rounded edges, child-safe finishes and room to grow.', sortOrder: 5 },
  { name: 'Decorative Units', slug: 'decorative-units', tagline: 'The finishing touches that make it feel like home', description: 'Vanity units, wall panelling, bookshelves and feature units that add character to your interiors.', sortOrder: 6 },
]

export const TYPES: { name: string; slug: string; room: string; tagline: string }[] = [
  { name: 'L-Shape Kitchen', slug: 'l-shape-kitchen', room: 'kitchen', tagline: 'Corner-friendly layouts for everyday Indian cooking' },
  { name: 'U-Shape Kitchen', slug: 'u-shape-kitchen', room: 'kitchen', tagline: 'Maximum counter space for busy kitchens' },
  { name: 'Parallel Kitchen', slug: 'parallel-kitchen', room: 'kitchen', tagline: 'Galley layouts that keep everything within reach' },
  { name: 'Straight Kitchen', slug: 'straight-kitchen', room: 'kitchen', tagline: 'Smart linear kitchens for compact homes' },
  { name: 'Island Kitchen', slug: 'island-kitchen', room: 'kitchen', tagline: 'Open kitchens with a social island' },
  { name: 'Wardrobe', slug: 'wardrobe', room: 'bedroom', tagline: 'Hinged and sliding wardrobes made to measure' },
  { name: 'Bed', slug: 'bed', room: 'bedroom', tagline: 'Storage beds and headboards built to last' },
  { name: 'Dressing Unit', slug: 'dressing-unit', room: 'bedroom', tagline: 'Dressers, mirrors and drawers that organise your day' },
  { name: 'TV Display Unit', slug: 'tv-display-unit', room: 'living-room', tagline: 'Statement TV walls with real storage' },
  { name: 'Living-Dining Partition', slug: 'living-dining-partition', room: 'living-room', tagline: 'Separate spaces without losing light' },
  { name: 'Pooja Unit', slug: 'pooja-unit', room: 'living-room', tagline: 'Peaceful, carved pooja units for your home' },
  { name: 'Shoe Rack', slug: 'shoe-rack', room: 'living-room', tagline: 'Tidy foyers with smart shoe storage' },
  { name: 'Centre Table', slug: 'centre-table', room: 'living-room', tagline: 'Coffee tables and nested sets that anchor the room' },
  { name: 'Sofa', slug: 'sofa', room: 'living-room', tagline: 'Comfortable sofas upholstered in easy-care fabrics' },
  { name: 'Dining Table', slug: 'dining-table', room: 'dining-room', tagline: 'Four, six and eight-seater tables for every home' },
  { name: 'Crockery Unit', slug: 'crockery-unit', room: 'dining-room', tagline: 'Display and store your best dinnerware' },
  { name: 'Bar Counter', slug: 'bar-counter', room: 'dining-room', tagline: 'Compact home bars and breakfast counters' },
  { name: 'Dining Chair', slug: 'dining-chair', room: 'dining-room', tagline: 'Cushioned chairs and benches that pair with our tables' },
  { name: 'Kids Wardrobe', slug: 'kids-wardrobe', room: 'kids-room', tagline: 'Kid-height wardrobes with safe, soft-close fittings' },
  { name: 'Kids Study Table', slug: 'kids-study-table', room: 'kids-room', tagline: 'Ergonomic study desks that grow with your child' },
  { name: 'Kids Bed', slug: 'kids-bed', room: 'kids-room', tagline: 'Single and trundle beds with storage' },
  { name: 'Vanity Unit', slug: 'vanity-unit', room: 'decorative-units', tagline: 'Wash-area storage with moisture-proof finishes' },
  { name: 'Wall Panelling', slug: 'wall-panelling', room: 'decorative-units', tagline: 'Fluted, grooved and WPC panels for feature walls' },
  { name: 'Bookshelf', slug: 'bookshelf', room: 'decorative-units', tagline: 'Open and closed shelving for readers and collectors' },
]

export const PRODUCTS: {
  name: string
  slug: string
  type: string
  shortDescription: string
  description: string
  materials: string[]
  finishes: string[]
  specs: { label: string; value: string }[]
  startingPrice: number | null
  leadTimeDays: number
  warranty: string
  isFeatured?: boolean
}[] = [
  {
    name: 'Ivory Arch L-Shape Kitchen',
    slug: 'ivory-arch',
    type: 'l-shape-kitchen',
    shortDescription: 'A bright L-shaped kitchen with handle-less shutters, tall units and a quartz counter.',
    description:
      'Designed for a corner with two windows, the Ivory Arch pairs matte white handle-less shutters with warm oak tall units. Soft-close drawers, corner carousel and a dedicated masala pull-out keep everyday cooking effortless.',
    materials: ['710-grade Gurjan plywood', 'Quartz countertop', 'Soft-close hinges & channels'],
    finishes: ['Matte laminate shutters', 'Oak veneer tall units', 'Anti-fingerprint finish'],
    specs: [
      { label: 'Layout', value: 'L-shape with tall unit' },
      { label: 'Typical size', value: '8–10 running feet' },
      { label: 'Counter', value: 'Quartz / granite' },
      { label: 'Lead time', value: '15–20 working days' },
    ],
    startingPrice: 185000,
    leadTimeDays: 20,
    warranty: '10-year warranty on woodwork',
    isFeatured: true,
  },
  {
    name: 'Terracotta U-Shape Kitchen',
    slug: 'terracotta-u-shape',
    type: 'u-shape-kitchen',
    shortDescription: 'A generous U-shaped kitchen with three work zones and a dedicated breakfast ledge.',
    description:
      'Built for families that cook together — the Terracotta U-shape gives you a wet zone, a prep zone and a cooking zone with plenty of counter space. A breakfast ledge doubles as a serving counter.',
    materials: ['BWP-grade plywood', 'Granite countertop', 'Hettich soft-close hardware'],
    finishes: ['Terracotta matte laminate', 'Fluted oak accents', 'Profile lighting under wall units'],
    specs: [
      { label: 'Layout', value: 'U-shape' },
      { label: 'Typical size', value: '12–14 running feet' },
      { label: 'Counter', value: 'Granite / quartz' },
      { label: 'Lead time', value: '20–25 working days' },
    ],
    startingPrice: 265000,
    leadTimeDays: 25,
    warranty: '10-year warranty on woodwork',
  },
  {
    name: 'Soft-Close Sliding Wardrobe',
    slug: 'soft-close-sliding',
    type: 'wardrobe',
    shortDescription: 'Floor-to-ceiling sliding wardrobe with soft-close tracks and a full-length mirror.',
    description:
      'A full-height sliding wardrobe that saves precious floor space in the bedroom. Soft-close brushed tracks, an internal drawer bank and a full-length mirror make it as practical as it looks.',
    materials: ['710-grade Gurjan plywood', 'Anti-jump sliding track system'],
    finishes: ['Matte laminate', 'Tinted mirror shutter', 'Walnut wood-grain laminate'],
    specs: [
      { label: 'Height', value: 'Up to ceiling' },
      { label: 'Shutters', value: '2–4 sliding' },
      { label: 'Interior', value: 'Hanging + drawers + loft' },
      { label: 'Lead time', value: '10–15 working days' },
    ],
    startingPrice: 62000,
    leadTimeDays: 15,
    warranty: '10-year warranty on woodwork',
    isFeatured: true,
  },
  {
    name: 'Three-Door Hinged Wardrobe',
    slug: 'three-door-hinged',
    type: 'wardrobe',
    shortDescription: 'Classic hinged wardrobe with soft-close doors and a loft for suitcases.',
    description:
      'Our most popular bedroom wardrobe — three hinged shutters that open wide so you can see everything at a glance, with a loft above for suitcases and seasonal items.',
    materials: ['710-grade Gurjan plywood', 'Soft-close hinges'],
    finishes: ['Grey wood-grain laminate', 'Warm white matte', 'Two-tone combination'],
    specs: [
      { label: 'Shutters', value: '3 hinged' },
      { label: 'Width', value: '6 feet (customisable)' },
      { label: 'Loft', value: 'Optional' },
      { label: 'Lead time', value: '10–12 working days' },
    ],
    startingPrice: 52000,
    leadTimeDays: 12,
    warranty: '10-year warranty on woodwork',
    isFeatured: true,
  },
  {
    name: 'Aranya Storage Bed',
    slug: 'aranya-storage-bed',
    type: 'bed',
    shortDescription: 'Queen bed with a tufted headboard and a full-width under-bed drawer.',
    description:
      'A low-profile queen bed with a cushioned headboard and a deep full-width drawer on smooth runners — ideal for apartments where every inch counts.',
    materials: ['710-grade Gurjan plywood', 'Engineered wood headboard', 'Hydraulic lift optional'],
    finishes: ['Fabric upholstered headboard', 'Walnut laminate base', 'PU paint finish'],
    specs: [
      { label: 'Size', value: 'Queen (60×78 in) / King (72×78 in)' },
      { label: 'Storage', value: 'Full-width drawer' },
      { label: 'Headboard', value: 'Upholstered, 42 in' },
      { label: 'Lead time', value: '8–10 working days' },
    ],
    startingPrice: 34000,
    leadTimeDays: 10,
    warranty: '10-year warranty on woodwork',
    isFeatured: true,
  },
  {
    name: 'Fluted Oak TV Unit',
    slug: 'fluted-oak',
    type: 'tv-display-unit',
    shortDescription: 'A wall-mounted TV unit with fluted panelling, drawers and profile lighting.',
    description:
      'Our signature TV wall: a floating console with soft-close drawers, fluted oak panelling behind the TV and warm profile lighting that makes movie nights feel special.',
    materials: ['710-grade Gurjan plywood', 'MDF fluted panels', 'LED profile light'],
    finishes: ['Oak wood-grain laminate', 'Matte charcoal accents', 'Warm white PU shutters'],
    specs: [
      { label: 'Wall width', value: 'Up to 10 feet' },
      { label: 'Storage', value: 'Drawers + open shelf' },
      { label: 'Lighting', value: 'Profile LED included' },
      { label: 'Lead time', value: '10–12 working days' },
    ],
    startingPrice: 28000,
    leadTimeDays: 12,
    warranty: '10-year warranty on woodwork',
    isFeatured: true,
  },
  {
    name: 'Jaali Living–Dining Partition',
    slug: 'jaali-partition',
    type: 'living-dining-partition',
    shortDescription: 'A laser-cut jaali partition that separates spaces while keeping light and air flowing.',
    description:
      'Separate your living and dining areas without making either feel smaller. CNC-cut jaali patterns in wood-finish panels add craftsmanship and privacy while letting daylight pass through.',
    materials: ['CNC-cut MDF jaali', '710-grade plywood frame'],
    finishes: ['Teak finish', 'Warm white', 'Black metal frame option'],
    specs: [
      { label: 'Height', value: 'Up to ceiling' },
      { label: 'Pattern', value: 'Customisable jaali designs' },
      { label: 'Lead time', value: '10–14 working days' },
    ],
    startingPrice: 26000,
    leadTimeDays: 14,
    warranty: '10-year warranty on woodwork',
  },
  {
    name: 'Carved Pooja Unit',
    slug: 'carved-pooja-unit',
    type: 'pooja-unit',
    shortDescription: 'A traditional pooja unit with carved pillars, drawers and a brass bell rail.',
    description:
      'Crafted with CNC-carved pillars and a raised platform, the Carved Pooja Unit gives your prayers a dedicated, serene corner. Drawers below keep essentials organised.',
    materials: ['710-grade plywood', 'Solid wood carvings'],
    finishes: ['Teak polish', 'Antique gold accents'],
    specs: [
      { label: 'Width', value: '3–4 feet' },
      { label: 'Storage', value: '2 drawers' },
      { label: 'Lead time', value: '12–15 working days' },
    ],
    startingPrice: 32000,
    leadTimeDays: 15,
    warranty: '10-year warranty on woodwork',
  },
  {
    name: 'Teak Groove 6-Seater Dining Table',
    slug: 'teak-groove-6-seater',
    type: 'dining-table',
    shortDescription: 'A solid-looking six-seater with a grooved top and a metal tube frame.',
    description:
      'A generous six-seater with a CNC-grooved top that resists scratches and spills. The powder-coated metal frame keeps the look light and modern, with plenty of leg room.',
    materials: ['Solid hardwood frame', 'Engineered wood top with laminate', 'Powder-coated metal tube frame'],
    finishes: ['Teak finish', 'Walnut finish', 'Natural oak'],
    specs: [
      { label: 'Seats', value: '6 (8-seater available)' },
      { label: 'Size', value: '72 × 36 × 30 in' },
      { label: 'Lead time', value: '8–10 working days' },
    ],
    startingPrice: 42000,
    leadTimeDays: 10,
    warranty: '10-year warranty on woodwork',
    isFeatured: true,
  },
  {
    name: 'Foyer Shoe Cabinet',
    slug: 'foyer-shoe-cabinet',
    type: 'shoe-rack',
    shortDescription: 'A slim entryway cabinet with flip-down shoe racks, a bench and a mirror.',
    description:
      'Keep the entrance tidy with flip-down shoe compartments, a cushioned bench for changing footwear and a mirror to check your look on the way out.',
    materials: ['710-grade plywood', 'Soft-close hinges'],
    finishes: ['Matte white + oak', 'Grey wood-grain', 'Custom colours'],
    specs: [
      { label: 'Width', value: '4–6 feet' },
      { label: 'Capacity', value: '18–24 pairs' },
      { label: 'Lead time', value: '8–10 working days' },
    ],
    startingPrice: 18000,
    leadTimeDays: 10,
    warranty: '10-year warranty on woodwork',
  },
  {
    name: 'Fluted Vanity Unit',
    slug: 'fluted-vanity',
    type: 'vanity-unit',
    shortDescription: 'A moisture-resistant vanity with fluted shutters and a back-lit mirror.',
    description:
      'Built for wash areas that see daily steam — BWP-grade plywood, fluted shutters and a spacious counter with soft-close drawers.',
    materials: ['BWP-grade plywood', 'Marine-grade adhesive'],
    finishes: ['Fluted oak laminate', 'Matte white', 'Back-lit mirror option'],
    specs: [
      { label: 'Width', value: '3–4 feet' },
      { label: 'Counter', value: 'Quartz / granite' },
      { label: 'Lead time', value: '8–10 working days' },
    ],
    startingPrice: 26000,
    leadTimeDays: 10,
    warranty: '10-year warranty on woodwork',
  },
  {
    name: 'Kids Study & Storage Unit',
    slug: 'kids-study-storage',
    type: 'kids-study-table',
    shortDescription: 'A study desk with shelves, a pinboard and a pull-out drawer on castors.',
    description:
      'A study corner kids actually enjoy using — rounded edges, a cork pinboard, open shelves for books and a deep drawer for art supplies.',
    materials: ['710-grade plywood', 'Child-safe low-VOC laminate'],
    finishes: ['Soft mint + oak', 'Sky blue + white', 'Custom colours'],
    specs: [
      { label: 'Desk size', value: '4 × 2 feet' },
      { label: 'Extras', value: 'Shelf + pinboard + drawer' },
      { label: 'Lead time', value: '8–10 working days' },
    ],
    startingPrice: 16000,
    leadTimeDays: 10,
    warranty: '10-year warranty on woodwork',
  },
]

/* ------------------------------------------------------------------ */
/* Services (from the old Gracewood site)                              */
/* ------------------------------------------------------------------ */

export const SERVICES = [
  {
    name: 'CNC Cutting',
    slug: 'cnc-cutting',
    tagline: 'High-precision CNC routing and cutting for wood, MDF, laminates and acrylic — engineered for accuracy, speed and repeatable quality on every batch.',
    icon: 'cnc',
    sortOrder: 1,
    description:
      'Our multi-axis CNC routers deliver tight tolerances for clean, accurate cuts on every panel. Designs are imported directly from CAD files, so what you approve on screen is exactly what gets cut.',
    features: [
      '0.1mm precision tolerance on every cut',
      'Wide material range — plywood, MDF, particle board, laminates, acrylic and veneered panels',
      'CAD/CAM integration for exact replication of your drawings',
      'Optimised nesting layouts that minimise material wastage',
      'Complex profiles, carvings, engravings and inlays',
      'Fast batch turnaround for repeat orders',
    ],
  },
  {
    name: 'Panel Processing',
    slug: 'panel-processing',
    tagline: 'Complete panel finishing powered by our cold press, nesting machine, edge banding machine and side boring machine — turning raw boards into ready-to-assemble components.',
    icon: 'panel',
    sortOrder: 2,
    description:
      'From raw board to ready-to-assemble component, every panel is processed in-house with calibrated machines and checked at every stage.',
    features: [
      'Cold press lamination — even, warp-free bonding of veneers and laminates',
      'Nesting machine cutting — optimised layouts in a single automated run',
      'Automated edge banding in matching PVC or laminate finishes',
      'Side boring for hinges, dowels and fittings with perfect alignment',
      'Precision panel sizing to exact dimensions',
      'Bulk processing capacity for commercial and contract projects',
    ],
  },
  {
    name: 'Furniture Manufacturing',
    slug: 'furniture-manufacturing',
    tagline: 'Custom and bulk furniture manufacturing built around your designs, using premium materials and skilled craftsmanship from concept to finished piece.',
    icon: 'furniture',
    sortOrder: 3,
    description:
      'Bespoke furniture for homes, hotels and offices — engineered for ergonomics, built from premium boards and finished to your specification.',
    features: [
      'Custom design furniture to your exact specifications',
      'Bulk production for hotels, offices and large residential projects',
      'Premium material sourcing — solid wood, plywood and engineered boards',
      'Ergonomic design focus for everyday comfort',
      'Quality hinges, runners and fittings from trusted brands',
      'Polished, laminated or painted finishes tailored to your aesthetic',
    ],
  },
  {
    name: 'Kitchen & Wardrobes',
    slug: 'kitchen-wardrobes',
    tagline: 'Modular kitchens and fitted wardrobes designed around your space, built at our factory and installed by our own team.',
    icon: 'kitchen',
    sortOrder: 4,
    description:
      'Layouts that work for real Indian homes — smart storage, moisture-resistant materials, soft-close hardware and finishes that suit your style and budget.',
    features: [
      'L-shape, U-shape, parallel, straight and island kitchen layouts',
      'Soft-close hinged and sliding wardrobes up to ceiling height',
      'Moisture-resistant 710/BWP grade plywood options',
      'Hettich and other trusted hardware with manufacturer warranty',
      'Chimney, hob and appliance integration',
      'Free design consultation and site measurement',
    ],
  },
  {
    name: 'Assembly',
    slug: 'assembly',
    tagline: 'Professional on-site assembly and installation services, ensuring every piece is fitted correctly, securely and finished to a high standard.',
    icon: 'assembly',
    sortOrder: 5,
    description:
      'Our own trained technicians handle assembly and fitting at your home or site — no third-party contractors, no guesswork.',
    features: [
      'On-site professional assembly at your home, office or site',
      'Expert hardware fitting — hinges, handles, runners and fixtures',
      'Quality checks for alignment, stability and finish before handover',
      'Efficient processes that minimise disruption to your space',
      'Experienced installers familiar with all our modular systems',
      'Post-installation support for adjustments and servicing',
    ],
  },
  {
    name: 'Quality Control',
    slug: 'quality-control',
    tagline: 'Rigorous, multi-stage quality checks at every production phase to ensure each piece that leaves our facility meets premium standards.',
    icon: 'quality',
    sortOrder: 6,
    description:
      'Quality is checked into the process — not inspected at the end. Every order passes through material intake, in-process and pre-dispatch checks.',
    features: [
      'Multi-stage inspection at material intake, production and pre-delivery',
      'Dimensional accuracy checks against approved drawings',
      'Surface finish inspection for scratches, consistency and colour match',
      'Hardware and fitment trials before dispatch',
      'Protective packing for safe transport',
      'Handover checklist signed off with the client',
    ],
  },
]

/* ------------------------------------------------------------------ */
/* Locations & showroom                                                */
/* ------------------------------------------------------------------ */

export const LOCATIONS = [
  {
    city: 'Nagercoil',
    slug: 'nagercoil',
    state: 'Tamil Nadu',
    isServiceArea: false,
    sortOrder: 1,
    tagline: 'Our home base — factory, experience centre and full installation team.',
    intro:
      'Gracewood Industry is based in Chettikulam, Nagercoil. Visit our factory and experience centre to see materials, hardware and finishes up close — and watch your furniture being cut on our own CNC machines.',
    description:
      'From compact 2BHK apartments to independent houses, we deliver complete home interiors across Nagercoil and nearby towns — with factory-direct pricing, itemised quotes and our own installation team.',
    whyChooseUs: [
      'Walk into our factory and see exactly how your furniture is made',
      'Same-town team — faster site visits, measurements and service',
      'Factory-direct pricing with no dealers or middlemen',
    ],
    areasServed: ['Chettikulam', 'Nagercoil town', 'Vettoornimadam', 'Kottar', 'Ramanputhur', 'Suchindram', 'Agastheeswaram'],
  },
  {
    city: 'Kanyakumari',
    slug: 'kanyakumari',
    state: 'Tamil Nadu',
    isServiceArea: true,
    sortOrder: 2,
    tagline: 'Factory-direct interiors for homes across the Kanyakumari district.',
    intro:
      'We design, manufacture and install complete home interiors for homes in Kanyakumari and surrounding towns — all produced at our Nagercoil factory, just a short drive away.',
    description:
      'Our team handles everything from the first measurement visit to final handover, with the same factory-direct pricing you would get in Nagercoil.',
    whyChooseUs: ['Close to our Nagercoil factory', 'One team from design to installation', 'Coastal-humidity-ready materials and finishes'],
    areasServed: ['Kanyakumari', 'Suchindram', 'Agastheeswaram', 'Thovalai', 'Boothapandi'],
  },
  {
    city: 'Tirunelveli',
    slug: 'tirunelveli',
    state: 'Tamil Nadu',
    isServiceArea: true,
    sortOrder: 3,
    tagline: 'Complete home interiors, delivered from our Nagercoil factory.',
    intro:
      'Gracewood serves Tirunelveli homes with modular kitchens, wardrobes and full-home interiors — designed for your space and manufactured at our own factory.',
    description:
      'Schedule a free consultation and site measurement at your home in Tirunelveli. We share itemised quotes and 3D layouts before you commit.',
    whyChooseUs: ['Free site measurement in Tirunelveli', 'Itemised quotes with no hidden charges', 'Dedicated installation crew'],
    areasServed: ['Tirunelveli town', 'Palayamkottai', 'Nanguneri', 'Vallioor'],
  },
  {
    city: 'Thiruvananthapuram',
    slug: 'thiruvananthapuram',
    state: 'Kerala',
    isServiceArea: true,
    sortOrder: 4,
    tagline: 'Precision-made interiors for Kerala homes, from our factory near the border.',
    intro:
      'Our Nagercoil factory is a short drive from Thiruvananthapuram, making it easy for us to design, deliver and install factory-made interiors for homes across the capital.',
    description:
      'From single-room upgrades to turnkey 3BHK projects, our team brings the same factory-direct quality and transparent pricing to Thiruvananthapuram homes.',
    whyChooseUs: ['Factory-direct pricing without local dealer margins', 'Moisture-resistant materials suited to Kerala’s climate', 'Free consultation and 3D layouts before you commit'],
    areasServed: ['Thiruvananthapuram city', 'Neyyattinkara', 'Parassala', 'Kazhakkoottam'],
  },
]

export const SHOWROOM = {
  name: 'Gracewood Factory & Experience Centre',
  slug: 'nagercoil',
  address: '26J, Rajjakamangalam Road, Chettikulam, Nagercoil, Tamil Nadu',
  landmark: 'Rajjakamangalam Road, Chettikulam',
  phones: ['+91 63740 43346'],
  whatsapp: '916374043346',
  email: 'info.gracewoodindustry@gmail.com',
  hours: 'Mon–Sat: 9:00 AM – 7:00 PM\nSunday: By appointment',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=26J%2C%20Rajjakamangalam%20Road%2C%20Chettikulam%2C%20Nagercoil',
  sortOrder: 1,
}

/* ------------------------------------------------------------------ */
/* Projects, gallery, testimonials                                     */
/* ------------------------------------------------------------------ */

export const PROJECTS = [
  {
    title: 'The Chettikulam Courtyard Home',
    slug: 'chettikulam-courtyard-home',
    client: 'The Arun family',
    city: 'Nagercoil',
    propertyType: 'apartment',
    bhk: '3BHK',
    areaSqft: 1450,
    style: 'Contemporary',
    budgetBand: '10-15l',
    startDate: '2025-09-10',
    handoverDate: '2025-11-02',
    scope: ['Modular kitchen', 'Wardrobes (3 bedrooms)', 'TV display unit', 'Pooja unit', 'Shoe cabinet'],
    challenge: 'A 3BHK with a narrow kitchen and three bedrooms that each needed full-height storage without making the rooms feel smaller.',
    approach:
      'We moved the kitchen to an L-shape with tall units on the short wall, used handle-less matte shutters, and took every wardrobe to the ceiling in light wood-grain finishes to bounce daylight around the rooms.',
    outcome: 'Handed over in 41 working days including festival-week installation. The family moved in with only their sofa and mattress — everything else was factory-finished and fitted.',
    materials: ['710-grade Gurjan plywood', 'Quartz countertop', 'Hettich soft-close hardware', 'Matte laminate & oak veneer'],
    isFeatured: true,
  },
  {
    title: 'Kanyakumari Coastal Retreat',
    slug: 'kanyakumari-coastal-retreat',
    client: 'Mr. & Mrs. Fernandez',
    city: 'Kanyakumari',
    propertyType: 'villa',
    bhk: '3BHK',
    areaSqft: 2100,
    style: 'Coastal',
    budgetBand: '15-25l',
    startDate: '2025-05-12',
    handoverDate: '2025-07-08',
    scope: ['Full home interiors', 'Modular kitchen with island', 'Wardrobes', 'Dining set', 'TV unit', 'Vanity units'],
    challenge: 'A sea-facing villa where salt air and humidity demanded materials and hardware that could handle the coast, with a palette that stayed bright and relaxed.',
    approach:
      'BWP-grade plywood in wet areas, moisture-resistant adhesives throughout, whitewashed oak laminates with sea-glass accents, and a compact island that doubles as a breakfast counter.',
    outcome: 'A bright, low-maintenance home that still looks showroom-fresh after the monsoon. Delivered in 8 weeks with zero rework at handover.',
    materials: ['BWP-grade plywood', 'Moisture-resistant adhesive', 'Cane & whitewashed oak laminates', 'SS-304 hardware'],
    isFeatured: true,
  },
  {
    title: 'Palayamkottai Warm Minimal Flat',
    slug: 'palayamkottai-warm-minimal-flat',
    client: 'Dr. Lakshmi S.',
    city: 'Tirunelveli',
    propertyType: 'apartment',
    bhk: '2BHK',
    areaSqft: 980,
    style: 'Warm Minimal',
    budgetBand: '5-10l',
    startDate: '2025-10-01',
    handoverDate: '2025-11-12',
    scope: ['Modular kitchen', 'Wardrobes', 'TV unit', 'Shoe rack', 'Study table'],
    challenge: 'A compact 2BHK for a doctor who wanted a calm, clutter-free home with a home-office corner and easy-to-clean surfaces.',
    approach:
      'Concealed storage everywhere — a full-wall TV unit, a fold-away study inside the guest wardrobe, warm oak tones with linen-textured laminates, and a kitchen layout built around a single tall appliance column.',
    outcome: 'A calm, uncluttered flat that feels twice its size. The study folds away in seconds when guests stay over.',
    materials: ['710-grade plywood', 'Soft-close hinges', 'Oak wood-grain laminate', 'Profile lighting'],
    isFeatured: true,
  },
]

export const GALLERY_ALBUMS = [
  {
    title: 'Interiors — Recent Work',
    slug: 'interiors-recent-work',
    albumType: 'interior',
    description: 'Kitchens, wardrobes, living rooms and details from homes we have delivered across Kanyakumari and Tirunelveli.',
    items: [
      { caption: 'L-shape modular kitchen with fluted tall units', room: 'Kitchen', style: 'Contemporary', city: 'Nagercoil' },
      { caption: 'Soft-close sliding wardrobe with tinted mirror', room: 'Bedroom', style: 'Contemporary', city: 'Nagercoil' },
      { caption: 'Fluted oak TV wall with profile lighting', room: 'Living Room', style: 'Contemporary', city: 'Kanyakumari' },
      { caption: 'Teak-groove six-seater dining table', room: 'Dining Room', style: 'Warm Minimal', city: 'Nagercoil' },
      { caption: 'Carved pooja unit with brass rail', room: 'Living Room', style: 'Classic Indian', city: 'Tirunelveli' },
      { caption: 'Foyer shoe cabinet with bench and mirror', room: 'Living Room', style: 'Warm Minimal', city: 'Tirunelveli' },
      { caption: 'Warm minimal bedroom with full-height wardrobe', room: 'Bedroom', style: 'Warm Minimal', city: 'Tirunelveli' },
      { caption: 'Coastal kitchen island with cane pendants', room: 'Kitchen', style: 'Coastal', city: 'Kanyakumari' },
    ],
  },
  {
    title: 'Inside the Factory',
    slug: 'inside-the-factory',
    albumType: 'factory',
    description: 'The machines and people behind every Gracewood order.',
    items: [
      { caption: 'Cold press — even, warp-free lamination', room: 'Factory', style: 'Production', city: 'Nagercoil' },
      { caption: 'Nesting machine — optimised panel cutting', room: 'Factory', style: 'Production', city: 'Nagercoil' },
      { caption: 'Edge banding — seamless matching edges', room: 'Factory', style: 'Production', city: 'Nagercoil' },
      { caption: 'Side boring — precise hinge and dowel alignment', room: 'Factory', style: 'Production', city: 'Nagercoil' },
    ],
  },
]

export const TESTIMONIALS = [
  {
    authorName: 'Priya & Karthik S.',
    slug: 'priya-karthik',
    city: 'Nagercoil',
    homeType: '3BHK Apartment',
    rating: 5,
    quote:
      'What surprised us most was the clarity — the quote matched the final bill to the rupee. We could visit the factory and actually see our wardrobe panels being cut. The installation team was punctual and left the house spotless every evening.',
    source: 'google',
    verified: false,
    isFeatured: true,
  },
  {
    authorName: 'Abdul Rahman',
    slug: 'abdul-rahman',
    city: 'Kanyakumari',
    homeType: '3BHK Villa',
    rating: 5,
    quote:
      'We were worried about humidity near the coast, but the team insisted on BWP plywood in the kitchen and wash areas and explained why. Eight months on, everything still feels as solid as day one.',
    source: 'direct',
    verified: false,
    isFeatured: true,
  },
  {
    authorName: 'Dr. Lakshmi S.',
    slug: 'dr-lakshmi',
    city: 'Tirunelveli',
    homeType: '2BHK Apartment',
    rating: 5,
    quote:
      'I wanted a calm, clutter-free flat and they delivered exactly that. The fold-away study inside the wardrobe was their idea — I would never have thought of it. Delivery was a week ahead of the promised date.',
    source: 'facebook',
    verified: false,
    isFeatured: true,
  },
]

/* ------------------------------------------------------------------ */
/* FAQ                                                                 */
/* ------------------------------------------------------------------ */

export const FAQS = [
  { question: 'How much do home interiors cost in Nagercoil?', answer: 'Our package offers start from ₹5.65 Lac for a 2BHK and ₹11.40 Lac for a 3BHK, covering woodwork across the main rooms. Final pricing depends on your layout, measurements, materials and chosen hardware. Use our instant estimator for an indicative range, or book a free measurement visit for an itemised quote.', category: 'cost', sortOrder: 1 },
  { question: 'What is included in a package?', answer: 'Each package lists its inclusions room by room — modular kitchen, wardrobes, beds, TV unit, dining furniture and more. Every package is customisable: remove items for a credit, add products from our catalogue, or upgrade materials and finishes.', category: 'cost', sortOrder: 2 },
  { question: 'Do the prices include GST?', answer: 'Listed package prices are indicative starting prices and exclude GST, electrical points and site-specific civil work. Your written quote will clearly separate material, hardware, labour and taxes so there are no surprises.', category: 'cost', sortOrder: 3 },
  { question: 'How long does a project take?', answer: 'Typical 2BHK projects are produced in about 7–10 days at our factory and installed in 3–5 days. A full 3BHK package usually completes in around 40–45 working days from design approval, depending on site readiness.', category: 'process', sortOrder: 4 },
  { question: 'What is the process — do you visit my home?', answer: 'Yes. It starts with a free consultation, followed by a site measurement at home. We share layouts, 3D views and an itemised quote. Once approved, your furniture is produced at our Nagercoil factory and installed by our own team.', category: 'process', sortOrder: 5 },
  { question: 'What warranty do you offer?', answer: 'Woodwork carries a 10-year warranty against manufacturing defects, and branded hardware such as Hettich carries the manufacturer’s warranty. Warranty terms are shared in writing with your handover documents.', category: 'warranty', sortOrder: 6 },
  { question: 'Do you handle service requests after installation?', answer: 'Yes — we offer lifetime service support. Call or WhatsApp us with your project details and our team will schedule a visit for adjustments, hardware servicing or minor repairs.', category: 'warranty', sortOrder: 7 },
  { question: 'Which materials do you use?', answer: 'We use 710-grade Gurjan plywood for interior woodwork and BWP-grade plywood in moisture-prone areas like kitchens and wash units, finished with quality laminates, veneers or PU paints. Hardware is from trusted brands such as Hettich.', category: 'products', sortOrder: 8 },
  { question: 'Do you work in Kanyakumari, Tirunelveli and Thiruvananthapuram?', answer: 'Yes. We serve Nagercoil and nearby towns from our factory, and take up complete projects in Kanyakumari district, Tirunelveli and Thiruvananthapuram. Share your location and we will confirm the next available site-visit slot.', category: 'locations', sortOrder: 9 },
  { question: 'Can I see samples and finishes before deciding?', answer: 'Absolutely. Visit our factory and experience centre in Chettikulam, Nagercoil to see materials, hardware, finishes and live CNC production. We can also bring sample boxes to your home during the consultation.', category: 'general', sortOrder: 10 },
]

/* ------------------------------------------------------------------ */
/* Blog                                                                */
/* ------------------------------------------------------------------ */

export const BLOG_CATEGORIES = [
  { name: 'Cost Guides', slug: 'cost-guides', description: 'Real budgets, package breakdowns and money-saving advice for Indian homes.' },
  { name: 'Kitchen Ideas', slug: 'kitchen-ideas', description: 'Layouts, storage and materials for modular kitchens that work hard.' },
  { name: 'Room Ideas', slug: 'room-ideas', description: 'Design inspiration for bedrooms, living rooms and every corner in between.' },
  { name: 'Process & Quality', slug: 'process-quality', description: 'How we design, engineer and build interiors at our factory.' },
]

export const AUTHOR = {
  name: 'Gracewood Design Team',
  slug: 'gracewood-design-team',
  role: 'Design & Production, Gracewood Industry',
  bio: 'Our designers and production engineers share what they have learned building custom interiors for homes across Kanyakumari and Tirunelveli.',
}

export const BLOG_POSTS = [
  {
    title: 'Home Interior Cost in Nagercoil (2026): 2BHK and 3BHK Guide',
    slug: 'home-interior-cost-nagercoil-2026',
    category: 'cost-guides',
    excerpt: 'What complete home interiors cost in Nagercoil in 2026 — package ranges for 2BHK and 3BHK homes, what moves the price, and where you can save without cutting quality.',
    quickAnswer:
      'In 2026, complete home interiors in Nagercoil typically cost ₹5.65–8 Lac for a 2BHK and ₹11.4–14 Lac for a 3BHK, with fully furnished 3BHK homes at ₹16.5–22 Lac. Pricing depends mainly on storage volume, core material (710-grade Gurjan or BWP plywood) and hardware.',
    keyTakeaways: [
      '2BHK essential woodwork: ₹5.65–8 Lac · 3BHK detailed woodwork: ₹11.4–14 Lac · 3BHK fully furnished: ₹16.5–22 Lac',
      'Storage volume, core material and hardware drive 80% of the cost',
      'Factory-direct pricing removes dealer margins of 20–30%',
      'Get an exact, itemised quote after a free site measurement',
    ],
    faqQuestions: ['How much do home interiors cost in Nagercoil?', 'What is included in a package?', 'Do the prices include GST?'],
    readTimeMinutes: 6,
    isFeatured: true,
    content: lexicalDoc([
      { p: 'If you are planning interiors for a 2BHK or 3BHK in Nagercoil, the first question is always the same: what will it cost? Here is a transparent breakdown of what home interiors cost in 2026, based on the packages and projects we deliver from our own factory.' },
      { h: 2, text: 'Quick answer: typical ranges in 2026' },
      { ul: ['2BHK essential woodwork (kitchen, wardrobes, TV unit, dining): ₹5.65–8 Lac', '3BHK detailed woodwork (all bedrooms + kitchen + living + dining): ₹11.4–14 Lac', '3BHK fully furnished & dressed home: ₹16.5–22 Lac'] },
      { p: 'These ranges assume about 900–1,100 sq ft for a 2BHK and 1,300–1,600 sq ft for a 3BHK. Smaller homes, fewer rooms or simpler finishes bring costs down; premium hardware, wallpapers and soft furnishing add to them.' },
      { h: 2, text: 'What makes up the cost?' },
      { p: 'Interior cost is mostly driven by three things: the amount of storage you build, the materials and hardware you choose, and the finishes on shutters and walls.' },
      { ol: ['Storage volume — more wardrobes, loft units and tall cabinets mean more material and more labour.', 'Core material — 710-grade Gurjan plywood for interior woodwork and BWP-grade in wet areas is our standard, because cheap board is the most expensive mistake in a humid climate.', 'Hardware — soft-close hinges and channels from brands like Hettich cost more upfront but eliminate the rattle-and-sag problems that show up within two years.'] },
      { h: 2, text: 'Where can you save without cutting quality?' },
      { ul: ['Start with the essentials: a great kitchen and wardrobes in every bedroom. Add décor later.', 'Keep the number of shutter finishes to two or three — fewer material changes, less wastage.', 'Choose factory-direct: with no dealer or showroom margin, the same plywood and hardware cost 20–30% less than typical retail packages.'] },
      { h: 2, text: 'Get an estimate for your home' },
      { p: 'Our instant estimator gives you an indicative total with EMI in under a minute — just pick a package, your home size and city. For an exact, itemised quote, book a free measurement visit and we will share drawings and pricing within 48 hours.' },
    ]),
  },
  {
    title: 'Modular Kitchen Layouts Explained: L-Shape, U-Shape, Parallel, Straight & Island',
    slug: 'modular-kitchen-layouts-explained',
    category: 'kitchen-ideas',
    excerpt: 'Which kitchen layout suits your space and cooking style? A practical guide to the five layouts we build most, with pros, cons and ideal room sizes.',
    quickAnswer:
      'L-shape kitchens suit most 2BHK and 3BHK apartments (8–10 ft walls), parallel kitchens work best in narrow rooms from 7 ft wide, U-shape kitchens need at least 9–10 ft width, straight kitchens fit compact homes, and island kitchens need an open-plan space with 4–5 ft clearance around the island.',
    keyTakeaways: [
      'L-shape is the most versatile layout for Indian apartments',
      'Parallel layout is the most efficient for narrow kitchens (7 ft+)',
      'U-shape gives maximum counter space for joint families (9–10 ft+ width)',
      'Island kitchens need 4–5 ft clearance on all sides',
    ],
    faqQuestions: ['What materials do you use?', 'How long does a project take?'],
    readTimeMinutes: 5,
    isFeatured: false,
    content: lexicalDoc([
      { p: 'The right kitchen layout depends on how you cook, how many people cook with you, and how much wall space you have. After building hundreds of kitchens, here is how we help clients choose.' },
      { h: 2, text: 'L-Shape — the all-rounder' },
      { p: 'Two runs at right angles give you a natural work triangle between the sink, hob and fridge. It suits almost any corner and pairs beautifully with a tall unit on the third wall.' },
      { ul: ['Best for: 2BHK and 3BHK apartments, 8–10 ft walls', 'Watch out for: the corner cabinet — use a carousel or Le-Mans pull-out to make it useful'] },
      { h: 2, text: 'Parallel (galley) — the efficient corridor' },
      { p: 'Two opposite counters keep everything two steps apart. Ideal for narrow kitchens with a window at the far end.' },
      { ul: ['Best for: long, narrow rooms from 7 ft wide', 'Tip: keep the sink and hob on opposite counters to avoid door clashes'] },
      { h: 2, text: 'U-Shape — maximum counter space' },
      { p: 'Three walls of worktop and storage — great for joint families where two or three people cook together, and for busy festival days.' },
      { ul: ['Best for: rooms at least 9–10 ft wide', 'Tip: use one arm as a breakfast or serving counter'] },
      { h: 2, text: 'Straight — compact and budget-friendly' },
      { p: 'One wall, every function in a line. With tall units at one end it can still offer a surprising amount of storage.' },
      { ul: ['Best for: studios, compact homes and kitchens that open into the living area'] },
      { h: 2, text: 'Island — the social kitchen' },
      { p: 'An island adds seating, prep space and a natural gathering point, but needs a generous floor area and careful planning of plumbing and electrics.' },
      { ul: ['Best for: villas and open-plan homes with at least 4–5 ft clearance around the island'] },
      { p: 'Still deciding? Send us your kitchen measurements on WhatsApp and our designers will suggest the best layout for your space — free.' },
    ]),
  },
  {
    title: 'Inside Gracewood’s CNC Factory: How Precision Woodwork Is Made',
    slug: 'inside-gracewood-cnc-factory',
    category: 'process-quality',
    excerpt: 'From CAD drawing to cold press, nesting, edge banding and side boring — a walk through how your furniture is produced at our Nagercoil factory.',
    quickAnswer:
      'At Gracewood Industry’s Nagercoil factory, approved CAD drawings go straight to CNC machines: veneers and laminates are bonded on a cold press, parts are cut on a nesting machine, edges are sealed by an automated edge bander and hinge holes are drilled on a side boring machine — all checked at three quality stages before dispatch.',
    keyTakeaways: [
      'CAD drawings drive the CNC router directly — no on-site re-drawing',
      'Cold press lamination prevents warping in humid coastal weather',
      'Nesting cuts reduce material waste and lower cost',
      'Every order passes material-intake, in-process and pre-dispatch quality checks',
    ],
    faqQuestions: ['What materials do you use?', 'What warranty do you offer?'],
    readTimeMinutes: 5,
    isFeatured: false,
    content: lexicalDoc([
      { p: 'Most furniture problems in Indian homes do not come from the design — they come from how the furniture was made. Here is why we invested in our own CNC factory, and what happens to every board before it reaches your home.' },
      { h: 2, text: '1. Drawings go straight to the machine' },
      { p: 'Once you approve the layout, our designers export CAD/CAM files that drive the CNC router. There is no re-drawing on site and no guessing at dimensions — the panel on your wall matches the drawing you approved.' },
      { h: 2, text: '2. Cold press lamination' },
      { p: 'Veneers and laminates are bonded under sustained pressure so the finish stays flat and warp-free — even in humid coastal weather.' },
      { h: 2, text: '3. Nesting — cutting with less waste' },
      { p: 'The nesting machine arranges every part from a single sheet to minimise offcuts. Less waste means better prices for you and fewer glue lines in visible places.' },
      { h: 2, text: '4. Edge banding and side boring' },
      { p: 'Automated edge banding gives every shelf and shutter a clean, sealed edge. Side boring drills hinge, dowel and fitting holes to exact alignment, so doors hang straight and drawers glide evenly.' },
      { h: 2, text: '5. Multi-stage quality checks' },
      { p: 'Every batch is checked at material intake, after machining and before dispatch. Only then is it packed, delivered and installed by our own assembly team.' },
      { p: 'Want to see it in person? Visit our factory and experience centre in Chettikulam, Nagercoil — we are happy to show you around.' },
    ]),
  },
]

/* ------------------------------------------------------------------ */
/* Jobs                                                                */
/* ------------------------------------------------------------------ */

export const JOBS = [
  {
    title: 'Interior Design Consultant',
    slug: 'interior-design-consultant',
    department: 'Design & Sales',
    location: 'Nagercoil',
    employmentType: 'full-time',
    experience: '1–4 years',
    salaryRange: '₹25,000 – ₹45,000 per month + incentives',
    requirements: [
      'Diploma or degree in Interior Design, Architecture or a related field',
      'Comfort with 3D visualisation tools (SketchUp, Coohom or similar)',
      'Fluent in Tamil and working English; Malayalam is a plus',
      'Two-wheeler and willingness to travel for site visits',
    ],
    description: lexicalDoc([
      { p: 'You will be the first person clients meet — visiting homes, understanding how they live, and turning measurements into layouts, 3D views and itemised quotes alongside our production team.' },
      { ul: ['Meet clients at our Nagercoil centre and at their homes', 'Prepare layouts, 3D views and quotations', 'Coordinate with the factory from design approval to installation', 'Follow up with clients through handover'] },
    ]),
  },
  {
    title: 'CNC Machine Operator',
    slug: 'cnc-machine-operator',
    department: 'Production',
    location: 'Nagercoil',
    employmentType: 'full-time',
    experience: '2+ years',
    salaryRange: '₹20,000 – ₹32,000 per month',
    requirements: [
      'Hands-on experience with CNC routers and nesting software',
      'Able to read drawings and measure accurately to 0.1 mm',
      'Experience with edge banding and side boring machines is a plus',
      'Reliable, safety-conscious and quality-focused',
    ],
    description: lexicalDoc([
      { p: 'Operate and maintain our CNC router, nesting, edge banding and side boring machines. You will turn approved drawings into ready-to-assemble panels with minimal waste and consistent quality.' },
      { ul: ['Set up and run daily production jobs on the CNC line', 'Check dimensions, edges and boring against drawings', 'Maintain machines and keep the shop floor organised', 'Work with the design team on fit and finish issues'] },
    ]),
  },
]

/* ------------------------------------------------------------------ */
/* Static pages                                                        */
/* ------------------------------------------------------------------ */

export const PAGES = [
  {
    title: 'About Gracewood Industry',
    slug: 'about',
    eyebrow: 'Our story',
    heroHeading: 'Precision wood fabrication, built on trust.',
    heroSubheading:
      'Gracewood Industry is a Nagercoil-based interior design and manufacturing company. We design, engineer and build custom home interiors at our own factory — and stand behind every piece we install.',
    content: lexicalDoc([
      { p: 'Gracewood Industry began with a simple observation: homeowners were paying premium prices for furniture that was cut and assembled by third parties, with no one accountable when something went wrong.' },
      { p: 'So we built something different — a factory that designs, machines, finishes and installs its own work. Today, our team handles everything from the first design consultation to the final handover: CNC cutting, panel processing, furniture manufacturing, kitchen and wardrobes, assembly and quality control.' },
      { h: 2, text: 'What we stand for' },
      { ul: ['Precise engineering — every cut, joint and finish is made to exact specifications', 'Advanced machinery — CNC routers, cold press, nesting, edge banding and side boring machines', 'Modular thinking — flexible designs that adapt to any space and scale', 'Quality assured — multi-stage inspection at every production phase', 'Built on trust — transparent pricing, dependable delivery and lifetime service support'] },
      { h: 2, text: 'Where we work' },
      { p: 'From our factory in Chettikulam, Nagercoil, we serve homes across Kanyakumari district, Tirunelveli and Thiruvananthapuram — with complete interiors, modular kitchens, wardrobes and custom furniture.' },
      { h: 2, text: 'Visit us' },
      { p: 'You are welcome to walk through our factory and experience centre. See the machines, touch the materials and meet the people who will build your home. Call +91 63740 43346 to book a slot.' },
    ]),
  },
  {
    title: 'Privacy Policy',
    slug: 'privacy-policy',
    eyebrow: 'Legal',
    heroHeading: 'Privacy Policy',
    heroSubheading: 'How Gracewood Industry collects, uses and protects the information you share with us.',
    content: lexicalDoc([
      { p: 'This policy explains what information Gracewood Industry (“we”, “us”) collects when you use this website or contact us, how we use it, and the choices you have. It is aligned with the Digital Personal Data Protection Act, 2023 (DPDP Act) of India.' },
      { h: 2, text: 'Information we collect' },
      { ul: ['Details you submit in enquiry forms: name, phone number, email, city, project details and your message.', 'Technical data: pages visited, referring links, campaign parameters (UTM/gclid/fbclid) and a hashed version of your IP address used for spam prevention.', 'Application data: CV and contact details you share when applying for a job.'] },
      { h: 2, text: 'How we use it' },
      { ul: ['To contact you about your enquiry, schedule site visits and prepare quotations.', 'To send a one-time confirmation of your enquiry and, if you opt in, occasional project updates.', 'To improve our website and understand which pages help visitors.'] },
      { h: 2, text: 'Sharing and retention' },
      { p: 'We do not sell your personal data. Information is accessible only to our authorised team members and service providers (such as email or hosting providers) who help us operate this website. We retain enquiry records only as long as needed to serve you and meet legal requirements.' },
      { h: 2, text: 'Your rights' },
      { p: 'You may ask us to access, correct or erase your personal data, or withdraw consent, by writing to info.gracewoodindustry@gmail.com. We will respond within a reasonable time.' },
      { h: 2, text: 'Cookies and analytics' },
      { p: 'We use minimal analytics to understand traffic and improve the site. You can block cookies in your browser settings without losing access to the website.' },
      { h: 2, text: 'Contact' },
      { p: 'Gracewood Industry, 26J, Rajjakamangalam Road, Chettikulam, Nagercoil, Tamil Nadu. Email: info.gracewoodindustry@gmail.com · Phone: +91 63740 43346.' },
    ]),
  },
  {
    title: 'Terms of Service',
    slug: 'terms',
    eyebrow: 'Legal',
    heroHeading: 'Terms of Service',
    heroSubheading: 'The terms that apply when you use this website and our services.',
    content: lexicalDoc([
      { p: 'By using this website or engaging Gracewood Industry for a project, you agree to the following terms.' },
      { h: 2, text: 'Estimates and package prices' },
      { p: 'Prices shown on this website — including package offers and the instant estimator — are indicative only and do not constitute a binding offer. Final pricing is confirmed in a written quotation after site measurement, material selection and scope finalisation. GST and site-specific civil or electrical work are extra unless stated otherwise.' },
      { h: 2, text: 'Projects and timelines' },
      { p: 'Production and installation timelines begin after design approval and receipt of the agreed advance. Timelines may shift due to site readiness, client-driven changes, transportation delays or events beyond our control.' },
      { h: 2, text: 'Warranty' },
      { p: 'Woodwork manufactured by Gracewood Industry carries a warranty against manufacturing defects as stated in your handover documents. Branded hardware and appliances carry the respective manufacturer’s warranty. The warranty does not cover normal wear, misuse, water damage from plumbing leaks or alterations by third parties.' },
      { h: 2, text: 'Payments' },
      { p: 'Projects follow the payment schedule set out in your quotation. Goods remain the property of Gracewood Industry until fully paid.' },
      { h: 2, text: 'Intellectual property' },
      { p: 'All content on this website — text, images, designs and layouts — belongs to Gracewood Industry and may not be reproduced without permission.' },
      { h: 2, text: 'Contact' },
      { p: 'Questions about these terms? Write to info.gracewoodindustry@gmail.com or call +91 63740 43346.' },
    ]),
  },
  {
    title: 'Refer a Friend',
    slug: 'referrals',
    eyebrow: 'Referral & partner programme',
    heroHeading: 'Know someone planning their home? Send them our way.',
    heroSubheading:
      'Most of Gracewood’s work comes from happy clients telling their friends and family. If someone you know is planning interiors, introduce us — we’ll take great care of them, and thank you for it.',
    content: lexicalDoc([
      { p: 'Great homes are built on trust. When you refer a friend, relative or colleague who is planning home interiors, you’re vouching for our work — and we treat that trust seriously from the very first call.' },
      { h: 2, text: 'How the referral programme works' },
      { ol: ['Share your referral’s name and phone number with us on WhatsApp or by phone — with their consent.', 'Our design consultant contacts them within 5 minutes during business hours, and arranges a free consultation and site measurement at their convenience.', 'Once their project is confirmed and booked, we arrange a thank-you reward for you and a welcome benefit for your referral.', 'We keep you posted at handover so you know your referral was looked after properly.'] },
      { h: 2, text: 'For architects, builders & interior partners' },
      { p: 'We work with architects, builders, apartment developers and interior designers who want a reliable, factory-direct fabrication partner for kitchens, wardrobes and custom furniture. Partner projects get dedicated coordination, trade pricing and priority production slots.' },
      { ul: ['Factory-direct pricing for your client projects', 'CAD/CAM drawing support and sample boxes', 'Dedicated project coordinator from design to installation', 'White-labelled delivery and installation on request'] },
      { h: 2, text: 'The fine print' },
      { ul: ['Reward amounts and partner terms are confirmed in writing at the time of referral — ask us for current terms.', 'The referral must be a new enquiry introduced before their first consultation with us.', 'Rewards are processed after the referred project is confirmed and the advance is received.', 'Referrals are always contacted only with the person’s consent.'] },
      { h: 2, text: 'How to send a referral' },
      { p: 'WhatsApp us at +91 63740 43346 with your name, your referral’s name and phone number (after checking they’re happy to be contacted), and the rooms they’re planning. That’s it — we handle the rest.' },
    ]),
  },
]

export const REDIRECTS = [
  { from: '/cnc_cutting.html', to: '/services/cnc-cutting', type: '301' },
  { from: '/panel_processing.html', to: '/services/panel-processing', type: '301' },
  { from: '/furniture_manufacturing.html', to: '/services/furniture-manufacturing', type: '301' },
  { from: '/assembly.html', to: '/services/assembly', type: '301' },
  { from: '/quality_control.html', to: '/services/quality-control', type: '301' },
  { from: '/index.html', to: '/', type: '301' },
]
