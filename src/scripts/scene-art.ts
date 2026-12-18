import sharp from 'sharp'

/**
 * Gracewood editorial illustration system.
 * Generates cohesive, brand-palette interior scenes (SVG → PNG via sharp) used as seeded media art.
 * Every scene is intentionally text-free so cards, heroes and galleries look like one visual family.
 */

export type SceneName = 'kitchen' | 'wardrobe' | 'bedroom' | 'living' | 'dining' | 'vanity' | 'study' | 'factory' | 'exterior' | 'abstract'

type Palette = {
  wallA: string
  wallB: string
  floorA: string
  floorB: string
  wood: string
  woodDark: string
  accent: string
  accentSoft: string
  textile: string
  plant: string
  glow: string
  line: string
}

const PALETTES: Record<string, Palette> = {
  ever: { wallA: '#21403A', wallB: '#2E564A', floorA: '#14241F', floorB: '#1C3029', wood: '#C08A4E', woodDark: '#7A5530', accent: '#E9C68E', accentSoft: '#B9813B', textile: '#EADFCB', plant: '#7D9B74', glow: '#F5D9A0', line: '#0E1B17' },
  terra: { wallA: '#EFE2D0', wallB: '#E2CBB0', floorA: '#9A6E4F', floorB: '#7C563D', wood: '#B9813B', woodDark: '#6B4A2B', accent: '#1F3A32', accentSoft: '#C98A55', textile: '#FAF3E7', plant: '#5F7F63', glow: '#FFE9BD', line: '#5B4630' },
  sage: { wallA: '#E3E9DD', wallB: '#C7D5C6', floorA: '#55675A', floorB: '#3E4E43', wood: '#B98B55', woodDark: '#6E5433', accent: '#1F3A32', accentSoft: '#D8B27C', textile: '#FBF7EE', plant: '#4C6B56', glow: '#FFF1CC', line: '#3C4A40' },
  clay: { wallA: '#E8CEB9', wallB: '#D3A98C', floorA: '#5A4130', floorB: '#3F2C20', wood: '#B27A46', woodDark: '#5E3F24', accent: '#2C4E43', accentSoft: '#F0D5AF', textile: '#F6E9D8', plant: '#5E7A60', glow: '#FFE3B0', line: '#3A2618' },
  dusk: { wallA: '#2F2B2A', wallB: '#493E37', floorA: '#171412', floorB: '#241D18', wood: '#B9813B', woodDark: '#6A4A2B', accent: '#E8C48C', accentSoft: '#E2B878', textile: '#E9DFD1', plant: '#6D8C6E', glow: '#FFD9A0', line: '#120F0D' },
  teal: { wallA: '#26393B', wallB: '#365055', floorA: '#141F21', floorB: '#1E2C2F', wood: '#C99259', woodDark: '#7B5A35', accent: '#F0D6A6', accentSoft: '#D9B27A', textile: '#EDE4D6', plant: '#6C8E84', glow: '#FCE3B2', line: '#0D1618' },
  before: { wallA: '#EBE7E0', wallB: '#D9D4CB', floorA: '#B7B1A7', floorB: '#A09A90', wood: '#BDB7AC', woodDark: '#969085', accent: '#827D74', accentSoft: '#ABA69C', textile: '#F3F0EA', plant: '#A9AEA2', glow: '#F6F2EA', line: '#6F6B63' },
}

export const PALETTE_KEYS = Object.keys(PALETTES)

/* ------------------------------------------------------------------ */
/* primitives                                                          */
/* ------------------------------------------------------------------ */

function defs(p: Palette) {
  return `<defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.wallA}"/><stop offset="1" stop-color="${p.wallB}"/></linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.floorA}"/><stop offset="1" stop-color="${p.floorB}"/></linearGradient>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.glow}"/><stop offset="0.7" stop-color="${p.accentSoft}"/><stop offset="1" stop-color="${p.accentSoft}"/></linearGradient>
    <linearGradient id="woodg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.wood}"/><stop offset="1" stop-color="${p.woodDark}"/></linearGradient>
    <radialGradient id="glowRad" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${p.glow}" stop-opacity="0.75"/><stop offset="1" stop-color="${p.glow}" stop-opacity="0"/></radialGradient>
    <radialGradient id="softLight" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffffff" stop-opacity="0.28"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
  </defs>`
}

const W = 1200
const H = 900
const FLOOR_Y = 690

function base(p: Palette, opts: { floor?: boolean } = {}) {
  return `<rect width="${W}" height="${H}" fill="url(#wall)"/>
  <ellipse cx="300" cy="120" rx="460" ry="320" fill="url(#softLight)"/>
  ${opts.floor === false ? '' : `<rect y="${FLOOR_Y}" width="${W}" height="${H - FLOOR_Y}" fill="url(#floor)"/><rect y="${FLOOR_Y}" width="${W}" height="5" fill="${p.line}" opacity="0.35"/>`}`
}

