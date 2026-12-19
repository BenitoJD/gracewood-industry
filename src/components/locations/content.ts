import type { FaqItem } from '@/components/locations/NumberedFaq'
import { DEFAULT_PROCESS_STEPS, type ProcessStep } from '@/components/locations/ProcessStrip'
import { formatLakh } from '@/lib/format'
import type { Faq, Location, PackageDoc, Service, Showroom } from '@/lib/types'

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
    ? `Our ${city} team regularly takes up projects across ${listJoin(areas.slice(0, 6))}${
        areas.length > 6 ? ' and nearby towns' : ''
      }.`
    : ''
  const closing =
    l.isServiceArea === false
      ? `Every project is planned around your rooms and daily routine, with clear drawings, 3D views and a written quote before production starts, and a dedicated team for installation and after-sales support. Book a free consultation and site measurement at your home to get started.`
      : `From the first measurement visit to final handover, one team manages your ${city} project: custom modular kitchens, wardrobes, TV units, pooja units and complete home interiors designed for your space, manufactured at our own factory in Nagercoil and installed by our own crew. Book a free consultation and site measurement at your home, and receive 3D layouts and an itemised quote before you commit.`
  return [base, areasSentence, closing].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim()
}

export function showroomIntro(showroom: Showroom, location?: Location | null): string {
  const city = location?.city || 'Nagercoil'
  const base = [location?.intro, location?.description]
    .map((s) => (s || '').trim())
    .filter(Boolean)
    .join(' ')
  const areas = (location?.areasServed || []).filter(Boolean)
  const areasSentence = areas.length
    ? `Homes from across ${listJoin(areas.slice(0, 6))}${areas.length > 6 ? ' and nearby towns' : ''} are designed, manufactured and installed by the same team.`
    : ''
  const visit = `Our factory and experience centre is at ${showroom.address}. Walk in during business hours to touch materials, compare hardware and finishes, see full-scale samples and watch furniture being cut on our own CNC machines before you approve your design.`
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
    ? `A Factory-Direct Interior Design Company in ${city}`
    : `A Trusted Factory-Direct Interior Team for ${city} Homes`
}

export function awardCopy(l: Location): string {
  const city = l.city
  return `Gracewood Industry designs, manufactures and installs home interiors for ${city} families from our own factory in Chettikulam, Nagercoil. Instead of outsourcing carpentry to scattered workshops, our designers, CNC routers, edge-banding line and installation crew work under one roof. We specify 710-grade Gurjan plywood for interior woodwork and BWP-grade plywood in moisture-prone areas such as kitchens and wash units, pair it with branded soft-close hardware, and back the woodwork with a 10-year warranty against manufacturing defects. Every project begins with a free consultation, site measurement, 3D layouts and an itemised written quote, so you know exactly what you are paying for before production starts.`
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
      title: 'Complete Interior Design Solutions by Just One Company',
      body: `At Gracewood, we believe good interiors should be beautiful, practical and honest. From modular kitchens and fitted wardrobes to TV units, pooja units and dining furniture, every piece is designed for your home in ${city}, cut and finished at our own factory, and installed by our own team. You get one point of contact from the first measurement visit to the final handover, with clear drawings, itemised quotes and no dealer margins.`,
    },
    {
      title: 'Courteous and Reliable, From First Visit to Handover',
      body: `We know interiors are a big decision for any ${city} family. That is why we start with a free consultation and site measurement, share 3D layouts and an itemised quote before you commit, and keep you updated while your furniture is produced at our Nagercoil factory. Our installation crew works cleanly and on schedule, and our team stays available after handover for adjustments, hardware support and warranty service.`,
      ctaLabel: 'Talk to Our Designer',
      ctaHref: '/contact#enquiry',
    },
  ]
}

export function processParagraphFor(l: Location): string {
  const areas = (l.areasServed || []).slice(0, 4).filter(Boolean)
  const city = l.city
  return `From our factory in Chettikulam, Nagercoil, we plan, manufacture and install interiors for homes across ${city}${
    areas.length ? ` and nearby areas such as ${listJoin(areas)}` : ''
  }. Because design, CNC cutting, edge banding, finishing and installation all happen in-house, your project stays on schedule and every module is made to fit your rooms the first time.`
}

