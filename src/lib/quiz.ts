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
    tagline: 'Clean lines, calm surfaces, one confident focal point.',
    description:
      'You like interiors that feel current without trying too hard — open layouts, handle-less shutters, integrated lighting and a single statement piece that carries the room.',
    palette: ['#2F3A38', '#C9C2B8', '#B9813B'],
    traits: ['Handle-less cabinetry', 'Integrated profile lighting', 'Sculptural furniture', 'Neutral base + one accent'],
  },
  'Warm Minimal': {
    name: 'Warm Minimal',
    tagline: 'Less, but softer — wood, linen and honest materials.',
    description:
      'You want room to breathe. Warm wood tones, uncluttered counters, hidden storage and tactile fabrics make your home feel quiet and grounded.',
    palette: ['#E9DFD1', '#B58A62', '#3E3A34'],
    traits: ['Warm oak & teak tones', 'Full-height concealed storage', 'Linen and bouclé', 'Soft, layered lighting'],
  },
  'Classic Indian': {
    name: 'Classic Indian',
    tagline: 'Timeless craft, rich detail and a welcome that feels familiar.',
    description:
      'Carved jaali motifs, brass accents, solid wood furniture and warm colours give your home a rooted, celebratory feel that ages beautifully.',
    palette: ['#7A2E1D', '#D9A441', '#2E4B3F'],
    traits: ['Carved partitions & jaali', 'Brass hardware', 'Solid sheesham / teak', 'Warm, saturated textiles'],
  },
  Coastal: {
    name: 'Coastal',
    tagline: 'Light, airy and built for the sea breeze.',
    description:
      'You love daylight, pale woods, relaxed seating and easy-care finishes that stand up to humid weather while keeping the home bright and breezy.',
    palette: ['#EAF1F0', '#6E9C9A', '#D7B98E'],
    traits: ['Whitewashed & cane textures', 'Moisture-resistant plywood', 'Relaxed slip-covered sofas', 'Airy, light palettes'],
  },
  Industrial: {
    name: 'Industrial',
    tagline: 'Raw texture, black steel and honest craft.',
    description:
      'Exposed finishes, matte black metal, concrete-look surfaces and rich walnut storage give your space an urban, workshop-inspired character.',
    palette: ['#2B2B2B', '#7B5B43', '#9C9C98'],
    traits: ['Black metal frames & shelves', 'Concrete-look laminates', 'Ribbed glass & mesh', 'Exposed warm bulbs'],
  },
  Luxe: {
    name: 'Luxe',
    tagline: 'Layered lighting, marble and hotel-grade polish.',
    description:
      'Fluted panels, back-lit marble, brass inlays and dressed-up bedding create a home that feels considered, plush and quietly indulgent.',
    palette: ['#1E2A2B', '#C7A76C', '#E8E2D8'],
    traits: ['Back-lit marble & fluted panels', 'PU lacquer & veneer finishes', 'Layered cove lighting', 'Custom dressing units'],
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
    id: 'first-impression',
    question: 'When you walk into a home, what draws you first?',
    options: [
      { label: 'Clean lines and one bold statement piece', scores: { Contemporary: 3 } },
      { label: 'Warm wood and a feeling of calm', scores: { 'Warm Minimal': 3 } },
      { label: 'Carved details and a sense of tradition', scores: { 'Classic Indian': 3 } },
      { label: 'Daylight, pale floors and easy breezy lounging', scores: { Coastal: 3 } },
      { label: 'Raw textures, black steel and visible craft', scores: { Industrial: 3 } },
      { label: 'Fluted panels, marble and hotel-like polish', scores: { Luxe: 3 } },
    ],
  },
  {
    id: 'palette',
    question: 'Pick the palette that feels most like home.',
    options: [
      { label: 'Slate grey, stone white, a hint of brass', swatch: ['#2F3A38', '#E7E2D9'], scores: { Contemporary: 3 } },
      { label: 'Oat, clay and warm teak', swatch: ['#E9DFD1', '#B58A62'], scores: { 'Warm Minimal': 3 } },
      { label: 'Marigold, deep red and forest green', swatch: ['#D9A441', '#7A2E1D'], scores: { 'Classic Indian': 3 } },
      { label: 'Sea-glass blue, white and driftwood', swatch: ['#EAF1F0', '#6E9C9A'], scores: { Coastal: 3 } },
      { label: 'Charcoal, walnut and concrete grey', swatch: ['#2B2B2B', '#7B5B43'], scores: { Industrial: 3 } },
      { label: 'Ink green, cream and antique gold', swatch: ['#1E2A2B', '#C7A76C'], scores: { Luxe: 3 } },
    ],
  },
  {
    id: 'kitchen',
    question: 'Your ideal kitchen looks like…',
    options: [
      { label: 'Handle-less shutters, dark island, one sculptural pendant', scores: { Contemporary: 3, Luxe: 1 } },
      { label: 'Open shelves, warm oak, everything else tucked away', scores: { 'Warm Minimal': 3 } },
      { label: 'Brass handles, fluted shutters and a carved breakfast counter', scores: { 'Classic Indian': 3 } },
      { label: 'White cabinetry with cane details and plenty of daylight', scores: { Coastal: 3 } },
      { label: 'Matte black frames, open industrial shelving, concrete-look counters', scores: { Industrial: 3 } },
      { label: 'Back-lit stone, tall units and integrated appliances', scores: { Luxe: 3 } },
    ],
  },
  {
    id: 'storage',
    question: 'How should storage look in your bedrooms?',
    options: [
      { label: 'Floor-to-ceiling, handle-less, almost invisible', scores: { Contemporary: 3 } },
      { label: 'Warm wood shutters with soft grain and simple knobs', scores: { 'Warm Minimal': 3 } },
      { label: 'Dressing unit with a carved mirror and brass pulls', scores: { 'Classic Indian': 3 } },
      { label: 'Shutter-and-cane wardrobe with loose linen curtains', scores: { Coastal: 3 } },
      { label: 'Black steel + walnut open wardrobe system', scores: { Industrial: 3 } },
      { label: 'Glass-front walk-in with internal lighting', scores: { Luxe: 3 } },
    ],
  },
  {
    id: 'material',
    question: 'Which material do you absolutely love?',
    options: [
      { label: 'Matte laminate & fluted panels', scores: { Contemporary: 3 } },
      { label: 'Natural oak / teak veneer', scores: { 'Warm Minimal': 3 } },
      { label: 'Solid sheesham & brass inlay', scores: { 'Classic Indian': 3 } },
      { label: 'Cane, rattan & whitewashed wood', scores: { Coastal: 3 } },
      { label: 'Blackened metal & textured walnut', scores: { Industrial: 3 } },
      { label: 'Italian marble & high-gloss PU', scores: { Luxe: 3 } },
    ],
  },
  {
    id: 'weekend',
    question: 'A free Sunday at home looks like…',
    options: [
      { label: 'Music, coffee and a magazine on a clean-lined sofa', scores: { Contemporary: 2 } },
      { label: 'Slow breakfast by the window with nothing to tidy', scores: { 'Warm Minimal': 2, Coastal: 1 } },
      { label: 'Family over for a festive lunch around a six-seater', scores: { 'Classic Indian': 2 } },
      { label: 'Feet up on a relaxed sofa, windows open, sea breeze', scores: { Coastal: 2 } },
      { label: 'A podcast at the workbench or a project in the balcony', scores: { Industrial: 2 } },
      { label: 'A long bath, dressed-up bed and a quiet glass of something', scores: { Luxe: 2 } },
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
