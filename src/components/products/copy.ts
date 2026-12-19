import type { Product, ProductCategory } from '@/lib/types'

/* ------------------------------------------------------------------ */
/* Hub editorial copy                                                  */
/* ------------------------------------------------------------------ */

export const HUB_H1 = 'Custom-Made Home Interiors'

export const HUB_BANNER = {
  strong: 'Made-to-Measure Interiors',
  light: 'Built for the Way You Live',
}

export const HUB_INTRO =
  'Made-to-measure interiors are the simplest way to make a home feel truly yours. At Gracewood Industry we design, engineer and build furniture around your rooms, your routines and your budget. From modular kitchens and wardrobes to TV walls, partitions, pooja units and dining furniture, every piece is planned with our in-house designers, cut on our own CNC machines in Nagercoil and finished by hand. Choose your plywood, laminates, veneers, PU colours and hardware; we handle site measurement, production, delivery and installation with our own team. Visit our experience centre or send us your floor plan to get started.'

export const HUB_ROW1 = {
  heading: 'Why Choose Custom-Made Interiors?',
  bullets: [
    'Planned around your walls, ceiling height and daily storage, not standard sizes.',
    '710-grade plywood, BWP marine ply, laminates, veneers and PU paint to choose.',
    'Cut and edged on our own CNC machines in Nagercoil for a precise, lasting fit.',
    'Soft-close hinges, telescopic channels and branded hardware for your budget.',
    'Designers plan layouts, lighting and outlets with you before production starts.',
    'Factory-direct pricing with no franchise markups or middlemen in between.',
    'Delivered and installed by our own team across Kanyakumari and Tirunelveli.',
    '10-year warranty on woodwork, backed by responsive local after-sales support.',
    'Free site measurement and a written, itemised quote so you can plan ahead.',
  ],
  cta: 'Get 100% Customized Interiors',
}

export const HUB_ROW2 = {
  heading: 'Give a Personalized Touch to Your Dream Home',
  paragraph:
    'From the first site visit to the final installation, our designers stay with you at every step. Tell us how you cook, where you work from home, how much storage your family really needs and the colours you love; we turn those everyday details into interiors that feel made for you. Every design can be resized, restyled and re-finished, whether you are starting with a single room or furnishing a whole home. Our factory-direct process keeps quality and pricing transparent, and our own installation team makes sure every door, drawer and light works exactly as planned. Share your floor plan and we will suggest room-by-room ideas with indicative prices, free.',
  cta: 'Reach Our Expert Designer',
}

/* ------------------------------------------------------------------ */
/* Room banners + intros                                               */
/* ------------------------------------------------------------------ */

export const ROOM_CAPTIONS: Record<string, { strong: string; light: string }> = {
  kitchen: { strong: 'Customized Modular Kitchen', light: 'Built for Your Dream Home' },
  bedroom: { strong: 'Customized Bedroom', light: 'For Your Dream Home' },
  'living-room': { strong: 'Customized Living Room', light: 'Your Modern Life Deserves' },
  'dining-room': { strong: 'Customized Dining Room', light: 'For Your Modern Lifestyle' },
  'kids-room': { strong: 'Customized Kids Room', light: 'Safe Spaces to Grow and Play' },
  'decorative-units': { strong: 'Customized Decorative Units', light: 'Every Modern Home Deserves' },
}

export function roomBannerCaption(room: ProductCategory) {
  return (
    ROOM_CAPTIONS[room.slug || ''] || {
      strong: `Customized ${room.name || 'Interiors'}`,
      light: 'Made for Your Home',
    }
  )
}