function arch(x: number, y: number, w: number, h: number, p: Palette, opts: { mullion?: boolean; frame?: number; glow?: boolean } = {}) {
  const { mullion = true, frame = 10, glow = true } = opts
  const r = w / 2
  const d = `M ${x} ${y + h} L ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} L ${x + w} ${y + h} Z`
  return `${glow ? `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w * 0.85}" ry="${h * 0.62}" fill="url(#glowRad)" opacity="0.55"/>` : ''}
  <path d="${d}" fill="url(#sky)" opacity="0.95"/>
  <path d="M ${x + 8} ${y + h - 60} Q ${x + w * 0.3} ${y + h - 130} ${x + w * 0.55} ${y + h - 80} T ${x + w - 8} ${y + h - 70} L ${x + w - 8} ${y + h - 8} L ${x + 8} ${y + h - 8} Z" fill="${p.plant}" opacity="0.38"/>
  <path d="M ${x + 8} ${y + h - 30} Q ${x + w * 0.4} ${y + h - 80} ${x + w - 8} ${y + h - 34} L ${x + w - 8} ${y + h - 8} L ${x + 8} ${y + h - 8} Z" fill="${p.plant}" opacity="0.5"/>
  ${mullion ? `<line x1="${x + w / 2}" y1="${y}" x2="${x + w / 2}" y2="${y + h}" stroke="${p.wallA}" stroke-width="8" opacity="0.85"/><line x1="${x}" y1="${y + h * 0.6}" x2="${x + w}" y2="${y + h * 0.6}" stroke="${p.wallA}" stroke-width="8" opacity="0.85"/>` : ''}
  <path d="${d}" fill="none" stroke="${p.accentSoft}" stroke-width="${frame}" opacity="0.9"/>
  <rect x="${x - 14}" y="${y + h}" width="${w + 28}" height="12" rx="4" fill="${p.accentSoft}" opacity="0.9"/>`
}

function slats(x: number, y: number, w: number, h: number, n: number, color: string, opacity = 0.32) {
  let s = ''
  for (let i = 0; i < n; i++) {
    const lx = x + (w / n) * i + w / n / 2
    s += `<line x1="${lx}" y1="${y}" x2="${lx}" y2="${y + h}" stroke="${color}" stroke-width="${Math.max(2, w / n / 3)}" opacity="${opacity}"/>`
  }
  return s
}

function plant(x: number, y: number, s: number, p: Palette) {
  // y = floor/table line where pot sits
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="4" rx="52" ry="10" fill="${p.line}" opacity="0.18"/>
    <path d="M -30 -58 L 30 -58 L 22 0 L -22 0 Z" fill="${p.accentSoft}"/>
    <rect x="-34" y="-66" width="68" height="12" rx="5" fill="${p.accent}" opacity="0.8"/>
    <path d="M 0 -60 C -6 -110 -34 -138 -58 -150 C -36 -112 -22 -84 0 -60 Z" fill="${p.plant}"/>
    <path d="M 0 -60 C 8 -118 34 -152 64 -170 C 40 -126 22 -92 0 -60 Z" fill="${p.plant}" opacity="0.9"/>
    <path d="M 0 -62 C -2 -124 2 -160 -8 -206 C 16 -162 18 -112 0 -62 Z" fill="${p.plant}" opacity="0.78"/>
    <path d="M -4 -60 C -30 -84 -58 -92 -78 -92 C -54 -74 -30 -64 -4 -60 Z" fill="${p.plant}" opacity="0.7"/>
  </g>`
}

function pendant(x: number, top: number, drop: number, r: number, p: Palette) {
  const y = top + drop
  return `<line x1="${x}" y1="${top}" x2="${x}" y2="${y - r * 0.8}" stroke="${p.line}" stroke-width="3" opacity="0.55"/>
  <circle cx="${x}" cy="${y + r * 0.5}" r="${r * 3.4}" fill="url(#glowRad)" opacity="0.9"/>
  <path d="M ${x - r} ${y} A ${r} ${r} 0 0 1 ${x + r} ${y} L ${x + r * 0.42} ${y - r * 0.9} L ${x - r * 0.42} ${y - r * 0.9} Z" fill="${p.accent}"/>
  <path d="M ${x - r} ${y} L ${x + r} ${y}" stroke="${p.accentSoft}" stroke-width="6" stroke-linecap="round"/>
  <circle cx="${x}" cy="${y + 10}" r="${r * 0.3}" fill="${p.glow}"/>`
}