export function cityFaqs({
  location,
  dbFaqs = [],
  packages = [],
  phone,
}: {
  location: Location
  dbFaqs?: Faq[]
  packages?: PackageDoc[]
  phone: string
}): FaqItem[] {
  const city = location.city
  const areas = (location.areasServed || []).filter(Boolean)
  const areaText = areas.length ? listJoin(areas.slice(0, 6)) : city
  const isCoastal =
    location.state === 'Kerala' ||
    /kanyakumari|thiruvananthapuram|nagercoil|colachel|padmanabhapuram/i.test(city)

  const priceList = packages
    .slice(0, 3)
    .map((p) => `${p.title} from ${formatLakh(p.offerPrice)}${p.bhk ? ` (${p.bhk})` : ''}`)
    .join(', ')

  const generated: FaqItem[] = [
    {
      id: 'gen-city-services',
      question: `What interior design services does Gracewood offer in ${city}?`,
      answer: `We handle modular kitchens, fitted wardrobes, TV display units, pooja units, beds, dressing units, dining furniture, wall panelling and complete home interior packages in ${city}. Every piece is designed for your layout and manufactured at our own factory in Chettikulam, Nagercoil.`,
    },
    {
      id: 'gen-city-visit',
      question: `Do you provide free site measurement and 3D designs in ${city}?`,
      answer: `Yes. Book a free consultation and we will visit your home in ${city} to measure the space and understand how your family uses it. We cover ${areaText}, and share 3D layouts and an itemised quote before you commit, with no obligation.`,
    },
    {
      id: 'gen-city-cost',
      question: `How much do home interiors cost in ${city}?`,
      answer: `${
        priceList
          ? `Our factory-direct packages start at ${priceList}. `
          : 'Our factory-direct packages give you a clear starting price for 2BHK and 3BHK homes. '
      }Your final quote follows a free site measurement and scope confirmation. Listed prices exclude GST, electrical points and site-specific civil work.`,
    },
    {
      id: 'gen-city-timeline',
      question: `How long does a ${city} interior project take?`,
      answer: `Typical 2BHK projects are produced in about 7–10 days at our factory and installed in 3–5 days. A full 3BHK package usually completes in around 40–45 working days from design approval, depending on scope and site readiness. Your consultant confirms an exact schedule before production begins.`,
    },
    {
      id: 'gen-city-factory',
      question: 'Where are Gracewood interiors manufactured?',
      answer: `Every Gracewood order is made at our own factory in Chettikulam, Nagercoil, using CNC cutting, calibrated panel processing, edge banding and multi-boring machines, then fitted by our own installation crew. ${location.isServiceArea === false ? 'Visit our experience centre to see materials, hardware and live production.' : `You can visit our Nagercoil experience centre to see materials, finishes and live production; site visits in ${city} are by appointment.`}`,
    },
    {
      id: 'gen-city-warranty',
      question: `What materials and warranty do you offer for ${city} homes?`,
      answer: `We use 710-grade Gurjan plywood for interior woodwork and BWP-grade plywood in moisture-prone areas such as kitchens and wash units, finished with quality laminates and branded soft-close hardware. ${
        isCoastal
          ? 'For coastal and Kerala homes, moisture-resistant materials are especially useful through humid and monsoon months. '
          : ''
      }Woodwork carries a 10-year warranty against manufacturing defects, branded hardware carries the manufacturer’s warranty, and our team offers lifetime service support. Call or WhatsApp ${phone} for details.`,
    },
    {
      id: 'gen-city-areas',
      question: `Which areas near ${city} do you serve?`,
      answer: `${location.isServiceArea === false ? `Our factory and experience centre are in Chettikulam, Nagercoil, and we welcome homeowners from ${city} and across ${areaText}.` : `We serve homes across ${areaText} with site visits by appointment, backed by our own factory and installation team in Nagercoil.`} Call or WhatsApp ${phone} to confirm coverage for your street or apartment.`,
    },
    {
      id: 'gen-city-install',
      question: `Do you handle installation and after-sales support in ${city}?`,
      answer: `Yes. Delivery, assembly and installation are handled by our own in-house crew, not third-party contractors. After handover, our team stays available for adjustments, hardware support and warranty service for ${city} homes; call or WhatsApp ${phone}.`,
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
  const local = `Our ${city} team handles ${softLower(service.name)} from the first measurement visit to final handover${
    areas.length ? `, covering ${listJoin(areas.slice(0, 5))}` : ''
  }. Because design, production and installation are handled in-house at our own factory in Chettikulam, Nagercoil, you get factory-direct pricing, tight tolerances and one accountable team. Book a free consultation and site measurement at your home, and receive a clear written scope and itemised quote before you commit.`
  return [desc, local].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim()
}

export function serviceSplitCopy(service: Service, location: Location): string {
  const city = location.city
  return `${
    service.description || service.tagline
  } Every ${softLower(service.name)} job for a ${city} home is planned around your rooms, your storage needs and your budget. We confirm materials, finishes and timelines in writing, manufacture the components at our Nagercoil factory and install them with our own trained crew.`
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
      answer: `Yes. Gracewood Industry provides ${lower} for homes and projects across ${city} and nearby areas such as ${areaText}. Because the work is handled from our own factory in Chettikulam, Nagercoil, you work directly with the team that designs, manufactures and installs it.`,
    },
    {
      id: 'gen-service-included',
      question: `What is included in your ${service.name} service?`,
      answer: features.length
        ? `Our ${service.name} service covers ${listJoin(features)}. The exact scope is confirmed in writing before work begins.`
        : `Our ${service.name} service covers design coordination, factory production, quality checks, delivery and installation by our own trained team. The exact scope is confirmed in writing before work begins.`,
    },
    {
      id: 'gen-service-cost',
      question: `How much does ${service.name} cost in ${city}?`,
      answer: `Every ${service.name} job is quoted after a free site measurement and scope review, so pricing reflects your exact layout, materials and finish. You receive an itemised written quote with no hidden charges and factory-direct rates from our Nagercoil factory.`,
    },
    {
      id: 'gen-service-time',
      question: `How long does ${service.name} take?`,
      answer: `Timelines depend on scope and site readiness. As a guide, typical 2BHK factory production takes about 7–10 days with 3–5 days for installation, and a full 3BHK package usually completes in around 40–45 working days from design approval. Your ${city} consultant confirms a schedule before production begins.`,
    },
    {
      id: 'gen-service-warranty',
      question: `Do you provide warranty and support for ${service.name}?`,
      answer: `Yes. Woodwork carries a 10-year warranty against manufacturing defects, and branded hardware carries the manufacturer’s warranty. We also offer lifetime service support: call or WhatsApp ${phone} for adjustments, servicing or spare fittings.`,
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
      { title: 'Design & CAD File Review', icon: 'draw' },
      { title: 'Panel Nesting & Optimisation', icon: 'factory' },
      { title: 'CNC Cutting at 0.1 mm Accuracy', icon: 'factory' },
      { title: 'Edge Banding & Quality Check', icon: 'factory' },
      { title: 'Delivery & On-Site Fitting', icon: 'delivery' },
    ]
  }
  if (serviceSlug === 'panel-processing') {
    return [
      { title: 'Design & Cutting List', icon: 'draw' },
      { title: 'Cold Press Lamination', icon: 'factory' },
      { title: 'Nesting & Sizing', icon: 'factory' },
      { title: 'Edge Banding & Boring', icon: 'factory' },
      { title: 'Dispatch & Assembly', icon: 'delivery' },
    ]
  }
  if (serviceSlug === 'kitchen-wardrobes') {
    return [
      { title: 'Consultation & Site Measurement', icon: 'consult' },
      { title: '3D Design & Approval', icon: 'draw' },
      { title: 'Factory Production', icon: 'factory' },
      { title: 'Delivery & Installation', icon: 'delivery' },
      { title: 'Handover & Service', icon: 'handover' },
    ]
  }
  return DEFAULT_PROCESS_STEPS
}