export const ROOM_FALLBACK: Record<string, string> = {
  kitchen:
    'Kitchens are the busiest rooms in most Indian homes, so we plan them around how you actually cook. Our designers map your counter space, chimney and hob position, sink placement, appliance heights and day-to-day storage before recommending a layout: L-shape, U-shape, parallel, straight or island. Every module is built from moisture-resistant plywood with edge-banded shutters, soft-close hardware and easy-clean countertop edges. Pick laminates, acrylic, veneer or PU finishes, add tall units, corner carousels, cutlery trays and bottle pull-outs, and let our factory in Nagercoil handle the rest, from site measurement to installation and a 10-year woodwork warranty.',
  bedroom:
    'A bedroom should feel calm, uncluttered and easy to live in. We plan full-height wardrobes, sliding or hinged shutters, loft storage, dressers, bedside units and storage beds so every inch earns its place. Our designers help you decide internal sections for sarees, shirts and luggage, choose mirror and profile-light details, and pick finishes that suit the light in your room. Every piece is cut and finished at our own Nagercoil factory using quality plywood and soft-close hardware, then installed by our own team with a 10-year warranty on woodwork.',
  'living-room':
    'The living room sets the tone for the whole home, so our designs balance open space with practical storage. We build TV display units, living-dining partitions, pooja units, shoe racks, centre tables and sofas to fit your exact wall lengths and ceiling heights. Our designers help you plan viewing height, cable and socket points, display shelves and seating flow, then match laminates, veneers, fluted panels and profile lighting to your palette. Everything is manufactured at our Nagercoil factory and installed by our own team with a 10-year woodwork warranty.',
  'dining-room':
    'The dining area is where families linger, so we make it warm, generous and hard-working. Choose six or eight-seater tables, crockery display units, wash counters, bar counters and dining chairs that fit your room and your routines. Our designers help you plan seating clearance, serving space, storage for dinnerware and the right height for your chairs and lighting. Tables are built with sturdy CNC-cut joints and durable tops, while crockery units combine display shelves with closed storage. Made at our Nagercoil factory, delivered and installed by our own team with a 10-year warranty on woodwork.',
  'kids-room':
    'Children’s rooms need to be safe, durable and ready to change as they grow. We design kid-height wardrobes, study tables with storage, trundle and single beds, shelves and play-friendly units using rounded edges, child-safe finishes and soft-close hardware. Our designers help you choose study lighting, board space, toy storage and growth-friendly layouts that work from primary school through college. Built at our Nagercoil factory with quality plywood and easy-clean laminates, every piece is delivered and installed by our own team with a 10-year woodwork warranty.',
  'decorative-units':
    'Decorative units are the details that make a house feel finished. We craft vanity units, fluted and grooved wall panelling, bookshelves, feature consoles and display niches that add character without clutter. Our designers match colours, textures, profile lighting and mirror placements to the rest of your interiors, and plan moisture-resistant materials for wash areas and durable finishes for high-touch surfaces. Every unit is produced at our own Nagercoil factory with our CNC machines and installed by our own team, backed by a 10-year warranty on woodwork.',
}

export function roomIntro(room: ProductCategory): string {
  const base = (room.description || '').trim()
  const fallback = ROOM_FALLBACK[room.slug || ''] || ''
  if (base.length >= 480) return base
  if (!base) return fallback || room.tagline || ''
  return fallback ? `${base.replace(/\s+$/, '')} ${fallback}` : base
}

/* ------------------------------------------------------------------ */
/* Type / subcategory intros                                           */
/* ------------------------------------------------------------------ */

