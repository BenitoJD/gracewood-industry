export type StyleName = 'Contemporary' | 'Warm Minimal' | 'Classic Indian' | 'Coastal' | 'Industrial' | 'Luxe'

export type StyleInfo = {
  name: StyleName
  tagline: string
  description: string
  palette: [string, string, string]
  traits: string[]
}

export const STYLE_INFO: Record<StyleName, StyleInfo> = {
  Contemporary: {
    name: 'Contemporary',
    tagline: 'Matte laminate with clean 2 mm edge banding.',
    description:
      'A flat, handle-less finish profile for kitchen and wardrobe panels: matte laminate pressed over MR or HDHMR ply, crisp 2 mm PVC edges and standard 32 mm boring. Easy to keep clean, with neutral faces and tight grain.',
    palette: ['#2F3A38', '#C9C2B8', '#B9813B'],
    traits: ['Matte laminate faces', '2 mm PVC edge banding', 'Flat handle-less shutters', 'Standard 32 mm boring'],
  },
  'Warm Minimal': {
    name: 'Warm Minimal',
    tagline: 'Woodgrain laminate or natural veneer, softly pressed.',
    description:
      'A warm, low-sheen profile built around woodgrain laminate or natural oak and teak veneer, cold-press laminated and matched with woodgrain edge tape. Good for wardrobes, lofts and open shelving that feel quiet and grounded.',
    palette: ['#E9DFD1', '#B58A62', '#3E3A34'],
    traits: ['Natural oak / teak veneer', 'Woodgrain laminate faces', 'Matching woodgrain edge tape', 'Low-sheen soft-touch finish'],
  },
  'Classic Indian': {
    name: 'Classic Indian',
    tagline: 'Carved panels, CNC jaali and rich edge detail.',
    description:
      'A detail-led profile for pooja units, partitions and feature walls: CNC jaali and carved panels, fluted or ribbed faces and decorative laminates, with coordinating edge tape or raised borders. Traditional motifs cut cleanly on the CNC and packed labelled.',
    palette: ['#7A2E1D', '#D9A441', '#2E4B3F'],
    traits: ['CNC jaali & carved features', 'Fluted and ribbed panels', 'Decorative laminate faces', 'Contrasting or matching edge tape'],
  },
  Coastal: {
    name: 'Coastal',
    tagline: 'BWP ply and WPC for humid, salt-air conditions.',
    description:
      'A moisture-resistant profile for kitchens, wash areas and coastal sites: BWP marine-grade ply or WPC/PVC boards, sealed PVC or ABS edges and easy-care laminates. Built for humidity, with edge banding that closes the panel core properly.',
    palette: ['#EAF1F0', '#6E9C9A', '#D7B98E'],
    traits: ['BWP marine-grade ply', 'WPC / PVC board options', 'Sealed PVC or ABS edges', 'Light, easy-care laminates'],
  },
  Industrial: {
    name: 'Industrial',
    tagline: 'Exposed ply edges, dark laminate and raw texture.',
    description:
      'A workshop-honest profile that shows the material: exposed BWR ply layers, raw or lightly sealed edges, dark woodgrain or concrete-look laminates and textured finishes. Works well for furniture parts, workbench panels and storage that does not hide its build.',
    palette: ['#2B2B2B', '#7B5B43', '#9C9C98'],
    traits: ['Exposed ply & raw edges', 'Dark woodgrain laminate', 'Concrete-look or textured faces', 'Visible machining details'],
  },
  Luxe: {
    name: 'Luxe',
    tagline: 'High-gloss acrylic and PU with crisp 2 mm edges.',
    description:
      'A reflective, high-finish profile for statement wardrobes, display fronts and bar units: high-gloss acrylic or PU lacquer over HDHMR, 2 mm ABS or PVC edges and careful packing. Fluted accents and veneer faces can be mixed in with a premium final check.',
    palette: ['#1E2A2B', '#C7A76C', '#E8E2D8'],
    traits: ['High-gloss acrylic shutters', 'PU / lacquer finish options', '2 mm ABS or PVC edges', 'Fluted and veneer accents'],
  },
}

