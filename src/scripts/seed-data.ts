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

const PACKAGE_FOOTNOTES = [
  { mark: '*', text: 'Indicative starting rates per 8×4 sheet for customer-supplied boards; GST extra. Final quote confirmed after cut-list review.' },
  { mark: '*', text: 'Allowances: edge banding adds 0.8–2 mm per edge; cut vs finished size must be confirmed.' },
  { mark: '*', text: 'Material supply available on request and quoted separately.' },
]

export const PACKAGES = [
  {
    title: 'Cut & Nest',
    slug: 'cut-and-nest',
    eyebrow: 'Starter · cutting only',
    bhk: '10+ sheets',
    badge: '',
    people: 'Ideal for carpenters and small studios finishing in-house',
    tagline: 'Nested and cut panels, labelled and ready',
    originalPrice: 450,
    offerPrice: 450,
    sortOrder: 1,
    isFeatured: true,
    description:
      'Cutting and nesting only, for trade customers who bring their own boards and finish the rest of the work in their own shop. Send an approved cut list or DXF/DWG file and receive nested, cut panels with part labels matched to the cut list. Machine work only, GST extra, with the final quote confirmed after cut-list review.',
    highlights: [
      'Machine work only: customer-supplied boards, laminate and edge tape',
      'CNC positioning accuracy of 0.1 mm on programmed cuts',
      'Nesting layout and part labels included with cutting',
      'Optional cold press, edge banding and side boring add-ons per sheet',
    ],
    customisationNote:
      'Add cold press lamination, edge banding or side boring per sheet when your job needs them. If you would rather not source boards, ask us to quote material separately. Every rate shown is indicative, GST extra and confirmed after we review your cut list.',
    footnotes: PACKAGE_FOOTNOTES,
    rooms: [
      {
        name: 'CNC Cutting & Nesting',
        anchor: 'cnc-cutting-nesting',
        items: [
          locked('CNC nesting & panel cutting to approved cut list', 'Per 8×4 sheet'),
          locked('Nesting layout & part labels matched to cut list', 'Included'),
          opt('Cold press lamination (single face)', 'Per sheet', 350),
          opt('Edge banding (approx. 8–9 running m / sheet)', 'Per sheet', 300),
          opt('Side boring (standard pattern)', 'Per sheet', 100),
        ],
      },
    ],
  },
  {
    title: 'Complete Panel Kit',
    slug: 'complete-panel-kit',
    eyebrow: 'Most popular',
    bhk: '10+ sheets',
    badge: 'Most popular',
    people: 'Ideal for kitchen and wardrobe studios',
    tagline: 'Pressed, nested, banded, bored and labelled',
    originalPrice: 1250,
    offerPrice: 1250,
    sortOrder: 2,
    isFeatured: true,
    description:
      'One batch, one sequence: cold press lamination, CNC nesting and cutting, edge banding, side boring and part labelling for kitchen, wardrobe and furniture components. Aimed at studios that want machined parts ready for their own assembly line, with a first-piece check and labelled packs before pickup or delivery.',
    highlights: [
      'Press, nest, band, bore and label in a single batch',
      'Indicative rate from ₹1,250 per 8×4 sheet for 10+ sheets',
      'First-piece check and labelled pack included',
      'Customer-supplied boards or material quoted separately',
    ],
    customisationNote:
      'Remove a process you will handle in-house for a credit, or add second-face balancing lamination and a 2 mm PVC/ABS tape upgrade. Rates are per 8×4 sheet for customer-supplied boards, GST extra, and confirmed after cut-list review.',
    footnotes: PACKAGE_FOOTNOTES,
    rooms: [
      {
        name: 'CNC Cutting & Nesting',
        anchor: 'cnc-cutting-nesting',
        items: [
          inc('CNC nesting & panel cutting', 'Per 8×4 sheet', 450),
          locked('Nesting layout & part labels matched to cut list', 'Included'),
        ],
      },
      {
        name: 'Cold Press Lamination',
        anchor: 'cold-press-lamination',
        items: [
          inc('Cold press lamination, single face', 'Per sheet', 350),
          opt('Second-face balancing lamination', 'Per sheet', 350),
        ],
      },
      {
        name: 'Edge Banding',
        anchor: 'edge-banding',
        items: [
          inc('Edge banding, standard PVC tape & EVA glue', 'Approx. 8–9 running m / sheet', 300),
          opt('Upgrade to 2 mm PVC / ABS tape', 'Per sheet', 120),
        ],
      },
      {
        name: 'Side Boring',
        anchor: 'side-boring',
        items: [inc('Side boring to standard 32 mm / hinge pattern', 'Per sheet equivalent', 100)],
      },
      {
        name: 'QC, Packing & Handover',
        anchor: 'qc-packing-handover',
        items: [
          locked('First-piece check & labelled pack', 'Included', {
            brand: '',
            warrantyNote: 'QC checked against approved cut list',
          }),
          locked('Pickup at Nagercoil or delivery quote at actuals', 'Included'),
        ],
      },
    ],
  },
  {
    title: 'Production Partner',
    slug: 'production-partner',
    eyebrow: 'For studios & factories',
    bhk: '100+ sheets / month',
    badge: '',
    people: 'Ideal for regular batch producers and interior factories',
    tagline: 'Priority capacity at volume rates',
    originalPrice: 1100,
    offerPrice: 1100,
    sortOrder: 3,
    isFeatured: true,
    description:
      'Volume job work for studios and interior factories running 100+ sheets a month. Same press, nest, band and bore scope as the Complete Panel Kit, with dedicated weekly production slots, priority QC and dispatch, and consolidated monthly GST invoicing. Rates are indicative per 8×4 sheet for customer-supplied boards and confirmed after cut-list review.',
    highlights: [
      'Volume rate from ₹1,100 per 8×4 sheet for 100+ sheets / month',
      'Dedicated weekly production slots and priority dispatch',
      'Consolidated monthly GST invoicing',
      'First-piece check and labelled packing on every batch',
    ],
    customisationNote:
      'Remove any process you handle in-house for a credit, or add second-face balancing lamination, a 2 mm tape upgrade and dedicated packing coordination. Material supply can be quoted separately, and the final rate is confirmed after cut-list review.',
    footnotes: PACKAGE_FOOTNOTES,
    rooms: [
      {
        name: 'CNC Cutting & Nesting',
        anchor: 'cnc-cutting-nesting',
        items: [
          inc('CNC nesting & panel cutting', 'Per 8×4 sheet', 400),
          locked('Nesting layout & part labels matched to cut list', 'Included'),
          locked('Dedicated weekly production slots', 'Included'),
        ],
      },
      {
        name: 'Cold Press Lamination',
        anchor: 'cold-press-lamination',
        items: [
          inc('Cold press lamination, single face', 'Per sheet', 300),
          opt('Second-face balancing lamination', 'Per sheet', 350),
        ],
      },
      {
        name: 'Edge Banding',
        anchor: 'edge-banding',
        items: [
          inc('Edge banding, standard PVC tape & EVA glue', 'Approx. 8–9 running m / sheet', 280),
          opt('Upgrade to 2 mm PVC / ABS tape', 'Per sheet', 120),
        ],
      },
      {
        name: 'Side Boring',
        anchor: 'side-boring',
        items: [inc('Side boring to standard 32 mm / hinge pattern', 'Per sheet equivalent', 100)],
      },
      {
        name: 'QC, Packing & Handover',
        anchor: 'qc-packing-handover',
        items: [
          locked('First-piece check & labelled pack', 'Included', {
            brand: '',
            warrantyNote: 'QC checked against approved cut list',
          }),
          locked('Consolidated monthly GST invoicing', 'Included'),
          locked('Priority QC & dispatch', 'Included'),
          locked('Pickup at Nagercoil or delivery quote at actuals', 'Included'),
          opt('Dedicated packing & delivery coordination', 'Per sheet', 80),
        ],
      },
    ],
  },
]

/* ------------------------------------------------------------------ */
/* Product catalog                                                     */
/* ------------------------------------------------------------------ */

export const ROOMS = [
  {
    name: 'Kitchen Components',
    slug: 'kitchen-components',
    tagline: 'Carcass panels, shutters and drawer parts for modular kitchens',
    description:
      'Flat machined components for kitchen base units, wall units, tall units and drawers: cut, pressed, edge banded and bored to your approved cut list. Parts arrive labelled and flat for your own assembly line. Bring your own boards or ask us to quote material separately.',
    sortOrder: 1,
  },
  {
    name: 'Wardrobe Components',
    slug: 'wardrobe-components',
    tagline: 'Carcass, shutter, loft and partition panels for wardrobes',
    description:
      'Machined panels for hinged and sliding wardrobes, including hinge-bored sides, flat-pressed shutters, loft panels and internal partitions. Every part is cut to your cut list, labelled and checked before packing so your team can sort each unit quickly.',
    sortOrder: 2,
  },
  {
    name: 'Furniture Parts',
    slug: 'furniture-parts',
    tagline: 'Component panels for beds, TV units, study tables and pooja units',
    description:
      'Machined parts for furniture makers: bed and headboard panels, TV unit carcasses, study and table panels, and pooja or display components. We work from your drawings or cut list and return flat parts, labelled ready for your assembly and finishing.',
    sortOrder: 3,
  },
  {
    name: 'Shutters & Doors',
    slug: 'shutters-doors',
    tagline: 'Pressed, edge-banded and hinge-bored shutters and doors',
    description:
      'Shutter and door panels pressed with your chosen laminate, edge banded in 0.8 mm, 1 mm or 2 mm tape and bored to your hinge pattern. Send the opening sizes, shutter list and hardware notes; we confirm allowances before cutting.',
    sortOrder: 4,
  },
  {
    name: 'Feature Panels',
    slug: 'feature-panels',
    tagline: 'Fluted, jaali, panelling and carved panels cut on the CNC router',
    description:
      'Decorative panels machined on our CNC router from your DXF, DWG or drawing: fluted and ribbed panels, jaali partitions, grooved wall panelling and carved or engraved details. Panels are cut flat and labelled for your site finishing or fitting.',
    sortOrder: 5,
  },
  {
    name: 'Drawer & Hardware Parts',
    slug: 'drawer-hardware-parts',
    tagline: 'Drawer sides, bottoms, shelves and trial sample panels',
    description:
      'Machined drawer box components, bottoms, adjustable shelves with 32 mm system rows, and trial or sample panels for first-article approval. Send your runner and hardware templates so boring and grooves match the fittings you plan to use.',
    sortOrder: 6,
  },
]