export const TYPE_COPY: Record<string, string> = {
  'l-shape-kitchen':
    'An L-shape kitchen makes the most of a corner by running counters along two adjoining walls, leaving the centre open for movement. It suits apartments and independent homes alike, with room for a sink on one leg and the hob on the other so prep, cooking and washing flow naturally. We customise every L-shape layout to your exact wall lengths, ceiling height and appliance list, adding corner carousels, tall units, pull-out baskets and soft-close shutters. Choose laminates, acrylic, veneer or PU finishes with moisture-resistant plywood and a 10-year woodwork warranty.',
  'u-shape-kitchen':
    'A U-shape kitchen wraps counters around three sides of the room, giving you maximum counter space and generous storage for families that cook together. With two corners to work with, there is room for a dedicated prep zone, a cooking zone and a washing zone without crowding. Our designers plan every U-shape kitchen around your appliances, window positions and work triangle, adding corner units, tall pantries and drawer organisers as needed. Built from moisture-resistant plywood with soft-close hardware at our Nagercoil factory and installed by our own team.',
  'parallel-kitchen':
    'A parallel or galley kitchen places two runs of counters facing each other, keeping washing, chopping and cooking within a step or two. It is a practical choice for narrow rooms and open-plan apartments, especially when one wall can carry tall units and appliances. We plan both runs to your exact measurements, balancing worktop depth, shutter clearances and task lighting so the aisle stays comfortable. Choose from laminate, veneer, acrylic and PU finishes, with soft-close hardware and moisture-resistant plywood, fabricated at our Nagercoil factory and backed by a 10-year woodwork warranty.',
  'straight-kitchen':
    'A straight kitchen lines all counters, appliances and cabinets along a single wall, making it a smart, space-efficient choice for compact homes, studio apartments and utility areas. With no corners to waste, every module works harder: deep drawers, pull-out baskets and tall units can add substantial storage without crowding the room. Our designers help you position the hob, sink and refrigerator for a smooth workflow and suggest open shelves or a breakfast ledge where space allows. Built to measure with quality plywood and soft-close fittings, delivered and installed by our own team.',
  'island-kitchen':
    'An island kitchen adds a freestanding counter that becomes the social heart of an open home: a place to prep, serve breakfast, work or gather while dinner cooks. Islands work best when planned early, so our designers consider walkway clearances, plumbing and electrical points, exhaust and lighting before fixing the size and shape. Choose a simple prep island, a sink island or an island with seating and storage. We craft each kitchen and island together in matching finishes, using moisture-resistant plywood and soft-close hardware, with a 10-year woodwork warranty.',
  wardrobe:
    'A made-to-measure wardrobe turns awkward wall lengths and ceiling heights into neat, full-height storage. Choose sliding shutters for tight rooms or hinged doors for a classic look, then plan the inside around your clothes and routine: hanging sections, shelves, drawer banks, saree trays, mirror panels and loft storage. Our designers help you pick laminates, veneers, PU colours and profile lighting, while soft-close hinges and channels keep daily use quiet and smooth. Built at our Nagercoil factory and installed by our own team with a 10-year warranty on woodwork.',
  bed:
    'A custom-made bed gives you the right proportions for your room, a headboard that fits the wall and storage that actually helps. Choose a hydraulic storage bed for luggage and quilts, drawer storage for smaller rooms, or a clean platform bed with a upholstered or panelled headboard. Our designers plan the bed size, side clearances, mattress height and bedside units together so the whole room feels balanced. Every frame is built from seasoned hardwood and quality plywood with precision joints, then finished in the laminate, veneer or PU shade you choose.',
  'dressing-unit':
    'A dressing unit is part wardrobe, part vanity and part display, so we plan it around your morning routine. Choose a full-length mirror, a sit-down dressing table or a compact drawer unit with open shelves for perfumes and accessories. Our designers help you decide drawer dividers, jewellery trays, mirror lighting and the finish that suits your bedroom, keeping the unit proportional to the wardrobe and bed. Built with moisture-resistant plywood and soft-close fittings at our Nagercoil factory, delivered and installed by our own team with a 10-year woodwork warranty.',
  'tv-display-unit':
    'A TV display unit is the focal point of most living rooms, so it should look good and hide the clutter. We design wall-mounted consoles, fluted feature panels, floating shelves, drawers and closed cabinets around your TV size, viewing height, soundbar and cable points. Pick laminates, veneers, PU finishes and profile lighting to match your palette, with soft-close drawers and cable management built in. Every TV wall is made to your exact wall measurements at our Nagercoil factory and installed safely by our own team, backed by a 10-year woodwork warranty.',
  'living-dining-partition':
    'A living-dining partition divides two zones without making either feel closed in. Open jaali panels, fluted screens, slatted timber frames, display shelving and glass inserts let light travel through while giving each area its own identity. Our designers plan the opening width, sightlines, tv placement and storage on both sides so the partition works for your layout. Built from seasoned wood and quality plywood with CNC-cut patterns and your choice of laminate, veneer or PU finish, then installed by our own team with a 10-year warranty on woodwork.',
  'pooja-unit':
    'A pooja unit deserves care and craftsmanship, so our designs combine traditional proportions with clean, easy-to-maintain construction. Choose carved pillars, CNC-cut jaali doors, raised platforms, drawer storage for puja items and a brass bell rail. We plan the unit according to vastu directions, ceiling height and lighting, with a durable finish that stands up to daily lamp smoke and offerings. Available in teak-finish, PU, laminate and duco options, every pooja unit is built at our Nagercoil factory and installed by our own team.',
  'shoe-rack':
    'A well-planned shoe rack keeps the entrance tidy and makes mornings easier. We build flip-down cabinets, pull-out racks, bench seating and tall storage units around your foyer width and the number of shoes your family owns. Open shelves for daily footwear, closed sections for seasonal pairs, hooks for bags and a mirror or key ledge can all be included. Choose moisture-resistant plywood, easy-clean laminates and soft-close hinges, all built to your exact measurements at our Nagercoil factory and backed by a 10-year woodwork warranty.',
  'centre-table':
    'A centre table anchors the living room seating, so size and height matter as much as style. We design rectangular, round, oval and nested coffee tables in wood, laminate, veneer, PU and stone-look tops, with lower shelves or drawers for remotes and magazines. Our designers help you choose the right footprint for your sofa layout and walkway space, plus a finish that ties the TV unit and seating together. Built with precision joinery at our Nagercoil factory and delivered by our own team with a 10-year warranty on woodwork.',
  sofa:
    'A custom-made sofa lets you choose the length, seat depth, back height, arm shape and fabric that suit your family. We build straight sofas, L-shaped sections, corner units, diwans and ottomans with solid hardwood frames, high-density foam and durable upholstery, so the seating holds its shape through daily use. Pick easy-care fabrics, leatherette or premium covers in the colours you like, and add cushioned storage or a sofa-cum-bed mechanism where useful. Delivered and installed by our own team with a 10-year warranty on the frame.',
  'dining-table':
    'The dining table is where the family gathers every day, so we build ours to take daily use without fuss. Choose four, six or eight-seater tables in rectangular, oval or round shapes, with sturdy CNC-cut joints, thick tops and finishes that resist spills and scratches. Our designers help you match the table height and size to your room, chairs, lighting and walking space. Pick from solid wood, veneer, laminate, PU or stone-look tops with matching benches if you like, all made at our Nagercoil factory and installed by our own team.',
  'crockery-unit':
    'A crockery unit gives your best dinnerware a proper home while adding a display feature to the dining room. We combine glass-front display cabinets, open shelves, closed drawers, bottle storage and a serving ledge to suit your collection. Our designers plan internal lighting, mirror or back-panel finishes, and soft-close shutters so the unit looks good and works hard. Built from moisture-resistant plywood with your choice of laminate, veneer, PU or glass, the unit is fabricated at our Nagercoil factory and backed by a 10-year woodwork warranty.',
  'bar-counter':
    'A home bar counter makes entertaining easier, whether you want a compact corner unit or a breakfast counter that doubles as a bar. We plan the counter height, footrest, bottle and glass storage, sink provision and under-counter appliances around your space. Choose from laminates, PU, veneer, stone-look countertops and profile lighting to create the mood you want. Our designers coordinate plumbing and electrical points with your contractor, and our factory builds every unit to measure using moisture-resistant materials and quality hardware.',
  'dining-chair':
    'Dining chairs and benches need to be comfortable for long meals and sturdy enough for daily use. We craft upholstered chairs, wooden seats, high-back carvers and cushioned benches with solid hardwood frames, high-density foam and easy-care fabrics. Our designers help you match the seat height, width and finish to your dining table and room spacing. Choose fabric, leatherette or PU covers and wood stains or PU colours that complement the table. Built and finished at our Nagercoil factory, delivered and installed by our own team with a 10-year warranty on the frame.',
  'kids-wardrobe':
    'A kids wardrobe should grow with your child, so we plan adjustable shelves, hanging sections at reachable heights and durable, easy-clean finishes. Choose soft-close hinged shutters or playful shapes and colours, with rounded edges and child-safe materials throughout. Our designers help you plan room for books, toys, school uniforms and seasonal clothes, and add lower drawers or open cubbies that children can use on their own. Made from quality plywood with safe, low-VOC finishes at our Nagercoil factory and backed by a 10-year woodwork warranty.',
  'kids-study-table':
    'A good study table helps children focus, so we build ours at the right ergonomic height with room for books, a lamp, a laptop and stationery. Choose a fixed desk, a height-adjustable table or a study unit with overhead shelves, pin boards and under-desk storage. Our designers plan natural light, socket points and chair clearance for your child’s room, with rounded edges and safe, easy-clean finishes. Every study unit is made to your exact measurements at our Nagercoil factory using quality plywood and soft-close hardware, with a 10-year woodwork warranty.',
  'kids-bed':
    'A custom-made kids bed can make the most of a small room while staying safe and fun to use. Choose single beds, trundle beds for sleepovers, beds with drawers or loft-style storage, and add a study or wardrobe alongside to fit the room. Our designers plan guard rails, rounded corners, low heights and easy-to-clean finishes with growing children in mind. Built from seasoned wood and quality plywood with child-safe materials at our Nagercoil factory, delivered and installed by our own team with a 10-year warranty on woodwork.',
  'vanity-unit':
    'A vanity unit has to look refined and stand up to daily steam and splashes. We build wall-mounted and floor-standing vanities from BWP-grade marine plywood with moisture-resistant finishes, soft-close drawers and durable countertops. Choose a single or double basin, mirror cabinet, open shelf or drawer storage, and pick laminates, PU, veneer or stone-look tops that suit your bathroom. Our designers coordinate plumbing, mirror lighting and socket points, and our factory builds every unit to your exact wash-area measurements with a 10-year woodwork warranty.',
  'wall-panelling':
    'Wall panelling adds texture, warmth and a designer finish to feature walls, TV backdrops, bedsides and headboards. We design fluted panels, grooved slats, WPC and veneer panelling, moulding frames and combination finishes with hidden profile lighting where you want it. Our designers help you choose the profile depth, panel width, colour and lighting temperature so the wall feels balanced with the rest of the room. Each panel is CNC-cut and finished at our Nagercoil factory for crisp, even lines, then installed neatly by our own team.',
  bookshelf:
    'A bookshelf is both storage and display, so we design ours to show off your books, collectibles and family photos while keeping everything within easy reach. Choose floor-to-ceiling libraries, open wall shelves, closed cabinets with glass fronts or compact reading-nook units. Our designers plan shelf depths, spans that resist sagging, lighting and a finish that matches the room. Built from quality plywood with clean edge banding or veneer at our Nagercoil factory, delivered and installed by our own team with a 10-year warranty on woodwork.',
}

