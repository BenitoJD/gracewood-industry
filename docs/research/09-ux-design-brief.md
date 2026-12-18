# Agent 9 — UX & Design System Brief (v1)

> Research report received 2026-12-18. Scope: D'LIFE UX review + Gracewood design direction, components, wireframes, accessibility/performance.

## 1. D'LIFE review
**Strengths:** complete conversion path; transparent struck pricing (₹8.85 → ₹6.37 Lac); room-led browsing; proof (2004, 10-year warranty, 40-working-day handover, own factory, 16,000+ clients, testimonials); Call/WhatsApp/city links; strong local SEO.

**Weaknesses:** homepage opens with 13 cities/phones and five contact CTAs before the logo; repeated sections; "View details" jumps down one long page — no compare, sticky price/CTA. ~1.4MB CSS, image bloat; dated plum (#814882)/yellow (#FCC524), Roboto/Muli, tiny asterisks, "largest" claims; mobile discovery buried in "Menu". No cookie/pop-up friction observed; add none.

**Takeaway:** keep every entry point and proof cue; one primary action per viewport, progressive disclosure.

## 2. Design direction — "The Warm Modernist"
Premium, calm, Indian-rooted; plain, specific copy, no bravado.

- **Palette — Primary** Evergreen `#1F3A32`; **Accent** Brass `#B9813B` (text-safe `#85581E`; on dark `#E2B878`); **Neutrals** Ink `#1C1B18`, Body `#4B463E`, Muted `#6F685D`, Border `#E4DACB`; **Surfaces** Canvas `#FAF7F2`, Sand `#F2EADF`, Card `#FFFFFF`, Dark `#17251F`; **Status** Success `#2E7D4F`, Warning `#B45309`, Error `#B42318`.
- **Type —** Fraunces 500/600 for headings and prices (lining tabular numerals, Indian grouping `₹6,37,000`); Plus Jakarta Sans 400–600 body/UI. Scale 12–64; H1 36–40 mobile/58–64 desktop; body 16/1.6. Self-host woff2; Noto Sans Devanagari/Tamil fallback.
- **Space/shape —** 4pt base (4–128); sections 56/112px; container 1280, 20px gutters. Radius 8 controls, 16 cards, 24 feature panels, pill badges. Hairline borders; shadows: sm 0 8px 24px rgba(28,27,24,.06), lg overlay 0 24px 64px rgba(23,37,31,.16).
- **Imagery —** real Indian homes, daylight, warm wood/stone/linen/brass, lived-in detail, ivory/earth grade. Crops 4:5 mobile/gallery, 3:2 editorial, 1:1 product. Tag renders "3D concept"; no HDR/Western stock. Illustrations: 1.5px line icons/floor plans, brass accents.
- **Motion —** Framer Motion: 180ms micro, 320ms menus/drawers, 500ms reveals; ease cubic-bezier(.22,1,.36,1); fade +10px rise, image scale ≤1.03; counters once; no scroll-jacking; hero fade ≥7s with pause; reduced motion = instant.

## 3. Component inventory
- **Chrome:** utility bar (city▾, phone, WhatsApp); sticky 64/56px header, mega menu (Rooms, Packages, Projects, Showrooms, Company), city selector (persists; swaps phone/WhatsApp/showrooms); full-screen mobile drawer (city chip, accordions, Call/WhatsApp pinned, focus trap); floating WhatsApp desktop (dismissible).
- **Mobile CTA bar (≤768px):** Call/WhatsApp/Free Estimate, 56px bar, 44px+ targets, safe-area inset; after hero; hides for keyboard/drawer/lightbox; suppresses floating WhatsApp.
- **Hero/trust:** H1, promise, Free Estimate/Explore Offers, 4 verified stats; trust bar (warranty, handover, own factory, homes delivered).
- **Packages:** cards (badge, struck MRP, offer price, savings %, BHK, inclusion count, View details); snap-scroll mobile; Compare max 3 → tray/table. Detail: room anchors (#kitchen) + checklists, sticky price/CTA, add-ons/exclusions.
- **Discovery:** room tiles; gallery (URL-synced chips, Load more, accessible lightbox); project card (city, BHK, duration, budget); before/after slider (drag + arrows); testimonial carousel (photo, name, city, home type; arrows/dots); 5-step timeline; showroom locator (city tabs, map/list, Call/Directions/Book visit); blog cards.
- **Conversion/feedback:** 3-step lead modal (city/project → size/budget/timeline → name/phone/consent; progress, validation, UTM, honeypot, WhatsApp fallback); single-open FAQ (deep links, schema); footer (Rooms, Offers/Company, Showrooms by city, Contact/legal); inline errors, loading, 4s aria-live toasts, retry, empty-gallery reset.

## 4. Wireframes (mobile-first; desktop adds columns)

**Home**
```
[Utility: city▾ phone WhatsApp] [Header: nav city▾ Free Estimate]
[Hero: H1 promise dual CTA trust chips]
[Proof 4 metrics] [Offers: 3 cards, Compare] [Rooms: 5]
[Before/After + Process] [Gallery preview] [Projects 3] [Testimonials]
[City band + form] [Blog 3] [FAQ] [Footer] [Mobile CTA bar]
```

**Offers listing → package detail (anchors)**
```
/offers/: [H1 city price] [BHK tabs] [Cards + Compare] [Compare table] [FAQ + CTA]
/offers/[slug]/: [Sticky room chips] [Gallery, name, struck/offer price, CTA] [Room tabs/accordions + anchors #foyer #kitchen: checklist, photos] [Add-ons] [Before/after, review, FAQ] [Related]
Desktop sticky price card; mobile estimate bar.
```

**Product category**
```
[Breadcrumb] [H1 room name + Get quote]
[4:5 hero | style chips]
[Tiles: wardrobe, bed, study… | from-price | In packages]
[Materials guide] [Room package upsell] [Before/after + FAQ] [CTA]
```

**Project detail**
```
[Hero: title, city, BHK, duration, budget]
[Sticky tabs: Story | Before/After | Rooms | Materials]
[Brief, solution, facts] [Before/after] [Room gallery → lightbox]
[Materials chips] [Client quote] [Similar projects] [CTA]
```

**Gallery**
```
[H1 + sub] [Chips: Room · Style · City | URL-synced] [Masonry 4:5/3:2 + count] [Load more 24] [CTA]
Lightbox: caption, project link, prev/next.
```

**Location/city landing**
```
[H1 Interior Designers in {City}, proof]
[Local hero + estimate form, city prefilled]
[City stats + 3 projects] [Packages + local price note]
[Showrooms: address, hours, Call, Directions, map]
[City testimonials + FAQs] [Nearby cities]
```

**Blog list → post**
```
/blog/: [H1, featured post] [Category chips] [Cards] [Load more]
/blog/[slug]/: [Category, read time, H1, author] [Hero]
[Sticky TOC | 68ch article, images, cost tables]
[Share] [Related 3] [Inline estimate CTA]
```

**Contact**
```
[H1 + promise] [Lead form | Call/WhatsApp/Email/hours] [Showroom locator: tabs, map/list, directions] [FAQ]
```

**Lead thank-you**
```
[✓ Thanks {name}, estimate underway] [Ref ID + response window]
[Next: designer call → visit → 3D plan + quote]
[WhatsApp floor plan + Call] [Packages, Gallery]
```

## 5. Accessibility, performance, mobile
- **Accessibility (WCAG 2.2 AA):** 4.5:1 text (small brass text `#85581E`); 2px Evergreen focus ring, 2px offset; skip link; landmarks/heading order; focus trap/restore in modal, drawer, lightbox; visible labels + inline errors; keyboard slider, tabs, carousels, lightbox; 44px mobile targets (≥24px desktop), CTA bar ≥56px tall; `aria-live` toasts/steps; reduced motion; captions.
- **Performance (p75 mobile):** LCP <2.5s, INP <200ms, CLS <0.1, Lighthouse ≥90. Preload hero only; AVIF/WebP `srcset` 360–1920; explicit dimensions; lazy-load below fold. Budgets: hero ≤180KB, gallery ≤120KB, first view ≤500KB. Two woff2 families, swap; Server Components; code-split lightbox/map/carousels/motion; click-to-load map; defer analytics/WhatsApp; ISR Payload queries; reserve badge/stat space.
- **Mobile:** 360px-first; utility bar + 56px header collapse; padding for CTA bar + `env(safe-area-inset-bottom)`; tables → stacked cards or snap-scroll; tables → stacked cards or snap-scroll; scrollable tabs; correct `inputmode`/`autocomplete`, phone keypad; page/package/city WhatsApp prefill; hide CTA bar on input focus; test 360×640, 390×844, slow 4G, iOS Safari/Chrome Android.