export const TYPES: { name: string; slug: string; room: string; tagline: string }[] = [
  // Kitchen Components
  { name: 'Base & Wall Unit Panels', slug: 'base-wall-unit-panels', room: 'kitchen-components', tagline: 'Carcass sides, tops, bottoms and shelves for base and wall units' },
  { name: 'Kitchen Shutters', slug: 'kitchen-shutters', room: 'kitchen-components', tagline: 'Pressed laminate and edge-banded shutters cut to your openings' },
  { name: 'Drawer Box Kits', slug: 'drawer-box-kits', room: 'kitchen-components', tagline: 'Drawer sides, backs, bottoms and fronts bored to your runner template' },
  { name: 'Tall Unit & Pantry Panels', slug: 'tall-unit-panels', room: 'kitchen-components', tagline: 'Tall carcass and pantry panels cut to your storage plan' },

  // Wardrobe Components
  { name: 'Wardrobe Carcass Panels', slug: 'wardrobe-carcass-panels', room: 'wardrobe-components', tagline: 'Hinge-bored sides, tops, bottoms and partitions for wardrobes' },
  { name: 'Wardrobe Shutters', slug: 'wardrobe-shutters', room: 'wardrobe-components', tagline: 'Pressed and edge-banded shutter panels in your chosen laminate' },
  { name: 'Loft & Shelf Panels', slug: 'loft-shelf-panels', room: 'wardrobe-components', tagline: 'Loft panels and adjustable shelves bored for 32 mm system pins' },
  { name: 'Back & Partition Panels', slug: 'back-partition-panels', room: 'wardrobe-components', tagline: 'Back panels and internal partitions cut to your wardrobe layout' },

  // Furniture Parts
  { name: 'Bed & Headboard Panels', slug: 'bed-headboard-panels', room: 'furniture-parts', tagline: 'Headboard, bed frame and support panels cut from your drawing' },
  { name: 'TV Unit Panels', slug: 'tv-unit-panels', room: 'furniture-parts', tagline: 'Carcass, shelf and drawer panels for media and TV units' },
  { name: 'Study & Table Panels', slug: 'study-table-panels', room: 'furniture-parts', tagline: 'Table top, drawer and support panels machined to size' },
  { name: 'Pooja & Display Panels', slug: 'pooja-display-panels', room: 'furniture-parts', tagline: 'Cut, carved and bored panels for pooja and display units' },

  // Shutters & Doors
  { name: 'Laminate-Pressed Shutters', slug: 'laminate-shutters', room: 'shutters-doors', tagline: 'Cold press laminated shutters ready for edge banding and boring' },
  { name: '2mm Edge-Banded Shutters', slug: 'edge-banded-shutters', room: 'shutters-doors', tagline: 'Shutter panels finished with 2 mm PVC or ABS edge tape' },
  { name: 'Hinge-Bored Doors', slug: 'hinge-bored-doors', room: 'shutters-doors', tagline: 'Door and flap panels bored to your hinge pattern and hardware drawing' },
  { name: 'Moisture-Resistant Shutters', slug: 'moisture-resistant-shutters', room: 'shutters-doors', tagline: 'BWR, BWP and HDHMR shutter panels for damp-prone areas' },

  // Feature Panels
  { name: 'Fluted & Ribbed Panels', slug: 'fluted-panels', room: 'feature-panels', tagline: 'CNC-routed fluted and ribbed panels for feature walls and shutters' },
  { name: 'CNC Jaali Panels', slug: 'cnc-jaali-panels', room: 'feature-panels', tagline: 'Jaali partition panels cut from your DXF or DWG pattern' },
  { name: 'Wall Panelling', slug: 'wall-panelling-panels', room: 'feature-panels', tagline: 'Grooved, beaded and plain wall panelling cut to your layout' },
  { name: 'Carved & Engraved Panels', slug: 'carved-engraved-panels', room: 'feature-panels', tagline: 'CNC-carved and engraved panels from your drawing or reference' },

  // Drawer & Hardware Parts
  { name: 'Drawer Sides & Backs', slug: 'drawer-sides-backs', room: 'drawer-hardware-parts', tagline: 'Drawer sides and backs cut with grooves and runner holes as noted' },
  { name: 'Drawer Bottoms', slug: 'drawer-bottoms', room: 'drawer-hardware-parts', tagline: 'Drawer base panels cut to size for your drawer box system' },
  { name: 'Adjustable Shelves', slug: 'adjustable-shelves', room: 'drawer-hardware-parts', tagline: 'Shelf panels with 32 mm system rows or shelf-pin holes' },
  { name: 'Trial & Sample Panels', slug: 'trial-sample-panels', room: 'drawer-hardware-parts', tagline: 'Single parts and sample tiles for first-article approval before a batch' },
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
    name: '18mm Carcass Panel Set',
    slug: 'carcass-panel-set',
    type: 'base-wall-unit-panels',
    shortDescription: 'Flat 18 mm carcass panels for base and wall units, nested and labelled to your cut list.',
    description:
      'A machined carcass set from your chosen board: sides, tops, bottoms and shelves cut to size, drilled to your standard pattern and labelled so your shop can sort each unit without digging through the stack. Supplied flat as components, ready for your own edge banding or assembly line.',
    materials: ['18 mm MR / BWR plywood', '18 mm HDHMR', '18 mm particle board', 'Customer-supplied board'],
    finishes: ['Raw board', 'Pre-laminated board', 'Single-face cold press laminate (optional)'],
    specs: [
      { label: 'Thickness', value: '18 mm (16 mm on request)' },
      { label: 'Cut accuracy', value: '0.1 mm CNC positioning accuracy' },
      { label: 'Labelling', value: 'Part labels matched to cut list' },
      { label: 'Lead time', value: '3–5 working days' },
    ],
    startingPrice: null,
    leadTimeDays: 5,
    warranty: 'QC checked against approved cut list',
    isFeatured: true,
  },
  {
    name: 'Pressed Laminate Kitchen Shutter',
    slug: 'pressed-kitchen-shutter',
    type: 'kitchen-shutters',
    shortDescription: 'Kitchen shutter panels cold pressed with your laminate, nested to size and labelled.',
    description:
      'Your shutter list pressed on our cold press with your chosen laminate, then nested and cut to size. Panels are labelled per opening and can be edge banded and hinge bored in the same batch. Standard laminate and PVA glue are included; customer-supplied laminate is accepted after inspection.',
    materials: ['18 mm plywood', '18 mm HDHMR', 'Customer-supplied board and laminate'],
    finishes: ['Cold press laminate, single face', 'Second-face balancing laminate', 'Matte or wood-grain laminate of your choice'],
    specs: [
      { label: 'Thickness', value: '18 mm' },
      { label: 'Process', value: 'Cold press lamination, CNC cutting, optional banding' },
      { label: 'Edges', value: '0.8 mm / 1 mm PVC or 2 mm on request' },
      { label: 'Lead time', value: '4–6 working days' },
    ],
    startingPrice: null,
    leadTimeDays: 6,
    warranty: 'QC checked against approved cut list',
    isFeatured: true,
  },
  {
    name: '2mm Edge-Banded Shutter',
    slug: 'two-mm-edge-banded-shutter',
    type: 'edge-banded-shutters',
    shortDescription: 'Shutter panel with 2 mm PVC or ABS edge tape, trimmed flush and ready for boring.',
    description:
      'A shutter component finished with 2 mm PVC or ABS edge tape on a heavy edge banding machine, trimmed flush and checked for glue lines. Remember that banding adds 0.8–2 mm per edge, so your cut list should confirm cut versus finished size before we run the batch.',
    materials: ['18 mm plywood', '18 mm HDHMR', 'Customer-supplied board'],
    finishes: ['2 mm PVC / ABS edge tape', '0.8 mm / 1 mm PVC tape on request', 'Cold press laminate (optional)'],
    specs: [
      { label: 'Edge tape', value: '2 mm PVC or ABS' },
      { label: 'Allowance', value: 'Banding adds 0.8–2 mm per edge' },
      { label: 'Drilling', value: 'Hinge boring on request' },
      { label: 'Lead time', value: '4–5 working days' },
    ],
    startingPrice: null,
    leadTimeDays: 5,
    warranty: 'QC checked against approved cut list',
    isFeatured: true,
  },
  {
    name: 'Hinge-Bored Wardrobe Side',
    slug: 'hinge-bored-wardrobe-side',
    type: 'wardrobe-carcass-panels',
    shortDescription: 'Wardrobe carcass side panel cut and side bored to your hinge pattern.',
    description:
      'A wardrobe carcass side cut to length and height, then side bored for hinge cups and plate positions from your hardware drawing or template. Edges can be banded and shelves bored to 32 mm rows in the same batch, with all parts labelled by wardrobe and unit.',
    materials: ['18 mm plywood', '18 mm HDHMR', 'Customer-supplied board'],
    finishes: ['Raw board', 'Pre-laminated board', 'Single-face cold press laminate'],
    specs: [
      { label: 'Boring', value: 'Hinge pattern from your template or drawing' },
      { label: 'Thickness', value: '18 mm' },
      { label: 'Edge banding', value: 'Optional 0.8 / 1 / 2 mm tape' },
      { label: 'Lead time', value: '3–5 working days' },
    ],
    startingPrice: null,
    leadTimeDays: 5,
    warranty: 'QC checked against approved cut list',
    isFeatured: true,
  },
  {
    name: '32mm System Shelf Panel',
    slug: 'shelf-panel-32mm',
    type: 'adjustable-shelves',
    shortDescription: 'Adjustable shelf panel cut to size with 32 mm system shelf-pin rows.',
    description:
      'Shelf panels cut from your board and side bored with standard 32 mm system shelf-pin rows so your adjustable shelves line up across every unit. Front edges can be edge banded to match your carcass, and parts come labelled with the unit and shelf position from your cut list.',
    materials: ['18 mm plywood', '18 mm HDHMR', 'Customer-supplied board'],
    finishes: ['Raw board', 'Pre-laminated board', 'Edge banded front edge (optional)'],
    specs: [
      { label: 'Boring', value: '32 mm system shelf-pin rows' },
      { label: 'Sizes', value: 'As per approved cut list' },
      { label: 'Edges', value: 'Edge banding optional' },
      { label: 'Lead time', value: '3–4 working days' },
    ],
    startingPrice: null,
    leadTimeDays: 4,
    warranty: 'QC checked against approved cut list',
    isFeatured: true,
  },
  {
    name: 'Wardrobe Loft Panel',
    slug: 'wardrobe-loft-panel',
    type: 'loft-shelf-panels',
    shortDescription: 'Loft storage panels cut to size for the space above wardrobes.',
    description:
      'Loft panels cut to fit above wardrobes, with edges banded if required and part labels matched to the cut list. Cut sizes account for your stated banding allowance and wall clearances; confirm finished sizes and edge details before the batch is released.',
    materials: ['18 mm plywood', '18 mm HDHMR', 'Customer-supplied board'],
    finishes: ['Raw board', 'Pre-laminated board', 'Cold press laminate (optional)'],
    specs: [
      { label: 'Thickness', value: '18 mm' },
      { label: 'Cut size', value: 'As per approved cut list' },
      { label: 'Edges', value: 'Raw or edge banded on request' },
      { label: 'Lead time', value: '3–5 working days' },
    ],
    startingPrice: null,
    leadTimeDays: 5,
    warranty: 'QC checked against approved cut list',
  },
  {
    name: 'Fluted Feature Panel',
    slug: 'fluted-feature-panel',
    type: 'fluted-panels',
    shortDescription: 'CNC-routed fluted panel for feature walls and shutter faces.',
    description:
      'A feature panel machined on the CNC router with evenly spaced flutes from your approved drawing. Supplied flat in raw MDF or pressed with your laminate, with optional edge banding on request. The panel is a machined component for your team to fix and finish on site.',
    materials: ['18 mm MDF', '18 mm HDHMR', 'Customer-supplied MDF or plywood'],
    finishes: ['Raw routed MDF for painting', 'Cold press laminate or veneer', 'Edge banding on request'],
    specs: [
      { label: 'Flute pitch', value: 'As per approved drawing' },
      { label: 'Tooling', value: 'CNC router V-bit or round-nose' },
      { label: 'Panel size', value: 'Up to 8×4 ft panels' },
      { label: 'Lead time', value: '4–6 working days' },
    ],
    startingPrice: null,
    leadTimeDays: 6,
    warranty: 'First-piece check included',
  },
  {
    name: 'CNC Jaali Partition Panel',
    slug: 'cnc-jaali-panel',
    type: 'cnc-jaali-panels',
    shortDescription: 'Jaali partition panel CNC cut from your DXF or DWG pattern.',
    description:
      'A partition panel cut on the CNC router to your jaali pattern, supplied flat as a machined component. Send the DXF, DWG or a clear dimensioned drawing and the sheet size; we check the pattern fits the panel and confirm the quote after cut-list review. Finishing and fixing stay with your team.',
    materials: ['12 / 18 mm MDF', 'Customer-supplied plywood or MDF', 'WPC board on request'],
    finishes: ['Raw MDF for painting', 'Laminate-faced MDF', 'Customer-supplied finish'],
    specs: [
      { label: 'Pattern', value: 'From your DXF / DWG or drawing' },
      { label: 'Cutting', value: 'CNC router, 0.1 mm positioning accuracy' },
      { label: 'Panel size', value: 'As per drawing' },
      { label: 'Lead time', value: '5–6 working days' },
    ],
    startingPrice: null,
    leadTimeDays: 6,
    warranty: 'First-piece check included',
  },
  {
    name: 'Drawer Box Component Set',
    slug: 'drawer-box-set',
    type: 'drawer-box-kits',
    shortDescription: 'Flat drawer box parts: sides, backs, bottoms and fronts cut and bored to your notes.',
    description:
      'Drawer box components cut from your boards to your runner system: sides, backs, bases and fronts, with bottom grooves, back rabbets and runner fixing holes as noted on your cut list. Parts are packed in labelled sets per drawer so your assemblers can pick and build.',
    materials: ['12 / 16 mm plywood', '18 mm HDHMR', 'Customer-supplied board'],
    finishes: ['Raw board', 'Pre-laminated board', 'Edge tape to match shutters'],
    specs: [
      { label: 'Components', value: 'Sides, backs, bottoms and fronts' },
      { label: 'Machining', value: 'Bottom groove and back rabbet on request' },
      { label: 'Boring', value: 'Runner fixing holes to your template' },
      { label: 'Lead time', value: '3–5 working days' },
    ],
    startingPrice: null,
    leadTimeDays: 5,
    warranty: 'QC checked against approved cut list',
  },
  {
    name: 'Bed & Headboard Panel Kit',
    slug: 'bed-headboard-kit',
    type: 'bed-headboard-panels',
    shortDescription: 'Flat component kit for a bed frame and headboard, cut from your drawing.',
    description:
      'A machined component kit for bed and headboard panels: side rails, headboard boards, slat supports and panels nested to your cut list. Parts are labelled and packed flat for your workshop assembly and finishing. No upholstery, polish or assembly is included.',
    materials: ['18 mm plywood', '18 mm HDHMR', 'Customer-supplied board'],
    finishes: ['Raw board', 'Cold press laminate', 'Veneer on request'],
    specs: [
      { label: 'Kit', value: 'Side rails, headboard panels, supports' },
      { label: 'Cutting', value: 'Nested to your approved cut list' },
      { label: 'Sizes', value: 'As per drawing' },
      { label: 'Lead time', value: '4–6 working days' },
    ],
    startingPrice: null,
    leadTimeDays: 6,
    warranty: 'First-piece check included',
  },
  {
    name: 'Wall Panelling Kit',
    slug: 'wall-panelling-kit',
    type: 'wall-panelling-panels',
    shortDescription: 'Grooved, beaded or plain wall panelling panels cut and routed to your layout.',
    description:
      'Wall panelling panels cut to your drawing, with grooved, beaded or plain profiles routed on the CNC machine. Panels are labelled by wall and sequence for straightforward fixing by your team, and supplied flat in raw MDF or laminate-faced board. Fitting and finishing are not part of the job work.',
    materials: ['18 mm MDF', '12 mm MDF', 'Customer-supplied board'],
    finishes: ['Raw MDF for painting', 'Laminate-faced MDF', 'Fluted or grooved CNC profile'],
    specs: [
      { label: 'Profile', value: 'Groove, bead or fluted as drawn' },
      { label: 'Panel height', value: 'As per drawing' },
      { label: 'Edges', value: 'Raw or edge banded on request' },
      { label: 'Lead time', value: '4–6 working days' },
    ],
    startingPrice: null,
    leadTimeDays: 6,
    warranty: 'QC checked against approved cut list',
  },
  {
    name: 'First-Article Trial Panel',
    slug: 'first-article-trial-panel',
    type: 'trial-sample-panels',
    shortDescription: 'Single trial part or sample tile to check dimensions, boring and edge quality before a batch.',
    description:
      'A single part or small sample tile machined before your main batch so you can check dimensions, hinge boring, edge banding and laminate face quality against your drawing. A fixed trial fee applies and is credited against your first production run after approval. Send your board, laminate and drawing or cut-list row.',
    materials: ['Customer-supplied board', '18 mm plywood or MDF from our stock on request'],
    finishes: ['Raw board', 'Customer laminate', 'Sample edge tape'],
    specs: [
      { label: 'Purpose', value: 'Check dimensions, boring and edge quality before a batch' },
      { label: 'Quantity', value: 'Single part or sample tile' },
      { label: 'Fee', value: 'Fixed trial fee, credited against first run' },
      { label: 'Lead time', value: '2–3 working days' },
    ],
    startingPrice: null,
    leadTimeDays: 3,
    warranty: 'First-piece check included',
  },
  {
    name: 'Tall Unit & Pantry Panel Set',
    slug: 'tall-pantry-panel-set',
    type: 'tall-unit-panels',
    shortDescription: 'Full-height carcass panels for kitchen tall units and pull-out pantries, cut and labelled to your list.',
    description:
      'Sides, tops, bottoms, shelves and back panels for tall kitchen units and pull-out pantries, nested from your cut list and labelled by unit. We can edge band visible fronts, bore shelf rows and hinge patterns, and pack flat for your assembly line. Bring your own boards or ask us to quote material separately.',
    materials: ['18 mm MR / BWR plywood', '18 mm HDHMR', '18 mm particle board', 'Customer-supplied board'],
    finishes: ['Raw board', 'Pre-laminated board', 'Edge banded on request'],
    specs: [
      { label: 'Thickness', value: '18 mm (back panels 6 mm on request)' },
      { label: 'Operations', value: 'Nesting, edge banding, shelf and hinge boring' },
      { label: 'Labelling', value: 'Unit and part labels matched to cut list' },
      { label: 'Lead time', value: '4–6 working days' },
    ],
    startingPrice: null,
    leadTimeDays: 6,
    warranty: 'QC checked against approved cut list',
  },
  {
    name: 'Pressed Wardrobe Shutter',
    slug: 'pressed-wardrobe-shutter',
    type: 'wardrobe-shutters',
    shortDescription: 'Wardrobe shutters cold pressed with your laminate, cut to size and labelled by bedroom unit.',
    description:
      'A matched set of wardrobe shutters, cold pressed with the laminate you choose and cut to the sizes on your approved list. We finish the edges with standard PVC tape, bore hinge cups on request and label each leaf to its unit. Ideal for wardrobe batches where consistent face grain and clean edges matter.',
    materials: ['18 mm plywood', '18 mm HDHMR', 'Customer-supplied board and laminate'],
    finishes: ['Cold press laminate, single face', 'Second-face balancing laminate', 'Matte or wood-grain laminate of your choice'],
    specs: [
      { label: 'Thickness', value: '18 mm' },
      { label: 'Process', value: 'Cold press lamination, cutting, edge banding' },
      { label: 'Edges', value: '0.8 / 1 mm PVC standard, 2 mm on request' },
      { label: 'Lead time', value: '4–6 working days' },
    ],
    startingPrice: null,
    leadTimeDays: 6,
    warranty: 'QC checked against approved cut list',
  },
  {
    name: 'Wardrobe Back & Partition Set',
    slug: 'wardrobe-back-partition-set',
    type: 'back-partition-panels',
    shortDescription: 'Back panels and internal partitions cut to your wardrobe layout and labelled bay by bay.',
    description:
      'Back panels, fixed partitions and drawer-bank dividers for wardrobes, cut from your drawing or cut list and labelled by bay. Use 6 mm or 8 mm back panels with 18 mm partitions, or mix board grades between dry and damp areas. Parts are packed flat and clearly marked for quick sorting on your assembly line.',
    materials: ['6 mm / 8 mm back panel board', '18 mm plywood or HDHMR partitions', 'Customer-supplied board'],
    finishes: ['Raw board', 'Pre-laminated board', 'Edge-banded partitions on request'],
    specs: [
      { label: 'Back panels', value: '6 mm or 8 mm as per drawing' },
      { label: 'Partitions', value: '18 mm cut to bay sizes' },
      { label: 'Labelling', value: 'Bay and part labels matched to cut list' },
      { label: 'Lead time', value: '3–5 working days' },
    ],
    startingPrice: null,
    leadTimeDays: 5,
    warranty: 'QC checked against approved cut list',
  },
  {
    name: 'TV Unit Carcass Kit',
    slug: 'tv-unit-carcass-kit',
    type: 'tv-unit-panels',
    shortDescription: 'Flat carcass, shelf and drawer panels for wall-mounted TV units and media consoles.',
    description:
      'Everything behind the TV wall: carcass sides, shelves, drawer boxes and back panels cut from your cut list and labelled by module. Add cold press laminate, edge banding and side boring for runner and hinge patterns. Supplied flat as components for your team to assemble and finish on site.',
    materials: ['18 mm plywood', '18 mm HDHMR', 'Customer-supplied board'],
    finishes: ['Raw board', 'Cold press laminate', 'Edge-banded visible edges'],
    specs: [
      { label: 'Thickness', value: '18 mm carcass, 6 mm back panels' },
      { label: 'Operations', value: 'Nesting, pressing, edge banding, boring' },
      { label: 'Labelling', value: 'Module and part labels matched to cut list' },
      { label: 'Lead time', value: '4–6 working days' },
    ],
    startingPrice: null,
    leadTimeDays: 6,
    warranty: 'QC checked against approved cut list',
  },
  {
    name: 'Study Table Panel Kit',
    slug: 'study-table-panel-kit',
    type: 'study-table-panels',
    shortDescription: 'Table top, drawer, leg and support panels for study tables and writing desks, cut to your drawing.',
    description:
      'Flat component panels for a study table or writing desk: top, shelf, drawer sides and bottoms, modesty panel and supports, cut from your drawing. We bore drawer-runner holes and cable ports where noted, and edge band the exposed faces before packing. Assembly and finishing stay with your team.',
    materials: ['18 mm plywood', '18 mm HDHMR', 'Customer-supplied board'],
    finishes: ['Raw board', 'Cold press laminate', 'Edge-banded exposed edges'],
    specs: [
      { label: 'Thickness', value: '18 mm main panels, 6 mm drawer bottoms' },
      { label: 'Boring', value: 'Runner and cable-port holes as drawing' },
      { label: 'Edges', value: 'Edge banded as per cut list' },
      { label: 'Lead time', value: '3–5 working days' },
    ],
    startingPrice: null,
    leadTimeDays: 5,
    warranty: 'QC checked against approved cut list',
  },
  {
    name: 'Pooja Mandir Panel Kit',
    slug: 'pooja-mandir-panel-kit',
    type: 'pooja-display-panels',
    shortDescription: 'Cut, carved and bored panels for pooja mandir and display units, machined from your drawing.',
    description:
      'Panels for a pooja mandir, display niche or feature unit: base, sides, shelves, pillars and carved or jaali panels cut from your DXF or drawing. We route decorative patterns, bore shelf rows and hinge positions, then label every part for assembly. No polish or finishing is included; parts are handed over ready for your finishing line.',
    materials: ['18 mm plywood', 'MDF or HDHMR for carving', 'Customer-supplied board'],
    finishes: ['Raw finish-ready panels', 'Pre-laminated board', 'Edge banded on request'],
    specs: [
      { label: 'Pattern work', value: 'Carved and jaali panels from drawing or DXF' },
      { label: 'Boring', value: 'Shelf rows and hinge patterns as noted' },
      { label: 'Finishing', value: 'Not included, parts supplied finish-ready' },
      { label: 'Lead time', value: '5–7 working days' },
    ],
    startingPrice: null,
    leadTimeDays: 7,
    warranty: 'QC checked against approved cut list',
    isFeatured: true,
  },
  {
    name: 'Laminate Shutter Blank',
    slug: 'laminate-shutter-blank',
    type: 'laminate-shutters',
    shortDescription: 'Cold-pressed laminate shutter blanks cut to your list, ready for edge banding and boring.',
    description:
      'Shutter blanks cold pressed with your laminate and trimmed square, with optional second-face balancing laminate to keep panels flat. Send your shutter sizes, laminate choice and edge tape thickness; we label each blank by opening and pack them flat for your edge bander or assembly line.',
    materials: ['18 mm plywood', '18 mm HDHMR', 'Customer-supplied board and laminate'],
    finishes: ['Cold press laminate, single face', 'Second-face balancing laminate', 'Customer-supplied laminate'],
    specs: [
      { label: 'Thickness', value: '18 mm' },
      { label: 'Process', value: 'Cold press lamination and trimming' },
      { label: 'Next step', value: 'Edge banding and boring on request' },
      { label: 'Lead time', value: '3–5 working days' },
    ],
    startingPrice: null,
    leadTimeDays: 5,
    warranty: 'QC checked against approved cut list',
  },
  {
    name: 'Hinge-Bored Door Set',
    slug: 'hinge-bored-door-set',
    type: 'hinge-bored-doors',
    shortDescription: 'Door and flap panels edge banded and side bored to your hinge brand and pattern.',
    description:
      'Cabinet doors and flaps cut, edge banded and bored to the hinge specification you send from the hardware maker. We confirm left and right handing, cup depth and fixing centres before machining, then label every door to its opening. Send your hardware brand and model so the boring matches the hinge sheet.',
    materials: ['18 mm plywood', '18 mm HDHMR', 'Customer-supplied board'],
    finishes: ['Raw board', 'Cold press laminate', '2 mm edge band on request'],
    specs: [
      { label: 'Boring', value: 'Hinge cup and fixing holes per hardware sheet' },
      { label: 'Edges', value: '0.8 / 1 / 2 mm PVC or ABS on request' },
      { label: 'Labelling', value: 'Opening, handing and part labels' },
      { label: 'Lead time', value: '4–5 working days' },
    ],
    startingPrice: null,
    leadTimeDays: 5,
    warranty: 'QC checked against approved cut list',
  },
  {
    name: 'BWP Moisture-Resistant Shutter',
    slug: 'bwp-moisture-resistant-shutter',
    type: 'moisture-resistant-shutters',
    shortDescription: 'BWP or HDHMR shutter panels for wash areas, utility rooms and damp-prone cabinets.',
    description:
      'Shutter panels for sinks, wash areas and utility cabinets, cut from BWP plywood or HDHMR supplied by you or quoted separately. We press laminate on both faces where needed, band edges with moisture-friendly tape and bore hinge cups to your hardware drawing. Built for coastal humidity around Nagercoil and Kanyakumari.',
    materials: ['BWP marine plywood', 'HDHMR', 'Customer-supplied BWP board'],
    finishes: ['Cold press laminate, both faces', 'Moisture-resistant edge tape', 'Raw board on request'],
    specs: [
      { label: 'Board', value: 'BWP plywood or HDHMR' },
      { label: 'Edges', value: 'PVC or ABS tape, 0.8 / 1 / 2 mm' },
      { label: 'Use', value: 'Wash areas, utility and damp-prone cabinets' },
      { label: 'Lead time', value: '4–6 working days' },
    ],
    startingPrice: null,
    leadTimeDays: 6,
    warranty: 'QC checked against approved cut list',
  },
  {
    name: 'CNC Carved & Engraved Panel',
    slug: 'cnc-carved-panel',
    type: 'carved-engraved-panels',
    shortDescription: 'Decorative carved, grooved or engraved panels routed from your DXF or reference drawing.',
    description:
      'Feature panels routed on our CNC machine from your DXF, vector file or dimensioned drawing: carved motifs, fluted grooves, geometric jaali or branded engraving. We confirm bit size, depth and material before cutting, then packed flat with labels. Finishing, polishing and installation are outside our scope.',
    materials: ['MDF', 'HDHMR', 'Plywood', 'Customer-supplied board'],
    finishes: ['Raw routed finish', 'Pre-laminated board', 'Primed on request'],
    specs: [
      { label: 'Files', value: 'DXF, DWG, PDF or dimensioned drawing' },
      { label: 'Routing', value: '2D profiles, V-grooves and relief up to tool depth' },
      { label: 'Finishing', value: 'Not included, supplied finish-ready' },
      { label: 'Lead time', value: '5–7 working days' },
    ],
    startingPrice: null,
    leadTimeDays: 7,
    warranty: 'QC checked against approved cut list',
    isFeatured: true,
  },
  {
    name: 'Drawer Side & Back Set',
    slug: 'drawer-side-back-set',
    type: 'drawer-sides-backs',
    shortDescription: 'Drawer sides, backs and fronts cut with grooves and runner holes for your drawer system.',
    description:
      'Flat components for drawer boxes: sides, backs and fronts cut from your cut list, with grooves for bottoms and runner fixing holes where required. Send the drawer system brand and fixing reference so we machine the right pattern. Parts are labelled by drawer and packed flat for your assembly team.',
    materials: ['12 mm / 18 mm plywood', 'HDHMR', 'Customer-supplied board'],
    finishes: ['Raw board', 'Pre-laminated board', 'Edge banded on request'],
    specs: [
      { label: 'Thickness', value: '12 mm sides, 18 mm fronts on request' },
      { label: 'Grooves', value: 'Bottom groove cut as per drawing' },
      { label: 'Boring', value: 'Runner fixing holes as per hardware reference' },
      { label: 'Lead time', value: '3–5 working days' },
    ],
    startingPrice: null,
    leadTimeDays: 5,
    warranty: 'QC checked against approved cut list',
  },
  {
    name: 'Drawer Bottom Panel',
    slug: 'drawer-bottom-panel',
    type: 'drawer-bottoms',
    shortDescription: 'Drawer base panels cut cleanly to size for your drawer boxes, nested for efficient yield.',
    description:
      'Lightweight drawer bottoms cut from 6 mm or 8 mm board to the exact sizes on your drawer list. We nest every bottom from the sheet to keep offcuts low, label each panel with its drawer ID and pack them flat between protective layers. Pair with our drawer side and back sets for a complete flat-pack drawer kit.',
    materials: ['6 mm plywood', '8 mm plywood', 'Customer-supplied board'],
    finishes: ['Raw board', 'Pre-laminated board on request'],
    specs: [
      { label: 'Thickness', value: '6 mm or 8 mm' },
      { label: 'Process', value: 'Nesting and cutting to size' },
      { label: 'Packing', value: 'Labelled and packed flat' },
      { label: 'Lead time', value: '3–4 working days' },
    ],
    startingPrice: null,
    leadTimeDays: 4,
    warranty: 'QC checked against approved cut list',
  },
]

