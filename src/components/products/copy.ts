import type { Product, ProductCategory } from '@/lib/types'

/* ------------------------------------------------------------------ */
/* Hub editorial copy                                                  */
/* ------------------------------------------------------------------ */

export const HUB_H1 = 'CNC-Machined Components & Panels'

export const HUB_BANNER = {
  strong: 'You design it. We machine it.',
  light: 'Your cut list in. Labelled panels out.',
}

export const HUB_INTRO =
  'Gracewood Industry is a trade-only CNC job-work partner in Chettikulam, Nagercoil. Carpenters, modular kitchen and wardrobe studios, interior designers and architects, furniture makers and fit-out contractors send us their cut list, blueprint or DXF/DWG file; we run the job through our machines and return flat machined components and panels, labelled to match your list. Our four core processes are CNC cutting and nesting, cold press lamination, edge banding and side boring, with a first-piece check and careful packing before handover. Bring your own boards, laminate and edge tape, or ask us to quote material separately. We do not design or finish interiors; you keep the client, and we machine the parts. Factory assembling and on-site installation are available at listed rates.'

export const HUB_ROW1 = {
  heading: 'Why Trade Partners Send Us Their Cut Lists',
  bullets: [
    'Cut lists, blueprints and DXF/DWG files turned into nested panels, labelled to match your list.',
    'CNC cutting and nesting with 0.1 mm positioning accuracy, programmed and checked on our own machines.',
    'Cold press lamination, edge banding and side boring under one roof in Chettikulam, Nagercoil.',
    'Bring your own boards, laminate and edge tape, or ask us to quote material separately.',
    'A first-piece check against your approved cut list before the full batch runs.',
    'Itemised rates for laminate finishes, cutting, edgeband lipping, drilling, factory assembling and on-site installation, GST extra, confirmed after cut-list review.',
    'Edge banding in 0.8, 1 or 2 mm PVC tape, with banding allowances flagged before cutting.',
    'Trade-only job work: we machine your parts and never approach your client.',
    'Pickup at Nagercoil or delivery and Porter arranged at actuals across Kanyakumari, Tirunelveli and Thiruvananthapuram.',
  ],
  cta: 'Send Your Cut List',
}

export const HUB_ROW2 = {
  heading: 'Bring Your Own Boards, or Ask Us to Quote Material',
  paragraph:
    'Every job can run two ways. Send the boards, laminate and edge tape yourself and we charge for machine work only, or ask us to supply material and we quote it separately with the job-work estimate. Customer-supplied sheets are inspected on arrival and machined at customer risk, so check grade and thickness before dispatch. We work from your drawings and cut list only: no shop drawings or design service. Factory assembling and on-site installation are available at listed rates. Your client stays yours, from first quote to final handover. Send your cut list for a free nesting review and a written quote, with indicative turnaround confirmed against the queue.',
  cta: 'Get a Job-Work Quote',
}

/* ------------------------------------------------------------------ */
/* Component category banners + intros                                 */
/* ------------------------------------------------------------------ */

export const ROOM_CAPTIONS: Record<string, { strong: string; light: string }> = {
  'kitchen-components': { strong: 'Kitchen Components', light: 'Cut, Pressed, Banded & Bored' },
  'wardrobe-components': { strong: 'Wardrobe Components', light: 'Carcass, Shutters & Lofts' },
  'furniture-parts': { strong: 'Furniture Parts', light: 'Machined to Your Cut List' },
  'shutters-doors': { strong: 'Shutters & Doors', light: 'Pressed, Banded & Hinge-Bored' },
  'feature-panels': { strong: 'Feature Panels', light: 'Fluted, Jaali & Panelling' },
  'drawer-hardware-parts': { strong: 'Drawer & Hardware Parts', light: 'Boxes, Bottoms & Shelves' },
}

export function roomBannerCaption(room: ProductCategory) {
  return (
    ROOM_CAPTIONS[room.slug || ''] || {
      strong: room.name || 'Machined Components',
      light: 'Cut, Pressed, Banded & Bored',
    }
  )
}