function rug(cx: number, cy: number, rx: number, ry: number, p: Palette, opacity = 0.4) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${p.textile}" opacity="${opacity}"/>
  <ellipse cx="${cx}" cy="${cy}" rx="${rx * 0.82}" ry="${ry * 0.72}" fill="none" stroke="${p.accentSoft}" stroke-width="4" opacity="0.5"/>`
}

/* ------------------------------------------------------------------ */
/* scenes                                                              */
/* ------------------------------------------------------------------ */

function sceneKitchen(p: Palette) {
  return `${base(p)}
  ${arch(110, 130, 330, 520, p)}
  <!-- open shelf with jars -->
  <rect x="500" y="300" width="180" height="10" rx="4" fill="${p.woodDark}"/>
  <rect x="520" y="252" width="26" height="48" rx="5" fill="${p.accentSoft}"/>
  <rect x="556" y="236" width="30" height="64" rx="5" fill="${p.textile}"/>
  <rect x="598" y="262" width="24" height="38" rx="5" fill="${p.accent}"/>
  <path d="M 626 250 q 26 -10 26 26 v 24 h -26 Z" fill="${p.plant}" opacity="0.85"/>
  <!-- tall units -->
  <rect x="770" y="96" width="350" height="594" rx="12" fill="url(#woodg)"/>
  ${slats(782, 108, 326, 250, 26, p.woodDark, 0.35)}
  <line x1="770" y1="366" x2="1120" y2="366" stroke="${p.woodDark}" stroke-width="5" opacity="0.55"/>
  <rect x="778" y="380" width="334" height="300" rx="8" fill="${p.woodDark}" opacity="0.55"/>
  <rect x="872" y="420" width="12" height="120" rx="6" fill="${p.accent}"/>
  <rect x="1006" y="420" width="12" height="120" rx="6" fill="${p.accent}"/>
  <!-- island / counter -->
  <rect x="620" y="560" width="470" height="30" rx="8" fill="${p.textile}"/>
  <rect x="650" y="590" width="410" height="100" fill="${p.woodDark}"/>
  ${slats(660, 600, 390, 80, 22, p.line, 0.28)}
  <rect x="60" y="612" width="560" height="26" rx="8" fill="${p.textile}"/>
  <rect x="80" y="638" width="520" height="52" fill="${p.woodDark}"/>
  <rect x="200" y="656" width="120" height="8" rx="4" fill="${p.accent}"/>
  <rect x="380" y="656" width="120" height="8" rx="4" fill="${p.accent}"/>
  ${plant(150, 612, 0.78, p)}
  <!-- bowl on island -->
  <path d="M 860 560 q 44 34 88 0 Z" fill="${p.accent}" opacity="0.85"/>
  ${pendant(520, 0, 186, 46, p)}
  ${pendant(650, 0, 130, 38, p)}
  <rect y="${FLOOR_Y}" width="${W}" height="4" fill="${p.line}" opacity="0.3"/>`
}

function sceneWardrobe(p: Palette) {
  return `${base(p)}
  ${arch(96, 150, 260, 480, p)}
  ${rug(380, 762, 300, 44, p, 0.36)}
  <!-- wardrobe -->
  <rect x="500" y="84" width="600" height="606" rx="10" fill="url(#woodg)"/>
  <rect x="500" y="84" width="600" height="36" rx="8" fill="${p.woodDark}" opacity="0.7"/>
  <rect x="516" y="136" width="182" height="536" rx="6" fill="${p.wood}" opacity="0.9"/>
  <rect x="709" y="136" width="182" height="536" rx="6" fill="${p.woodDark}" opacity="0.6"/>
  <rect x="902" y="136" width="182" height="536" rx="6" fill="${p.wood}" opacity="0.9"/>
  ${slats(528, 150, 158, 510, 12, p.woodDark, 0.26)}
  ${slats(914, 150, 158, 510, 12, p.woodDark, 0.26)}
  <rect x="682" y="370" width="10" height="150" rx="5" fill="${p.accent}"/>
  <rect x="726" y="370" width="10" height="150" rx="5" fill="${p.accent}"/>
  <rect x="888" y="370" width="10" height="150" rx="5" fill="${p.accent}"/>
  <!-- bench -->
  <rect x="110" y="612" width="310" height="42" rx="14" fill="${p.textile}"/>
  <rect x="110" y="654" width="310" height="16" fill="${p.woodDark}"/>
  <rect x="140" y="670" width="14" height="40" fill="${p.woodDark}"/>
  <rect x="376" y="670" width="14" height="40" fill="${p.woodDark}"/>
  <rect x="150" y="566" width="70" height="48" rx="12" fill="${p.accentSoft}" opacity="0.85"/>
  <rect x="236" y="576" width="56" height="40" rx="12" fill="${p.accent}" opacity="0.75"/>
  ${plant(1120, 690, 0.95, p)}
  ${pendant(420, 0, 170, 34, p)}
  <ellipse cx="265" cy="590" rx="200" ry="120" fill="url(#softLight)" opacity="0.6"/>`
}

function sceneBedroom(p: Palette) {
  return `${base(p)}
  ${arch(880, 140, 220, 470, p)}
  <!-- upholstered arched headboard -->
  <path d="M 350 640 L 350 400 A 250 250 0 0 1 850 400 L 850 640 Z" fill="${p.accentSoft}" opacity="0.9"/>
  ${Array.from({ length: 9 })
    .map((_, i) => `<line x1="${372 + i * 57}" y1="${330 + Math.abs(4 - i) * 16}" x2="${372 + i * 57}" y2="636" stroke="${p.woodDark}" stroke-width="3" opacity="0.28"/>`)
    .join('')}
  <!-- bed -->
  <rect x="300" y="628" width="600" height="80" rx="14" fill="${p.woodDark}"/>
  <rect x="318" y="566" width="564" height="70" rx="18" fill="${p.textile}"/>
  <rect x="358" y="520" width="170" height="62" rx="18" fill="${p.textile}"/>
  <rect x="672" y="520" width="170" height="62" rx="18" fill="${p.textile}"/>
  <rect x="360" y="524" width="164" height="52" rx="16" fill="${p.accentSoft}" opacity="0.5"/>
  <rect x="676" y="524" width="164" height="52" rx="16" fill="${p.accentSoft}" opacity="0.5"/>
  <rect x="560" y="592" width="330" height="46" rx="12" fill="${p.accent}" opacity="0.88"/>
  ${slats(580, 600, 290, 30, 18, p.line, 0.18)}
  <!-- nightstands -->
  <rect x="160" y="600" width="118" height="104" rx="10" fill="url(#woodg)"/>
  <rect x="180" y="636" width="78" height="8" rx="4" fill="${p.accent}"/>
  <rect x="922" y="600" width="118" height="104" rx="10" fill="url(#woodg)"/>
  <rect x="942" y="636" width="78" height="8" rx="4" fill="${p.accent}"/>
  <line x1="219" y1="600" x2="219" y2="520" stroke="${p.line}" stroke-width="4" opacity="0.6"/>
  <path d="M 180 554 A 40 34 0 0 1 258 554 Z" fill="${p.accent}"/>
  <circle cx="219" cy="562" r="70" fill="url(#glowRad)"/>
  <line x1="981" y1="600" x2="981" y2="520" stroke="${p.line}" stroke-width="4" opacity="0.6"/>
  <path d="M 942 554 A 40 34 0 0 1 1020 554 Z" fill="${p.accent}"/>
  <circle cx="981" cy="562" r="70" fill="url(#glowRad)"/>
  ${rug(600, 796, 380, 40, p, 0.3)}`
}

function sceneLiving(p: Palette) {
  return `${base(p)}
  ${arch(90, 110, 300, 520, p)}
  ${arch(430, 190, 230, 440, p, { mullion: true })}
  ${rug(640, 778, 440, 48, p, 0.32)}
  <!-- sofa -->
  <rect x="530" y="470" width="580" height="130" rx="30" fill="${p.accentSoft}" opacity="0.85"/>
  <rect x="520" y="560" width="600" height="110" rx="26" fill="${p.textile}"/>
  <rect x="500" y="540" width="70" height="140" rx="26" fill="${p.textile}" opacity="0.92"/>
  <rect x="1070" y="540" width="70" height="140" rx="26" fill="${p.textile}" opacity="0.92"/>
  <rect x="566" y="488" width="150" height="96" rx="20" fill="${p.wood}" opacity="0.9"/>
  <rect x="736" y="488" width="150" height="96" rx="20" fill="${p.accent}" opacity="0.8"/>
  <rect x="906" y="488" width="150" height="96" rx="20" fill="${p.woodDark}" opacity="0.75"/>
  <line x1="550" y1="670" x2="550" y2="712" stroke="${p.woodDark}" stroke-width="12" stroke-linecap="round"/>
  <line x1="1090" y1="670" x2="1090" y2="712" stroke="${p.woodDark}" stroke-width="12" stroke-linecap="round"/>
  <!-- coffee table + vase -->
  <ellipse cx="230" cy="640" rx="150" ry="34" fill="${p.woodDark}" opacity="0.55"/>
  <rect x="150" y="600" width="160" height="26" rx="12" fill="url(#woodg)"/>
  <rect x="196" y="626" width="12" height="70" fill="${p.woodDark}"/>
  <rect x="252" y="626" width="12" height="70" fill="${p.woodDark}"/>
  <rect x="212" y="556" width="34" height="46" rx="8" fill="${p.accent}"/>
  <path d="M 228 558 C 222 530 200 520 190 512 C 204 532 214 546 228 558 Z" fill="${p.plant}"/>
  <path d="M 232 558 C 240 528 258 516 272 508 C 258 530 246 544 232 558 Z" fill="${p.plant}" opacity="0.85"/>
  <!-- floor lamp -->
  <line x1="1140" y1="690" x2="1140" y2="300" stroke="${p.line}" stroke-width="7" opacity="0.6"/>
  <path d="M 1140 300 Q 1140 230 1076 226" fill="none" stroke="${p.line}" stroke-width="7" opacity="0.6"/>
  <path d="M 1040 228 A 38 40 0 0 1 1116 228 Z" fill="${p.accent}"/>
  <circle cx="1078" cy="246" r="86" fill="url(#glowRad)"/>
  ${plant(430, 690, 0.7, p)}
  <ellipse cx="640" cy="360" rx="420" ry="180" fill="url(#softLight)" opacity="0.35"/>`
}

function sceneDining(p: Palette) {
  return `${base(p)}
  ${arch(90, 120, 290, 500, p)}
  <!-- sideboard -->
  <rect x="820" y="470" width="300" height="170" rx="10" fill="url(#woodg)"/>
  ${slats(832, 482, 276, 146, 20, p.woodDark, 0.32)}
  <rect x="906" y="520" width="10" height="70" rx="5" fill="${p.accent}"/>
  <rect x="1024" y="520" width="10" height="70" rx="5" fill="${p.accent}"/>
  <rect x="820" y="640" width="18" height="50" fill="${p.woodDark}"/>
  <rect x="1102" y="640" width="18" height="50" fill="${p.woodDark}"/>
  <rect x="890" y="392" width="60" height="78" rx="10" fill="${p.accent}"/>
  <path d="M 920 394 C 900 340 860 320 838 310 C 866 342 892 368 920 394 Z" fill="${p.plant}"/>
  <path d="M 922 394 C 940 340 972 314 1000 300 C 976 336 950 366 922 394 Z" fill="${p.plant}" opacity="0.85"/>
  <!-- chairs behind table -->
  <rect x="300" y="440" width="110" height="150" rx="22" fill="${p.accentSoft}" opacity="0.85"/>
  <rect x="520" y="440" width="110" height="150" rx="22" fill="${p.wood}" opacity="0.9"/>
  <rect x="740" y="440" width="110" height="150" rx="22" fill="${p.accentSoft}" opacity="0.85"/>
  <!-- table -->
  <rect x="170" y="560" width="860" height="26" rx="10" fill="${p.wood}"/>
  <rect x="170" y="584" width="860" height="10" fill="${p.woodDark}" opacity="0.55"/>
  <rect x="238" y="594" width="22" height="120" rx="6" fill="${p.woodDark}"/>
  <rect x="940" y="594" width="22" height="120" rx="6" fill="${p.woodDark}"/>
  <rect x="500" y="566" width="200" height="8" rx="4" fill="${p.textile}" opacity="0.8"/>
  <rect x="560" y="512" width="46" height="50" rx="8" fill="${p.textile}"/>
  <circle cx="584" cy="506" r="16" fill="${p.accent}" opacity="0.85"/>
  ${pendant(470, 0, 180, 42, p)}
  ${pendant(600, 0, 130, 46, p)}
  ${pendant(730, 0, 180, 42, p)}
  ${rug(600, 790, 400, 42, p, 0.3)}`
}

function sceneVanity(p: Palette) {
  return `${base(p)}
  <circle cx="560" cy="330" r="210" fill="url(#glowRad)"/>
  <circle cx="560" cy="330" r="176" fill="url(#sky)"/>
  <circle cx="560" cy="330" r="176" fill="none" stroke="${p.accentSoft}" stroke-width="14"/>
  <path d="M 470 250 Q 520 400 640 430" fill="none" stroke="#ffffff" stroke-width="10" opacity="0.22" stroke-linecap="round"/>
  <!-- fluted vanity -->
  <rect x="150" y="520" width="880" height="170" rx="12" fill="url(#woodg)"/>
  ${slats(166, 532, 848, 146, 46, p.woodDark, 0.34)}
  <rect x="130" y="500" width="920" height="26" rx="8" fill="${p.textile}"/>
  <!-- basin + tap -->
  <rect x="450" y="474" width="220" height="30" rx="14" fill="${p.textile}"/>
  <rect x="470" y="480" width="180" height="14" rx="7" fill="${p.woodDark}" opacity="0.25"/>
  <path d="M 560 474 L 560 410 Q 560 384 590 384" fill="none" stroke="${p.accentSoft}" stroke-width="10" stroke-linecap="round"/>
  <!-- towels + vase -->
  <rect x="250" y="420" width="16" height="82" rx="6" fill="${p.woodDark}"/>
  <rect x="214" y="436" width="52" height="64" rx="8" fill="${p.accentSoft}" opacity="0.9"/>
  <rect x="900" y="440" width="60" height="62" rx="10" fill="${p.accent}"/>
  <path d="M 930 442 C 912 400 884 384 868 376 C 888 400 910 420 930 442 Z" fill="${p.plant}"/>
  ${plant(1080, 690, 0.82, p)}
  ${pendant(300, 0, 190, 30, p)}
  ${pendant(820, 0, 190, 30, p)}
  ${rug(560, 790, 400, 44, p, 0.3)}`
}

function sceneStudy(p: Palette) {
  return `${base(p)}
  ${arch(90, 140, 230, 440, p)}
  <!-- shelves -->
  <rect x="640" y="180" width="430" height="14" rx="6" fill="${p.woodDark}"/>
  <rect x="660" y="96" width="30" height="84" rx="5" fill="${p.accentSoft}"/>
  <rect x="696" y="76" width="36" height="104" rx="5" fill="${p.accent}"/>
  <rect x="738" y="110" width="26" height="70" rx="5" fill="${p.textile}"/>
  <rect x="770" y="88" width="34" height="92" rx="5" fill="${p.plant}" opacity="0.85"/>
  <rect x="880" y="104" width="120" height="76" rx="10" fill="${p.accentSoft}" opacity="0.75"/>
  <rect x="640" y="356" width="430" height="14" rx="6" fill="${p.woodDark}"/>
  <rect x="680" y="292" width="52" height="64" rx="8" fill="${p.textile}"/>
  <rect x="746" y="276" width="40" height="80" rx="8" fill="${p.accent}"/>
  <circle cx="840" cy="330" r="26" fill="${p.plant}" opacity="0.8"/>
  <!-- desk -->
  <rect x="120" y="560" width="720" height="24" rx="8" fill="url(#woodg)"/>
  <rect x="170" y="584" width="220" height="110" rx="6" fill="${p.woodDark}"/>
  <rect x="190" y="620" width="80" height="8" rx="4" fill="${p.accent}"/>
  <rect x="190" y="652" width="80" height="8" rx="4" fill="${p.accent}"/>
  <rect x="640" y="584" width="16" height="110" fill="${p.woodDark}"/>
  <!-- laptop + lamp -->
  <rect x="440" y="500" width="150" height="60" rx="8" fill="${p.accent}" opacity="0.9"/>
  <rect x="356" y="540" width="150" height="20" rx="6" fill="${p.woodDark}"/>
  <rect x="900" y="500" width="20" height="190" fill="${p.woodDark}" opacity="0.4"/>
  <path d="M 280 560 L 300 470 Q 304 452 322 452 L 372 452 Q 390 452 392 470 L 406 560" fill="none"/>
  <path d="M 296 470 L 316 384" stroke="${p.woodDark}" stroke-width="10" stroke-linecap="round"/>
  <path d="M 288 392 L 356 356 L 380 396 L 310 412 Z" fill="${p.accent}"/>
  <circle cx="340" cy="420" r="72" fill="url(#glowRad)"/>
  <!-- chair -->
  <rect x="520" y="430" width="150" height="160" rx="30" fill="${p.accentSoft}" opacity="0.9"/>
  <rect x="506" y="560" width="180" height="40" rx="18" fill="${p.woodDark}" opacity="0.85"/>
  <line x1="530" y1="600" x2="530" y2="694" stroke="${p.woodDark}" stroke-width="10" stroke-linecap="round"/>
  <line x1="662" y1="600" x2="662" y2="694" stroke="${p.woodDark}" stroke-width="10" stroke-linecap="round"/>
  ${rug(480, 776, 360, 44, p, 0.3)}
  ${plant(1080, 690, 0.9, p)}`
}

function sceneFactory(p: Palette) {
  const dk = `#131E1C`
  return `<rect width="${W}" height="${H}" fill="${p.wallB}"/>
  <rect width="${W}" height="${H}" fill="${dk}" opacity="0.35"/>
  <ellipse cx="600" cy="140" rx="620" ry="260" fill="url(#softLight)" opacity="0.35"/>
  <rect y="640" width="${W}" height="${H - 640}" fill="${p.floorB}"/>
  <rect y="638" width="${W}" height="4" fill="${p.line}" opacity="0.5"/>
  <!-- roof strip lights -->
  ${[220, 600, 980].map((x) => `<rect x="${x - 90}" y="46" width="180" height="16" rx="8" fill="${p.glow}" opacity="0.85"/><ellipse cx="${x}" cy="90" rx="150" ry="46" fill="url(#glowRad)" opacity="0.8"/>`).join('')}
  <!-- CNC machine -->
  <rect x="70" y="290" width="440" height="350" rx="18" fill="${p.woodDark}"/>
  <rect x="94" y="314" width="392" height="250" rx="10" fill="${dk}" opacity="0.55"/>
  <rect x="110" y="330" width="360" height="16" rx="6" fill="${p.accent}"/>
  <rect x="270" y="322" width="56" height="86" rx="8" fill="${p.accentSoft}"/>
  <circle cx="298" cy="420" r="14" fill="${p.glow}"/>
  <circle cx="298" cy="420" r="46" fill="url(#glowRad)"/>
  <!-- panel being cut -->
  <rect x="140" y="470" width="300" height="26" rx="4" fill="${p.wood}"/>
  ${slats(150, 478, 280, 10, 14, p.line, 0.3)}
  <!-- dots / dust -->
  <circle cx="250" cy="452" r="4" fill="${p.glow}" opacity="0.9"/>
  <circle cx="330" cy="446" r="3" fill="${p.glow}" opacity="0.7"/>
  <circle cx="356" cy="458" r="5" fill="${p.glow}" opacity="0.6"/>
  <!-- leaning sheet panels -->
  <g transform="rotate(-8 620 520)">
    <rect x="560" y="250" width="200" height="420" rx="8" fill="${p.wood}"/>
    <rect x="582" y="274" width="156" height="370" rx="4" fill="${p.woodDark}" opacity="0.35"/>
  </g>
  <g transform="rotate(-3 800 520)">
    <rect x="740" y="230" width="200" height="440" rx="8" fill="${p.woodDark}"/>
    <rect x="762" y="254" width="156" height="392" rx="4" fill="${p.wood}" opacity="0.75"/>
    ${slats(774, 266, 132, 368, 8, p.woodDark, 0.3)}
  </g>
  <g transform="rotate(4 960 520)">
    <rect x="900" y="270" width="190" height="400" rx="8" fill="${p.wood}" opacity="0.92"/>
    <rect x="920" y="294" width="150" height="352" rx="4" fill="${p.accentSoft}" opacity="0.45"/>
  </g>
  <!-- gear / blade motif -->
  <circle cx="992" cy="262" r="74" fill="none" stroke="${p.accent}" stroke-width="14" stroke-dasharray="18 14"/>
  <circle cx="992" cy="262" r="34" fill="${p.accentSoft}"/>
  <circle cx="992" cy="262" r="12" fill="${dk}"/>
  <!-- stacked boards on trolley -->
  <rect x="560" y="660" width="430" height="18" rx="6" fill="${p.woodDark}"/>
  <rect x="580" y="636" width="390" height="18" rx="6" fill="${p.wood}"/>
  <rect x="600" y="612" width="350" height="18" rx="6" fill="${p.accentSoft}"/>
  <circle cx="640" cy="716" r="24" fill="${dk}"/><circle cx="640" cy="716" r="10" fill="${p.accentSoft}"/>
  <circle cx="910" cy="716" r="24" fill="${dk}"/><circle cx="910" cy="716" r="10" fill="${p.accentSoft}"/>`
}