/* ------------------------------------------------------------------ */
/* Services                                                            */
/* ------------------------------------------------------------------ */

export const SERVICES = [
  {
    name: 'CNC Cutting & Nesting',
    slug: 'cnc-cutting',
    tagline: 'CNC nesting and panel cutting from your approved cut list or DXF, with part labels, from ₹450 per 8×4 sheet for customer-supplied boards.',
    icon: 'cnc',
    sortOrder: 1,
    description:
      'Send your cut list, drawing or DXF/DWG file and we run it through nesting software and our CNC router. Panels are cut to your sizes and labelled to match the cut list, ready for your own assembly line. Machine work only: bring your own boards or ask us to quote material separately.',
    features: [
      'CNC positioning accuracy of 0.1 mm on programmed cuts',
      'Nesting layout planned to make the most of each 8×4 sheet',
      'Part labels matched to your cut list',
      'DXF, DWG, PDF and Excel cut lists accepted',
      'Customer-supplied boards or material quoted separately',
      'Indicative rate from ₹450 per 8×4 sheet, GST extra',
    ],
  },
  {
    name: 'Cold Press Lamination',
    slug: 'cold-press-lamination',
    tagline: 'Cold press lamination of your panels with standard laminate and PVA adhesive, from ₹350 per sheet per face.',
    icon: 'panel',
    sortOrder: 2,
    description:
      'We bond laminate to your boards on a cold press with PVA adhesive and even pressure, then return flat pressed panels ready for cutting or edge banding. Standard laminate and glue are included; customer-supplied laminate is accepted after inspection. Bring your own boards or ask us to quote material separately.',
    features: [
      'Single-face lamination from ₹350 per sheet per face, glue included',
      'Second-face balancing lamination available per sheet',
      'PVA adhesive and even cold press pressure',
      'Customer-supplied laminate accepted after inspection',
      'Pressed panels ready for nesting and edge banding',
      'Flat panels checked before the next process',
    ],
  },
  {
    name: 'Edge Banding',
    slug: 'edge-banding',
    tagline: 'PVC edge banding with EVA glue from ₹35 per running metre in 0.8 mm and 1 mm tapes; 2 mm, ABS and PUR on enquiry.',
    icon: 'furniture',
    sortOrder: 3,
    description:
      'We band the edges of your machined panels with standard PVC tape and EVA glue, trimming each edge cleanly. Choose 0.8 mm or 1 mm tape for standard work, or ask us to quote 2 mm PVC, ABS or PUR tape. Remember that banding adds 0.8–2 mm per edge, so confirm cut versus finished size before cutting.',
    features: [
      'Indicative rate from ₹35 per running metre, GST extra',
      'Standard 0.8 mm and 1 mm PVC tape with EVA glue',
      '2 mm PVC, ABS and PUR quoted on enquiry',
      'Edges trimmed flush after banding',
      'Banding adds 0.8–2 mm per edge; confirm cut versus finished size',
      'Customer-supplied edge tape accepted on request',
    ],
  },
  {
    name: 'Side Boring',
    slug: 'side-boring',
    tagline: 'Side boring to standard 32 mm shelf-pin rows and hinge patterns: ₹100 per panel, or the per-sheet equivalent in packages.',
    icon: 'kitchen',
    sortOrder: 4,
    description:
      'We drill shelf-pin rows, hinge cups and hardware holes on our side boring machine using the pattern in your drawing or standard 32 mm system. Standard shelf-pin rows and hinge patterns are quoted from ₹100 per panel; custom hardware templates are quoted separately. Send your hardware drawing or template with the cut list so the boring matches the fittings you plan to use.',
    features: [
      'Standard 32 mm shelf-pin rows and hinge patterns',
      'Indicative rate from ₹100 per panel',
      'Per sheet equivalent from ₹100 in the Complete Panel Kit',
      'Custom hardware templates quoted separately',
      'Boring checked against your drawing or template',
      'Carcass sides, shelves and shutters bored in the same batch',
    ],
  },
  {
    name: 'Complete Panel Processing',
    slug: 'panel-processing',
    tagline: 'Press, nesting, edge banding, side boring and part labelling handled as one batch from ₹1,250 per 8×4 sheet for 10+ sheets.',
    icon: 'panel',
    sortOrder: 5,
    description:
      'One batch, one sequence: we cold press your laminate, nest and cut the panels, band the edges, bore the sides and label every part against your approved cut list. This is the Complete Panel Kit for kitchen and wardrobe studios that want machined components ready for their own assembly line. Bring your own boards, laminate and edge tape, or ask us to quote material separately.',
    features: [
      'Cold press lamination, CNC nesting, edge banding and side boring',
      'Indicative rate from ₹1,250 per 8×4 sheet for 10+ sheets',
      'Part labels matched to your cut list',
      'First-piece check before the rest of the batch',
      'Labelled packs for pickup at Nagercoil or delivery at actuals',
      'Customer-supplied or Gracewood-supplied material, priced separately',
    ],
  },
  {
    name: 'Quality Control & Packing',
    slug: 'quality-control',
    tagline: 'First-piece checks, dimension and edge inspection, part labelling and labelled packing against your approved cut list before dispatch.',
    icon: 'quality',
    sortOrder: 6,
    description:
      'Every batch gets a first-article check against your approved cut list before full production, followed by dimension, edge and boring checks before packing. Parts are labelled to match your cut list and packed in labelled bundles so your team can sort them easily. No design, assembly or installation is included; we hand over machined components.',
    features: [
      'First-piece check before the full batch runs',
      'Dimensions checked against the approved cut list',
      'Edge and boring inspection before packing',
      'Part labels matched to your cut list',
      'Labelled packs and bundle counts at handover',
      'Pickup at Nagercoil or delivery/Porter at actuals',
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
    tagline: 'Our factory and pickup point: CNC job work in Chettikulam, Nagercoil.',
    intro:
      'Gracewood Industry runs its trade-only CNC job-work factory and pickup point in Chettikulam, Nagercoil. Trade customers can drop off boards and cut lists at the counter, see the cold press, nesting, edge banding and side boring machines, and collect labelled panels when the batch is packed.',
    description:
      'From carpenters and small studios to interior factories and furniture makers, we machine panels for trade customers across Nagercoil, Kanyakumari district, Tirunelveli and Thiruvananthapuram (Kerala). Pickup is at our Chettikulam factory, or delivery/Porter is arranged at actuals. Rates are indicative and GST extra; final quotes are confirmed after cut-list review.',
    whyChooseUs: [
      'Bring your cut list and get a written quote after review',
      'Pickup at the Nagercoil factory or delivery/Porter at actuals',
      'See the cold press, nesting, edge banding and side boring machines',
    ],
    areasServed: [
      'Chettikulam',
      'Nagercoil town',
      'Vettoornimadam',
      'Kottar',
      'Ramanputhur',
      'Suchindram',
      'Agastheeswaram',
      'Kanyakumari',
      'Thovalai',
      'Boothapandi',
      'Tirunelveli town',
      'Palayamkottai',
      'Nanguneri',
      'Vallioor',
      'Thiruvananthapuram city',
      'Neyyattinkara',
      'Parassala',
      'Kazhakkoottam',
    ],
  },
]

export const SHOWROOM = {
  name: 'Gracewood Factory & Pickup Point',
  slug: 'nagercoil',
  address: '26J, Rajjakamangalam Road, Chettikulam, Nagercoil, Tamil Nadu',
  landmark: 'Rajjakamangalam Road, Chettikulam',
  phones: ['+91 63740 43346'],
  whatsapp: '916374043346',
  email: 'info.gracewoodindustry@gmail.com',
  hours: 'Mon–Sat: 9:00 AM – 7:00 PM\nSunday: By appointment',
  mapsUrl: 'https://maps.app.goo.gl/WqeHAJjTARabCwjEA',
  lat: 8.173793,
  lng: 77.4304802,
  sortOrder: 1,
}

/* ------------------------------------------------------------------ */
/* Projects, gallery, testimonials                                     */
/* ------------------------------------------------------------------ */

export const PROJECTS = [
  {
    title: 'Kitchen Panel Batch for a Nagercoil Studio',
    slug: 'kitchen-batch-nagercoil',
    client: 'Modular kitchen studio',
    city: 'Nagercoil',
    propertyType: 'commercial',
    bhk: '20 sheets',
    areaSqft: 20,
    style: 'Contemporary',
    budgetBand: '5-10l',
    startDate: '2026-02-09',
    handoverDate: '2026-02-14',
    scope: ['CNC nesting & cutting', 'Cold press lamination', 'Edge banding 2 mm', 'Side boring'],
    challenge:
      'A modular kitchen studio needed 20 sheets of kitchen base, wall and tall unit panels cut, pressed, banded and bored for a run of apartment kitchens, without adding extra shifts in their own workshop.',
    approach:
      'The studio sent an approved Excel cut list and DXF shutter drawings. We checked finished versus cut sizes including the banding allowance, nested every part, cold pressed single-face laminate on shutters and visible panels, banded edges in 2 mm tape and side bored standard 32 mm shelf rows and hinge patterns. Each part was labelled by unit and opening before packing.',
    outcome:
      'All 20 sheets were machined, checked and packed as labelled bundles in 5 working days from cut-list approval. The studio collected the batch at Nagercoil and assembled and finished the kitchens on its own line. No installation or site work was part of our scope.',
    materials: ['Customer-supplied 18 mm plywood', 'Customer-supplied laminate', '2 mm PVC edge tape', 'PVA adhesive'],
    isFeatured: true,
  },
  {
    title: 'Wardrobe Carcass Batch for a Kanyakumari Builder',
    slug: 'wardrobe-batch-kanyakumari',
    client: 'Interior contractor',
    city: 'Kanyakumari',
    propertyType: 'independent-house',
    bhk: '32 sheets',
    areaSqft: 32,
    style: 'Warm Minimal',
    budgetBand: '10-15l',
    startDate: '2026-03-09',
    handoverDate: '2026-03-16',
    scope: ['CNC nesting & cutting', 'Cold press lamination', 'Edge banding 1 mm', 'Side boring'],
    challenge:
      'An interior contractor had 32 sheets of wardrobe carcass panels for an independent house joinery package and needed consistent hinge boring, shelf rows and labelled parts for a crew assembling on site.',
    approach:
      'We reviewed the cut list and hardware notes, nested the carcass sides, tops, bottoms, partitions and lofts, cold pressed single-face laminate on exposed panels, banded edges in 1 mm PVC tape and side bored 32 mm rows and hinge positions from the contractor’s template. A first-piece check was approved before the full batch, and parts were labelled wardrobe by wardrobe.',
    outcome:
      'The 32-sheet batch was packed and dispatched in 6 working days after first-article approval. The contractor’s crew assembled and finished the wardrobes on site from the labelled bundles. Gracewood machined the components only and did not take on design, assembly or installation.',
    materials: ['Customer-supplied 18 mm BWR plywood', 'Customer-supplied laminate', '1 mm PVC edge tape', 'PVA adhesive'],
    isFeatured: true,
  },
  {
    title: 'Shutter & Drawer Kit for a Tirunelveli Interior Maker',
    slug: 'shutter-batch-tirunelveli',
    client: 'Interior maker',
    city: 'Tirunelveli',
    propertyType: 'apartment',
    bhk: '8 sheets',
    areaSqft: 8,
    style: 'Industrial',
    budgetBand: 'under-5l',
    startDate: '2026-06-01',
    handoverDate: '2026-06-06',
    scope: ['CNC nesting & cutting', 'Cold press lamination', 'Edge banding 2 mm', 'Side boring'],
    challenge:
      'A small interior maker needed shutter and drawer component kits for an apartment job: 8 sheets of mixed parts and sizes, with a tight window before their assembly week.',
    approach:
      'We checked the cut list for finished versus cut size and banding allowances, nested 8 sheets, cold pressed laminate on shutter fronts, banded 2 mm edges and side bored hinge patterns and drawer runner holes from the supplied templates. A trial shutter panel was approved first, then every part was labelled with its room and unit code.',
    outcome:
      'The 8-sheet kit was machined and packed in 4 working days after trial approval. Shutters, drawer sides, backs and bottoms were handed over flat in labelled bundles for the maker to assemble and finish in their own shop. No finished furniture or installation was supplied.',
    materials: ['Customer-supplied 18 mm HDHMR', 'Customer-supplied 12 mm plywood for drawers', '2 mm PVC edge tape', 'PVA adhesive'],
    isFeatured: true,
  },
]

export const GALLERY_ALBUMS = [
  {
    title: 'Machined Components',
    slug: 'machined-components',
    albumType: 'interior',
    description:
      'A look at the flat, labelled components that leave our Nagercoil job-work factory: nested sheets, cut panels, pressed shutters, edge-banded stacks, bored rows, material samples and CNC-cut feature panels.',
    items: [
      { caption: 'CNC nesting machine set up for an 8×4 panel sheet', room: 'Nesting', style: 'Production', city: 'Nagercoil' },
      { caption: 'Cold press ready to laminate customer-supplied boards', room: 'Cold Press', style: 'Production', city: 'Nagercoil' },
      { caption: 'Edge banding line set up for shutter and shelf panels', room: 'Edge Banding', style: 'Production', city: 'Nagercoil' },
      { caption: 'Side boring heads for 32 mm shelf rows and hinge patterns', room: 'Side Boring', style: 'Production', city: 'Nagercoil' },
      { caption: 'Plywood face grain close-up before cutting', room: 'Materials', style: 'Material', city: 'Nagercoil' },
      { caption: 'Board and laminate swatches for kitchens and wardrobes', room: 'Materials', style: 'Material', city: 'Nagercoil' },
      { caption: 'Wood-grain laminate surface sample', room: 'Materials', style: 'Material', city: 'Nagercoil' },
      { caption: 'Curved plywood component sample for a feature unit', room: 'Components', style: 'Sample', city: 'Nagercoil' },
      { caption: 'Light board face for furniture panels', room: 'Materials', style: 'Material', city: 'Nagercoil' },
      { caption: 'Pine grain reference for shutter and panel finishes', room: 'Materials', style: 'Material', city: 'Nagercoil' },
      { caption: 'Woodworking team reviewing a component plan at a CNC machine', room: 'Factory', style: 'Production', city: 'Nagercoil' },
      { caption: 'Hinge fixing and boring detail on a wardrobe panel', room: 'Side Boring', style: 'Quality', city: 'Nagercoil' },
    ],
  },
  {
    title: 'Inside the Job-Work Factory',
    slug: 'inside-the-job-work-factory',
    albumType: 'factory',
    description:
      'The four core machines at our Chettikulam job-work floor: cold press lamination, CNC nesting, edge banding and side boring, plus process reference views from woodworking workshops.',
    items: [
      { caption: 'Cold press lamination: laminate bonded to customer-supplied boards under even pressure', room: 'Factory', style: 'Production', city: 'Nagercoil' },
      { caption: 'CNC nesting machine: programmed panel cutting with 0.1 mm positioning accuracy', room: 'Factory', style: 'Production', city: 'Nagercoil' },
      { caption: 'Edge banding: PVC tape and EVA glue trimmed flush on machined panels', room: 'Factory', style: 'Production', city: 'Nagercoil' },
      { caption: 'Side boring: 32 mm shelf-pin rows and hinge patterns drilled to drawing', room: 'Factory', style: 'Production', city: 'Nagercoil' },
      { caption: 'Workshop team reviewing component drawings beside a CNC machine', room: 'Factory', style: 'Production', city: 'Nagercoil' },
      { caption: 'Nesting table detail before the next sheet is loaded', room: 'Factory', style: 'Production', city: 'Nagercoil' },
    ],
  },
]

export const VIDEOS = [
  {
    title: 'Inside the shop: cold press, nesting, banding and boring',
    slug: 'inside-the-shop-walkthrough',
    source: 'mp4',
    videoUrl: '/cnc/videos/inside-the-shop.mp4',
    posterUrl: '/cnc/videos/inside-the-shop.jpg',
    orientation: 'landscape',
    duration: '0:16',
    category: 'walkthrough',
    description:
      'A short shop-floor walkthrough of the four core machine processes at our Chettikulam unit: cold press lamination, CNC nesting, edge banding and side boring, with shop-floor sound design.',
    isFeatured: true,
    sortOrder: 1,
  },
  {
    title: 'Cold press lamination for kitchen and wardrobe panels',
    slug: 'cold-press-lamination-clip',
    source: 'mp4',
    videoUrl: '/cnc/videos/cold-press-lamination.mp4',
    posterUrl: '/cnc/videos/cold-press-lamination.jpg',
    orientation: 'landscape',
    duration: '0:10',
    category: 'factory',
    description:
      'See the cold press line that bonds laminate to customer-supplied boards for kitchen and wardrobe components, with even pressure and a flat finish. With sound design.',
    isFeatured: true,
    sortOrder: 2,
  },
  {
    title: 'From cut list to labelled panels: CNC nesting and boring',
    slug: 'cut-list-to-labelled-panels',
    source: 'mp4',
    videoUrl: '/cnc/videos/nesting-and-boring.mp4',
    posterUrl: '/cnc/videos/nesting-and-boring.jpg',
    orientation: 'landscape',
    duration: '0:13',
    category: 'project-tour',
    description:
      'A quick look at how your cut list moves through CNC nesting, edge banding and side boring before the batch is labelled and packed for pickup. With sound design.',
    isFeatured: false,
    sortOrder: 3,
  },
  {
    title: 'Precision CNC routing on a hardwood panel',
    slug: 'cnc-precision-routing',
    source: 'mp4',
    videoUrl: '/cnc/videos/cnc-precision-routing.mp4',
    posterUrl: '/cnc/videos/cnc-precision-routing.jpg',
    orientation: 'landscape',
    duration: '0:08',
    category: 'walkthrough',
    description:
      'A close-up studio film of a CNC router head cutting clean channels and decorative profiles across a hardwood panel, with workshop sound design.',
    isFeatured: true,
    sortOrder: 4,
  },
  {
    title: 'Setting a full sheet on the CNC router bed',
    slug: 'cnc-router-sheet-setup',
    source: 'mp4',
    videoUrl: '/cnc/videos/cnc-router-sheet-setup.mp4',
    posterUrl: '/cnc/videos/cnc-router-sheet-setup.jpg',
    orientation: 'landscape',
    duration: '0:12',
    category: 'project-tour',
    description:
      'An operator squares a full sheet on the CNC bed, checks the tool and sets up the cut before releasing the machine. Licensed studio film with added workshop sound design.',
    isFeatured: false,
    sortOrder: 5,
  },
  {
    title: 'From cut list to CNC control desk',
    slug: 'cnc-control-desk-setup',
    source: 'mp4',
    videoUrl: '/cnc/videos/cnc-control-desk-setup.mp4',
    posterUrl: '/cnc/videos/cnc-control-desk-setup.jpg',
    orientation: 'landscape',
    duration: '0:12',
    category: 'project-tour',
    description:
      'A CNC programmer checks the job file and tool path at the control desk before the nesting sheet is released to the machine. Licensed studio film with sound design.',
    isFeatured: false,
    sortOrder: 6,
  },
  {
    title: 'Inside a working woodworking factory',
    slug: 'woodworking-factory-floor',
    source: 'mp4',
    videoUrl: '/cnc/videos/woodworking-factory-floor.mp4',
    posterUrl: '/cnc/videos/woodworking-factory-floor.jpg',
    orientation: 'landscape',
    duration: '0:09',
    category: 'factory',
    description:
      'A slow pass across a real woodworking factory floor: sheet stock, machining bays and parts moving through production. Licensed stock film with factory sound design.',
    isFeatured: false,
    sortOrder: 7,
  },
  {
    title: 'Router bit close-up: clean cuts in solid wood',
    slug: 'cnc-spindle-macro-reel',
    source: 'mp4',
    videoUrl: '/cnc/videos/cnc-spindle-macro-reel.mp4',
    posterUrl: '/cnc/videos/cnc-spindle-macro-reel.jpg',
    orientation: 'portrait',
    duration: '0:10',
    category: 'walkthrough',
    description:
      'Macro vertical reel of a CNC router bit finishing a crisp, clean cut in solid wood. Licensed studio film with sound design.',
    isFeatured: true,
    sortOrder: 8,
  },
  {
    title: 'Operator check at the CNC router',
    slug: 'cnc-operator-reel',
    source: 'mp4',
    videoUrl: '/cnc/videos/cnc-operator-reel.mp4',
    posterUrl: '/cnc/videos/cnc-operator-reel.jpg',
    orientation: 'portrait',
    duration: '0:10',
    category: 'factory',
    description:
      'A quick vertical look at an operator checking the tool path while the CNC router runs across a full sheet. Licensed studio film with sound design.',
    isFeatured: false,
    sortOrder: 9,
  },
]

export const TESTIMONIALS = [
  {
    authorName: 'Arun K.',
    slug: 'arun-kitchen-studio',
    portraitKey: '32',
    city: 'Nagercoil',
    homeType: 'Kitchen studio · 20-sheet batches',
    rating: 5,
    quote:
      'We send our cut list and shutter list every few weeks and the panels come back labelled exactly to the list. The quote is clear, machine work only with GST extra, and there are no surprises at pickup. Cuts are accurate and the edges are clean, which saves our assemblers a lot of rework.',
    source: 'direct',
    verified: false,
    isFeatured: true,
  },
  {
    authorName: 'Lakshmi R.',
    slug: 'lakshmi-interiors',
    portraitKey: '08',
    city: 'Kanyakumari',
    homeType: 'Interior studio · wardrobe batches',
    rating: 5,
    quote:
      'They have never once approached our client, and that matters to a studio like ours. Wardrobe carcass batches come back with hinge boring and shelf rows matching our hardware, packed in labelled bundles so our team can start assembly straight away. Timing has been dependable across three batches.',
    source: 'direct',
    verified: false,
    isFeatured: true,
  },
  {
    authorName: 'Vignesh S.',
    slug: 'vignesh-furniture-works',
    portraitKey: '01',
    city: 'Tirunelveli',
    homeType: 'Furniture maker · shutter kits',
    rating: 5,
    quote:
      'We started with a trial shutter panel to check dimensions, the 2 mm edge and the hinge boring before committing to a batch. The laminate faces came back dent-free and the panels matched our drawing. It is good to have a job-work partner who works to our cut list and leaves the client relationship with us.',
    source: 'direct',
    verified: false,
    isFeatured: true,
  },
  {
    authorName: 'S. Karthik',
    slug: 'karthik-carpentry-nagercoil',
    city: 'Nagercoil',
    homeType: 'Carpentry workshop · Drawer and shelf parts',
    rating: 5,
    quote:
      'We bring our own 18 mm boards and send the Excel cut list two days before pickup. Their team flagged a wrong drawer height during the free review, re-nested the sheets and saved us nearly a full board. Parts came out labelled and square, and the side boring matched our channel grooves. Clean job work, and GST was shown clearly on the quote.',
    source: 'direct',
    verified: false,
    isFeatured: false,
    portraitKey: '35',
  },
  {
    authorName: 'M. Prabhu',
    slug: 'prabhu-furniture-kanyakumari',
    city: 'Kanyakumari',
    homeType: 'Furniture maker · Shutter kits',
    rating: 5,
    quote:
      'Shutter batches for my two-door wardrobes come back with 2 mm edge banding and hinge boring already done. I started with one trial panel to confirm the hinge cup position, then moved to fifteen-sheet runs. Lamination faces stay flat with no bubbles or press marks, and each bundle is wrapped separately so my finisher knows which shutter goes where. A dependable partner for repeat work.',
    source: 'direct',
    verified: false,
    isFeatured: true,
    portraitKey: '07',
  },
  {
    authorName: 'T. Revathi',
    slug: 'revathi-custom-furniture-marthandam',
    city: 'Marthandam',
    homeType: 'Custom furniture studio · Bed and TV unit parts',
    rating: 5,
    quote:
      'My drawings are usually DXF files for beds and TV units, and I was nervous about how they would read them. The team called before cutting to confirm whether sizes were cut size or finished size after edge banding, which avoided a costly mistake. Cold press lamination on the headboard panels came back even and smooth. Porter reached Marthandam the next evening at actuals.',
    source: 'direct',
    verified: false,
    isFeatured: false,
    portraitKey: '04',
  },
  {
    authorName: 'K. Suresh',
    slug: 'suresh-site-carpentry-thuckalay',
    city: 'Thuckalay',
    homeType: 'Site carpenter · Cut-to-size panels',
    rating: 4,
    quote:
      'Sent a PDF cut list on Monday and collected from Chettikulam on Thursday. Cutting was accurate and the 32 mm shelf rows lined up across the carcass sides. One bundle had a rough edge on a back panel, but they replaced it without fuss once I shared the part label and a photo. Fair pricing, though a call about the changed sheet count would have helped.',
    source: 'direct',
    verified: false,
    isFeatured: false,
    portraitKey: '11',
  },
  {
    authorName: 'A. Jeyanthi',
    slug: 'jeyanthi-furniture-workshop-nagercoil',
    city: 'Nagercoil',
    homeType: 'Furniture workshop · Wardrobe carcass parts',
    rating: 5,
    quote:
      'We run a small women-led furniture workshop and most jobs are 8 to 10 sheets. What I appreciate is that the quote comes after they actually review the cut list, not as a rough guess. Shelf pieces arrive with 32 mm rows and hinge sides already bored, sorted in bundles by unit. Since they stick to machining, we keep assembly and installation with our own team and our client never gets a call from them.',
    source: 'direct',
    verified: false,
    isFeatured: false,
    portraitKey: '06',
  },
  {
    authorName: 'R. Selvakumar',
    slug: 'selvakumar-joinery-padmanabhapuram',
    city: 'Padmanabhapuram',
    homeType: 'Joinery workshop · Drawer and shelf parts',
    rating: 5,
    quote:
      'Drawer boxes are fiddly because sides and bottoms must match to the millimetre. Gracewood nested my 12 mm and 18 mm sheets together and returned flat parts with clean cuts, so my assembler stopped trimming edges by hand. I collect from Chettikulam since Padmanabhapuram is close. Billing was machine work only, GST extra, exactly as the final quote stated.',
    source: 'direct',
    verified: false,
    isFeatured: true,
    portraitKey: '15',
  },
  {
    authorName: 'P. Deepa',
    slug: 'deepa-custom-furniture-colachel',
    city: 'Colachel',
    homeType: 'Custom furniture studio · Study and TV panel parts',
    rating: 5,
    quote:
      'The custom template they made for my study unit cable cut-outs was worth the small extra charge. Everything else was standard: 18 mm carcass parts from my Excel list, edge tape on the shelves and side boring for adjustable pins. Components came packed in labelled bundles and my team assembled the unit at the client\'s house without a single re-cut. They never contact the client directly, which I value.',
    source: 'direct',
    verified: false,
    isFeatured: false,
    portraitKey: '10',
  },
  {
    authorName: 'V. Manikandan',
    slug: 'manikandan-carpentry-kuzhithurai',
    city: 'Kuzhithurai',
    homeType: 'Carpentry workshop · Door and shutter panels',
    rating: 5,
    quote:
      'I have been giving shutter and door panel work to them for about a year. Even on small three-sheet batches they check the DXF against my hardware notes and point out mistakes before cutting. The 2 mm edge banding is neat on the long sides and hinge pockets sit at the right depth. Porter delivery to Kuzhithurai was arranged at actuals and bundles arrived intact.',
    source: 'direct',
    verified: false,
    isFeatured: false,
    portraitKey: '19',
  },
  {
    authorName: 'B. Kavitha',
    slug: 'kavitha-furniture-tirunelveli',
    city: 'Tirunelveli',
    homeType: 'Furniture maker · Storage unit batches',
    rating: 5,
    quote:
      'Our storage unit orders come in batches of 15 to 20 sheets and we needed a processing partner that would not chase our customers. Gracewood was clear from the start that they do machining only, with no design, assembly or installation included, and that suits us. They quote material on a separate line when asked, review the cut list, then pack every shelf and side in labelled bundles. Three repeat batches have all arrived within the promised window.',
    source: 'direct',
    verified: false,
    isFeatured: true,
    portraitKey: '16',
  },
  {
    authorName: 'J. Anto Raj',
    slug: 'anto-raj-carpentry-palayamkottai',
    city: 'Palayamkottai',
    homeType: 'Carpentry workshop · Shelf and drawer parts',
    rating: 5,
    quote:
      'I was used to getting sheets cut locally on a panel saw, so I tested the CNC with a small trial batch of shelf parts. Cut accuracy was better than expected, especially on drawer bottoms and the 32 mm pin rows. They charged a fixed trial fee and credited it against my first full batch as promised. Now I send the cut list on WhatsApp and collect the panels from Nagercoil.',
    source: 'direct',
    verified: false,
    isFeatured: false,
    portraitKey: '29',
  },
  {
    authorName: 'N. Sathish',
    slug: 'sathish-furniture-thiruvananthapuram',
    city: 'Thiruvananthapuram',
    homeType: 'Custom furniture studio · Bed and TV unit parts',
    rating: 5,
    quote:
      'We send files from Thiruvananthapuram and usually ask Gracewood to supply boards and laminate so we do not haul sheets across the border. Material is quoted on a separate line, and machine work is finalised only after they review the DWG. The cold press finish on bed panels is clean and flat, and 2 mm edges look sharp. Porter delivery was arranged at actuals, with each label matching our drawing.',
    source: 'direct',
    verified: false,
    isFeatured: false,
    portraitKey: '34',
  },
  {
    authorName: 'R. Meenakshi',
    slug: 'meenakshi-modular-kitchen-nagercoil',
    city: 'Nagercoil',
    homeType: 'Modular kitchen studio · 12-sheet batches',
    rating: 5,
    quote:
      'Kitchen orders are time sensitive for us, and a 12-sheet batch usually goes from approved cut list to ready in four working days. Their team checks the Excel list and nesting plan first, so board wastage stays low and the final quote is confirmed before cutting starts. Carcass panels arrive with 32 mm shelf rows, hinge boring and 2 mm edge banding on exposed fronts. I collect from Chettikulam and my fitters take over.',
    source: 'direct',
    verified: false,
    isFeatured: true,
    portraitKey: '14',
  },
  {
    authorName: 'G. Arunachalam',
    slug: 'arunachalam-kitchen-fabricator-kanyakumari',
    city: 'Kanyakumari',
    homeType: 'Kitchen fabricator · Dealer batches',
    rating: 5,
    quote:
      'Running dealer batches as a kitchen fabricator, I need consistent boring and clean edges on every lot. They work from the custom hinge template I send with the hardware drawing, and the first piece is shown for my approval before the remaining sheets run. Labelled packing makes distribution to my fitters simple. No design or site work from their side, which is exactly what I expect from a job-work unit.',
    source: 'direct',
    verified: false,
    isFeatured: false,
    portraitKey: '03',
  },
  {
    authorName: 'S. Divya',
    slug: 'divya-wardrobe-studio-marthandam',
    city: 'Marthandam',
    homeType: 'Wardrobe studio · Project batches',
    rating: 5,
    quote:
      'Wardrobe project batches can run to 25 sheets and I cannot afford a wrong cut when the client\'s possession date is close. Gracewood reviews my DXF, suggests a better nesting arrangement, and calls before machining if any panel size looks odd. Cold press lamination made the outer panels look even, and the 2 mm edge tape matched the laminate shade well. They keep drawings confidential and have never approached my client.',
    source: 'direct',
    verified: false,
    isFeatured: true,
    portraitKey: '28',
  },
  {
    authorName: 'D. Prakash',
    slug: 'prakash-kitchen-fabricator-thuckalay',
    city: 'Thuckalay',
    homeType: 'Kitchen fabricator · Builder batches',
    rating: 5,
    quote:
      'I supply carcass and shutter components to local builders, so most work is cutting, banding and boring on my own boards. The intake check on customer material is sensible, and the team tells me straight away if a sheet is warped before wasting machine time. The 2 mm banding on shutters comes out clean, and pickup at the Nagercoil factory is quick. Quotes are itemised and GST is added clearly.',
    source: 'direct',
    verified: false,
    isFeatured: false,
    portraitKey: '23',
  },
  {
    authorName: 'L. Nandhini',
    slug: 'nandhini-modular-kitchen-nagercoil',
    city: 'Nagercoil',
    homeType: 'Modular kitchen studio · Apartment kitchen batches',
    rating: 4,
    quote:
      'My apartment kitchen orders are small, often 6 to 8 sheets, and quality is generally good. Panels are square, the 32 mm rows are consistent and packing is tidy. I rated four stars because one batch took five days instead of the three I was told, and I had to follow up for a trim panel edge. They sorted it out and the next batch arrived on time.',
    source: 'direct',
    verified: false,
    isFeatured: false,
    portraitKey: '26',
  },
  {
    authorName: 'C. Rajesh',
    slug: 'rajesh-kitchen-fabricator-colachel',
    city: 'Colachel',
    homeType: 'Kitchen fabricator · Dealer batches',
    rating: 5,
    quote:
      'We run steady dealer orders and have moved our cutting and boring to Gracewood as our production partner. At roughly 120 sheets a month, the per-sheet rate works for us and sheets are nested properly instead of cut loose. Hinge boring, 32 mm shelf rows and 2 mm front edges are consistent across every lot. My team only assembles and installs, and the client relationship stays fully ours.',
    source: 'direct',
    verified: false,
    isFeatured: true,
    portraitKey: '27',
  },
  {
    authorName: 'M. Bhuvana',
    slug: 'bhuvana-wardrobe-studio-tirunelveli',
    city: 'Tirunelveli',
    homeType: 'Wardrobe studio · Project batches',
    rating: 5,
    quote:
      'We are a small wardrobe studio in Tirunelveli and send cut lists as Excel or DXF depending on the project. Their review caught two duplicate panels in my last list before machining, which saved a sheet. Bundle labels carry the wardrobe number and part name, so site carpentry is much faster. Material is quoted separately from machine work and GST is extra, and totals matched on delivery.',
    source: 'direct',
    verified: false,
    isFeatured: false,
    portraitKey: '30',
  },
  {
    authorName: 'A. Saravanan',
    slug: 'saravanan-kitchen-studio-kuzhithurai',
    city: 'Kuzhithurai',
    homeType: 'Kitchen studio · Shutter and carcass batches',
    rating: 5,
    quote:
      'I began with a first-piece trial for a new shutter profile and hinge template. They machined one panel and held it for my approval before touching the rest of the sheets, which gave me confidence. The batch came through with accurate cuts, flat cold press laminate faces and neat 2 mm banding. Pickup at Chettikulam works well for us from Kuzhithurai. A dependable trade-only processor.',
    source: 'direct',
    verified: false,
    isFeatured: false,
    portraitKey: '21',
  },
  {
    authorName: 'K. Priyadharshini',
    slug: 'priyadharshini-wardrobe-thiruvananthapuram',
    city: 'Thiruvananthapuram',
    homeType: 'Wardrobe studio · Villa project batches',
    rating: 5,
    quote:
      'Villa wardrobe projects come to us through architects, and confidentiality is non-negotiable. Gracewood works strictly to our approved cut list, never contacts the client, and leaves design, assembly and installation to us. Their packing is excellent: labelled bundles wrapped for each room, so nothing gets mixed on site. On a 30-sheet batch the nesting was tight and cold press lamination stayed flat on every shutter.',
    source: 'direct',
    verified: false,
    isFeatured: true,
    portraitKey: '02',
  },
  {
    authorName: 'S. Murugan',
    slug: 'murugan-joinery-contractor-nagercoil',
    city: 'Nagercoil',
    homeType: 'Joinery contractor · Builder batches',
    rating: 5,
    quote:
      'I take joinery contracts for builders and most jobs need fast turnarounds on 15 to 20 sheets. The team understands site priorities, checks the Excel cut list, and confirms the final quote after review so there are no arguments later. Hinge boring and 32 mm shelf rows are always right for our standard hardware, and parts are tagged by floor and unit. Delivery around Nagercoil is arranged at actuals.',
    source: 'direct',
    verified: false,
    isFeatured: true,
    portraitKey: '09',
  },
  {
    authorName: 'R. Anitha',
    slug: 'anitha-fitout-contractor-kanyakumari',
    city: 'Kanyakumari',
    homeType: 'Interior fit-out contractor · Apartment kitchens',
    rating: 5,
    quote:
      'We fit out apartment kitchens and often carry our own laminate stock. Gracewood accepts customer-supplied boards and laminate after checking them, and quotes always separate material from machine work so the client can see the split. Cold press finish is even, shutters get 2 mm banding and hinge boring, and labelled bundles go straight to our site team. They never approach our clients, which keeps the trade relationship clean.',
    source: 'direct',
    verified: false,
    isFeatured: true,
    portraitKey: '24',
  },
  {
    authorName: 'T. Balasubramanian',
    slug: 'balasubramanian-builder-nagercoil',
    city: 'Nagercoil',
    homeType: 'Builder · Apartment kitchen batches',
    rating: 4,
    quote:
      'We build apartments around Nagercoil and outsource kitchen panel cutting to Gracewood. Cutting and edge banding quality is good, and our carpentry team is happy with the fit. Pickup at Chettikulam is convenient, and staff checked my cut list carefully when I brought the sheets in person. Four stars because the Friday evening load was busy and one bundle needed a small edge trim, which they fixed the next morning. Overall a fair job-work shop.',
    source: 'direct',
    verified: false,
    isFeatured: false,
    portraitKey: '33',
  },
  {
    authorName: 'K. Jayakumar',
    slug: 'jayakumar-joinery-thuckalay',
    city: 'Thuckalay',
    homeType: 'Joinery contractor · Villa wardrobe batches',
    rating: 5,
    quote:
      'Villa wardrobe lots are usually 20 sheets with shutters, drawers and loft shelves. I send a DXF and an Excel summary, and they cross-check both before quoting. The 32 mm shelf rows, drawer slide pockets and hinge boring all align with the hardware I specify. Parts come tagged and packed in bundles, and I collect from Nagercoil since I pass that way twice a week.',
    source: 'direct',
    verified: false,
    isFeatured: false,
    portraitKey: '31',
  },
  {
    authorName: 'V. Senthil Kumar',
    slug: 'senthil-kumar-fitout-palayamkottai',
    city: 'Palayamkottai',
    homeType: 'Interior fit-out contractor · Office storage units',
    rating: 5,
    quote:
      'Office storage units are plain boxes, but finish on exposed edges matters. Gracewood nested the 18 mm sheets efficiently, banded fronts with 2 mm tape, and bored shelves for adjustable pins. I was told clearly that assembly and installation were my scope, and that is how we work anyway. Their quote after cut-list review was accurate, apart from a small rush charge we agreed upfront.',
    source: 'direct',
    verified: false,
    isFeatured: false,
    portraitKey: '17',
  },
  {
    authorName: 'R. Rajkumar',
    slug: 'rajkumar-fitout-thiruvananthapuram',
    city: 'Thiruvananthapuram',
    homeType: 'Fit-out contractor · Cut-to-size panels',
    rating: 5,
    quote:
      'I run fit-out work in Thiruvananthapuram and order cut-to-size panels for site carpentry every month. My sizes are already finished sizes, so edge banding sits inside the cut list and the team double-checks that before nesting. Panels arrive true to measurement, packed neatly, and Porter charges are passed on at actuals. A straightforward trade arrangement with no hidden charges beyond GST.',
    source: 'direct',
    verified: false,
    isFeatured: false,
    portraitKey: '13',
  },
  {
    authorName: 'M. Muthukumar',
    slug: 'muthukumar-joinery-tirunelveli',
    city: 'Tirunelveli',
    homeType: 'Joinery contractor · Builder batches',
    rating: 4,
    quote:
      'I moved my builder batch cutting to Gracewood after a recommendation from another joiner in Tirunelveli. Machining is precise, labels are correct and the team is honest about timelines. My four-star rating is only because the first batch needed two side panels re-cut where boring was off by a few millimetres; they remachined those free of cost. Since then the last two batches were flawless.',
    source: 'direct',
    verified: false,
    isFeatured: false,
    portraitKey: '25',
  },
]

/* ------------------------------------------------------------------ */
/* FAQ                                                                 */
/* ------------------------------------------------------------------ */

export const FAQS = [
  {
    question: 'What does Gracewood Industry do?',
    answer:
      'Gracewood Industry is a trade-only CNC job-work and panel-processing partner in Chettikulam, Nagercoil. We run CNC cutting and nesting, cold press lamination, edge banding and side boring on your boards or on material we quote separately, then check, label and pack the machined components. We do not design, assemble, finish, install or sell finished furniture or interiors: you design it, we machine it.',
    category: 'general',
    sortOrder: 1,
  },
  {
    question: 'How do I send my cut list and files for a quote?',
    answer:
      'WhatsApp +91 63740 43346, email info.gracewoodindustry@gmail.com or bring your files to the factory. Send a DXF, DWG, PDF, Excel cut list or a clear photo or sketch of your requirement, along with board thickness, laminate and edge tape details, boring notes and sheet quantities. Cut list review and nesting check are free with a quote; rates are indicative, GST extra, and final pricing is confirmed after we review the files.',
    category: 'process',
    sortOrder: 2,
  },
  {
    question: 'Do I need to supply my own boards, laminate and edge tape?',
    answer:
      'Both options are available. You can bring your own boards, laminate and edge tape for pure job work; customer-supplied material is used at customer risk and inspected at intake before machining starts. Or ask us to quote material separately from the machine work. Material supply is shown as a separate line on your quote and confirmed after cut-list review.',
    category: 'products',
    sortOrder: 3,
  },
  {
    question: 'How do your CNC job-work rates work?',
    answer:
      'Indicative rates are from ₹450 per 8×4 sheet for CNC cutting and nesting (machine work only, customer boards, part labels included), ₹350 per sheet per face for cold press lamination, ₹35 per running metre for edge banding and ₹100 per panel for side boring (per sheet equivalent from ₹100 in packages). The Complete Panel Kit is from ₹1,250 per 8×4 sheet for 10+ sheets and Production Partner is from ₹1,100 per 8×4 sheet for 100+ sheets a month. All rates are indicative, GST extra and confirmed after cut-list review; setup or minimum billing, rush slots and delivery/Porter are quoted as applicable.',
    category: 'cost',
    sortOrder: 4,
  },
  {
    question: 'Do you accept a single sheet or small batch, and what is the turnaround?',
    answer:
      'Yes, we accept single sheets, trial parts and small batches, though setup or minimum billing may apply and a trial cut carries a fixed fee that is credited against your first production run. Indicative turnaround is 2–3 working days for a trial or first article and 3–6 working days for a standard batch after cut-list approval, subject to queue and scope. We do not promise same-day service; rush slots are subject to capacity.',
    category: 'process',
    sortOrder: 5,
  },
  {
    question: 'How accurate is CNC cutting, and how much does edge banding add?',
    answer:
      'Our CNC machines position cuts to 0.1 mm accuracy, which is the machine positioning specification rather than a guaranteed finished-part tolerance. Edge banding adds 0.8–2 mm per edge depending on tape thickness, so your cut list must confirm whether sizes are cut size or finished size. We review this with you before cutting and check the first piece against the approved list.',
    category: 'products',
    sortOrder: 6,
  },
  {
    question: 'What edge tape thicknesses and glue do you use?',
    answer:
      'Standard edge banding uses 0.8 mm or 1 mm PVC tape with EVA glue, included from ₹35 per running metre. 2 mm PVC, ABS and PUR tape are quoted on enquiry and priced separately. If you prefer to supply your own edge tape, tell us at quote stage so we can check it suits our edge banding machine.',
    category: 'products',
    sortOrder: 7,
  },
  {
    question: 'Can you machine boring patterns from hardware drawings?',
    answer:
      'Yes. Side boring covers standard 32 mm system shelf-pin rows and hinge patterns from ₹100 per panel. For custom hardware, send the hardware drawing, template or hole positions with your cut list; custom templates are quoted separately. Boring is checked against the approved drawing on the first piece before the batch runs.',
    category: 'products',
    sortOrder: 8,
  },
  {
    question: 'Do you design, assemble or install furniture?',
    answer:
      'No. Gracewood Industry is a trade-only CNC job-work shop: we do not offer a design service, shop drawings, assembly, finishing, polishing, installation or site work. We machine and return flat, labelled components to your approved cut list. You keep the design, the client and the assembled and finished job.',
    category: 'general',
    sortOrder: 9,
  },
  {
    question: 'Will Gracewood work directly with my client?',
    answer:
      'Never. We work trade-only and do not approach your client, quote them directly or take over the relationship. Your cut lists, drawings and design files are kept confidential and used only to review, quote and machine your job. Parts are labelled to your list, and your client remains yours.',
    category: 'general',
    sortOrder: 10,
  },
  {
    question: 'Where do you pick up and deliver?',
    answer:
      'Pickup is at our factory and pickup point, 26J, Rajjakamangalam Road, Chettikulam, Nagercoil, Tamil Nadu, Monday to Saturday, 9 AM to 7 PM (Sunday by appointment). We serve trade partners across Nagercoil, Kanyakumari district, Tirunelveli and Thiruvananthapuram (Kerala); these are delivery coverage areas, not branch offices. Delivery or Porter can be arranged at actuals. Call or WhatsApp +91 63740 43346 before sending material.',
    category: 'locations',
    sortOrder: 11,
  },
  {
    question: 'Do you offer a trial cut, and what is your rework policy?',
    answer:
      'Yes: a first-article trial cut or sample tile lets you check dimensions, boring and edge quality before a batch. A fixed trial fee applies and is credited against your first production run. If a machined part does not match your approved cut list, tell us promptly with the labelled part and photos before assembly or finishing; verified machining errors are re-machined at our cost. Customer-supplied material defects, errors in an approved cut list or later assembly and finishing are not covered.',
    category: 'warranty',
    sortOrder: 12,
  },
]

/* ------------------------------------------------------------------ */
/* Blog                                                                */
/* ------------------------------------------------------------------ */

export const BLOG_CATEGORIES = [
  { name: 'Rates & Quotes', slug: 'rates-quotes', description: 'Indicative job-work rates, how quotes are built and what sits outside a machine-work price.' },
  { name: 'Panel Guides', slug: 'panel-guides', description: 'Sheet material choices for kitchens, wardrobes and furniture components, and how each one machines.' },
  { name: 'Materials & Files', slug: 'materials-files', description: 'Cut lists, drawings, file formats and material options that make CNC job work straightforward.' },
  { name: 'Factory & Quality', slug: 'factory-quality', description: 'How our Nagercoil job-work shop runs cold press, nesting, edge banding, side boring and quality checks.' },
]

export const AUTHOR = {
  name: 'Gracewood Production Team',
  slug: 'gracewood-production-team',
  role: 'CNC & Production, Gracewood Industry',
  bio: 'Our machinists and production team share practical job-work knowledge from the Nagercoil shop: cut lists, sheet materials, cold press lamination, edge banding, side boring and first-piece quality checks for trade partners.',
}

export const BLOG_POSTS = [
  {
    title: 'CNC Job Work Rates in Nagercoil (2026): Cutting, Pressing, Banding & Boring',
    slug: 'cnc-job-work-rates-nagercoil-2026',
    category: 'rates-quotes',
    excerpt:
      'What CNC job work costs in Nagercoil in 2026: indicative per-sheet, per-metre and per-panel rates for cutting, cold press lamination, edge banding and side boring, plus what is extra.',
    quickAnswer:
      'In 2026, Gracewood’s indicative trade rates are ₹450 per 8×4 sheet for CNC cutting and nesting, ₹350 per sheet per face for cold press lamination, ₹35 per running metre for edge banding, ₹100 per panel for side boring, ₹1,250 per 8×4 sheet for the Complete Panel Kit (10+ sheets) and ₹1,100 per 8×4 sheet for Production Partner volume (100+ sheets/month). Rates are machine work only, GST extra and confirmed after cut-list review.',
    keyTakeaways: [
      'CNC cutting and nesting: from ₹450 per 8×4 sheet, machine work only, part labels included',
      'Cold press lamination: from ₹350 per sheet per face; edge banding: from ₹35 per running metre',
      'Side boring: from ₹100 per panel; Complete Panel Kit: from ₹1,250 per 8×4 sheet for 10+ sheets',
      'All rates are indicative, GST extra, and confirmed after we review your cut list',
      'Customer-supplied boards and material supply are priced separately',
    ],
    faqQuestions: [
      'How do your CNC job-work rates work?',
      'Do I need to supply my own boards, laminate and edge tape?',
      'Do you accept a single sheet or small batch, and what is the turnaround?',
    ],
    readTimeMinutes: 6,
    isFeatured: true,
    content: lexicalDoc([
      { p: 'If you run a carpentry shop, modular kitchen studio or interior factory, you want to know what job work costs per sheet before you send a cut list. These are our indicative trade rates for 2026 at the Nagercoil factory, and the rules behind them.' },
      { h: 2, text: 'Indicative trade rates for 2026' },
      { p: 'Rates below are starting rates for customer-supplied boards. They are indicative, GST extra, and the final quote is confirmed after we review your cut list and nesting layout.' },
      {
        ul: [
          'CNC cutting and nesting: from ₹450 per 8×4 sheet, machine work only, with part labels included.',
          'Cold press lamination: from ₹350 per sheet per face, standard laminate and glue included.',
          'Edge banding: from ₹35 per running metre, standard 0.8 mm or 1 mm PVC tape and EVA glue included.',
          'Side boring: from ₹100 per panel for standard 32 mm shelf-pin rows and hinge patterns.',
          'Complete Panel Kit (press, nest, band, bore and label): from ₹1,250 per 8×4 sheet for 10+ sheets.',
          'Production Partner (volume, 100+ sheets a month): from ₹1,100 per 8×4 sheet.',
        ],
      },
      { h: 2, text: 'Per sheet, per running metre or per panel?' },
      { p: 'Each process is priced in the unit that matches the work, so your quote is easy to check against your cut list.' },
      {
        ul: [
          'Cutting and nesting is per 8×4 sheet, because the machine time and nesting layout depend on the number of sheets.',
          'Cold press lamination is per sheet per face. If a panel needs laminate on both sides, the second face is priced as a balancing lamination.',
          'Edge banding is per running metre of tape applied. As a planning guide, a typical sheet of panels uses roughly 8–9 running metres of edge banding, but the exact quantity comes from your cut list.',
          'Side boring is per panel, and package rates use a per sheet equivalent so the estimate stays simple.',
        ],
      },
      { h: 2, text: 'Machine work versus material' },
      { p: 'Almost every rate above assumes you supply the boards. Bring your own boards, laminate and edge tape for pure job work, or ask us to quote material separately. Customer-supplied boards are used at customer risk after our incoming inspection, and material supply sits on a separate line on your quote.' },
      { p: 'The cold press rate includes standard laminate and PVA glue, and the edge banding rate includes standard PVC tape and EVA glue. If you supply your own laminate or tape, we check it suits our machines before we start. Board supply, 2 mm PVC, ABS and PUR tapes are priced separately.' },
      { h: 2, text: 'What can change your final quote' },
      {
        ul: [
          'The clarity of your cut list: finished sizes, cut sizes, edge-banding sides, grain direction and boring notes.',
          'Sheet count: Complete Panel Kit rates start at 10+ sheets, and Production Partner rates start at 100+ sheets a month.',
          'Edge tape choice: 2 mm PVC, ABS and PUR cost more than standard 0.8 mm or 1 mm tape.',
          'Boring complexity: standard 32 mm rows and hinge patterns are included; custom hardware templates are quoted separately.',
          'Add-ons such as setup or minimum billing, rush slots, trial cuts and delivery or Porter at actuals.',
        ],
      },
      { h: 2, text: 'Turnaround and first-article checks' },
      { p: 'Indicative turnaround is 2–3 working days for a trial or first article and 3–6 working days for a standard batch after cut-list approval, subject to the queue and scope. We do not promise same-day work. A trial cut has a fixed fee that is credited against your first production run.' },
      { h: 2, text: 'Get a written quote from your cut list' },
      { p: 'Send your DXF, DWG, PDF or Excel cut list on WhatsApp at +91 63740 43346 or email info.gracewoodindustry@gmail.com. We review the files and nesting layout free with your quote. You can also use the estimator on this site with sheet-count bands from Up to 5 sheets to 25+ sheets for an indicative total before sending the cut list.' },
    ]),
  },
  {
    title: 'How to Prepare a Cut List for CNC Panel Processing',
    slug: 'how-to-prepare-cut-list-cnc',
    category: 'materials-files',
    excerpt:
      'A practical guide to cut-list columns, finished versus cut size, edge-band allowances, grain direction, boring notes and file formats for CNC panel processing.',
    quickAnswer:
      'A useful cut list gives every part a clear name or code, size, board and laminate, edge-banding details, grain direction and boring notes. Send it as Excel, PDF, DXF or DWG, and note whether sizes are finished or cut sizes; we review the allowances and confirm the quote before anything is machined.',
    keyTakeaways: [
      'Use one row per part with a unique label that matches your drawing',
      'State cut size and finished size, remembering that banding adds 0.8–2 mm per edge',
      'Note board thickness, laminate, edge tape, grain direction and boring pattern for each part',
      'DXF, DWG, PDF and Excel cut lists are accepted; clear photos work for simple items',
      'We review the cut list and nesting layout free with your quote',
    ],
    faqQuestions: [
      'How do I send my cut list and files for a quote?',
      'How accurate is CNC cutting, and how much does edge banding add?',
      'Can you machine boring patterns from hardware drawings?',
    ],
    readTimeMinutes: 5,
    isFeatured: false,
    content: lexicalDoc([
      { p: 'A clear cut list is the cheapest quality control you can add to a job. It reduces back-and-forth, prevents wrong-size parts and makes your quote quicker to confirm. Here is how we suggest trade customers prepare one for CNC job work.' },
      { h: 2, text: '1. Start with one row per part' },
      { p: 'List every panel as its own row, even if several parts are the same size. Use these columns as a simple template:' },
      {
        ul: [
          'Part label or code: something your team recognises, such as K1-BASE-LEFT or WARD-2-SHELF-3.',
          'Quantity: how many of this part.',
          'Board and thickness: 18 mm plywood, HDHMR, MDF, particle board or customer-supplied.',
          'Cut size: length × width in millimetres.',
          'Finished size: if different from cut size after edge banding.',
          'Grain direction: length-wise, cross-wise or not important.',
          'Edge banding: which edges are banded and the tape thickness.',
          'Boring notes: 32 mm shelf rows, hinge pattern, drawer runner holes or custom template.',
          'Notes: left/right hand, laminate face, matching unit or opening.',
        ],
      },
      { h: 2, text: '2. Finished size versus cut size' },
      { p: 'Edge banding adds material to a panel: 0.8 mm or 1 mm tape adds roughly 0.8–1 mm per banded edge, and 2 mm tape adds about 2 mm per edge. If your drawing shows the finished size that must fit an opening, tell us that clearly so we can subtract the allowance before cutting. Never mix finished sizes and cut sizes in the same column without a note.' },
      { h: 2, text: '3. Edge banding details' },
      { p: 'For each part, say which sides get banded, for example front only, top and bottom, or all four edges. Note whether you want 0.8 mm, 1 mm or 2 mm PVC, or ABS/PUR on enquiry. We calculate the running metres from these sides and include them in the quote; a typical sheet works out to roughly 8–9 running metres, but your cut list decides the actual figure.' },
      { h: 2, text: '4. Grain direction and laminate' },
      { p: 'On shutters and visible panels, grain direction changes the look of the finished piece. Mark the required direction per part so nesting can place it correctly. Also note the laminate face, whether both faces need laminate for balancing, and whether you are supplying the laminate or asking us to quote it.' },
      { h: 2, text: '5. Boring notes and hardware' },
      { p: 'Standard 32 mm system shelf-pin rows and hinge patterns can be noted against each part. For special hinges, drawer runners or lift hardware, send the hardware template or a dimensioned drawing. Boring is quoted separately for custom templates. Always state left/right hand and reference faces so mirrored parts are not cut the wrong way round.' },
      { h: 2, text: '6. File formats and naming' },
      { p: 'Excel and PDF cut lists are easy to check line by line. Send DXF or DWG files for shaped parts, jaali patterns, flutes or routed profiles, with the sheet outline and dimensions. Clear photos or hand sketches are fine for simple single-part trial cuts, though we may ask for dimensions in writing before quoting. Name files with your studio name, job name and date so revisions stay clear.' },
      { h: 2, text: '7. What we check before quoting' },
      { p: 'We review your files for missing thicknesses, edge-band allowances, boring details and sheet count, then send a written quote that is indicative, GST extra and confirmed after cut-list review. Any revision must be confirmed in writing before cutting; changes after cutting are charged separately. Start with a trial panel if the job is new to you.' },
    ]),
  },
  {
    title: 'MR, BWR or BWP Plywood? A Trade Guide to Sheet Materials',
    slug: 'plywood-grades-mr-bwr-bwp-trade-guide',
    category: 'panel-guides',
    excerpt:
      'MR, BWR and BWP plywood, plus MDF, HDF, HDHMR, particle board, WPC/PVC and laminate faces: what each material suits and what to watch on the CNC machine.',
    quickAnswer:
      'MR plywood suits dry interior panels, BWR suits higher-humidity areas and BWP is the marine grade for panels facing sustained moisture. Check the ISI mark, grade marking and supplier test certificate on every delivery rather than trusting a colour or price alone. MDF, HDF and HDHMR machine well for profiles and shutters, while particle board, WPC/PVC and laminated boards each need their own allowances.',
    keyTakeaways: [
      'MR for dry interiors, BWR for higher humidity exposure, BWP marine grade for sustained wet areas',
      'Verify the ISI mark, grade printed on the sheet and supplier test certificate before machining',
      'MDF, HDF and HDHMR route cleanly for flutes and shutters; seal cut edges where moisture is a risk',
      'Particle board is for dry, low-stress panels and needs careful edge banding',
      'WPC/PVC, laminate, veneer and acrylic faces have different machining and edge-banding needs',
    ],
    faqQuestions: [
      'Do I need to supply my own boards, laminate and edge tape?',
      'What edge tape thicknesses and glue do you use?',
    ],
    readTimeMinutes: 7,
    isFeatured: false,
    content: lexicalDoc([
      { p: 'Choosing the right sheet is a trade decision, not a marketing one. The right board depends on where the panel sits, what load it carries and how it will be finished and edge banded. Here is a practical walk through the sheet materials we see most in job work.' },
      { h: 2, text: 'MR, BWR and BWP plywood' },
      { p: 'These three grades describe how well the glue line in plywood resists moisture. Names and mill markings vary, so always check the ISI mark, the grade printed on the sheet and the supplier’s test certificate; verify the standard reference printed on the invoice before you buy.' },
      {
        ul: [
          'MR (moisture resistant): the everyday grade for dry interior panels such as wardrobe carcasses, shelves, TV units and dry-zone kitchen cabinets.',
          'BWR (boiling water resistant): a step up in moisture resistance for areas with higher humidity exposure, such as modular kitchen carcasses and utility storage.',
          'BWP (boiling water proof, often called marine grade): used where panels face sustained moisture, such as sink units, wash-area cabinets and coastal projects. It is priced higher and should only be specified where it is needed.',
        ],
      },
      { p: 'For coastal districts like Kanyakumari, humidity matters. A sensible trade rule is MR for dry areas, BWR or BWP for wet zones, and a clean sealed edge everywhere once the panel is machined.' },
      { h: 2, text: 'MDF, HDF and HDHMR' },
      { p: 'MDF and HDF are uniform fibre boards that cut and route cleanly, which makes them a good choice for fluted panels, jaali, routed profiles and painted shutters. HDHMR is a high-density moisture-resistant variant often chosen for shutters and wardrobe internals. On the CNC machine, fibre boards create fine dust that must be extracted, and cut edges are thirsty: confirm how you will prime or seal edges before finishing.' },
      { h: 2, text: 'Particle board' },
      { p: 'Particle board is economical for dry, low-stress flat panels such as shelving and drawer bases when fully supported. It does not take screws as well as plywood over the long term, and raw or poorly banded edges swell if they meet moisture. Use it where the design keeps it dry and band all exposed edges properly.' },
      { h: 2, text: 'WPC and PVC boards' },
      { p: 'WPC and PVC boards resist moisture well and are useful for damp-prone panels and bathroom or wash-area components. They machine differently from wood-based sheets: cutting and boring need sharp tooling and clean extraction, screw holding is lower, and edge banding should use a compatible tape or adhesive. Ask us to test a sample panel on a new board before committing a full batch.' },
      { h: 2, text: 'Laminate, veneer and acrylic faces' },
      {
        ul: [
          'Standard laminate (0.8 mm or 1 mm) is cold pressed with PVA adhesive, usually on one face with a balancing laminate on the reverse.',
          'Veneer needs careful pressing and handling to avoid splits, glue bleed and uneven colour; it is quoted on enquiry.',
          'Acrylic gives a high-gloss face but needs careful machining, edge finishing and protection; confirm feasibility before ordering.',
          'Pre-laminated boards save a press stage but still need their edges banded and their cut quality checked.',
        ],
      },
      { h: 2, text: 'Machining notes for the job-work floor' },
      {
        ul: [
          'Board thickness drives nesting, groove depth and boring depth; keep one thickness per part row on your cut list.',
          'Check sheet size and moisture condition at intake; warp, dents or thickness mismatch are flagged before cutting.',
          'Moisture-resistant boards still need sealed edges: banding tape thickness and glue matter in wet areas.',
          'Routed profiles such as flutes and jaali are best specified on MDF or HDHMR unless you have tested your board.',
          'When you supply the board, it is used at your risk; we inspect it and tell you about any issue we see.',
        ],
      },
      { h: 2, text: 'What to send with your material choice' },
      { p: 'Write the board grade, thickness, laminate and edge tape on your cut list for each part group. You can supply all material yourself, or ask us to quote boards, laminate and edge tape separately from machine work. Either way, the quote is confirmed after cut-list review, GST extra.' },
    ]),
  },
  {
    title: 'Cold Press Lamination for Job Work: Process, Materials & QC',
    slug: 'cold-press-vs-hot-press-lamination',
    category: 'factory-quality',
    excerpt:
      'How cold press lamination works in a CNC job-work shop: PVA adhesive, balancing laminate, pressure, common defects and what to send with your panels.',
    quickAnswer:
      'Cold press lamination bonds laminate to a board with PVA adhesive under sustained pressure at room temperature. It suits flat panels, shutters and carcass parts that will then be nested, edge banded and bored. Send clean boards, laminate, quantities and whether you want single-face or balancing lamination; we check the pressed panels before the next process.',
    keyTakeaways: [
      'Cold press uses PVA adhesive and sustained pressure at room temperature',
      'Single-face lamination starts from ₹350 per sheet per face, with standard laminate and glue included',
      'Second-face balancing lamination helps keep single-sided panels flatter',
      'Clean boards, flat laminate and even pressure matter more than rushing the press',
      'We check pressed panels for glue lines, bubbles, scratches and flatness before machining',
    ],
    faqQuestions: [
      'Do I need to supply my own boards, laminate and edge tape?',
      'How accurate is CNC cutting, and how much does edge banding add?',
      'Do you offer a trial cut, and what is your rework policy?',
    ],
    readTimeMinutes: 6,
    isFeatured: false,
    content: lexicalDoc([
      { p: 'Cold press lamination sits at the start of many job-work batches: press the board, then nest, edge band and bore the panels. Understanding the process helps you specify material correctly and avoid rework.' },
      { h: 2, text: 'Cold press versus hot press' },
      { p: 'Hot presses use heat to speed up bonding in high-volume panel factories, but the heat and fast cycle demand tightly controlled laminate and adhesive. A cold press bonds the laminate with PVA adhesive under sustained pressure at room temperature. That suits job-work batches, customer-supplied boards and mixed laminate selections, and it is the press we run in-house.' },
      { h: 2, text: 'PVA adhesive and balancing laminate' },
      { p: 'We use PVA adhesive for standard laminate. Spreading the glue evenly and loading the press promptly matters: dry spots leave a starved glue line, while too much glue squeezes out and can mark the panel edge.' },
      { p: 'A board pressed on one face only is unbalanced. As it adjusts to humidity it can bow toward the laminated side. On exposed doors, tall shutters and wide panels, a balancing laminate on the reverse face helps keep the part flat. We offer second-face balancing lamination as an add-on per sheet and can discuss the right choice for your panels.' },
      { h: 2, text: 'Pressure and press routine' },
      {
        ul: [
          'Boards are checked for thickness, flatness, dents and moisture before loading.',
          'Laminate faces are inspected for scratches, colour variation between rolls and chipped edges.',
          'Pressure is applied evenly across the panel with clean press beds and no trapped dust or offcuts.',
          'Pressed sheets are stacked flat and kept clean while the adhesive cures; rushing this stage causes bowing and glue line problems.',
        ],
      },
      { h: 2, text: 'Common defects we check for' },
      {
        ul: [
          'Glue starvation or visible glue lines after pressing.',
          'Air bubbles or blisters under the laminate.',
          'Scratches, chips or colour mismatch on the laminate face.',
          'Bowing or twist in single-face panels.',
          'Adhesive squeeze-out that interferes with edge banding or boring.',
        ],
      },
      { p: 'We look at these on the first piece and again before packing. If a panel from customer-supplied board or laminate is already marked, warped or delaminated before pressing, we flag it at intake instead of machining it.' },
      { h: 2, text: 'What to send for cold press lamination' },
      {
        ul: [
          'Boards and thickness, and whether they are customer-supplied or you want a material quote.',
          'Laminate faces, roll or sheet quantities, and whether you want single-face or balancing lamination.',
          'Whether the pressed sheet will then be nested, edge banded and bored by us, so the batch can run in one sequence.',
          'Edge tape choice: 0.8 mm, 1 mm or 2 mm PVC, or ABS/PUR on enquiry.',
          'A trial panel request if this is the first time your laminate and board are being paired with us.',
        ],
      },
      { h: 2, text: 'Rates, QC and handover' },
      { p: 'Cold press lamination is indicative from ₹350 per sheet per face, with standard laminate and glue included, GST extra. Pressed panels are checked before the next process, labelled to your cut list and packed for pickup at Nagercoil or delivery/Porter at actuals. We do not design, assemble, finish or install; our scope is machining the panels to your approved cut list.' },
    ]),
  },
  {
    title: "Inside Gracewood's CNC Shop: How Your Cut List Becomes Labelled Panels",
    slug: 'inside-gracewood-cnc-job-work',
    category: 'factory-quality',
    excerpt:
      'A walk through our Nagercoil job-work shop: intake and quote, cold press, CNC nesting, edge banding, side boring, QC, labelling and dispatch.',
    quickAnswer:
      'Your cut list or DXF goes through file review and a written quote, then first-piece checks, cold press lamination, CNC nesting, edge banding, side boring and final QC before parts are labelled and packed. Pickup is at our Nagercoil factory or delivery/Porter at actuals. A trial or first article takes 2–3 working days; a standard batch takes 3–6 working days after approval, subject to queue.',
    keyTakeaways: [
      'Every job starts with cut-list review and a written quote, confirmed before cutting',
      'Four core machines: cold press, nesting router, edge bander and side boring machine',
      'First-piece checks happen before the full batch runs',
      'Parts are labelled to match your cut list and packed in labelled bundles',
      'Pickup at Nagercoil or delivery/Porter at actuals; no design, assembly or installation',
    ],
    faqQuestions: [
      'Do you design, assemble or install furniture?',
      'Will Gracewood work directly with my client?',
      'Where do you pick up and deliver?',
    ],
    readTimeMinutes: 7,
    isFeatured: false,
    content: lexicalDoc([
      { p: 'Trade customers send us files and boards; back come flat, labelled components. Here is what happens between those two points at our Chettikulam, Nagercoil factory.' },
      { h: 2, text: '1. Intake: cut list, boards and job details' },
      { p: 'Send your DXF, DWG, PDF or Excel cut list on WhatsApp or email, or bring it to the factory with your boards. Tell us board thickness, laminate, edge tape, boring notes, quantities and whether you want material quoted separately. We answer questions before the job enters the queue rather than discovering gaps at the machine.' },
      { h: 2, text: '2. File check, nesting review and written quote' },
      { p: 'We check the cut list for finished versus cut size, edge-band allowances, missing boring notes and sheet count, then plan the nesting layout. You get a written quote that separates machine work from material, with GST extra, confirmed after cut-list review. Any revision to sizes or notes must be confirmed in writing before cutting.' },
      { h: 2, text: '3. First-piece check and setup' },
      { p: 'Before a batch runs, we machine a first article or first piece from the batch and check dimensions, boring, edge quality and laminate face against the approved cut list. If you are trying a new board, laminate or hinge pattern, a trial panel takes 2–3 working days and its fixed fee is credited against your first production run.' },
      { h: 2, text: '4. Our four core machines at work' },
      {
        ul: [
          'Cold press lamination: presses your laminate onto boards at room temperature with PVA adhesive and even pressure.',
          'CNC nesting and cutting: lays out parts to reduce waste and cuts them with 0.1 mm machine positioning accuracy, adding part labels.',
          'Edge banding: applies 0.8 mm or 1 mm PVC tape with EVA glue, or 2 mm PVC/ABS on enquiry, and trims edges flush.',
          'Side boring: drills 32 mm system shelf-pin rows and hinge patterns from your drawing, with custom hardware templates quoted separately.',
        ],
      },
      { h: 2, text: '5. QC, part labels and packing' },
      { p: 'Finished parts are checked against the approved cut list for size, edges, boring and count. Every part carries the label from your cut list, and bundles are packed by unit or sequence with counts written on the pack so your team can sort quickly. That labelling is included in our rates, not charged as an extra.' },
      { h: 2, text: '6. Dispatch and handover' },
      { p: 'Collect your labelled packs at the Nagercoil factory Monday to Saturday, 9 AM to 7 PM, or we can arrange delivery/Porter at actuals. Once handed over, your team assembles, finishes and installs the components. Gracewood does not design, assemble, finish, install or sell finished furniture, and we never contact your client.' },
      { h: 2, text: 'Visit the shop' },
      { p: 'You are welcome to visit our factory at 26J, Rajjakamangalam Road, Chettikulam, Nagercoil, Tamil Nadu, to see the machines and first-article check. Call or WhatsApp +91 63740 43346 before you come.' },
    ]),
  },
]

/* ------------------------------------------------------------------ */
/* Jobs                                                                */
/* ------------------------------------------------------------------ */

export const JOBS = [
  {
    title: 'CNC Machine Operator',
    slug: 'cnc-machine-operator',
    department: 'Production',
    location: 'Nagercoil',
    employmentType: 'full-time',
    experience: '2+ years',
    salaryRange: '₹20,000–₹32,000 per month',
    requirements: [
      'Hands-on experience with CNC routers and nesting software',
      'Able to read drawings and measure accurately to 0.1 mm',
      'Experience with edge banding and side boring machines is a plus',
      'Reliable, safety-conscious and quality-focused',
    ],
    description: lexicalDoc([
      { p: 'Operate and maintain our CNC router and nesting line. You will turn approved trade cut lists and drawings into machined panels with minimal waste, consistent quality and accurate part labelling.' },
      {
        ul: [
          'Set up and run daily job-work batches on the CNC nesting machine',
          'Check dimensions, edges and boring against the approved cut list',
          'Maintain the machine, tooling and a clean, organised shop floor',
          'Support first-article checks and work with the production team on any fit or tolerance questions',
        ],
      },
    ]),
  },
  {
    title: 'Edge Banding & Side Boring Operator',
    slug: 'edge-banding-boring-operator',
    department: 'Production',
    location: 'Nagercoil',
    employmentType: 'full-time',
    experience: '1–3 years',
    salaryRange: '₹18,000–₹28,000 per month',
    requirements: [
      'Experience running edge banding and side boring machines in a panel or furniture workshop',
      'Comfort reading cut lists, drawings and boring patterns',
      'Careful about tape thickness, glue setting and edge trimming',
      'Consistent, safety-conscious and able to keep pace with batch production',
    ],
    description: lexicalDoc([
      { p: 'Run our edge banding and side boring machines for daily trade batches. You will band PVC tape in 0.8 mm, 1 mm and 2 mm, drill 32 mm shelf-pin rows and hinge patterns, and check each part against the approved cut list before packing.' },
      {
        ul: [
          'Set up tape, glue and trimming settings for each batch',
          'Band and trim panel edges cleanly, checking for glue lines and chips',
          'Drill shelf-pin rows, hinge patterns and hardware holes from approved drawings',
          'Check machined parts, label packs and keep the work area tidy',
        ],
      },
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
    heroHeading: 'You design it. We machine it.',
    heroSubheading:
      'Gracewood Industry is a trade-only CNC job-work and panel-processing partner in Chettikulam, Nagercoil. Carpenters, kitchen and wardrobe studios, interior makers and fit-out contractors send cut lists or DXF/DWG files; we return machined, labelled panels.',
    content: lexicalDoc([
      { p: 'Gracewood Industry began with a practical gap in the trade: carpenters, modular kitchen studios and furniture makers needed reliable machine capacity without buying a cold press, nesting router, edge bander and side boring machine themselves. So we built a job-work shop around those four machines and kept it trade-only.' },
      { p: 'Today we process panels for trade partners across Nagercoil, Kanyakumari district, Tirunelveli and Thiruvananthapuram. You send the cut list or drawing; we run the machines and hand back flat, labelled components for your own assembly and finishing line.' },
      { h: 2, text: 'Our four core machine processes' },
      {
        ul: [
          'CNC cutting and nesting on an 8×4 sheet router, with 0.1 mm positioning accuracy and part labels matched to your cut list.',
          'Cold press lamination with PVA adhesive and even pressure, single face or balancing lamination.',
          'Edge banding in 0.8 mm, 1 mm and 2 mm PVC tape with EVA glue, plus ABS and PUR tapes on enquiry.',
          'Side boring for 32 mm system shelf rows, hinge patterns and hardware templates.',
          'Complete Panel Processing for batches that need all four processes, checked and packed in one sequence.',
          'Quality control and labelled packing against your approved cut list before pickup or delivery.',
        ],
      },
      { h: 2, text: 'Trade-only, by design' },
      { p: 'We do not design, prepare shop drawings, assemble, finish or polish, install, or sell finished furniture and interiors. That boundary is deliberate: you keep the client, the design and the finished job, and we stick to machining components to your approved cut list. We never approach your client or take your relationship.' },
      { h: 2, text: 'Customer-supplied or Gracewood-supplied material' },
      { p: 'Bring your own boards, laminate and edge tape for pure job work, or ask us to quote material separately. Customer-supplied material is used at customer risk after our incoming inspection. Both options are set out clearly on your quote, with GST extra and rates confirmed after cut-list review.' },
      { h: 2, text: 'Indicative rates and clear quotes' },
      { p: 'Our indicative rates start from ₹450 per 8×4 sheet for CNC cutting and nesting, ₹350 per sheet per face for cold press lamination, ₹35 per running metre for edge banding, ₹100 per panel for side boring, ₹1,250 per 8×4 sheet for the Complete Panel Kit and ₹1,100 per 8×4 sheet for Production Partner volume. Every rate is indicative, GST extra and confirmed after cut-list review.' },
      { h: 2, text: 'Where we work' },
      { p: 'Trade partners across Nagercoil, Kanyakumari district, Tirunelveli and Thiruvananthapuram send work to our factory. Pickup is at Nagercoil, or delivery/Porter can be arranged at actuals. Our hours are Monday to Saturday, 9 AM to 7 PM.' },
      { h: 2, text: 'Visit the factory' },
      { p: 'You are welcome to walk through our job-work factory at 26J, Rajjakamangalam Road, Chettikulam, Nagercoil, Tamil Nadu. See the cold press, nesting, edge banding and side boring machines and watch a first-piece check in person. Call +91 63740 43346 to check a suitable time.' },
    ]),
  },
  {
    title: 'Privacy Policy',
    slug: 'privacy-policy',
    eyebrow: 'Legal',
    heroHeading: 'Privacy Policy',
    heroSubheading: 'How Gracewood Industry collects, uses and protects the information you share with us for job-work enquiries.',
    content: lexicalDoc([
      { p: 'This policy explains what information Gracewood Industry (“we”, “us”) collects when you use this website or contact us for CNC job work, how we use it, and the choices you have. It is aligned with the Digital Personal Data Protection Act, 2023 (DPDP Act) of India.' },
      { h: 2, text: 'Information we collect' },
      {
        ul: [
          'Job-work enquiry details you submit: name, phone number, email, city, cut-list or drawing details, sheet counts, requirements and your message.',
          'Files you share for quoting or machining, such as cut lists, DXF/DWG/PDF drawings, photos and hardware notes.',
          'Technical data: pages visited, referring links, campaign parameters (UTM/gclid/fbclid) and a hashed version of your IP address used for spam prevention.',
          'Application data: CV and contact details you share when applying for a job.',
        ],
      },
      { h: 2, text: 'Cut-list files and drawings' },
      { p: 'Cut lists, drawings and design files you send are kept confidential and used only to review, quote and machine your job. They are accessible to our authorised production team and are not shared with your client or unrelated third parties. Files you supply remain your intellectual property; we keep them for reorders only as needed and delete them when you ask us to.' },
      { h: 2, text: 'How we use it' },
      {
        ul: [
          'To contact you about your job-work enquiry, review cut lists and sheet quantities, and prepare quotations.',
          'To send a one-time confirmation of your enquiry and, if you opt in, occasional job-work updates.',
          'To improve our website and understand which pages help trade visitors.',
        ],
      },
      { h: 2, text: 'Sharing and retention' },
      { p: 'We do not sell your personal data. Information is accessible only to our authorised team members and service providers (such as email or hosting providers) who help us operate this website. We retain enquiry records and job files only as long as needed to serve you and meet legal requirements.' },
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
    heroHeading: 'Job-Work Terms',
    heroSubheading: 'The terms that apply when you send a cut list, drawing or material to Gracewood Industry for CNC job work.',
    content: lexicalDoc([
      { p: 'By using this website or engaging Gracewood Industry for job work, you agree to the following terms. These terms cover machining services only; we do not design, assemble, finish, install or sell finished furniture or interiors.' },
      { h: 2, text: 'Indicative rates and quotes' },
      { p: 'Rates shown on this website, including package offers and the estimator, are indicative only and do not constitute a binding offer. Final pricing is confirmed in a written quotation after cut-list review, material selection and scope confirmation. GST, material supply, setup or minimum billing, rush slots, packing and delivery/Porter charges are extra unless stated otherwise. Written quotes are valid for the period stated on the quote.' },
      { h: 2, text: 'Cut-list approval and revisions' },
      { p: 'You are responsible for the accuracy of the cut list, drawings and boring notes you supply. We review files and flag missing allowances, but cutting starts only after you approve the cut list and quotation in writing. Revisions must be confirmed in writing before cutting; changes requested after cutting has started may need new material and are charged separately.' },
      { h: 2, text: 'Customer-supplied material' },
      { p: 'Customer-supplied boards, laminate and edge tape are used at customer risk. We inspect incoming material and will flag visible damage, warp or thickness mismatch, but we are not responsible for hidden defects, uneven thickness, laminate variation or wastage from shortages that originate with your material. Gracewood-supplied material is quoted separately and invoiced as an additional line.' },
      { h: 2, text: 'Tolerances and banding allowances' },
      { p: 'CNC positioning accuracy is 0.1 mm as a machine specification, not a guarantee of finished-part tolerance. Edge banding adds 0.8–2 mm per edge depending on tape, so cut versus finished sizes must be confirmed on the approved cut list. Natural variation in board, laminate and veneer, and minor tooling marks that fall within trade norms, are not treated as defects.' },
      { h: 2, text: 'Rework policy' },
      { p: 'If a machined part does not match the approved cut list, notify us promptly with the labelled part and photos, before assembling or finishing it. Verified machining errors are re-machined at our cost. We are not liable for defects caused by customer-supplied material, an incorrect approved cut list, storage or handling after pickup/delivery, or later assembly, finishing and installation by others.' },
      { h: 2, text: 'Payment and GST' },
      { p: 'Payment follows the schedule set out in your quotation, and GST is charged as applicable. Production begins after cut-list approval and receipt of any agreed advance. Goods remain the property of Gracewood Industry until fully paid. Production Partner customers may be invoiced monthly as agreed in writing.' },
      { h: 2, text: 'Intellectual property and confidentiality' },
      { p: 'Cut lists and drawings you supply remain your property and are kept confidential, used only to quote and machine your job. We do not contact your client or take over your customer relationship. Content on this website, including text and images, belongs to Gracewood Industry and may not be reproduced without permission.' },
      { h: 2, text: 'Pickup, delivery and risk' },
      { p: 'Finished components are collected at our Nagercoil factory or dispatched through a carrier/Porter arranged at actuals. Risk passes on handover at the factory or to the carrier. Please check labelled pack counts and visible condition at handover and report any transit issue promptly.' },
      { h: 2, text: 'Limits of scope' },
      { p: 'Our scope is machine work and labelled packing of flat components to your approved cut list. Design, shop drawings, assembly, finishing, polishing, installation and site work are not included.' },
      { h: 2, text: 'Contact' },
      { p: 'Questions about these terms? Write to info.gracewoodindustry@gmail.com or call +91 63740 43346.' },
    ]),
  },
  {
    title: 'Trade Partner Programme',
    slug: 'referrals',
    eyebrow: 'Trade Partner Programme',
    heroHeading: 'Build with Gracewood as a trade partner.',
    heroSubheading:
      'Carpenters, kitchen and wardrobe studios, interior makers, designers and builders can refer trade jobs or work alongside our job-work shop. We machine the panels; you keep the client and the design.',
    content: lexicalDoc([
      { p: 'Gracewood Industry works trade-only. Our Trade Partner Programme is for businesses that design, assemble, finish or install interiors and want a dependable CNC panel-processing partner behind them. You keep the client relationship; we run the machines.' },
      { h: 2, text: 'Who can join' },
      {
        ul: [
          'Carpenters and furniture makers who want batch cutting, pressing, banding and boring without buying machines.',
          'Modular kitchen and wardrobe studios (interior factories) running regular sheet batches.',
          'Interior designers and architects who need a confidential machining partner for their contractors.',
          'Fit-out contractors and builders coordinating multiple jobs or sites.',
        ],
      },
      { h: 2, text: 'How the programme works' },
      {
        ol: [
          'Introduce a trade contact or job to us with their consent, or ask about working together on your own batches.',
          'We review the cut list, send a written quote and machine the batch to the approved list.',
          'When the first job is confirmed and completed, we settle the agreed partner reward or terms in writing.',
          'For repeat work, we agree batch slots, material supply options and delivery arrangements.',
        ],
      },
      { h: 2, text: 'Working together' },
      {
        ul: [
          'Regular trade rates and Production Partner volume pricing for 100+ sheets a month.',
          'Material can be customer-supplied or quoted separately, whichever suits your studio.',
          'Pickup at Nagercoil or delivery/Porter at actuals across Kanyakumari, Tirunelveli and Thiruvananthapuram.',
          'Your cut lists, drawings and client details stay confidential; we never approach your client.',
        ],
      },
      { h: 2, text: 'Rewards and terms' },
      { p: 'Partner rewards and terms are confirmed in writing at the time of referral and depend on the size and scope of the batch. A referral should be a new trade enquiry introduced before their first quote with us, and rewards are processed after the first batch is completed and paid. Ask us for the current programme terms before making a referral.' },
      { h: 2, text: 'How to send a referral' },
      { p: 'WhatsApp or call +91 63740 43346, or email info.gracewoodindustry@gmail.com with your business name, the trade contact’s details (after checking they are happy to be contacted) and the kind of job they are planning. We will take it from there.' },
    ]),
  },
]

export const REDIRECTS = [
  { from: '/cnc_cutting.html', to: '/services/cnc-cutting', type: '301' },
  { from: '/panel_processing.html', to: '/services/panel-processing', type: '301' },
  { from: '/furniture_manufacturing.html', to: '/products', type: '301' },
  { from: '/assembly.html', to: '/products', type: '301' },
  { from: '/quality_control.html', to: '/services/quality-control', type: '301' },
  { from: '/index.html', to: '/', type: '301' },
]