export const ROOM_FALLBACK: Record<string, string> = {
  'kitchen-components':
    'Kitchen components are the flat carcass parts, shutters, drawer boxes and tall unit panels that kitchen studios and carpenters assemble on site or in their own workshop. Send your cut list, blueprint or DXF/DWG file with finished sizes, edge-band allowances and boring notes; we nest and cut on our CNC machines, cold press laminate where specified, edge band exposed edges and side bore shelf-pin rows or hinge patterns to your approved drawing. Bring your own MR or BWR plywood, MDF, HDHMR, particle board, laminate and edge tape, or ask us to quote material separately. All parts come labelled and first-piece checked; we do not provide design or finishing; factory assembling and on-site installation are available at listed rates.',
  'wardrobe-components':
    'Wardrobe components cover carcass panels, hinged and sliding shutters, loft panels, shelves and back or partition panels for modular wardrobes. Send your cut list, DXF/DWG drawing and hardware boring details, including hinge sides and shelf-pin rows; Gracewood cuts and nests the parts, cold press laminates shutters and exposed panels, edge bands with 0.8 to 2 mm tape and side bores to the approved template. Choose customer-supplied BWR or MR plywood, MDF, HDHMR or particle board, or ask us to quote material separately. Components are returned flat, labelled and checked against your cut list; design, finishing and hardware fitting stay with your team; factory assembling and on-site installation are available at listed rates.',
  'furniture-parts':
    'Furniture parts are the machined panels behind beds, headboards, TV units, consoles, study tables, pooja units and display shelving: sides, tops, shelves, back panels, drawer fronts and routed feature pieces. Send your cut list, blueprint or DXF/DWG file with part sizes, laminate notes, edge-band allowances and boring or cut-out positions; we nest and cut on CNC, laminate under the cold press, band edges and side bore or route to your drawing. Bring your own plywood, MDF, HDHMR, WPC or particle board and laminate, or ask us to quote material separately. We supply machined components; design, upholstery, finishing and polishing are not included, while factory assembling and on-site installation are available at listed rates.',
  'shutters-doors':
    'Shutters and doors are flat cabinet and wardrobe door panels machined for your own hinges and hardware: laminate-pressed shutters, 2 mm edge-banded shutters, hinge-bored doors and moisture-resistant panels for wet areas. Send your cut list with finished and cut sizes, hinge side, boring template or hardware drawing, plus your laminate and edge tape choice; we cut and nest the panels, press laminate on both faces where specified, band edges in 0.8, 1 or 2 mm PVC or ABS and bore hinge cups and plate holes to the approved drawing. Choose customer-supplied or Gracewood-quoted MR, BWR or BWP plywood, MDF, HDHMR or WPC. Banding adds 0.8 to 2 mm per edge, so confirm cut versus finished size; we do not fit hardware or design; factory assembling and on-site installation are available at listed rates.',
  'feature-panels':
    'Feature panels are decorative machined panels for walls, partitions, TV backdrops, headboards and pooja units: fluted and ribbed boards, CNC jaali screens, wall panelling and carved or engraved designs. Send your cut list, finished panel sizes and a DXF, DWG or vector file for the grooves, jaali pattern or carved artwork; we nest and cut the panels, route the profile at the depth shown on your drawing, cold press laminate flat faces where specified and edge band exposed edges. Materials include customer-supplied or Gracewood-quoted MDF, HDF, HDHMR, WPC, plywood and laminate. We return machined panels; polishing, painting and wall fixing are not part of the job, while factory assembling and on-site installation are available at listed rates.',
  'drawer-hardware-parts':
    'Drawer and hardware parts are the smaller flat components that keep a unit working: drawer sides and backs, drawer bottoms, adjustable shelves with 32 mm system pin rows and trial or sample panels. Send your cut list with drawer inner dimensions, channel or groove details, shelf positions and boring notes; we cut and nest the parts, laminate or edge band where specified and side bore pin rows, handle holes or channel grooves to your approved drawing. Bring your own boards and edge tape or ask us to quote material separately. These are machined parts; hardware supply/fitting and design are not included, while factory assembling and on-site installation are available at listed rates.',
}