type QuizQuestion = {
  id: string
  question: string
  hint?: string
  options: {
    label: string
    sub?: string
    swatch?: [string, string]
    scores: Partial<Record<StyleName, number>>
  }[]
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'panel-use',
    question: 'What will these panels be used for most?',
    options: [
      { label: 'Kitchen shutters and base unit panels', scores: { Contemporary: 3 } },
      { label: 'Wardrobes, lofts and open shelving', scores: { 'Warm Minimal': 3 } },
      { label: 'Pooja units, partitions and carved features', scores: { 'Classic Indian': 3 } },
      { label: 'Wash-area, utility and humid rooms', scores: { Coastal: 3 } },
      { label: 'Workbench, garage and utility storage parts', scores: { Industrial: 3 } },
      { label: 'Statement wardrobes, bar units and display fronts', scores: { Luxe: 3 } },
    ],
  },
  {
    id: 'core-material',
    question: 'Which board and core material do you reach for first?',
    options: [
      { label: 'MR or HDHMR ply under matte laminate', swatch: ['#2F3A38', '#E7E2D9'], scores: { Contemporary: 3 } },
      { label: 'BWR ply or natural teak veneer', swatch: ['#E9DFD1', '#B58A62'], scores: { 'Warm Minimal': 3 } },
      { label: 'Solid wood, MDF for carving and decorative laminate', swatch: ['#D9A441', '#7A2E1D'], scores: { 'Classic Indian': 3 } },
      { label: 'BWP marine ply, WPC or PVC foam board', swatch: ['#EAF1F0', '#6E9C9A'], scores: { Coastal: 3 } },
      { label: 'Exposed BWR ply or textured laminate', swatch: ['#2B2B2B', '#7B5B43'], scores: { Industrial: 3 } },
      { label: 'Moisture-resistant HDHMR for acrylic or PU finish', swatch: ['#1E2A2B', '#C7A76C'], scores: { Luxe: 3 } },
    ],
  },
  {
    id: 'edge-banding',
    question: 'What edge banding do you normally specify?',
    options: [
      { label: '2 mm PVC on exposed shutter edges', scores: { Contemporary: 3 } },
      { label: '0.8 mm woodgrain tape matched to veneer', scores: { 'Warm Minimal': 3 } },
      { label: 'Decorative or contrasting edge on carved and fluted panels', scores: { 'Classic Indian': 3 } },
      { label: 'Moisture-resistant PVC or ABS on all sealed edges', scores: { Coastal: 3 } },
      { label: 'Raw or dark edge with minimal tape', scores: { Industrial: 3 } },
      { label: '2 mm ABS or PVC in a matched premium finish', scores: { Luxe: 3 } },
    ],
  },
  {
    id: 'finish-priority',
    question: 'Which machining or finish detail matters most on delivery?',
    options: [
      { label: 'Flat, crisp matte faces with clean edge lines', scores: { Contemporary: 3 } },
      { label: 'Visible grain flow and soft-sheen woodgrain', scores: { 'Warm Minimal': 3 } },
      { label: 'Crisp jaali cuts and carved detail', scores: { 'Classic Indian': 3 } },
      { label: 'Sealed edges that hold up to humidity', scores: { Coastal: 3 } },
      { label: 'Honest raw texture and visible ply layers', scores: { Industrial: 3 } },
      { label: 'High-gloss reflective faces with flawless packing', scores: { Luxe: 3 } },
    ],
  },
  {
    id: 'boring',
    question: 'How do you handle shelf pins and hinge boring?',
    options: [
      { label: 'Standard 32 mm shelf-pin rows and hinge pattern', scores: { Contemporary: 3 } },
      { label: 'Minimal boring with simple adjustable shelves', scores: { 'Warm Minimal': 3 } },
      { label: 'Mix of standard boring and custom carved / display work', scores: { 'Classic Indian': 3 } },
      { label: 'Sealed, moisture-safe boring for humid rooms', scores: { Coastal: 3 } },
      { label: 'Utility boring with exposed hardware lines', scores: { Industrial: 3 } },
      { label: 'Custom hardware templates and concealed hinge patterns', scores: { Luxe: 3 } },
    ],
  },
  {
    id: 'batch',
    question: 'What does your typical cut-list batch look like?',
    options: [
      { label: 'Recurring 10–25 sheet kitchen and wardrobe batches', scores: { Contemporary: 3 } },
      { label: 'Small, careful batches of veneer and woodgrain panels', scores: { 'Warm Minimal': 3 } },
      { label: 'Mixed job lots with carved, jaali or fluted features', scores: { 'Classic Indian': 3 } },
      { label: 'Medium batches of moisture-resistant shutters and backs', scores: { Coastal: 3 } },
      { label: 'One-off utility panels, prototypes and trial cuts', scores: { Industrial: 3 } },
      { label: 'High-value feature batches with careful packing', scores: { Luxe: 3 } },
    ],
  },
]

export function scoreQuiz(answers: number[]): { style: StyleName; scores: Record<StyleName, number> } {
  const scores: Record<StyleName, number> = {
    Contemporary: 0,
    'Warm Minimal': 0,
    'Classic Indian': 0,
    Coastal: 0,
    Industrial: 0,
    Luxe: 0,
  }
  QUIZ_QUESTIONS.forEach((q, qi) => {
    const opt = q.options[answers[qi]]
    if (!opt) return
    for (const [style, points] of Object.entries(opt.scores)) {
      scores[style as StyleName] += points || 0
    }
  })
  const style = (Object.keys(scores) as StyleName[]).sort((a, b) => scores[b] - scores[a])[0]
  return { style, scores }
}