function sceneExterior(p: Palette) {
  return `<rect width="${W}" height="${H}" fill="url(#sky)"/>
  <circle cx="880" cy="230" r="120" fill="${p.glow}" opacity="0.95"/>
  <circle cx="880" cy="230" r="230" fill="url(#glowRad)" opacity="0.9"/>
  <path d="M 0 560 Q 220 430 480 520 T 1200 500 L 1200 900 L 0 900 Z" fill="${p.plant}" opacity="0.45"/>
  <path d="M 0 640 Q 300 540 640 620 T 1200 590 L 1200 900 L 0 900 Z" fill="${p.plant}" opacity="0.65"/>
  <!-- modern villa -->
  <rect x="150" y="430" width="520" height="290" fill="${p.woodDark}"/>
  <rect x="130" y="408" width="620" height="30" rx="8" fill="${p.line}" opacity="0.7"/>
  <rect x="640" y="500" width="330" height="220" fill="${p.wood}" opacity="0.92"/>
  <rect x="626" y="484" width="360" height="22" rx="6" fill="${p.line}" opacity="0.7"/>
  <!-- glowing arch windows -->
  <path d="M 200 690 L 200 560 A 62 62 0 0 1 324 560 L 324 690 Z" fill="${p.glow}" opacity="0.92"/>
  <path d="M 370 690 L 370 560 A 62 62 0 0 1 494 560 L 494 690 Z" fill="${p.glow}" opacity="0.85"/>
  <rect x="550" y="540" width="86" height="170" rx="8" fill="${p.wood}" opacity="0.85"/>
  ${slats(560, 552, 66, 150, 7, p.woodDark, 0.35)}
  <rect x="676" y="560" width="180" height="140" rx="8" fill="${p.glow}" opacity="0.85"/>
  <line x1="766" y1="560" x2="766" y2="700" stroke="${p.woodDark}" stroke-width="8"/>
  <line x1="676" y1="630" x2="856" y2="630" stroke="${p.woodDark}" stroke-width="8"/>
  <rect x="900" y="560" width="60" height="160" rx="6" fill="${p.woodDark}" opacity="0.85"/>
  <!-- trees -->
  <rect x="1050" y="560" width="18" height="160" fill="${p.line}" opacity="0.6"/>
  <circle cx="1059" cy="520" r="84" fill="${p.plant}"/>
  <circle cx="1010" cy="560" r="54" fill="${p.plant}" opacity="0.85"/>
  <rect x="66" y="590" width="14" height="130" fill="${p.line}" opacity="0.55"/>
  <circle cx="73" cy="560" r="56" fill="${p.plant}" opacity="0.9"/>
  <!-- foreground -->
  <rect y="712" width="${W}" height="188" fill="${p.floorA}" opacity="0.55"/>
  <path d="M 300 900 L 430 720 L 560 720 L 700 900 Z" fill="${p.textile}" opacity="0.4"/>
  <ellipse cx="600" cy="600" rx="540" ry="240" fill="url(#softLight)" opacity="0.25"/>`
}