export function roomIntro(room: ProductCategory): string {
  const base = (room.description || '').trim()
  const fallback = ROOM_FALLBACK[room.slug || ''] || ''
  if (base.length >= 480) return base
  if (!base) return fallback || room.tagline || ''
  return fallback ? `${base.replace(/\s+$/, '')} ${fallback}` : base
}

/* ------------------------------------------------------------------ */
/* Component type intros                                               */
/* ------------------------------------------------------------------ */

export const TYPE_COPY: Record<string, string> = {
  'base-wall-unit-panels':
    'Base and wall unit panels are the carcass sides, tops, bottoms, shelves and back panels for kitchen base units and wall cabinets. Send your cut list, blueprint or DXF/DWG file with unit sizes, shelf positions and edge-band allowances; we nest and cut on CNC at 0.1 mm positioning accuracy, cold press laminate where specified, edge band exposed edges and side bore shelf-pin or hinge patterns to your drawing. Use customer-supplied or Gracewood-quoted MR or BWR plywood, MDF, HDHMR or particle board. We return machined parts; design and hardware fitting are not included, while factory assembling and on-site installation are available at listed rates.',
  'kitchen-shutters':
    'Kitchen shutters are the flat door panels for base, wall and tall kitchen units, machined for the hinges and handles you or your studio fit later. Send your cut list with shutter sizes, hinge side, boring template, laminate choice and edge tape thickness; we cut and nest the panels, cold press laminate both faces where required, edge band with 0.8, 1 or 2 mm PVC or ABS tape and bore hinge cups to your approved drawing. Choose customer-supplied or Gracewood-quoted MR or BWR plywood, MDF, HDHMR or particle board. Banding adds 0.8 to 2 mm per edge, so confirm finished sizes; design and hardware fitting are not included; factory assembling and on-site installation are available at listed rates.',
  'drawer-box-kits':
    'Drawer box kits are flat side, back, front and bottom panels cut to suit your drawer channel system and joinery method. Send your cut list or DXF with drawer inner dimensions, channel allowance, groove details and handle boring positions; we nest and cut the parts, laminate or edge band where specified and bore or groove to your drawing. Materials can be customer-supplied or quoted by Gracewood: MR plywood, MDF, HDHMR, particle board and matching laminate or edge tape. The kit arrives labelled for your team to fit channels and assemble; hardware and design are not included, while factory assembling and on-site installation are available at listed rates.',
  'tall-unit-panels':
    'Tall unit and pantry panels are the side, top, bottom, shelf, partition and back panels for full-height kitchen units, appliance towers and pantry cabinets. Send your cut list, blueprint or DXF/DWG file with unit dimensions, shelf heights, appliance openings and boring notes; we nest and cut on CNC, cold press laminate specified faces, edge band exposed edges and side bore shelf-pin rows or hinge patterns. Use customer-supplied or Gracewood-quoted MR or BWR plywood, MDF, HDHMR or particle board. Machined panels; design and hardware fitting are not included, while factory assembling and on-site installation are available at listed rates.',
  'wardrobe-carcass-panels':
    'Wardrobe carcass panels are the sides, tops, bottoms, back panels and internal partitions that form the body of a fitted or modular wardrobe. Send your cut list, DXF/DWG drawing, hinge-side details and shelf-pin positions; Gracewood nests and cuts on CNC, cold press laminates exposed faces where specified, edge bands front and visible edges and side bores hinge plates, shelf rows and partition fixings to your approved template. Choose customer-supplied or Gracewood-quoted BWR or MR plywood, MDF, HDHMR or particle board. We return labelled parts; design and hardware fitting are not part of the job, while factory assembling and on-site installation are available at listed rates.',
  'wardrobe-shutters':
    'Wardrobe shutters are the hinged or sliding door panels that close the wardrobe carcass, machined to your sizes and hinge or channel system. Send your cut list with shutter dimensions, finish and laminate choice, edge tape thickness, hinge side and handle boring notes; we cut and nest, cold press laminate both faces where specified, edge band exposed edges in 0.8, 1 or 2 mm tape and side bore hinge cups to your drawing. Materials are customer-supplied or quoted by Gracewood: BWR or MR plywood, MDF, HDHMR and laminate. Confirm cut versus finished size before cutting, because banding adds 0.8 to 2 mm per edge; tracks, channels, handles and design are not included; factory assembling and on-site installation are available at listed rates.',
  'loft-shelf-panels':
    'Loft and shelf panels are the flat boards for overhead wardrobe lofts, open shelves, shoe shelves and storage cubbies. Send your cut list or DXF with loft lengths, depths, shelf spans, support positions and boring details; we nest and cut on CNC, cold press laminate where specified, edge band visible edges and side bore shelf-pin rows or support holes to your approved drawing. Bring your own BWR or MR plywood, MDF, HDHMR, particle board, laminate and edge tape, or ask us to quote material separately. Machined parts; design, support brackets and hardware fitting are not included, while factory assembling and on-site installation are available at listed rates.',
  'back-partition-panels':
    'Back and partition panels are the thin back boards and internal divider panels that close and organise wardrobes, kitchen units and storage cabinets. Send your cut list with panel thickness, finished sizes, groove or housing details and any boring positions; Gracewood nests and cuts on CNC, laminates one or both faces if required, edge bands exposed edges and bores or routes to your drawing. Use customer-supplied or Gracewood-quoted MDF, HDHMR, MR plywood, WPC or particle board. We supply labelled components; design and hardware fitting are not included, while factory assembling and on-site installation are available at listed rates.',
  'bed-headboard-panels':
    'Bed and headboard panels are the flat frame sides, rails, headboard boards and back panels that make up a bed or headboard assembly. Send your cut list, blueprint or DXF/DWG file with part sizes, cut-out shapes, edge-band allowances and fixing or boring positions; we nest and cut on CNC, route profiles or cut-outs where drawn, cold press laminate specified faces, edge band exposed edges and bore fixing holes. Materials can be customer-supplied or quoted by Gracewood: MR or BWR plywood, MDF, HDHMR and laminate. We return machined components; upholstery, polishing and design are not included, while factory assembling and on-site installation are available at listed rates.',
  'tv-unit-panels':
    'TV unit panels are the carcass sides, shelves, back panels, shutter panels and drawer fronts for TV consoles, wall units and media cabinets. Send your cut list, DXF/DWG drawing, cable cut-out positions, shelf boring notes and edge-band allowances; we nest and cut on CNC, cold press laminate exposed faces, edge band edges and side bore shelf pins, hinge cups or cable openings to your approved drawing. Choose customer-supplied or Gracewood-quoted MR or BWR plywood, MDF, HDHMR or particle board, with laminate as specified. Machined panels; design, hardware fitting and polishing are not included, while factory assembling and on-site installation are available at listed rates.',
  'study-table-panels':
    'Study and table panels are the flat tops, side leg panels, modesty panels, shelves, drawer parts and back panels for study tables, work desks and utility tables. Send your cut list or DXF with finished sizes, edge-band allowances, cable grommet positions and boring or cut-out details; we nest and cut on CNC, cold press laminate where specified, edge band all exposed edges and bore or route to your drawing. Use customer-supplied or Gracewood-quoted MR plywood, MDF, HDHMR, particle board and laminate. We deliver labelled components checked against your cut list; design and hardware fitting are not included, while factory assembling and on-site installation are available at listed rates.',
  'pooja-display-panels':
    'Pooja and display panels are the flat carcass parts, shelves, back panels, jaali doors and carved or routed feature pieces for pooja units, display niches and open shelving. Send your cut list, DXF/DWG or vector artwork, panel thickness and boring details; we nest and cut on CNC, route jaali or carved profiles to the depth shown on your drawing, cold press laminate flat faces where specified and side bore shelf pins or hinge patterns. Materials include customer-supplied or Gracewood-quoted MDF, HDF, HDHMR, plywood, WPC and laminate. Machined panels; polishing, painting, design and hardware fitting are not included, while factory assembling and on-site installation are available at listed rates.',
  'laminate-shutters':
    'Laminate-pressed shutters are flat cabinet or wardrobe door panels finished with laminate on one or both faces under our cold press. Send your cut list with shutter sizes, hinge side, boring template and your laminate choice; we cut and nest on CNC, cold press laminate with a balancing laminate on the reverse where specified, edge band exposed edges and side bore hinge cups or handle holes to your drawing. Bring your own MR or BWR plywood, MDF, HDHMR and laminate, or ask us to quote material separately. Banding adds 0.8 to 2 mm per edge, so confirm finished sizes; design and hardware fitting are not included; factory assembling and on-site installation are available at listed rates.',
  'edge-banded-shutters':
    '2 mm edge-banded shutters are flat door panels with 2 mm PVC or ABS tape on the exposed edges, giving a thicker, more protective edge than standard 0.8 or 1 mm tape. Send your cut list with finished and cut sizes, edge tape thickness, hinge side and boring details; we cut and nest on CNC, cold press laminate both faces where required, edge band in 2 mm tape and side bore hinge cups to your approved drawing. Choose customer-supplied or Gracewood-quoted BWR or MR plywood, MDF, HDHMR, particle board and tape. Remember banding adds 0.8 to 2 mm per edge when sizing; design and hardware fitting are not included; factory assembling and on-site installation are available at listed rates.',
  'hinge-bored-doors':
    'Hinge-bored doors are flat shutter panels drilled on our side boring line to your hinge template so your hardware fits without on-site rework. Send your cut list or DXF with door sizes, hinge side, hinge type or hardware drawing, boring positions and edge-band allowance; we cut and nest, cold press laminate as specified, edge band and side bore hinge cup, plate and shelf-pin patterns to the approved drawing, with a first-piece check before the batch runs. Materials are customer-supplied or quoted by Gracewood: MR or BWR plywood, MDF, HDHMR and laminate. Hardware itself is not supplied or fitted; design is not included, while factory assembling and on-site installation are available at listed rates.',
  'moisture-resistant-shutters':
    'Moisture-resistant shutters are flat door panels for sink units, utility cabinets, wash areas and other damp spots where standard board may swell. Send your cut list with shutter sizes, hinge side, boring details and the moisture-resistant board you want, such as BWR or BWP plywood, HDHMR or WPC; we cut and nest on CNC, cold press laminate specified faces, edge band exposed edges with suitable PVC or ABS tape and side bore to your drawing. Customer-supplied boards are machined at customer risk, or ask us to quote material separately. Banding adds 0.8 to 2 mm per edge; we do not fit hinges, design or waterproof on site; factory assembling and on-site installation are available at listed rates.',
  'fluted-panels':
    'Fluted and ribbed panels are decorative boards with evenly spaced grooves routed on our CNC machines for TV backdrops, wall panelling, headboard features and shutter fronts. Send your cut list, finished panel sizes, groove pitch and depth or a DXF/DWG profile drawing; we nest and cut the panels, route the flutes at your specified depth, cold press laminate flat faces where required and edge band exposed edges. Materials include customer-supplied or Gracewood-quoted MDF, HDF, HDHMR, WPC, plywood and laminate. We return machined panels; polishing, painting, wall fixing and design are not provided, while factory assembling and on-site installation are available at listed rates.',
  'cnc-jaali-panels':
    'CNC jaali panels are cut and routed screens, grilles and partition panels made to a vector pattern for light and air movement between spaces. Send your DXF or DWG artwork, finished panel size, board thickness and any border or frame detail; we nest the job, cut the outline and route the jaali pattern at a controlled depth on our CNC machines. Use customer-supplied or Gracewood-quoted MDF, HDF, HDHMR, WPC or plywood. We supply machined panels; design of the pattern, polishing, painting and framing are not included, while factory assembling and on-site installation are available at listed rates.',
  'wall-panelling-panels':
    'Wall panelling panels are the machined strips, boards and grooved slat panels used for feature walls, TV backdrops, bedsides and shop or office fit-outs. Send your cut list, DXF/DWG drawing with panel widths, groove profile and depths, plus laminate notes; we nest and cut on CNC, route grooves or profiles where drawn, cold press laminate specified faces and edge band exposed edges. Choose customer-supplied or Gracewood-quoted MDF, HDF, HDHMR, WPC, plywood and laminate. Panels arrive labelled and checked against your cut list; wall fixing, polishing, painting and design are not part of the job, while factory assembling and on-site installation are available at listed rates.',
  'carved-engraved-panels':
    'Carved and engraved panels are CNC-routed decorative boards for pooja units, headboards, wall art, temple doors and display features. Send your cut list, finished panel sizes and DXF, DWG or vector artwork with the carving depth you want; we nest and cut the panel, route the design at controlled depth, then cut the finished outline and edge band if specified. Materials are customer-supplied or quoted by Gracewood: MDF, HDF, HDHMR, WPC, plywood and laminate. We machine only; polishing, painting, gilding and design are not included, while factory assembling and on-site installation are available at listed rates.',
  'drawer-sides-backs':
    'Drawer sides and backs are the flat panels that form the body of a drawer box, cut to suit your channel and bottom-groove system. Send your cut list with drawer height, width and depth, channel allowance, groove positions and handle boring; we nest and cut on CNC, laminate or edge band top and exposed edges where specified and groove or bore to your approved drawing. Materials include customer-supplied or Gracewood-quoted MR plywood, MDF, HDHMR, particle board and matching edge tape. We deliver labelled parts; channels, handles and design are not included, while factory assembling and on-site installation are available at listed rates.',
  'drawer-bottoms':
    'Drawer bottoms are the thin flat panels cut to fit the groove or rebate in your drawer sides and backs. Send your cut list with length, width, thickness and board type; we nest and cut on CNC to your finished sizes, laminate or seal where specified, and label each piece to match your cut list. Choose customer-supplied or Gracewood-quoted plywood, MDF, HDF, HDHMR or WPC in the thickness your drawer system needs. Bottoms are supplied flat only; drawer hardware and design are not included, while factory assembling and on-site installation are available at listed rates.',
  'adjustable-shelves':
    'Adjustable shelves are shelf panels bored with standard 32 mm system pin rows so your shelf heights can move later. Send your cut list with shelf sizes, front edge-band detail, pin positions or a drawing of the row spacing; we nest and cut on CNC, cold press laminate where specified, edge band the front and visible edges and side bore the pin rows to your approved template. Use customer-supplied or Gracewood-quoted MR or BWR plywood, MDF, HDHMR or particle board. We provide machined shelves; shelf pins, hardware and design are not included, while factory assembling and on-site installation are available at listed rates.',
  'trial-sample-panels':
    'Trial and sample panels are a first-article cut or offcut sample tile we run on the same machines as your production batch, so you can check board, laminate, edge banding and boring before committing to full sheets. Send your drawing or cut-list extract, material and edge tape details, and the boring pattern you want to test; we cut and nest the sample, press laminate if specified, band, bore and first-piece check it. Material can be customer-supplied or Gracewood-quoted. A fixed trial fee is quoted up front and credited against your first run; design, hardware fitting and polishing are not included; factory assembling and on-site installation are available at listed rates.',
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
  const scope = roomName ? roomName.toLowerCase() : 'this component range'
  return `${tagline}A Gracewood machined component in ${scope}: send your cut list, blueprint or DXF/DWG file and we return flat panels cut, and where specified cold press laminated, edge banded and side bored to your approved drawing. Choose your own boards and laminate or ask us to quote material separately; parts are labelled to match your cut list and first-piece checked. Gracewood does not provide design or finishing; factory assembling and on-site installation are available at listed rates.`
}

export function productDescription(product: Product, type: ProductCategory, room: ProductCategory): string {
  const desc = (product.description || '').trim()
  if (desc) return desc
  const base = (product.shortDescription || type.tagline || '').trim()
  const intro = base ? `${base.replace(/[.\s]+$/, '')}. ` : ''
  const family = room.name ? ` for ${room.name.toLowerCase()}` : ''
  return `${intro}This machined ${(product.name || type.name || 'component').toLowerCase()}${family} is cut and processed at our Nagercoil job-work unit to your approved cut list, with CNC cutting and nesting, cold press lamination, edge banding or side boring as specified. Bring your own boards and laminate or ask us to quote material separately; parts come labelled and first-piece checked, ready for your team to assemble. Design, polishing and finishing are not included; factory assembling and on-site installation are available at listed rates.`
}