export function typeIntro(type: ProductCategory, roomName?: string | null): string {
  const desc = (type.description || '').trim()
  if (desc.length >= 220) return desc
  const mapped = TYPE_COPY[type.slug || '']
  if (desc.length > 40) {
    return mapped ? `${desc.replace(/\s+$/, '')} ${mapped}` : desc
  }
  if (mapped) return mapped
  const tagline = type.tagline ? `${type.tagline}. ` : ''
  return `${tagline}Every ${(type.name || 'design').toLowerCase()} we build is made to your exact measurements, with layouts, storage and finishes planned around your ${roomName ? roomName.toLowerCase() : 'home'}. Our designers take site measurements, share drawings before cutting, and our Nagercoil factory builds each piece from quality plywood with soft-close hardware. Choose your laminates, veneers and PU finishes, then leave delivery and installation to our own team, backed by a 10-year warranty on woodwork.`
}

export function productDescription(product: Product, type: ProductCategory, room: ProductCategory): string {
  const desc = (product.description || '').trim()
  if (desc) return desc
  const base = (product.shortDescription || type.tagline || '').trim()
  const intro = base ? `${base.replace(/[.\s]+$/, '')}. ` : ''
  return `${intro}This custom-made ${(product.name || type.name || 'design')} is built to your exact room measurements at our Nagercoil factory, using quality plywood, soft-close hardware and the finishes you choose. Our designers help you adjust dimensions, shelves and shutter styles to suit your space, then our own team delivers and installs it with a 10-year warranty on woodwork.`
}