function sceneAbstract(p: Palette) {
  return `<rect width="${W}" height="${H}" fill="url(#wall)"/>
  <circle cx="880" cy="250" r="230" fill="url(#glowRad)" opacity="0.65"/>
  <circle cx="880" cy="250" r="150" fill="${p.accent}" opacity="0.22"/>
  <path d="M 100 900 L 100 430 A 210 210 0 0 1 520 430 L 520 900 Z" fill="${p.wood}" opacity="0.28"/>
  <path d="M 330 900 L 330 560 A 150 150 0 0 1 630 560 L 630 900 Z" fill="${p.textile}" opacity="0.16"/>
  <path d="M 640 900 L 640 380 A 140 140 0 0 1 920 380 L 920 900 Z" fill="${p.accentSoft}" opacity="0.35"/>
  ${slats(960, 320, 200, 580, 12, p.accentSoft, 0.35)}
  <line x1="80" y1="820" x2="1120" y2="820" stroke="${p.accentSoft}" stroke-width="3" opacity="0.4"/>
  <circle cx="880" cy="250" r="150" fill="none" stroke="${p.accent}" stroke-width="3" opacity="0.5"/>`
}

const SCENES: Record<SceneName, (p: Palette) => string> = {
  kitchen: sceneKitchen,
  wardrobe: sceneWardrobe,
  bedroom: sceneBedroom,
  living: sceneLiving,
  dining: sceneDining,
  vanity: sceneVanity,
  study: sceneStudy,
  factory: sceneFactory,
  exterior: sceneExterior,
  abstract: sceneAbstract,
}

