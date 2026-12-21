import type { FaqItem } from '@/components/locations/NumberedFaq'
import { DEFAULT_PROCESS_STEPS, type ProcessStep } from '@/components/locations/ProcessStrip'
import { RATE_ITEMS, formatRate } from '@/lib/rates'
import type { Faq, Location, Service, Showroom } from '@/lib/types'

export function listJoin(items: string[]): string {
  if (!items.length) return ''
  if (items.length === 1) return items[0]
  if (items.length === 2) return `${items[0]} and ${items[1]}`
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

export function cityIntro(l: Location): string {
  const city = l.city
  const base = [l.intro, l.description]
    .map((s) => (s || '').trim())
    .filter(Boolean)
    .join(' ')
  const areas = (l.areasServed || []).filter(Boolean)
  const areasSentence = areas.length
    ? `Our Nagercoil job-work unit regularly machines batches for trade partners across ${listJoin(areas.slice(0, 6))}${
        areas.length > 6 ? ' and nearby towns' : ''
      }.`
    : ''
  const closing =
    l.isServiceArea === false
      ? `This is our Nagercoil factory and pickup point: bring your cut list or DXF to Chettikulam, or send it on WhatsApp for a free cut-list and nesting review with a written quote. Customer-supplied boards and Gracewood-supplied material are both options; pickup is at Nagercoil and delivery or Porter is quoted at actuals. We machine panels, band edges, drill holes and can also handle factory assembling and on-site installation at our listed rates; we never design or finish interiors.`
      : `Send your cut list, DXF or cutting list from ${city} and we will review nesting, confirm the processes and share an indicative quote before your batch enters the queue. Pickup is at our Nagercoil unit, or we arrange delivery or Porter at actuals. We are a trade-only job-work partner: we do not design or finish interiors, and factory assembling and on-site installation are available at listed rates.`
  return [base, areasSentence, closing].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim()
}

export function showroomIntro(showroom: Showroom, location?: Location | null): string {
  const base = [location?.intro, location?.description]
    .map((s) => (s || '').trim())
    .filter(Boolean)
    .join(' ')
  const areas = (location?.areasServed || []).filter(Boolean)
  const areasSentence = areas.length
    ? `Trade partners across ${listJoin(areas.slice(0, 6))}${areas.length > 6 ? ' and nearby towns' : ''} send cut lists here and collect machined panels from our Chettikulam unit.`
    : ''
  const visit = `Our factory and pickup point is at ${showroom.address}. Drop in during business hours to hand over boards and a cut list, discuss nesting and a written quote, check a first-article piece, or collect a finished batch. Watching cold press lamination, CNC nesting, edge banding and side boring run is the best way to see how your panels are machined.`
  return [base, areasSentence, visit].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim()
}

export function extraLandmark(showroom: Showroom): string | null {
  const landmark = showroom.landmark?.trim()
  if (!landmark) return null
  if (showroom.address.toLowerCase().includes(landmark.toLowerCase())) return null
  return landmark
}

function softLower(name: string) {
  if (name.length > 1 && /[A-Z]/.test(name[0]) && /[A-Z]/.test(name[1])) return name
  return name.charAt(0).toLowerCase() + name.slice(1)
}

export function awardHeading(l: Location): string {
  const city = l.city
  return l.isServiceArea === false
    ? 'A Trade-Only CNC Job-Work Unit in Nagercoil'
    : `A Trade-Only CNC Job-Work Partner for ${city}`
}

export function awardCopy(l: Location): string {
  const city = l.city
  return `Gracewood Industry runs a trade-only CNC panel-processing unit in Chettikulam, Nagercoil, machining components for trade partners across ${city}. Carpenters, kitchen and wardrobe studios, interior makers and fit-out contractors send their blueprints, cut lists, DXF/DWG files or Excel sheets; we run them through cold press lamination, CNC cutting and nesting, edge banding and side boring, then check and label every panel. We do not design, finish or sell finished interiors, so you keep your client and your margins; factory assembling and on-site installation are available at listed rates. Bring your own boards, laminate and edge tape, or ask us to quote material separately. Rates are indicative, GST extra and confirmed after cut-list review; pickup is at Nagercoil, with delivery or Porter arranged at actuals.`
}

export function editorialRowsFor(l: Location): {
  title: string
  body: string
  ctaLabel?: string
  ctaHref?: string
}[] {
  const city = l.city
  return [
    {
      title: `CNC Job Work for ${city} Carpenters, Studios & Furniture Makers`,
      body: `Gracewood is a trade-only job-work partner for carpenters, modular kitchen and wardrobe studios, interior makers and fit-out contractors in ${city}. Send your cut list, blueprint or DXF/DWG file and we return machined, labelled panels: nested and cut to 0.1 mm CNC positioning accuracy, cold press laminated, edge banded and side bored. You keep your design, your client and your fit-out work; we never approach your customer. Bring your own boards, laminate and edge tape, or ask us to quote material separately.`,
    },
    {
      title: 'From Cut List to Labelled Panels, Checked at Every Stage',
      body: `Every ${city} batch starts with a free cut-list and nesting review and a written quote, so sheet count, edge-tape allowances and boring patterns are agreed before cutting. Cold press lamination, CNC nesting, edge banding and side boring run in-house at Chettikulam, Nagercoil. We check the first piece against your approved cut list, label parts, pack by batch and hand over for pickup at Nagercoil; delivery and Porter are arranged at actuals. We do not offer design or finishing; factory assembling and on-site installation are available at our listed rates.`,
      ctaLabel: 'Send Your Cut List',
      ctaHref: '/contact#enquiry',
    },
  ]
}

export function processParagraphFor(l: Location): string {
  const areas = (l.areasServed || []).slice(0, 4).filter(Boolean)
  const city = l.city
  return `From our job-work unit in Chettikulam, Nagercoil, we machine panel batches for trade partners across ${city}${
    areas.length ? ` and nearby areas such as ${listJoin(areas)}` : ''
  }. Cold press lamination, CNC cutting, edge banding and side boring happen in-house under one roof, so nesting, tolerances and labelling stay consistent across every sheet in the batch. Send your cut list or DXF for a free nesting review and written quote.`
}

export function cityFaqs({
  location,
  dbFaqs = [],
  phone,
}: {
  location: Location
  dbFaqs?: Faq[]
  phone: string
}): FaqItem[] {
  const city = location.city
  const areas = (location.areasServed || []).filter(Boolean)
  const areaText = areas.length ? listJoin(areas.slice(0, 6)) : city
  const isCoastal =
    location.state === 'Kerala' ||
    /kanyakumari|thiruvananthapuram|nagercoil|colachel|padmanabhapuram/i.test(city)

  const priceList = RATE_ITEMS.map((item) => `${item.label}: ${formatRate(item)}`).join(', ')

  const generated: FaqItem[] = [
    {
      id: 'gen-city-services',
      question: `What CNC job-work services does Gracewood offer in ${city}?`,
      answer: `We machine panels for trade partners in ${city}: CNC cutting and machining, laminate finishes, edgeband lipping, drilling and assembly, plus factory assembling and on-site installation at listed rates. We are trade-only and do not design or finish interiors.`,
    },
    {
      id: 'gen-city-visit',
      question: `Do you offer site visits, measurements or design consultation in ${city}?`,
      answer: `We do not offer design consultation or site measurement. Send your cut list, DXF/DWG, PDF or Excel file on WhatsApp or email, and we reply with a nesting review and written quote. On-site installation is available at the listed rate, and pickup is at Nagercoil, or we arrange delivery or Porter across ${areaText} at actuals.`,
    },
    {
      id: 'gen-city-cost',
      question: `How much does CNC job work cost in ${city}?`,
      answer: `Our published rates are ${priceList}. All prices are indicative, GST extra and confirmed in a written quote after cut-list / site review. Material supply is available on request and quoted separately.`,
    },
    {
      id: 'gen-city-timeline',
      question: `How long does a ${city} job-work batch take?`,
      answer: `A trial or first article usually takes 2–3 working days, and a standard batch takes 3–6 working days after cut-list approval, subject to queue and scope. We do not promise same-day turnaround. Your written quote confirms the batch schedule before machining starts.`,
    },
    {
      id: 'gen-city-factory',
      question: 'Where are Gracewood panels machined?',
      answer: `Every batch is machined at our own factory and pickup point in Chettikulam, Nagercoil, on cold press, CNC nesting, edge banding and side boring machines. ${
        location.isServiceArea === false
          ? 'Visit our Nagercoil factory and pickup point during business hours to see the machines and collect a batch.'
          : `Trade partners from ${city} can visit the Nagercoil factory and pickup point during business hours, or arrange pickup and delivery or Porter at actuals.`
      }`,
    },
    {
      id: 'gen-city-warranty',
      question: `How are panels checked against the cut list for ${city} jobs?`,
      answer: `We run a first-piece check against your approved cut list, check dimensions and edge quality, and label every part before packing. Customer-supplied boards are machined at customer risk after our inspection on arrival. ${
        isCoastal
          ? 'For coastal and Kerala deliveries, moisture-resistant board grades are worth discussing with us before you send material. '
          : ''
      }Call or WhatsApp ${phone} for our rework policy and batch details.`,
    },
    {
      id: 'gen-city-areas',
      question: `Which areas near ${city} do you serve?`,
      answer: `${location.isServiceArea === false ? `Our factory and pickup point are in Chettikulam, Nagercoil, and we machine batches for trade partners across ${areaText}.` : `We machine job-work batches for trade partners across ${areaText}, with pickup at our Nagercoil factory. Delivery and Porter are quoted at actuals.`} Call or WhatsApp ${phone} to confirm coverage for your town.`,
    },
    {
      id: 'gen-city-install',
      question: `Do you design, assemble or install in ${city}?`,
      answer: `We do not offer design or finishing services. Factory assembling (₹150/Sq.ft) and on-site installation (₹450/Sq.ft) are available at our listed rates, and we never approach your client. Call or WhatsApp ${phone} to discuss your cut list.`,
    },
  ]

  const dbItems: FaqItem[] = dbFaqs.map((f) => ({
    id: `db-faq-${f.id}`,
    question: f.question,
    answer: f.answer,
  }))

  const seen = new Set<string>()
  return [...dbItems, ...generated].filter((item) => {
    const key = item.question.toLowerCase().replace(/[^a-z0-9]/g, '')
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export function serviceIntro(service: Service, location: Location): string {
  const city = location.city
  const areas = (location.areasServed || []).filter(Boolean)
  const desc = [service.tagline, service.description]
    .map((s) => (s || '').trim())
    .filter(Boolean)
    .join(' ')
  const local = `For trade partners in ${city}, we run ${softLower(service.name)} batches from our Chettikulam, Nagercoil job-work unit${
    areas.length ? `, serving ${listJoin(areas.slice(0, 5))} and nearby areas` : ''
  }. Send your cut list, DXF/DWG, PDF or Excel file; we check the drawings, confirm scope and quote, then machine, first-piece check, label and pack. Pickup is at Nagercoil; delivery and Porter are arranged at actuals. We do not design or finish interiors; factory assembling and on-site installation are available at listed rates.`
  return [desc, local].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim()
}

export function serviceSplitCopy(service: Service, location: Location): string {
  const city = location.city
  return `${
    service.description || service.tagline
  } Send your cut list or drawings for a ${city} batch and we confirm processes, sheet count and finish or workflow in writing before machining at our Nagercoil unit. Customer-supplied boards or Gracewood-supplied material are both options; pickup is at Nagercoil, and delivery and Porter are arranged at actuals.`
}

export function serviceFaqs({
  service,
  location,
  dbFaqs = [],
  phone,
}: {
  service: Service
  location: Location
  dbFaqs?: Faq[]
  phone: string
}): FaqItem[] {
  const city = location.city
  const areas = (location.areasServed || []).filter(Boolean)
  const areaText = areas.length ? listJoin(areas.slice(0, 5)) : city
  const features = (service.features || []).filter(Boolean)
  const lower = softLower(service.name)
  const generated: FaqItem[] = [
    {
      id: 'gen-service-what',
      question: `What is ${service.name}?`,
      answer: `${[service.tagline, service.description].map((s) => (s || '').trim()).filter(Boolean).join(' ')}`.trim(),
    },
    {
      id: 'gen-service-city',
      question: `Do you offer ${service.name} in ${city}?`,
      answer: `Yes. Gracewood Industry provides ${lower} for trade partners across ${city} and nearby areas such as ${areaText}. The work runs from our own job-work unit in Chettikulam, Nagercoil, so you deal directly with the team that machines your panels.`,
    },
    {
      id: 'gen-service-included',
      question: `What is included in your ${service.name} service?`,
      answer: features.length
        ? `Our ${service.name} service covers ${listJoin(features)}. The exact scope is confirmed in writing before work begins.`
        : `Our ${service.name} service covers cut-list and drawing check, nesting review, in-house machining, first-piece check against the approved cut list, part labelling and packing. Pickup is at Nagercoil; delivery and Porter are arranged at actuals; the exact scope is confirmed in writing before work begins.`,
    },
    {
      id: 'gen-service-cost',
      question: `How much does ${service.name} cost in ${city}?`,
      answer: `Rates are listed separately on our price list and are indicative, GST extra and confirmed after cut-list / site review. ${service.name} is quoted per item (laminate finishes, cutting, edgeband lipping, drilling, factory assembling or on-site installation as applicable), with customer-supplied boards or material supply quoted separately. Send your cut list for a written quote.`,
    },
    {
      id: 'gen-service-time',
      question: `How long does ${service.name} take?`,
      answer: `A trial or first article usually takes 2–3 working days, and a standard batch takes 3–6 working days after cut-list approval, subject to queue and scope. We do not promise same-day turnaround. Your written quote confirms the schedule before machining starts.`,
    },
    {
      id: 'gen-service-warranty',
      question: `How do you check quality for ${service.name}?`,
      answer: `We run a first-piece check against your approved cut list, check dimensions and edge quality, and label parts before packing. Customer-supplied boards are machined at customer risk after inspection on arrival. Call or WhatsApp ${phone} for our rework policy and batch details.`,
    },
  ]
  const dbItems: FaqItem[] = dbFaqs.map((f) => ({ id: `db-faq-${f.id}`, question: f.question, answer: f.answer }))
  const seen = new Set<string>()
  return [...generated, ...dbItems].filter((item) => {
    const key = item.question.toLowerCase().replace(/[^a-z0-9]/g, '')
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export function serviceProcessSteps(serviceSlug: string): ProcessStep[] {
  if (serviceSlug === 'cnc-cutting') {
    return [
      { title: 'Send Cut List & DXF File Check', icon: 'draw' },
      { title: 'Nesting Layout & Written Quote', icon: 'draw' },
      { title: 'CNC Cutting & Nesting', icon: 'factory' },
      { title: 'First-Piece Check & Labelling', icon: 'handover' },
      { title: 'Pickup or Delivery / Porter', icon: 'delivery' },
    ]
  }
  if (serviceSlug === 'cold-press-lamination') {
    return [
      { title: 'Cut List & Face Details Review', icon: 'draw' },
      { title: 'Laminate, Glue & Quote Check', icon: 'draw' },
      { title: 'Cold Press Lamination', icon: 'factory' },
      { title: 'First-Piece Check & Stacking', icon: 'handover' },
      { title: 'Pickup or Delivery / Porter', icon: 'delivery' },
    ]
  }
  if (serviceSlug === 'edge-banding') {
    return [
      { title: 'Cut List & Edge Tape Review', icon: 'draw' },
      { title: 'Banding Allowance & Quote', icon: 'draw' },
      { title: 'Edge Banding 0.8 / 1 / 2 mm', icon: 'factory' },
      { title: 'Trim, Check & Stack', icon: 'handover' },
      { title: 'Pickup or Delivery / Porter', icon: 'delivery' },
    ]
  }
  if (serviceSlug === 'side-boring') {
    return [
      { title: 'Drilling Drawing & File Check', icon: 'draw' },
      { title: 'Boring Pattern Confirmation', icon: 'draw' },
      { title: 'Side Boring to 32 mm / Hinge Pattern', icon: 'factory' },
      { title: 'First-Piece Check & Labelling', icon: 'handover' },
      { title: 'Pickup or Delivery / Porter', icon: 'delivery' },
    ]
  }
  if (serviceSlug === 'panel-processing') {
    return [
      { title: 'Send Cut List & Job Details', icon: 'draw' },
      { title: 'File Check, Nesting & Written Quote', icon: 'draw' },
      { title: 'Press, Nest, Band & Bore', icon: 'factory' },
      { title: 'First-Piece Check & Labelled Pack', icon: 'handover' },
      { title: 'Pickup at Nagercoil or Delivery', icon: 'delivery' },
    ]
  }
  if (serviceSlug === 'quality-control') {
    return [
      { title: 'Approved Cut List Handover', icon: 'draw' },
      { title: 'Dimension & Edge Quality Check', icon: 'draw' },
      { title: 'Part Labelling & Bundle Sorting', icon: 'factory' },
      { title: 'Pack with Batch Sheet', icon: 'handover' },
      { title: 'Pickup or Delivery / Porter', icon: 'delivery' },
    ]
  }
  return DEFAULT_PROCESS_STEPS
}

export function showroomFaqs(showroom: Showroom, _location?: Location | null): FaqItem[] {
  const landmarkText = extraLandmark(showroom)
  return [
    {
      id: 'showroom-faq-1',
      question: 'Where is the Gracewood factory and pickup point?',
      answer: `We are at ${showroom.address}${landmarkText ? ` (${landmarkText})` : ''}. Open the map on this page or search “${showroom.name}” in Google Maps for turn-by-turn directions.`,
    },
    {
      id: 'showroom-faq-2',
      question: 'What can I do at the Nagercoil unit?',
      answer: `You can hand over boards and a cut list, review nesting and a written quote with our team, watch cold press lamination, CNC nesting, edge banding and side boring run, check a first-article piece and collect a finished batch. We do not offer design services or finished furniture; we machine panels and offer factory assembling and on-site installation at listed rates.`,
    },
    {
      id: 'showroom-faq-3',
      question: 'Do I need an appointment to visit?',
      answer: `Walk-ins are welcome during business hours${showroom.hours ? ` (${showroom.hours.replace(/\n/g, ' · ')})` : ''}. If you would like a guided look at the machines or a first-article check ready for your batch, request a slot using the form on this page, call us or message us on WhatsApp and we will confirm a time.`,
    },
    {
      id: 'showroom-faq-4',
      question: 'Can I drop off boards or collect panels here?',
      answer: `Yes. Pickup is at our Nagercoil factory and pickup point, and you can bring boards or collect a finished batch during business hours. Bring your cut list or batch reference and a vehicle sized for your sheets; we can also arrange delivery or Porter at actuals.`,
    },
    {
      id: 'showroom-faq-5',
      question: 'Which areas do you serve from Nagercoil?',
      answer: `Our Nagercoil factory machines batches for trade partners across Nagercoil, Kanyakumari district, Tirunelveli and Thiruvananthapuram (Kerala). Pickup is at Chettikulam, Nagercoil, or delivery and Porter are arranged at actuals; these are service areas, not branch offices, and the same trade rates apply everywhere.`,
    },
  ]
}

/** Hub FAQ for the single Nagercoil factory, pickup point and service areas. */
export function branchFaqs({
  showroom,
  phone,
  dbFaqs = [],
}: {
  showroom: Showroom
  phone: string
  dbFaqs?: Faq[]
}): FaqItem[] {
  const landmarkText = extraLandmark(showroom)
  const hours = (showroom.hours || '').replace(/\n/g, ' · ')
  const curated: FaqItem[] = [
    {
      id: 'branch-faq-1',
      question: 'Is Gracewood a furniture showroom or a factory?',
      answer: `Neither a retail showroom nor a design studio: Gracewood is a trade-only CNC job-work factory and pickup point at ${showroom.address}${landmarkText ? ` (${landmarkText})` : ''}. We machine panels from your cut list or DXF and also offer factory assembling and on-site installation at listed rates; we do not design or finish interiors.`,
    },
    {
      id: 'branch-faq-2',
      question: 'Do you have branches elsewhere?',
      answer: `No. Chettikulam, Nagercoil is our only factory and pickup point. Kanyakumari district, Tirunelveli and Thiruvananthapuram are pickup and delivery service areas. Every batch is machined at Chettikulam, collected there, or sent by delivery/Porter at actuals.`,
    },
    {
      id: 'branch-faq-3',
      question: 'Where do I collect finished panels?',
      answer: `Collect machined, labelled and bundle-packed panels from our pickup counter at ${showroom.address}${hours ? ` during ${hours}` : ''}. Bring your cut list or batch reference and a vehicle sized for 8×4 sheets; call ahead for large batches so we have them packed and ready.`,
    },
    {
      id: 'branch-faq-4',
      question: 'Do you deliver to my town, and how is it charged?',
      answer: `Pickup is always at Chettikulam, Nagercoil. If you are in Nagercoil or Kanyakumari district, Tirunelveli or Thiruvananthapuram (Kerala), we can arrange delivery or a Porter at actuals. The delivery charge is separate from machine-work rates and confirmed with your written quote; GST is extra.`,
    },
    {
      id: 'branch-faq-5',
      question: 'Can I bring my own boards, laminate and edge tape?',
      answer: `Yes. Bring your own boards, laminate and edge tape and we charge for machine work only; material supply can also be quoted separately. Board grade, thickness and condition are checked at intake, and customer-supplied boards are machined at customer risk after inspection.`,
    },
    {
      id: 'branch-faq-6',
      question: 'Can I visit the factory or watch the machines?',
      answer: `Yes. Walk-ins are welcome for board drop-off and pickup during business hours${hours ? ` (${hours})` : ''}. For a guided floor walk or a first-article check, request a visit slot on our factory page, call ${phone} or message us on WhatsApp and we will confirm a time.`,
    },
    {
      id: 'branch-faq-7',
      question: 'What is the turnaround for a batch?',
      answer:
        'A trial or first article usually takes 2–3 working days, and a standard batch takes 3–6 working days after cut-list approval, subject to queue and scope. We do not promise same-day turnaround; your written quote confirms the schedule before machining starts.',
    },
    {
      id: 'branch-faq-8',
      question: 'Do you design, assemble or install furniture?',
      answer:
        'We do not offer design or finishing services. Factory assembling (₹150/Sq.ft) and on-site installation (₹450/Sq.ft) are available at our listed rates. We never approach your client, and you keep the design and the client relationship.',
    },
  ]
  const dbItems: FaqItem[] = dbFaqs.map((f) => ({
    id: `db-branch-faq-${f.id}`,
    question: f.question,
    answer: f.answer,
  }))
  const seen = new Set<string>()
  return [...dbItems, ...curated].filter((item) => {
    const key = item.question.toLowerCase().replace(/[^a-z0-9]/g, '')
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}