export function showroomFaqs(showroom: Showroom, location?: Location | null): FaqItem[] {
  const city = location?.city || 'Nagercoil'
  const landmarkText = extraLandmark(showroom)
  return [
    {
      id: 'showroom-faq-1',
      question: 'Where is the Gracewood factory and experience centre?',
      answer: `We are at ${showroom.address}${landmarkText ? ` (${landmarkText})` : ''}. Open the map on this page or search “${showroom.name}” in Google Maps for turn-by-turn directions.`,
    },
    {
      id: 'showroom-faq-2',
      question: 'What can I see when I visit?',
      answer: `You can touch materials, compare hardware and finishes, see full-scale samples and watch furniture being cut on our own CNC machines. Our designers are available to walk you through layouts, package options and itemised pricing for your home.`,
    },
    {
      id: 'showroom-faq-3',
      question: 'Do I need an appointment to visit?',
      answer: `Walk-ins are welcome during business hours${showroom.hours ? ` (${showroom.hours.replace(/\n/g, ' · ')})` : ''}. If you would like a dedicated guided walkthrough with samples ready for your rooms, request a slot using the form on this page, call us or message us on WhatsApp and we will confirm a time.`,
    },
    {
      id: 'showroom-faq-4',
      question: 'Can I visit before finalising my interiors?',
      answer: `Absolutely. A visit is a good way to see how your furniture will actually be made before you commit. Bring your floor plan or measurements if you have them; we can discuss layouts, package inclusions, materials and an indicative budget, with no obligation. Visit our ${city} location page for local coverage details.`,
    },
    {
      id: 'showroom-faq-5',
      question: 'Which areas do you serve from the Nagercoil showroom?',
      answer: `Our factory and experience centre serves Nagercoil and nearby towns, and our team takes up complete home interior projects across Kanyakumari district, Tirunelveli and Thiruvananthapuram. Site visits in service areas are by appointment, so your home gets the same factory-direct pricing and installation team.`,
    },
  ]
}