/* ------------------------------------------------------------------ */
/* inference: which scene/palette fits a media seed                    */
/* ------------------------------------------------------------------ */

function hash(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

const CYCLE: SceneName[] = ['kitchen', 'wardrobe', 'living', 'dining', 'bedroom', 'exterior']

export function artFor(seed: string): { scene: SceneName; palette: string } {
  const s = seed.toLowerCase()
  const pick = <T,>(arr: T[]) => arr[hash(seed) % arr.length]
  let scene: SceneName = pick(CYCLE)
  let palette: string = pick(['terra', 'sage', 'clay', 'ever', 'dusk', 'teal'])

  if (s === 'hero-home') return { scene: 'kitchen', palette: 'terra' }
  if (s.includes('before')) return { scene: inferBaseScene(s.replace(/-before$/, '')), palette: 'before' }

  if (s.includes('factory') || s.includes('cnc') || s.includes('panel-processing') || s.includes('furniture-manufacturing') || s.includes('assembly') || s.includes('quality') || s.includes('service-')) {
    scene = s.includes('service-kitchen') ? 'kitchen' : 'factory'
    palette = s.includes('service-kitchen') ? 'terra' : 'dusk'
    return { scene, palette }
  }
  if (s.includes('showroom')) return { scene: 'exterior', palette: s.endsWith('-2') ? 'sage' : 'terra' }
  if (s.includes('location-')) return { scene: 'exterior', palette: pick(['sage', 'terra', 'clay', 'teal']) }
  if (s.includes('page-')) return { scene: 'abstract', palette: s.includes('privacy') || s.includes('terms') ? 'ever' : 'terra' }
  if (s.includes('room-kitchen')) return { scene: 'kitchen', palette: 'terra' }
  if (s.includes('room-bedroom')) return { scene: 'wardrobe', palette: 'clay' }
  if (s.includes('room-living')) return { scene: 'living', palette: 'sage' }
  if (s.includes('room-dining')) return { scene: 'dining', palette: 'terra' }
  if (s.includes('room-kids')) return { scene: 'study', palette: 'sage' }
  if (s.includes('room-decorative')) return { scene: 'vanity', palette: 'clay' }
  if (s.includes('package-craft')) return { scene: 'living', palette: 'terra' }
  if (s.includes('package-signature-luxe')) return { scene: 'dining', palette: s.includes('detail') ? 'dusk' : 'clay' }
  if (s.includes('package-signature')) return { scene: 'kitchen', palette: s.includes('detail') ? 'sage' : 'terra' }
  if (s.includes('package-')) return { scene: pick(CYCLE), palette }

  if (s.includes('blog-')) {
    if (s.includes('factory')) return { scene: 'factory', palette: 'dusk' }
    if (s.includes('cost') || s.includes('nagercoil')) return { scene: 'dining', palette: 'terra' }
    if (s.includes('kitchen')) return { scene: 'kitchen', palette: 'sage' }
    return { scene: 'living', palette }
  }

  // products + projects + gallery
  if (s.includes('ivory-arch')) return { scene: 'kitchen', palette: s.endsWith('-2') ? 'sage' : 'terra' }
  if (s.includes('terracotta')) return { scene: 'kitchen', palette: s.endsWith('-2') ? 'clay' : 'dusk' }
  if (s.includes('sliding') || s.includes('three-door') || s.includes('wardrobe')) return { scene: 'wardrobe', palette: s.endsWith('-2') ? 'dusk' : 'clay' }
  if (s.includes('aranya') || s.includes('bed')) return { scene: 'bedroom', palette: s.endsWith('-2') ? 'terra' : 'clay' }
  if (s.includes('fluted-oak') || s.includes('tv')) return { scene: 'living', palette: s.endsWith('-2') ? 'dusk' : 'sage' }
  if (s.includes('jaali')) return { scene: 'living', palette: 'sage' }
  if (s.includes('pooja')) return { scene: 'dining', palette: 'clay' }
  if (s.includes('teak-groove') || s.includes('dining')) return { scene: 'dining', palette: 'terra' }
  if (s.includes('shoe') || s.includes('foyer')) return { scene: 'vanity', palette: 'teal' }
  if (s.includes('vanity')) return { scene: 'vanity', palette: 'clay' }
  if (s.includes('kids') || s.includes('study')) return { scene: 'study', palette: 'sage' }
  if (s.includes('chettikulam') || s.includes('courtyard')) return { scene: 'living', palette: 'terra' }
  if (s.includes('kanyakumari') || s.includes('coastal')) return { scene: 'exterior', palette: s.includes('gallery') ? 'teal' : 'sage' }
  if (s.includes('palayamkottai') || s.includes('warm-minimal')) return { scene: 'dining', palette: 'clay' }
  if (s.includes('gallery-')) {
    const idx = Number((s.match(/gallery-.*-(\d+)$/) || [])[1] || 1)
    const map: SceneName[] = ['kitchen', 'wardrobe', 'living', 'dining', 'dining', 'vanity', 'bedroom', 'kitchen']
    const pals = ['terra', 'clay', 'sage', 'dusk', 'terra', 'teal', 'clay', 'sage']
    return { scene: map[(idx - 1) % map.length], palette: pals[(idx - 1) % pals.length] }
  }
  return { scene, palette }
}

function inferBaseScene(s: string): SceneName {
  if (s.includes('chettikulam') || s.includes('courtyard')) return 'living'
  if (s.includes('kanyakumari') || s.includes('coastal')) return 'exterior'
  if (s.includes('palayamkottai') || s.includes('warm-minimal')) return 'dining'
  return 'living'
}

/* ------------------------------------------------------------------ */
/* public renderer                                                     */
/* ------------------------------------------------------------------ */

export async function renderScenePng(opts: {
  scene: SceneName
  palette: string
  width: number
  height: number
}): Promise<Buffer> {
  const p = PALETTES[opts.palette] || PALETTES.terra
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defs(p)}${SCENES[opts.scene](p)}</svg>`
  return sharp(Buffer.from(svg))
    .resize(opts.width, opts.height, { fit: 'cover', position: 'centre' })
    .png({ compressionLevel: 9 })
    .toBuffer()
}

/** Back-compat helper: infer scene + palette from the seed and render at any aspect ratio. */
export async function renderArtForSeed(opts: { seed: string; width: number; height: number }): Promise<Buffer> {
  const { scene, palette } = artFor(opts.seed)
  return renderScenePng({ scene, palette, width: opts.width, height: opts.height })
}
