/**
 * Delivery / pickup coverage around our single Nagercoil factory.
 * These are service areas for pickup and delivery only - not branch offices.
 */
export type ServiceZone = {
  id: string
  number: string
  label: string
  state: string
  towns: string[]
}

export const SERVICE_ZONES: ServiceZone[] = [
  {
    id: 'nagercoil',
    number: '01',
    label: 'Nagercoil & Kanyakumari district',
    state: 'Tamil Nadu',
    towns: [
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
    ],
  },
  {
    id: 'tirunelveli',
    number: '02',
    label: 'Tirunelveli',
    state: 'Tamil Nadu',
    towns: ['Tirunelveli town', 'Palayamkottai', 'Nanguneri', 'Vallioor'],
  },
  {
    id: 'thiruvananthapuram',
    number: '03',
    label: 'Thiruvananthapuram (Kerala)',
    state: 'Kerala',
    towns: ['Thiruvananthapuram city', 'Neyyattinkara', 'Parassala', 'Kazhakkoottam'],
  },
]

export const COVERAGE_SUMMARY =
  'Nagercoil & Kanyakumari district, Tirunelveli, and Thiruvananthapuram (Kerala)'

export const MACHINE_TILES = [
  {
    title: 'Cold press lamination',
    image: '/cnc/cold-press.jpg',
    alt: 'Cold press lamination at the Gracewood Industry factory in Nagercoil',
    spec: 'PVA cold press for even, warp-free laminate bonding on 8×4 sheets.',
    href: '/services/cold-press-lamination',
  },
  {
    title: 'CNC nesting & cutting',
    image: '/cnc/nesting.jpg',
    alt: 'CNC nesting machine cutting panels at Gracewood Industry',
    spec: '0.1 mm positioning accuracy, with part labels printed from your cut list.',
    href: '/services/cnc-cutting',
  },
  {
    title: 'Edge banding',
    image: '/cnc/edge-banding.jpg',
    alt: 'Edge banding machine finishing panel edges at Gracewood Industry',
    spec: '0.8 / 1 mm PVC tape with EVA glue; 2 mm PVC, ABS and PUR on enquiry.',
    href: '/services/edge-banding',
  },
  {
    title: 'Side boring',
    image: '/cnc/side-boring.jpg',
    alt: 'Side boring machine drilling hinge and shelf rows at Gracewood Industry',
    spec: '32 mm shelf-pin rows and hinge patterns checked against your drawing.',
    href: '/services/side-boring',
  },
]

export const FACTORY_STATS = [
  { value: '0.1 mm', label: 'CNC positioning accuracy' },
  { value: '4', label: 'Core machine processes' },
  { value: '3–6', label: 'Working days for a standard batch*' },
  { value: '2–3', label: 'Working days for a trial / first article*' },
]
