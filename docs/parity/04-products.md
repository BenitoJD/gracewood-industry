# 04 · Products parity audit - D'LIFE Interiors vs Gracewood Industry

**Date:** 2026-12-19
**Scope:** D'LIFE `/custom-made/` hub, room/category pages (`kitchen`, `bedroom`, `living-room`, `dining-room`, `decorative-units`), subcategory pages (`kitchen/l-shape-kitchen`, `kitchen/u-shape-kitchen`), and model pages (`kitchen/l-shape-kitchen/sunray`) vs Gracewood `/products` hub, `/products/[room]`, `/products/[room]/[type]`, `/products/[room]/[type]/[model]`.
**Gracewood sample URLs used:** `/products`, `/products/kitchen`, `/products/kitchen/l-shape-kitchen`, `/products/kitchen/l-shape-kitchen/ivory-arch` (valid slug verified in Postgres `gracewood_app`: `products.slug = ivory-arch` under `l-shape-kitchen`).
**Method:** live DOM + computed-style measurements at 1440×900 and 390×844 via Playwright; full-page screenshots (`/tmp/pages/*`); D'LIFE bundled CSS (`/tmp/dlife-all.css`); rendered HTML; Postgres schema/data audit. Analysis only - no source files modified.

---

## 0. Executive summary

D'LIFE runs **four distinct page templates** under `/custom-made/products/...`. Gracewood currently uses **one shared hero + card-grid pattern** for all four levels, so the gaps are structural, not just cosmetic.

| Template | D'LIFE construction (desktop 1440) | Gracewood today | Verdict |
|---|---|---|---|
| **Hub** `/custom-made/` | 503px full-bleed photo banner, 2-line caption (bold underlined + light), transparent header → white section: centered 34px H1, justified intro, **asymmetric 6-tile mosaic** 1320×860 with 58px uppercase overlay titles + white-fade hover → **2 alternating 50/50 editorial rows** (image left/right, purple-dot list / paragraph, purple CTA) → footer. CTAs open an enquiry modal. | Hero with breadcrumbs, eyebrow, description, 2 buttons (588px tall) → white section with 3-col room card grid (badges, taglines, arrows) → sand “Why custom-made” checklist → purple CtaBand with inline callback form. | **Replace template** |
| **Category** `/custom-made/products/kitchen/` | 503px banner with 2-line caption → breadcrumbs bar *below* banner → white section: centered 34px H1, justified intro → **stacked type sections**: desktop left copy + square purple `View More` (120×38), right 2-up model previews (422×290), odd rows full-bleed `#f8f8f8`; mobile collapsible `#9a6c9a` headers + full 3-col model grids; centered CTA opens modal. | Hero with breadcrumbs/eyebrow/2 buttons (503px) → intro paragraph → **image-less bordered type link cards** in 3-col grid → sand “Featured designs” product grid → purple CtaBand. | **Replace template** |
| **Subcategory** `/custom-made/products/kitchen/l-shape-kitchen/` | Caption-less banner preserving natural image ratio (655px @1440; 177px @390) → breadcrumbs bar → centered 34px H1 + 498-char justified intro → **4-col model grid** (321×290 cards @1440, name centered white over bottom gradient, hover `scale(1.08)`) → right-aligned `Load More` (initial 4 desktop / 6 mobile, +3 per click, hides at end) → centered CTA opens modal. | Hero with breadcrumbs/eyebrow/tagline/2 buttons → count bar → 4-col square bordered **ProductCards** with price/materials → 3-column info strip → purple CtaBand (`#enquiry`). | **Replace template** |
| **Model** `/custom-made/products/kitchen/l-shape-kitchen/sunray/` | **White header** (not overlay) → breadcrumb row on `#f8f8f8` → **contained 1320×590 image** → **white description card** (centered title + justified copy) → `View More` hairline divider → **full sibling model grid** (same cards; initial 4 desktop / 6 mobile; +4 desktop / +3 mobile; hides at end) → centered CTA opens modal. | Overlay PageHero + breadcrumbs/eyebrow/description → 2-col ecommerce PDP: gallery + **sticky price/quote card** (price, lead time, warranty, 2 CTAs, WhatsApp) → About/Materials/Finishes/Specs → sand inline LeadForm section → sibling section *not rendered* (0 siblings in DB). | **Replace template** (retain Gracewood conversion data as a controlled addition) |

Cross-cutting mismatches:
1. **Banner vs hero**: D'LIFE banners contain *only* a two-line caption (or no caption on subcategory); breadcrumbs, intros, and buttons live **outside/below** the banner. Gracewood stacks breadcrumbs + eyebrow + description + 2 buttons inside every banner, uses the overlay header even on model pages where D'LIFE uses a white header, and uses an editorial `em` headline instead of D'LIFE's bold-underline + light-weight two-line caption.
2. **Typography**: D'LIFE product templates use sentence-case Roboto 400 headings (desktop 34px/38, mobile 22px/28 bold 700, #000), centered, and **justified** body copy 16/26 desktop and 15/22 mobile in `#4c4c4c`. Gracewood uses uppercase `.text-display-md` (36.8px at 1440, weight 500) with purple eyebrows and left alignment; body 16px/25.6px #4c4c4c.
3. **Card anatomy**: D'LIFE model cards are fixed-height photo tiles (126→396px by breakpoint), rounded 0, border 0, no price/meta, with a bottom 20% black gradient and the **model name overlaid bottom-center**. Gracewood uses bordered, rounded-2px, square-image ProductCards with title, materials, and “From ₹…” below the image.
4. **Interaction**: D'LIFE has client-side Load More (jQuery fadeIn), collapsible category sections on mobile, full-bleed row hover, image `scale(1.08)`, left-to-right `.hoveranim` sweep (`#996c9a`, 0.6s), and a **modal enquiry form** (4 fields: Name, Contact Number, Email Address, Project Location). Gracewood has none of these on product pages; its lead capture is an inline CtaBand / sand section.
5. **Catalog readiness**: Postgres has **6 rooms, 24 product types, 12 products**; **14 of 24 types have 0 products**, 10 types have 1 product, only `wardrobe` has 2. All 24 subcategories have `description = NULL`, and room descriptions are 97–115 chars vs D'LIFE's 715–1,178-char intros. Implementing the D'LIFE templates without content/model seeding will expose empty grids and empty previews.

---

## 1. Shared D'LIFE shell, tokens and reusable patterns

### 1.1 Container & breakpoints

| Property | D'LIFE | Gracewood today |
|---|---|---|
| Container | `.container { width:100%; max-width:100%; padding: 0 20px; }` → **60px** at ≥1200 → **100px** at ≥1441 | `.container-page { max-width:1380px; padding-inline: clamp(.9375rem, 3.2vw, 1.875rem) }` → at 1440 content is also 1320px wide (x 60–1380) ✓; at 390 content is **360px** vs D'LIFE 350px (15px vs 20px gutter) ✗ |
| Effective content width @1440 | 1320px (x=60…1380) | 1320px ✓ |
| Effective content width @390 | 350px (x=20…370) | 360px (x=15…375) |
| Header height | 101px desktop, 84px mobile | `--header-h`: 101px ≥1024, 84px ≥380, 68px below ✓ |
| Breakpoints used in product CSS | 468, 576, 768, 992, 1200, 1441, 1551, 1681 | Tailwind defaults (sm 640, md 768, lg 1024, xl 1280) - **not aligned** with D'LIFE's 576/992/1200/1441 ladder |

### 1.2 Typography

| Element | D'LIFE computed value | Gracewood today |
|---|---|---|
| Font family | Roboto (300/400/500/700/900) | Roboto via `next/font` ✓ |
| Base body p | 15px/22px, `#000`, `text-align: justify`; 16px/26px at ≥992; margin-bottom 15px→25px | 16px/25.6px, `#4c4c4c`, left |
| `.infoBx p` (product intros) | 15px/22px mobile → 16px/26px desktop, `#4c4c4c`, **justify** | Page intro `text-lg` (18/29.25) left, `max-w-3xl` (768px) vs D'LIFE full 1320px width |
| `.HeadingSec h1` | **22px/28px, weight 700** (<992) → **34px/38px, weight 400** (≥992; 40/45 ≥1441), `#000`, **centered**, margin-bottom 0 (overridden per template) | `.text-display-md`: `clamp(1.5rem,2.8vw,2.3rem)` ≈ 36.8px @1440, **weight 500, uppercase**, left-aligned; page H1 in `PageHero` 52px medium white drop-shadow |
| Hero/banner caption | `.title`: 26/32 fw500 mobile → 46/52 ≥992 → **52/56 fw500 ≥1200** → 60/75 ≥1441; white; `text-shadow: 0 1px 3px rgba(0,0,0,.5)`; `strong` has **`border-bottom: 2px solid #fff`**, `<br>`, `span` is **fw300** | `dl-banner-title` 30px → 52px fw500 (no underlined bold + light pairing; uses `<em>` block styled fw300, no underline) |
| Breadcrumb | 14px (<768) / 15 (≥768) / 16 (≥992) / 17 (≥1441); links `#814882`, active `#4c4c4c`; padding `12px 0` → `16px` ≥768 → `20px` ≥1200; separator arrow image 12×8 (`Down_Arrows.svg`); **element is hidden ≤576px** | 12px mobile / 13px desktop, inside hero, white/65, `ChevronRight` 14px lucide, shows `Home` first; always visible on mobile inside hero |
| Section eyebrow | none on these templates (only buttons/headings) | purple uppercase eyebrow 12px/600 tracking .16em on every section |
| Intro copy color | `#4c4c4c`; headings `#000` | `--color-ink` #212529 / `--color-body` #4c4c4c |

### 1.3 D'LIFE buttons / interactions (the exact rules)

```css
/* Base .btn / .MainBtn (shared on cat, subcat, model, hub row CTAs) */
button[type=submit], .btn, .MainBtn {
  cursor: pointer; color:#fff; display:flex; align-items:center; justify-content:center;
  border:1px solid #814882; background:#814882; font-weight:500;
  font-size:12px; height:38px; padding:9px 15px; border-radius:5px;
  width:fit-content; margin:auto; overflow:hidden;
}
@media (min-width:468px) { .btn, .MainBtn { font-size:13px; height:45px; padding:9px 10px; border-radius:8px; } }
@media (min-width:992px) { .btn, .MainBtn { padding:9px 20px; } }
@media (min-width:1681px) { .btn, .MainBtn { font-size:18px; height:50px; } }

/* .hoveranim sweep: background sweeps left→right over 0.6s ease */
.hoveranim { position:relative; overflow:hidden; display:flex; align-items:center; justify-content:center; }
.hoveranim::before {
  content:""; position:absolute; z-index:0; inset:0; width:100%; background:#996c9a;
  transform:scaleX(0); transform-origin:right center; transition:transform .6s ease; left:0;
}
.hoveranim span { position:relative; z-index:1; }
.hoveranim:hover::before { transform-origin:left center; transform:scaleX(1); }
.hoveranim:hover { color:#fff; }

/* Desktop category "View More" (square 120×38, purple) */
.kitchenPage #custom-made ... .kitDetSecLft .viewBtn { font-size:17px; color:#fff; background:#814882; width:120px; height:38px; }

/* Load More */
.kitchenPage .loadBtn {
  width:fit-content; margin-left:auto; display:flex; align-items:center;
  background:#f5eaf5; color:#814882;
  font-size:14px; min-width:112px; height:28px; margin-top:8px;           /* mobile */
}
@media (min-width:576px) { .kitchenPage .loadBtn { font-size:15px; min-width:128px; height:32px; margin-top:14px; } }
@media (min-width:992px) { .kitchenPage .loadBtn { font-size:16px; min-width:144px; height:36px; margin-top:18px; } }
@media (min-width:1200px){ .kitchenPage .loadBtn { font-size:18px; min-width:165px; height:40px; margin-top:24px; } }
@media (min-width:1441px){ .kitchenPage .loadBtn { font-size:20px; min-width:185px; height:45px; margin-top:28px; } }
.kitchenPage .loadBtn span { padding-right:12px } /* 16/20/25 at 576/992/1200 */
.kitchenPage .loadBtn svg { width:9px; height:5px; fill:#814882 } /* 11×6, 13×8, 16×9 */
.kitchenPage .loadBtn:hover span { color:#fff } .kitchenPage .loadBtn:hover svg { fill:#fff }
```

**Hover on photo tiles:**
```css
.kitchenPage .islandListing .kitchenBx .imgBx img { transition:.6s all; width:100%; height:100%; object-fit:cover; }
.kitchenPage .islandListing .kitchenBx:hover .imgBx img { transform:scale(1.08); }
```

**D'LIFE `.hoveranim` in Gracewood:** already implemented as `.btn-sweep` in `globals.css` (same `scaleX(0)` right→left, `#996c9a`, 0.6s). Use `btn-sweep` + `[--sweep-color:#996c9a]`, not the `transition-all active:scale-[0.98]` route in `Button.tsx` (that adds a press-shrink D'LIFE does not have).

### 1.4 Enquiry modal (`.jobPopup`)

All product CTAs (hub “Get 100% Customized Interiors” / “Reach Our Expert Designer”, category “Talk to our Interior designing expert”, subcategory “Contact Our Interior Designer for Details”, model “Talk to an Interior Design Consultant”) open a Bootstrap-style modal with the **same CF7 form**:

- Dialog: 450px wide at 1200–1551 (`min-width:450px !important; width:450px !important`), min 500px ≥768, min 600px ≥1551; `.modal-content` `border-radius:10px; border:0`; backdrop `rgba(0,0,0,.7)`.
- Header: padding `25px 0 20px; margin:0 25px` (mobile) → `35px 0 25px; margin:0 35px` ≥576 → `24px 0 18px; margin:0 40px` (1200–1551, overrides ≥992 `45px 0 30px; margin:0 65px`); title = CTA label, 20px at 1200–1551 (24px ≥992, 22px ≥576, 19px mobile), `#000`, fw500; close icon 20×20 (27×27 ≥992).
- Body: padding `25px 25px 40px` → `30px 35px 65px` ≥576 → `25px 40px 40px` (1200–1551); centered subtitle: “Please fill out the enquiry below and we will get back to you as soon as possible”.
- Fields (placeholders, all required, `.form-control` width 100%, height 50px, padding 10px 20px at 1200–1551): **Name · Contact Number · Email Address · Project Location**; submit `.MainBtn.hoveranim` value **Submit**. No consent checkbox in D'LIFE.

**Gracewood equivalent:** `src/components/forms/LeadForm.tsx` has `variant="compact"` (Name + Mobile + consent checkbox + Turnstile honeypot/timing) and `variant="full"` (3-step). There is no modal wrapper or Project Location/email option in compact mode. Build a `ProductEnquiryModal` that reuses `LeadForm` (keep consent, Turnstile, attribution, `/api/leads`), with the D'LIFE fields mapped to `name`, `phone`, `email`, `city` (Project Location). Note: Gracewood should keep the consent checkbox for DPDP compliance even though D'LIFE omits it.

### 1.5 Header behavior per template

| Template | D'LIFE header | Gracewood today |
|---|---|---|
| Hub / Category / Subcategory | `position:absolute` transparent over the photo banner, white nav text, white logo block, scrolls into white sticky at `y ≥ 400` | `HeaderClient` does this via `.hero-under-header` detection ✓ (same approach, threshold 400) |
| Model | **`whiteHeader`** - solid white `#fff` header at top, `position:absolute; top:0; z-index:4`, full 101px (84 mobile) | Still transparent overlay because `PageHero` has `.hero-under-header` ✗. `HeaderClient.tsx` `NO_HERO_RE` (line ~51) does not cover `/products/[room]/[type]/[model]`, and initial state defaults to `hasHero=true` so a model page without hero would flash transparent for one frame. |

D'LIFE model page offsets: `.pageWrapper` starts at `margin-top:141px; padding-top:40px` at desktop (header 101px + gap), `margin-top:84px; padding-top:15px` at 390px; wrapper background `#f8f8f8`; page ends before footer.

---

## 2. Template A - Hub: D'LIFE `/custom-made/` vs Gracewood `/products`

### 2.1 D'LIFE anatomy (measured 1440 / 390)

**Page wrapper:** `#pageWrapper.customHomePage`; sections: `SECTION#InnerBanner`, `SECTION#custom-made-home`, `SECTION#HomeInteriorSec`. Header transparent overlay.

**1. Banner `#InnerBanner` - 1440×503 desktop / 390×679 mobile**
- Desktop image `<source media="(min-width:468px)">` 1920×670 (`Custom-made-home-banner.jpg`); mobile fallback image 428×745 portrait (`...-mobile-banner.jpg`); `object-fit:cover; width:100%; height:100%`.
- Height at 1440 = **503px**; at 390 = **679px** (portrait asset natural ratio).
- Caption `.caption`: absolutely positioned overlay, `display:flex; align-items:flex-end`, container gutters (x=60 desktop, x=20 mobile), `transform: translateY(-70px)` (992–1440), `-125px` at ≥1441, `-45%` base, `-5%` ≥468, `-25px` ≥576, `-40px` ≥768.
- Title at 1440: `strong` “Long-lasting Home Interiors” (`font-weight:500; border-bottom:2px solid #fff`) + `<br>` + `span` “Tailored to Fulfill Your Needs” (`font-weight:300; width:100%`). Font 52px/56px fw500 white, `text-shadow:0 1px 3px rgba(0,0,0,.5)`; block 651×112 at x=60, y=321–433.
- Mobile 390: title 26/32 at x=20, y=309–373 (same 2-line pattern).
- **No breadcrumbs, no eyebrow, no description, no buttons inside the banner.**

**2. Intro + room mosaic `#custom-made-home` - 503 → 1787 at 1440 (height 1284)**
- Section padding at 1440: **70px top / 90px bottom** (35/60 mobile; 50/75 ≥576; 95/105 ≥1441). Background `#fff`.
- `.container` 1320 content width.
- `HeadingSec.cntr h1`: “Custom-Made Home Interiors”, **34px/38, fw400, #000, centered**, margin-bottom `35px` (`15px` mobile, `25px` ≥576).
- `.infoBx` (`max-width:1455px; margin:auto`): intro paragraph 746 chars, **16px/26px, `#4c4c4c`, `text-align:justify`**, full 1320px width; mobile 15/22.
- Mosaic `.interiorListing .boxDesk .GridFlxs`: margin-top `65px` (`55px` mobile); at 1440 **1320×860** (`margin:-2px`, every tile padded 2px → 4px visual gaps). Width split: `.GridItm.lSide` **62%** (817px), `.GridItm.RSide` **38%** (499px). Heights:
  - `.lSide` row 1: **100% width × 33% height** → LIVING 817×280.
  - `.lSide` row 2: 67% height, 50/50 width:
    - left cell `.innerItems` with 2 stacked tiles at 50% height each → BEDROOM 406×284, KITCHEN 406×284;
    - right cell → PARTITION 406×572 (full 67% height).
  - `.RSide`: DINING **66% height** 499×564, KIDSROOM **34% height** 499×288.
  - Breakpoint heights for `.GridFlxs`: 310 (<992) / 720 (≥992) / **860 (≥1200)** / 990 (≥1441) / 1160 (≥1551).
  - Tiles link to: Living→`living-room`, Bedroom→`bedroom`, Kitchen→`kitchen`, **Partition→`living-room/living-dining-partition`**, Dining→`dining-room`, Kidsroom→`kids-room`.
- Tile anatomy: `.Box` block; `.ImgBox` 100% h, relative, overflow hidden; image `object-fit:cover`, `transition:all .5s`; `.Title` absolutely centered (50%/50% translate), **uppercase, fw900, white, 58px at 1200–1440** (46px 992–1200, 64px ≥1441, 72px ≥1551, 80px ≥1681).
- **Hover** (the signature interaction): `.Box:hover .ImgBox { background:#fff }`; `img { opacity:.2; transform:scale(1.1); transition:.5s }`; `.Title { color:#814882; transition:.5s }` → image washes to white while title turns purple.
- **Mobile <992**: `.boxDesk` hidden; `.boxMob .customMadeListing` shown: flex-wrap, each `.GridItm` **50% width, height 146px** (190px ≥576, 240px ≥768), 2px padding (`-2px` margin); title **32px at 390** (38 ≥468, 40 ≥576, 42 ≥768). Measured 390: container 350px, tiles 173×142 with 4px gaps, first tile y=1142. Section 503? no - mobile hub starts after 679px banner; uppercase title overlay.
- Desktop image files for mosaic (useful reference for Gracewood room hero seeding): living `living2x.jpg`, bedroom `bedroom-mob.png`, kitchen `IMAGE_WEB-1-1-jpg.webp`, partition `Living-dining-room-partition-design-in-Kollam.jpg`, dining `dining2x.jpg`, kids `Kids-room-bunk-bed-design-in-Coimbatore.jpg`.

**3. Editorial rows `#HomeInteriorSec` - 1787 → 3215 at 1440 (two rows, 798 + 631 px)**
- Two `.item` rows, each contains `.mobSec` (mobile image, hidden ≥1200) + `.container > .interorSec`:
  - Row 1 background **`#f8f8f8`**; Row 2 transparent/white. `.interorSec` flex-wrap; each child 100% width <1200, **50% width ≥1200**; row 2 has `flex-direction:row-reverse` ≥992 (image right, text left).
  - Padding: row 1 (odd) **95px 0 90px** at 1440 (44/42 mobile, 56/60 ≥576, 115/105 ≥1441); row 2 (even) **90px 0 100px** at 1440 (40/36 mobile, 56/60 ≥576, 100/110 ≥1441).
  - Row 1: `.lftSec` image left in 660px column with `padding-right:56px` → image rendered **604×613**, `object-fit:cover` (source 756×518). `.ritSec` 660px col: H2 “Why Customized Home Interiors?” **32px/1.2, fw400, #000, mb 28px** (22px/mb15 mobile, 26/22 ≥576, 37/35 ≥1441); **9-item bullet list**: `li` **18px/30px, #4c4c4c**, padding-left 20px, mb 10px, `::before` 7×7px purple `#814882` circle, left 0, top 8px (11px mobile; 15px ≥1441, 16px/26 at 576, 20px ≥1441… exact sizes: 15px/30 mobile, 16px ≥576, 18px ≥992, 20px ≥1441). List margin-bottom 36px (28 mobile, 40 ≥1441). CTA below `.MainBtn` “Get 100% Customized Interiors”, measured **222×45** at x=720, y=2549.
  - Row 2: `.ritSec` (text left on desktop) gets `padding-right:70px`; H2 “Give a Personalized Touch to Your Dream Home” (2 lines, 590px wide), `.infoBx` paragraph 717 chars **18px/28px** (15/25 mobile, 16/26 ≥576, 20/30 ≥1441) mb 50px; CTA “Reach Our Expert Designer” measured **198×45** at x=60, y=3152. Image right: `.lftSec` 660×441 (`homeinterior2.jpg`) no padding.
- Mobile 390: `.lftSec` hidden; `.mobSec` full-bleed image 390×267 (row 1 `homeinterior1.jpg`), then `.container` (20px gutter) with H2 22/28 fw400 mb15, list/paragraph 15px, CTA centered (`margin:auto`, 38px tall, radius 5, 12px). `.ritSec` padding 0.

**4. Footer** begins immediately at 3215. No CTA band, no testimonial, no package upsell on this page.

### 2.2 Gracewood today (`/products`, 1440/390)

- `PageHero` height **588px @1440 / 600px @390**, transparent header, contains: breadcrumbs (`Home Products`, white/65, 16px), eyebrow “CUSTOM-MADE INTERIORS” (12px uppercase tracking 2.64px), H1 “Made to measure. *Made for your life.*” (52px, two-line), description (16/26, max-w 672px), two buttons “Get an estimate” (yellow brass, 50px tall, 15px font, rounded-8, Sparkles icon) + “View package offers” (outline, 50px). Banner background picked at random from gallery albums by `PageHero.pickBannerImage` (not a room-specific curated asset).
- Section 1 (white, `py-20` = 80px): left-aligned `SectionHeading` with eyebrow “BROWSE BY ROOM”, uppercase H2 “WHAT WOULD YOU LIKE TO MAKE?” (36.8px fw400), description; 3-col grid of 6 room cards (`gap-4`, 429px wide), each 4:3 image (429×322, rounded 2px), type-count badge top-right (`5 types`, purple translucent pill, 12px), below image `h3` 24px + tagline 14px + brass ArrowUpRight arrow. Card hover: image `scale(1.04)` 700ms, title turns purple.
- Section 2 (`bg-sand` #f8f8f8, `py-20`): left column eyebrow “WHY CUSTOM-MADE”, H2 40px left “Furniture that fits your walls, not the other way round”, paragraph, purple button “Start with an estimate” (50px, 15px, radius 8); right column 2×3 grid of white bordered check items (`Check` icon + text 14px, padding 16px, rounded 2px).
- Section 3 `CtaBand` (purple `#814882`, `py-20`, 561px tall): eyebrow, uppercase H2 “SEND IT OVER, AND WE’LL SUGGEST LAYOUTS FOR EVERY ROOM.”, 3 check bullets, phone + WhatsApp buttons, hours/address; right 460px white “Request a callback” `LeadForm` (Name, Mobile, consent checkbox, SLA note, yellow submit “Request callback”).
- Page total body height 3412px @1440 / 5833px @390; footer starts 2725 / 5011.

### 2.3 Exact gaps - Hub

| # | Gap | Detail |
|---|---|---|
| H1 | **Banner treatment** | D'LIFE: 503px desktop / 679px portrait mobile, 2-line caption only (bold underlined first line + light second line), no crumbs/eyebrow/description/CTA. Gracewood: 588px desktop / 600px mobile, 7 stacked elements + 2 buttons, editorial italic em, random gallery banner; mobile uses landscape crop at 600px rather than portrait 679px. |
| H2 | **Breadcrumbs placement** | D'LIFE hub has **no breadcrumb** at all on `/custom-made/`; Gracewood shows `Home > Products` in hero. |
| H3 | **Room discovery grid** | D'LIFE 6-tile **asymmetric mosaic** 1320×860 (62/38 split, 4/8px gaps) with uppercase white 58px centered titles, no taglines/badges/arrows, hover wash-to-white + purple title. Gracewood symmetric 3×2 card grid (3 rows on mobile), 24px left titles, tagline, arrow icon and `N types` badge; hover only scale 1.04. Mobile D'LIFE 2-col 142–240px tiles vs Gracewood 1-col stacked large cards (mobile hub section is 2,437px tall vs D'LIFE ~1,200px). |
| H4 | **Tile mapping** | D'LIFE includes “Partition” linking directly to a subcategory (`living-room/living-dining-partition`). Gracewood has no partition tile and includes “Decorative Units” (different content; map Gracewood's 6 rooms incl. partition or keep 6 with partition replacing Decorative/Kids as fits brand - target is “Kitchen, Bedroom, Living Room, Living–Dining Partition, Dining Room, Kids Room”). |
| H5 | **Second editorial section** | D'LIFE uses two full-bleed alternating editorial rows (image left/text right, then text left/image right), 50/50, `#f8f8f8` then white, 95/90 & 90/100 padding, 32px fw400 headings, 9-item purple-dot list with 18px/30px text, 18px/28px paragraph, 717 chars copy. Gracewood has a compact 2-col sand section (451px tall) + purple CtaBand with inline form. |
| H6 | **CTAs & form** | D'LIFE 2+1 purple `.MainBtn`s (45px, 13px, radius 8, sweep) that open a modal. Gracewood has 2 yellow/outline hero buttons (50px, 15px), an inline estimate button, and a purple CtaBand with a 2-field callback form (487px card). No modal lead form. |
| H7 | **Typography** | D'LIFE centered sentence-case 34px H1 + justified 16/26 intro; Gracewood uppercase 36.8px left H2 + left 16px description + eyebrow. |
| H8 | **Spacing/section rhythm** | D'LIFE sections touch edge-to-edge with full-bleed row backgrounds; Gracewood sections all inset within 1320 container with 80px padding everywhere. Mobile gutter 20px vs 15px. |

---

## 3. Template B - Category (room): D'LIFE `/custom-made/products/{room}/` vs Gracewood `/products/[room]`

### 3.1 D'LIFE anatomy (kitchen @1440 / 390; variations for bedroom/living/dining/decorative)

All room category pages share `#pageWrapper.kitchenPage.acts` and identical CSS. Only caption, H1, intro copy, number of type sections, and type lists change.

**1. Banner `#InnerBanner` + transparent header**
- Desktop: 1920×670 image source (`Custom-made-kitchen-banner.jpg`), rendered **1440×503**; mobile 428×745 portrait (`...-mobile-banner.jpg`) rendered **390×679**.
- Caption two-line pattern (strong underlined + `<br>` + light span), 52/56 at 1200–1440, x=60, y=321–433 on desktop; 26/32 at 390 x=20, y=309–373.
- Caption copy per category:
  - Kitchen: **Customized Modular Kitchen** / Your Dream Home Deserves - H1 “Custom-made Modular Kitchen”
  - Bedroom: **Customized Bedroom** / For Your Dream Home - H1 “Custom-made Bedroom”
  - Living Room: **Customized Living Room** / Your Modern Life Deserves - H1 “CUSTOM-MADE LIVING ROOM” (source uppercase; visually sentence-case style)
  - Dining Room: **Customized Dining Room** / For Your Modern Lifestyle - H1 “Custom-Made Dining Room”
  - Decorative Units: **Customized Decorative Units** / Every Modern Home Deserves - H1 “Decorative Units”

**2. Breadcrumbs bar `.BreadCrumbs` - 503 → 562 (59px tall desktop)**
- Full-width white strip below banner, container 60px; `padding:20px 0` (12px mobile, 16px ≥768); `D'LIFE > Kitchen`; links `#814882` 16px; active `#4c4c4c` 16px; arrow separator 12×8px; **`display:none` at ≤576px**.

**3. Section `#custom-made` - 562 → end of content**
- Padding **35px 0 45px** at ≥992 (35px 0 base). Container 1320px.
- Centered H1 (`HeadingSec.cntr`, margin-bottom 30px): **34px/38 fw400 #000** at 1440; **22px/28 fw700** at 390; 40/45 ≥1441.
- Intro `.infoBx p` full width **16px/26px justify `#4c4c4c`** at 1440 (130px tall for 875 chars); **15px/22px** at 390 (396px tall). Copy lengths: kitchen 875, bedroom 953, living 715, dining 1,178, decorative 654 chars.
- `.customMadeListing` margin-top **80px** (70 mobile), margin-bottom **55px** (30 mobile). Contains `.accordion` + centered CTA button + modal(s).
- **Desktop accordion rows (≥992)** - `.accordion-item` stacked, `margin-bottom:8px`, `border-radius:5px`, border 0; all `.accordion-collapse` forced `display:block` (headers hidden):
  - Odd rows (`:nth-child(odd)`) background **`#f8f8f8`** with full-bleed `::before` (left:-100%) and `::after` (right:-100%) same bg → band across viewport even though content is 1320 wide. Even rows transparent white.
  - `.accordion-body` padding **70px 0 50px**.
  - `.row`: left col `col-xl-4` = 33.33% (429px, includes `padding-right:20px`; 40px ≥1441), right col `col-xl-8` = 66.67% (875px, `.kitDetSecRit` `padding-left:22px` ≥1200 / 42px ≥1441 → measured `imgLists` at x=523, width 861).
  - Left `.kitDetSecLft`: `h3` = type name **30px, fw700, #000, mb 30px**; `p` 16/26 justify `#4c4c4c`; `.viewBtn.hoveranim` **120×38, 17px, white on `#814882`, radius 0**, margin-top `10px`/`30px`, text “View More” → subcategory URL.
  - Right `.kitDetSecRit`: `h4` “X Models” exists in DOM but **hidden ≥992**; `.imgLists.islandListing` flex-wrap, `margin:-4px`; each `.item` `width:50%; padding:4px` → cards **422×290** (at 1200–1440); fixed card heights `.kitchenBx`: 126 (<576) / 170 (≥576) / 200 (≥768) / 230 (≥992) / **290 (≥1200)** / 340 (≥1441) / 396 (≥1551). **Only the first 2 items are displayed on desktop** (`:nth-child(1),(2){display:block}`, all others `display:none`). Model names hidden (`code {display:none}` ≥992). Card image `object-fit:cover`, hover `scale(1.08)` `.6s`. No gap other than 8px (2×4px padding).
  - Measured kitchen first row: y=875, height 512; left h3 y=945; paragraph 409×260; `View More` 120×38 at y=1298; right cards x=527 & x=957, 422×290.
  - Rows per room: Kitchen 5 (Island 13 models, L Shape 23, Parallel 11, Straight 8, U Shape 14; 69 models total), Bedroom 3 (Bed 50, Dressing Unit 6, Wardrobe 30), Living Room 8 (Bookshelves 1, Center Table 9, Chairs 7, LCD Display Unit 36, Living-Dining Partition 17, Prayer Unit 15, Shoe Rack 12, Sofas 9), Dining Room 5 (Bar Counter 14, Crockery Shelf 7, Dining Chair 6, Dining Table 11, Wash 15), Decorative Units 1 (Decorative Unit).
- **Mobile accordion (<992)**:
  - `.accordion-item { background:#f2f2f2; border-radius:5px }`; header visible: button **20px fw500**, padding 16px 20px, height 61px, bg `#f2f2f2`, `border-radius:5px`; when `aria-expanded=true`: **bg `#9a6c9a`, white text**, radius `5px 5px 0 0`; Bootstrap chevron `::after` (white when open). All sections start **open** (`.collapse.show`) and can be collapsed/expanded.
  - `.accordion-body { padding:30px 20px }`. Left `h3` hidden; left `View More` hidden. Right `h4` “Island Kitchen Models” shown (**18px, #000, mb 18px**); `.imgLists` margin `-2px`, margin-bottom 22px; each item `width:33.333%`, padding 2px, **all models displayed**; card height **126px**; `.code` visible **12px fw500 white, padding-bottom 8px** centered bottom over 20%-height black gradient; right `.viewBtn` shown centered **120×38, bg `#9a6c9a`, radius 5px, 17px white** → subcategory.
  - Measured 390 kitchen: section starts 679? H1 y=714, intro y=772–1168, first accordion y=1238 (item height 1129), grid card 101×126 (3 cols at 105px item incl. padding), header 350×61.
- **CTA below list**: `<button class="btn hoveranim">Talk to our Interior designing expert</button>` centered, desktop 45px/13px/radius 8 (mobile 38px/12px/radius 5), bg `#814882`, sweep `#996c9a`, opens `#jobModal` (4-field form).
- Footer begins at 3557 (kitchen desktop).

### 3.2 Gracewood today (`/products/kitchen`, 1440/390)

- `PageHero` 503px desktop / 600px mobile: breadcrumbs (Home Products Kitchen), eyebrow “CUSTOM-MADE INTERIORS”, H1 “Kitchen” 52px, description (room.tagline, 1 line), 2 buttons “Get a free estimate for your kitchen” (yellow, 50px) + “Talk to a designer” (outline, 50px).
- White section `py-20`: intro paragraph `max-w-3xl` 18/29 (105-char DB description), then `SectionHeading` (eyebrow “TYPES”, H2 uppercase “KITCHEN DESIGNS WE BUILD” 36.8px, description “Pick a type to see designs, materials and indicative prices.”), then **3-col grid of 5 type cards** (429×94 each: white bg, 1px `#e2e2e2` border, radius 2px, padding 20px, title 20px display font, tagline 14px, brass ArrowUpRight; **no images, no models, no descriptions**). Hover: `-translate-y-0.5`, border brass/60, shadow-soft.
- Sand section `py-20`: `SectionHeading` eyebrow “POPULAR DESIGNS”, H2 “FEATURED KITCHEN DESIGNS” + link “See finished projects”; grid 2-col (because only 5 featured flattened products → 2 per type sliced 3, first 6 types) - each product rendered as a type-header bar (`L-SHAPE KITCHEN` 11px uppercase + “View all →”) followed by a **ProductCard** (429px wide, square image 429×429, white card, border, title 18px, materials 12px, “From ₹1,85,000” 14px purple, padding 16px). With only 2 products in kitchen DB, this section renders 2 huge cards (800px tall total).
- `CtaBand` purple 561px with inline callback form.
- Body heights: 3457 desktop / 4756 mobile; footer starts 2769 / 3933.

### 3.3 Exact gaps - Category

| # | Gap | Detail |
|---|---|---|
| C1 | **Banner/chrome** | D'LIFE category banner is caption-only (2-line strong+light, underlined strong), 503px desktop / 679px portrait mobile; crumbs are on a separate white 59px strip below, hidden ≤576; section H1 34px centered sentence-case below. Gracewood puts crumbs/eyebrow/H1/description/2 buttons in the banner; no caption; crumbs always visible. |
| C2 | **Type sections vs type cards** | D'LIFE renders each type as a full-width alternating row: left copy + View More, right 2-up photo previews of first two models (422×290, no borders, no labels, scale hover). Gracewood renders all types as small image-less bordered link cards (94px tall) in a 3-col grid, then a separate featured-products section duplicating a few products. |
| C3 | **Mobile behavior** | D'LIFE: purple `#9a6c9a` collapsible header buttons (20px), full 3-col grid of **all** models per type (126px cards, names visible), bottom `View More` per type. Gracewood: type cards stack full-width (3-col grid → 1 col); featured section renders large 1-col square ProductCards; accordion behavior absent. |
| C4 | **Missing preview data / empty types** | D'LIFE shows 2 previews per type desktop and all on mobile. Gracewood DB: 0 products for parallel/straight/island kitchen, 17 of 24 types overall; a like-for-like restructure needs either seeded models or a designed text-only row fallback (hide right grid when empty). |
| C5 | **Views for living room/dining** | D'LIFE living has 8 types (including Bookshelves, Chairs, LCD Display Unit, Prayer Unit, Sofa & Single Chairs), dining 5 (Crockery Shelf, Wash, Bar Counter…), bedroom 3. Gracewood has 6 living types (tv-display-unit, living-dining-partition, pooja-unit, shoe-rack, centre-table, sofa), 4 dining (no wash/crockery), 3 bedroom - structurally same template, content/taxonomy differs. |
| C6 | **CTA + form** | D'LIFE single centered `MainBtn` “Talk to our Interior designing expert” → modal form. Gracewood CtaBand (561px) + inline form, plus 2 hero buttons. |
| C7 | **Typography/section chrome** | D'LIFE centered 34px sentence-case + justified 16/26 intro + no eyebrow. Gracewood uppercase 36.8px left, eyebrow, sub-description, cards use display headings. |

---

## 4. Template C - Subcategory: D'LIFE `/custom-made/products/kitchen/l-shape-kitchen/` vs Gracewood `/products/kitchen/l-shape-kitchen`

Valid model in D'LIFE sitemap: `/custom-made/products/kitchen/l-shape-kitchen/sunray/` (sitemap `interior_products-sitemap.xml`; 23 L-Shape models: Talisman, Cyclone, Ebony, Sapphire, Sunray, Harlequin, Erin, Arizona, Licorice, Biege, Wave, Cocoa, Peru, Amber, Snow, Ochre, Buff, Candy, Cerulean, Champagne, Emerald, Hickory, Cedar). Also checked `/kitchen/u-shape-kitchen/` (14 models, 590-char intro) - identical template.

### 4.1 D'LIFE anatomy

**Wrapper:** `#pageWrapper.kitchenPage.customIsland`; transparent overlay header; 3 blocks: `SECTION#InnerBanner`, `DIV.BreadCrumbs`, `SECTION#island-made`.

**1. Banner `#InnerBanner` - no caption, natural image ratio**
- `<picture><source media="(min-width:468px)" ... l-shape-banner.jpg (1366×621)><img ... l-shape-banner.jpg></picture>` - same landscape image on mobile, **no portrait variant**, **no `.caption`**.
- Rendered height = natural aspect: **655px @1440** (1320? image spans 1440 full width: 1440 × 621/1366 = 655), **177px @390**. `object-fit:cover`.
- No overlay text. Contrast with hub/category 503px/679px.

**2. Breadcrumbs `.BreadCrumbs` - 655 → 714 at 1440 (59px)**
- `D'LIFE > Kitchen > L Shape Kitchen`, 16px links purple `#814882`, active `#4c4c4c`, padding 20px 0; hidden ≤576px.

**3. `SECTION#island-made` - padding 35px 0 80px at ≥576 (30px 0 50px mobile)**
- `HeadingSec.cntr`: margin-bottom **55px mobile / 64 ≥576 / 72 ≥992 / 80 ≥1441**. H1 “L Shape Kitchen” **22/28 fw700 mobile; 34/38 fw400 desktop; #000; centered; margin-bottom 15px (20 ≥576, 25 ≥992, 30 ≥1441)**.
- Intro `.infoBx p`: 498 chars (“Kitchen of a house should be made and maintained…”), **15/22 mobile / 16/26 desktop, justify, `#4c4c4c`**, full 1320px width; measured 1320×78 at desktop (y=812), 350×220 mobile (y=250).
- **Grid `#islandList.islandListing`**:
  - Container margins: `-2px` (<576) / `-4px` (≥576) / `-5px` (≥992) / `-6px` (≥1200) / `-7px -8px` (≥1441).
  - Columns: **3 cols mobile (<992)**, **4 cols ≥992** (`width:33.333%` / `25%`); padding 2/4/5/6/7-8px → gap 4px mobile, 8px ≥576, 10px ≥992, **12px ≥1200**, 14/16px ≥1441.
  - Card `.kitchenBx`: relative, width 100%, fixed heights **126px (<576) / 170 (≥576) / 200 (≥768) / 230 (≥992) / 290 (≥1200) / 340 (≥1441) / 396 (≥1551)**. Measured @1440: item 333×302 (incl. 6px padding), card **321×290** (ratio ~1.11:1, not square).
  - Image `.imgBx` absolute inset 0, overflow hidden; `img` cover, `transition:.6s all`; hover `scale(1.08)`.
  - `::before` bottom gradient: `height:20%; bottom:0; left:0; width:100%; background:linear-gradient(transparent,#000); opacity:.8; z-index:1`.
  - `.code` name overlay: relative z-2, full height, `display:flex; align-items:end; justify-content:center; color:#fff; font-weight:500;` sizes: **12px/pb 8 mobile → 15/12 ≥576 → 18/14 ≥768 → 20/16 ≥992 → 22/18 ≥1200 → 24/20 ≥1441**; text is model name capitalized (“Talisman”, “Sunray”…). No border, no radius, no card bg, no price/meta.
- **Load More behavior (exact inline JS on page):**
```js
$("#islandList .item").slice(0, window.matchMedia("(min-width: 992px)").matches ? 4 : 6).show();
$("#loadMore").click(function (i) {
  i.preventDefault();
  $("#islandList .item:hidden").slice(0, window.matchMedia("(min-width: 992px)").matches ? 3 : 3).fadeIn("slow");
  if ($("#islandList .item:hidden").length == 0) { $("#loadMore").fadeOut("slow"); $("#Mainbtn").addClass("spac"); }
});
```
  - CSS default `.item { display:none }` (inline JS shows initial batch). **Caution/quality bug to avoid:** with Nitro's delayed JS the grid stays blank until user interaction/script runs (~2s+ / first pointer event); our implementation should SSR-render the initial batch visible and progressively enhance.
  - Measured live at 1440: 23 total; 0 visible before interaction (delayed JS), 4 after init; +3 per click (4→7→…→23); `#loadMore` becomes `display:none` when exhausted; first visible item [54,956,333,302].
  - Button `#loadMore.loadBtn.hoveranim`: right aligned (`margin-left:auto`), attrs `href="#"`, `data-aos="fade-up"`, text “Load More” + inline chevron SVG (13×8 at 992–1200, fill `#814882`); **165×40, 18px, bg `#f5eaf5`, color `#814882`, margin-top 24px at 1200–1440** (see §1.3 for ladder). Hover: `span` and `svg` become white while `.hoveranim` sweeps `#996c9a`.
  - At 390: button 112×28, 14px, mt 8px, x=258..370 (right aligned); initial 6 visible.
- **CTA button**: `<button class="btn hoveranim" data-bs-toggle="modal" data-bs-target="#jobModal"><span>Contact Our Interior Designer for Details</span></button>` centered below grid (`margin:auto`), measured desktop 275×45 at x=583, font 13px fw500, padding 9 20, radius 8, bg `#814882` (mobile 247×38, 12px, radius 5, padding 9 15, mt 30px / 15px desktop per computed). Opens `#jobModal` with title equal to label + 4-field form.
- Footer starts 1154 with items hidden; with all 23 items loaded, content extends by 6 rows (~1812px grid) and the page ends right after CTA.

### 4.2 Gracewood today (`/products/kitchen/l-shape-kitchen`, 1440/390)

- `PageHero` 503px desktop / 600px mobile: breadcrumbs (Home Products Kitchen L-Shape Kitchen), eyebrow “KITCHEN · CUSTOM-MADE”, H1 “L-Shape Kitchen” 52px, description = tagline “Corner-friendly layouts for everyday Indian cooking” (type.description is NULL), 2 buttons: yellow “Get a free estimate” (50px) + outline “Ask for a custom design” (anchor to #enquiry).
- White section `py-20` (80px): count bar (14px muted “1 design · every design can be resized, restyled and re-finished” + link “← All kitchen types”) → grid `grid-cols-2 lg:grid-cols-4 gap-6` → **1 ProductCard** 312×421 at 1440: white card, 1px border, radius 2px, **square image 310×310**, body padding 16px, title 18px display, materials 12px muted, price 14px purple “From ₹1,85,000”. Hover: card `-translate-y-1` + shadow, image `scale(1.04)` 700ms.
- Below grid (`mt-12`): 3-col sand info strip (1320×146, border, radius 2: “Made to your measurements / Your choice of materials / Indicative starting prices”).
- Purple `CtaBand` (`#enquiry`) 561px desktop / 1,091px mobile with eyebrow “NEED A CUSTOM L-SHAPE KITCHEN?”, uppercase 3-line H2, bullets, phone/WhatsApp, inline callback form.
- Body heights: 2578 desktop / 3388 mobile; footer 1891 / 2565.

### 4.3 Exact gaps - Subcategory

| # | Gap | Detail |
|---|---|---|
| S1 | **Banner** | D'LIFE: caption-less natural-ratio banner (655px desktop / 177px mobile, 1366×621). Gracewood: 503px overlay hero with breadcrumbs, eyebrow, H1, tagline, 2 buttons; 600px mobile (3.4× too tall). |
| S2 | **Heading + intro block** | D'LIFE: breadcrumbs separate strip; then centered 34px sentence-case H1 + 498-char justified intro (15/22 mobile, 16/26 desktop). Gracewood: title/tagline in hero, no intro block; type `description` empty for all 24 types in DB. |
| S3 | **Card anatomy** | D'LIFE cards are photo tiles with **fixed height** 290px @1440 (321×290), 0 radius/border, name overlaid bottom-center in white over a 20% black gradient, no price/materials, hover `scale(1.08)`. Gracewood ProductCards are square 310×310 + bordered card body with title/materials/price below; card hover lifts + shadow. |
| S4 | **Grid + Load More** | D'LIFE 4 cols desktop (8–12px gaps via negative margins), 3 cols mobile, initial 4 desktop/6 mobile, +3 per click, Load More right-aligned `#f5eaf5`/purple 165×40 @1440, hides at end. Gracewood renders all items (1 in DB), 4 cols desktop/2 cols mobile, no load more, no chevron button, lonely 1/4 row. |
| S5 | **CTA + modal** | D'LIFE centered purple `Contact Our Interior Designer for Details` (45px/13px desktop, 38px/12px mobile) opening 4-field modal. Gracewood hero buttons + purple CtaBand with inline form (and extra `#enquiry` anchor). |
| S6 | **Extra sections** | Gracewood count bar and 3-col info strip are not in D'LIFE subcategory template; D'LIFE goes straight intro → grid → Load More → CTA → footer. |
| S7 | **Content/model volume** | D'LIFE has 8–23+ models per type (L-shape 23, U-shape 14). Gracewood types have 0–2 models → need seeding (or hiding Load More and designing grid for few items; do not leave a 4-col grid with one tiny tile + huge whitespace). |

---

## 5. Template D - Model: D'LIFE `/custom-made/products/kitchen/l-shape-kitchen/sunray/` vs Gracewood `/products/kitchen/l-shape-kitchen/ivory-arch`

This is the **largest structural gap**. D'LIFE model pages are not ecommerce PDPs; they are catalog detail pages inside the same visual system.

### 5.1 D'LIFE anatomy (sunray @1440 / 390)

**Wrapper/shell:** `#pageWrapper.kitchenPage.DetailPage` (body class `whiteHeader fixedRitClr`). **White header** 101px desktop / 84px mobile; page wrapper `margin-top:141px; padding-top:40px` at 1440 (i.e. content block begins below white header; at 390 `margin-top:84px; padding-top:15px`), **background `#f8f8f8`**; footer at 1512 (desktop) / 891 (mobile) when initial state.

**1. No banner/hero.** No caption, no eyebrow, no buttons above the fold.

**2. Breadcrumbs `.BreadCrumbs` - y 181…240 at 1440 (59px)**
- `D'LIFE > Kitchen > L Shape Kitchen > Sunray`, padding 20px 0 (16px mobile hidden ≤576), 16px, links `#814882`, active `#4c4c4c`; hidden at 390 (`display:none`).

**3. Detail section `#island-made-details` - padding 15px 0 85px at 1440 (15px 0 55px mobile)**
- **Hero image `.imgBox`:** width 1320px (container gutters 60px), **height 590px at 1200–1440** (510px 992–1200, 420px 768–992, 320px 576–768, 200px mobile; 680px ≥1441, 745px ≥1551), `margin-bottom:50px` (40/34/28/22px lower, 58/68 ≥1441/1551); `img object-fit:cover; width:100%; height:100%`; **no radius, no border, no gallery thumbnails, no overlay text**. Measured [60,255,1320,590]. Ratio ~2.24:1.
- **Description card `.cntBox`:** white `#fff`, measured [60,895,1320,281]; padding **40px 60px 65px**, `margin-bottom:60px` at 1200–1440 (mobile 25px 15px 55px / mb20; ≥576 32 30 60 / mb40; ≥1441 50 90 70 / mb80).
  - `HeadingSec.cntr h1`: “Sunray” - **34px/38 fw400 #000 centered**, margin-bottom **24px** desktop (30 ≥1441, 12 mobile; 22/28 fw700 at 390 with mb12).
  - `.infoBx p`: single 496-char paragraph; **16px/26px, justify, `#4c4c4c`** desktop; 15/22 mobile; measured 1200×? inside card (x=120..1320).
  - Nothing else inside the card: no price, no spec list, no CTA, no gallery.
- **“View More” section divider `.HeadSec.cntr.linez`:**
  - Hidden ≤576px.
  - `position:relative; text-align:center; margin-bottom:35px` ≥992, `45px` ≥1200, **`55px` ≥1441** (but computed 45px at 1440? CSS says 45 at 1200–1440; measured HeadSec [60,1236] + mb45 → grid starts 1309; yes 45px at 1440). `::before { position:absolute; top:50%; left:0; width:100%; height:1px; background:#ddd; z-index:0 }`.
  - `h3` “View More”: relative z-1, inline-block fit-content, **background `#f8f8f8`** (masks the line), padding **0 38px** at 992–1440 (30px mobile, 48px ≥1441), **26px fw400 #000 centered** (20 mobile, 23 ≥576, 30 ≥1441).
- **Sibling model grid `#islandList.islandListing`:** identical classes/sizes to subcategory (§4.1): 4-col desktop, 3-col mobile, fixed heights 126/170/200/230/290/340/396, gradient + `.code` name overlay, hover scale 1.08, 12px gaps @1440. **Data = all other models in the same type** (22 for Sunray: Talisman, Cyclone, Ebony, Sapphire, Harlequin, Erin, Arizona, Licorice, Biege, Wave, Cocoa, Peru, Amber, Snow, Ochre, Buff, Candy, Cerulean, Champagne, Emerald, Hickory, Cedar). Initial visible: **4 desktop / 6 mobile**; click `#loadMore` → **+4 desktop / +3 mobile**; hides when exhausted (exact JS: slice(0, desktop?4:6) initially; click slice(0, desktop?4:3)).
- **Load More `#loadMore.loadBtn.hoveranim`**: same fixed measurements as §4.1 (right-aligned; 165×40, 18px, bg `#f5eaf5`, purple, mt 24px @1440; chevron 13×8).
- **CTA**: `<a href="#" class="btn ComnBtn hoveranim" data-bs-toggle="modal" data-bs-target="#Design-Consultant"><span>Talk to an Interior Design Consultant</span></a>` - centered below grid; **45px tall desktop / 38px mobile**, 13px/12px fw500, radius 8/5, padding 9 20 / 9 15, bg `#814882`, sweep `#996c9a`; measured 254×45 desktop, 227×38 mobile. Opens `#Design-Consultant` modal: title “Talk to an Interior Design Consultant”, subtitle, 4 fields (Name, Contact Number, Email Address, Project Location), Submit `.MainBtn`.
- **Page scroll/height:** content wrapper 1371px tall at 1440 before items (footer at 1512); with all 22 items loaded, grid adds 6 rows.

### 5.2 Gracewood today (`/products/kitchen/l-shape-kitchen/ivory-arch`, 1440/390)

- **Overlay `PageHero`** 503px desktop / 600px mobile with transparent header: breadcrumbs (`Home Products Kitchen L-Shape Kitchen Ivory Arch L-Shape Kitchen`), eyebrow “KITCHEN · L-SHAPE KITCHEN”, H1 “Ivory Arch L-Shape Kitchen” 52px, short description; no buttons. Banner is a random gallery image, not the model photo.
- **White PDP section** (`py-10 md:py-16`, 1446px tall @1440; 1956px @390), 2-col `lg:grid-cols-[1.05fr_0.95fr] gap-10`:
  - Left: gallery image `aspect-[4/3]` 670×502 rounded-2px bordered + row of 4 square thumbnails (`gallery.slice(1,5)`; model has 2 gallery images so 1 thumbnail).
  - Right sticky aside (`lg:sticky lg:top-28`, 608×545): white bordered card, radius 2px, shadow-soft, padding 28px: type label 12px uppercase purple, H2 24px, badge “Custom-made”, divider, “Indicative starting price” 12px muted, “From ₹1,85,000” 30px purple display, 3 icon rows (lead time 20–24 working days, 10-year warranty, free site measurement), 3 full-width CTAs: yellow `Get exact price for my space` (50px, 15px), green WhatsApp button (44px), ghost text “Or build a full-home package →”; 12px disclaimer.
  - Left column below gallery: “About this design” H2 24px + 221-char paragraph 17px/1.75; two cards (`Materials` checklist, `Finishes available` badges) + `Specifications` table (Layout, Typical size, Counter, Lead time).
- **Enquiry section** (`#product-enquiry`, `bg-sand`, 477px tall @1440 / 845 mobile): left eyebrow + 3xl H2 “Like the Ivory Arch L-Shape Kitchen? Let’s size it for your space.” + paragraph; right 736px white `LeadForm` compact card (“Enquire about …”, Name, Mobile, consent, SLA note, yellow “Get exact price”).
- **Siblings section absent**: `siblings.length === 0` → “You may also like” never renders (only `wardrobe` models have 1 sibling).
- No modal, no load more, no photo-tile grid, no full-bleed image.
- Body heights 3113 desktop / 4224 mobile; footer at 2426 / 3401.

### 5.3 Exact gaps - Model

| # | Gap | Detail |
|---|---|---|
| M1 | **Header** | D'LIFE white header (not overlay) 101px/84px; Gracewood transparent overlay header + hero. `HeaderClient` needs the model route in `NO_HERO_RE` and no `.hero-under-header`. |
| M2 | **Above-the-fold** | D'LIFE: breadcrumb strip + contained **1320×590** hero photo on `#f8f8f8`. Gracewood: full-bleed 503px PageHero with crumbs/eyebrow/H1/desc + random gallery banner, then a 2-column PDP. Structural replacement needed. |
| M3 | **Description block** | D'LIFE white card 1320w, padding 40 60 65, mb 60, centered 34px sentence-case title, justified 16/26 paragraph (496 chars). Gracewood: title/desc in hero, then left-aligned “About this design” + separate Materials/Finishes/Specs cards. |
| M4 | **Sibling grid & divider** | D'LIFE `View More` hairline divider (26px, bg `#f8f8f8`, padding 0 38) + full 4-col photo-tile grid of **all other models** (22) with Load More (+4/+3) + CTA modal. Gracewood hides the section entirely because DB has 0 siblings; when present it would be 4 square ProductCards with price/meta. |
| M5 | **Lead capture** | D'LIFE centered CTA + 4-field modal. Gracewood 3 CTAs in sticky price card + large sand inline form section (477px desktop / 845px mobile). |
| M6 | **Price/spec content** | D'LIFE shows no price/lead time/materials on model pages (description mentions finishes). Gracewood has price, lead time, warranty, materials, finishes, specs. Parity decision: keep the D'LIFE skeleton first; append Gracewood price/quote + specs as a compact secondary band below the description card (or inside the card footer) so conversion data isn't lost without breaking the template. |
| M7 | **Mobile** | D'LIFE 390: no breadcrumb, 350×200 image, white card padding 25 15 55, H1 22/28 fw700, paragraph 15/22 justify, divider hidden, 3-col 126px cards, 6 initial + 3 per load, CTA 38px/12px. Gracewood: 600px hero, stacked gallery/aside/details/enquiry/form = 4,224px page. |

---

## 6. Catalog / data readiness gaps (Postgres `gracewood_app`)

| Check | Current data | Impact on parity templates |
|---|---|---|
| Rooms (`product_categories.parent_id IS NULL`) | 6: kitchen, bedroom, living-room, dining-room, kids-room, decorative-units | Hub mosaic needs 6 tiles: works with these, but map one tile to a partition type (or keep room name) like D'LIFE's “PARTITION” tile. |
| Types (`parent_id IS NOT NULL`) | 24 | Category rows will be 5/4/6/3/3/3 per room (D'LIFE 5/3/8/5/1 + kids). Fine. |
| Products per type | **12 total**: 10 types × 1, wardrobe × 2, **14 types × 0** | Desktop category preview (2 per type) and subcategory/model grids will be sparse/empty; sibling grid empty for 10/12 models. Seed models or add graceful fallbacks. |
| Type descriptions | **`description IS NULL` for all 24 types** | D'LIFE subcategory/category rows have 498–590 char intros (`l-shape` 498, `u-shape` 590); model pages have ~496-char descriptions. Current `products.description` is 125–221 chars. |
| Room descriptions | 97–115 chars (1–2 lines) | D'LIFE category intros are 654–1,178 chars and hub intro 746 chars + 717-char editorial paragraph. Need expanded copy in `product_categories.description` / `short_description`. |
| Product names | “Ivory Arch L-Shape Kitchen” | D'LIFE model overlay names are single-word codes (“Sunray”, “Talisman”). If keeping long Graceville names, the bottom-centered overlay label needs line-clamp or shorter `modelName` field. |
| Gallery images | 2 images for ivory-arch (1 after main) | D'LIFE model page shows a single main image only; decide whether to keep a subtle thumbnail strip or match single-image. |
| Sitemaps/routes | `/products/[room]/[type]/[model]` params OK | `generateStaticParams` only on room/type, model is dynamic (`force-dynamic`) - no parity issue. |

---

## 7. Prioritized fix list

### P0 - Structural parity (do first)

**P0-1. New shared product chrome (`src/components/products/ProductChrome.tsx` or split files)**
- **`ProductBanner`** (server, keeps `hero-under-header` class so HeaderClient stays transparent):
  - `variant="hub" | "category"`: `relative isolate overflow-hidden hero-under-header w-full h-[679px] md:h-[503px]` (at 1440 fixed 503px; source aspect 1920×670 desktop, 428×745 mobile via `<picture>`/`<source media="(min-width:468px)">`; if no portrait asset, `object-cover object-center` fallback).
  - Caption: replicate D'LIFE exactly with a full-height overlay `absolute inset-0 z-10 flex items-end` translated upward: base `-translate-y-[45%]`, ≥468px `-translate-y-[5%]`, ≥576px `-translate-y-[25px]`, ≥768px `-translate-y-[40px]`, ≥992px `-translate-y-[70px]`, ≥1441px `-translate-y-[125px]` (measured title bottom = 433 of 503 at 1440; 45% offset at 390 gives bottom ≈373 of 679 ✓). Inner container `w-full` with 20px/60px gutters. Add `strong` (`block font-medium border-b-2 border-white`) + `<br>` + `span` (`block font-light text-white`) inside `.title` (`text-[26px] leading-[32px] font-medium md:text-[46px] md:leading-[52px] xl:text-[52px] xl:leading-[56px] min-[1441px]:text-[60px] min-[1441px]:leading-[75px] text-white [text-shadow:0_1px_3px_rgba(0,0,0,.5)]`). Put the caption transform ladder in `globals.css` as `.product-banner .caption` (Tailwind arbitrary breakpoints also work).
  - `variant="subcategory"`: no caption, `<picture>`/`SmartImage` `w-full aspect-[1366/621] max-h-none` (natural ratio: 655px @1440, 177px @390); image from `type.heroImage` or room hero fallback.
  - No crumbs/eyebrow/description/buttons in any variant.
- **`BreadcrumbBar`** (below banner, white strip): `bg-white` wrapper; `<Container className="py-3 md:py-4 xl:py-5 hidden sm:block">`; breadcrumb font `text-[14px] md:text-[15px] lg:text-[16px] min-[1441px]:text-[17px]`; links `text-evergreen` (`#814882`), active `text-[#4c4c4c]`; separator small arrow 12×8px instead of lucide `ChevronRight` 14px; first crumb brand “Gracewood”/Home per site convention. Hub has **no** breadcrumb. For accessibility keep `<nav aria-label="Breadcrumb">`; hidden on <576 visually like D'LIFE (or `sr-only sm:not-sr-only`).
- **`ProductEnquiryModal`** (`'use client'`): accessible dialog (`role="dialog" aria-modal`, focus trap, Esc close, backdrop click, body scroll lock, portal/`fixed inset-0 z-[100]`), D'LIFE sizing: `w-[calc(100%-30px)] min-[768px]:min-w-[500px] w-[450px]` at 1200–1551, `min-[1551px]:min-w-[600px]`; content `rounded-[10px] bg-white`; header `px-0 pt-6 pb-[18px] mx-10 border-b border-[#ccc]` at desktop (title `text-[20px] min-[992px]:text-[24px] font-medium text-black`), close 20–27px; body padding `25px 40px 40px` at 1200–1551 (`p-[25px] sm:px-[35px] sm:py-[30px] sm:pb-[65px] lg:px-[65px] lg:pb-[85px] xl:px-10 xl:pb-10`), centered subtitle. Wrap existing `LeadForm` in a new `variant="modal"` (extend `LeadForm.tsx` values/validation to expose Email Address + Project Location in compact mode; keep Name, Mobile, consent, Turnstile, source `product_enquiry`, `interestLabel`/snapshot). Submit button styled `MainBtn` (`.btn-sweep bg-evergreen text-white font-medium h-[38px] md:h-[45px] rounded-[5px] md:rounded-[8px] px-[15px] md:px-5 text-[12px] md:text-[13px]`).
  - Remove duplicate modal markup per page: mount modal once in a shared client `ProductCtaButton` (`<button className="btn ..." onClick={()=>setOpen(true)}>`).

**P0-2. Hub `/products/page.tsx`**
- Replace `PageHero` with `<ProductBanner variant="hub" strong="Long-lasting Home Interiors" light="Tailored to Fulfill Your Needs" />` (use Gracewood content e.g. “Made-to-Measure Interiors / Built for the Way You Live”; copy in CMS/constants).
- Remove `PageHero` children/buttons/crumbs/eyebrow; no breadcrumb bar on hub.
- Replace room grid section with D'LIFE intro + mosaic:
  - Section `bg-white pt-[35px] pb-[60px] md:pt-[50px] md:pb-[75px] lg:pt-[70px] lg:pb-[90px] min-[1441px]:pt-[95px] min-[1441px]:pb-[105px]`.
  - H1 centered `text-[22px] leading-[28px] font-bold text-black text-center mb-[15px] md:mb-[25px] lg:mb-[35px] lg:text-[34px] lg:leading-[38px] lg:font-normal` (roboto inherits).
  - Intro `text-[15px] leading-[22px] lg:text-[16px] lg:leading-[26px] text-[#4c4c4c] text-justify` (746-char copy in `products` page content/CMS).
  - `RoomsMosaic` component (new, `src/components/products/RoomsMosaic.tsx`):
    - Desktop (`hidden lg:block`): `h-[720px] xl:h-[860px] min-[1441px]:h-[990px] min-[1551px]:h-[1160px] flex flex-wrap -m-[2px]`; left `w-[62%] h-full` with row1 `w-full h-[33%] p-[2px]` (Living), row2 `w-full h-[67%] flex` containing column A `w-1/2 h-full flex flex-col` [Bedroom `h-1/2 p-[2px]`, Kitchen `h-1/2 p-[2px]`] and column B `w-1/2 h-full p-[2px]` (Partition); right `w-[38%] h-full` [Dining `h-[66%] p-[2px]`, Kidsroom `h-[34%] p-[2px]`]. Tile anchor `group relative block h-full w-full overflow-hidden`; image `SmartImage` `h-full w-full object-cover transition-all duration-500 group-hover:opacity-20 group-hover:scale-110`; tile `bg-white`; title `absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white font-black uppercase text-center leading-none text-[46px] xl:text-[58px] min-[1441px]:text-[64px] min-[1551px]:text-[72px] transition-colors duration-500 group-hover:text-evergreen`; ensure small tile title doesn't overflow (Partition 406px wide: 58px fits ~300px). Tile labels: LIVING ROOM, BEDROOM, KITCHEN, PARTITION (→ `/products/living-room/living-dining-partition` or `/products/living-room`), DINING, KIDSROOM (match D'LIFE short labels or brand copy).
    - Mobile (`lg:hidden`): `flex flex-wrap -m-[2px]` tiles `w-1/2 h-[146px] md:h-[190px] lg2:h-[240px]` (use `md:h-[190px]`? D'LIFE 768→240; define `min-[768px]:h-[240px]` within `lg:hidden` → since lg=1024, works) padding 2px; titles `text-[32px] min-[468px]:text-[38px] sm:text-[40px] md:text-[42px]`.
    - Image fallback: `SmartImage` / `Placeholder`.
- Replace “Why custom-made” + `CtaBand` with `EditorialRows` (`src/components/products/HomeInteriorRows.tsx` or inline in page):
  - Two `article` rows: `odd: bg-[#f8f8f8]` (row 1) and white (row 2). Inner container: `flex flex-col min-[1200px]:flex-row` row 1 and `min-[1200px]:flex-row-reverse` row 2; row padding `pt-[44px] pb-[42px] sm:py-[56px] sm:pb-[60px] xl:pt-[95px] xl:pb-[90px] min-[1441px]:pt-[115px] min-[1441px]:pb-[105px]` (row 1) / `xl:pt-[90px] xl:pb-[100px] min-[1441px]:pt-[100px] min-[1441px]:pb-[110px]` (row 2). Note: full-bleed background wraps a container; inside flex children 50% at ≥1200.
  - Image column `hidden min-[1200px]:block w-1/2` + mobile full-bleed image `min-[1200px]:hidden` (390×267 via aspect ratio of source or `h-[267px] sm:h-[370px] md:h-[430px]` object-cover). Row 1 image col `pr-14`; row 2 text col `pr-[70px]`.
  - Copy column: H2 `text-[22px] leading-[1.2] font-normal text-black mb-[15px] sm:text-[26px] sm:mb-[22px] lg:text-[32px] lg:mb-[28px] min-[1441px]:text-[37px] min-[1441px]:mb-[35px]`; row 1 list `space-y-[10px] mb-[28px] sm:mb-8 lg:mb-9 min-[1441px]:mb-10` items `relative pl-5 text-[15px] leading-[30px] text-[#4c4c4c] sm:text-[16px] lg:text-[18px] min-[1441px]:text-[20px] before:absolute before:left-0 before:top-[11px] sm:before:top-[8px] before:size-[7px] before:rounded-full before:bg-evergreen`; row 2 paragraph `text-[15px] leading-[25px] text-[#4c4c4c] mb-10 sm:text-[16px] sm:leading-[26px] lg:text-[18px] lg:leading-[28px] lg:mb-[50px] min-[1441px]:text-[20px] min-[1441px]:leading-[30px]`; bottom `.MainBtn` via `ProductCtaButton` (height 38 mobile/45 ≥468, font 12/13, radius 5/8, bg evergreen, sweep `#996c9a`) centered mobile / left desktop.
  - Remove `CtaBand` from hub. Remove unused imports (`Sparkles`, `Check`, `CtaBand`, `ButtonLink`, old `RoomCard` grid).
- Keep JSON-LD.

**P0-3. Category `/products/[room]/page.tsx`**
- Replace `PageHero` with `ProductBanner variant="category"` + caption copy map per room (e.g. Kitchen: strong “Customized Modular Kitchen”, light “Your Dream Home Deserves”; define Gracewood copy for each room or put fields in `product_categories`). Add `<BreadcrumbBar crumbs={[{name:'Products', path:'/products'}, {name: room.name, path:...}]} />` (D'LIFE first crumb D'LIFE links home; ours Home > Products > Room or brand > Products > Room - ensure crumbs reflect hierarchy; current hero used Products > Room because Home auto-prepended).
- White `#custom-made` equivalent: `pt-[35px] pb-[45px]`; centered H1 `text-[22px] leading-[28px] font-bold lg:text-[34px] lg:leading-[38px] lg:font-normal text-black text-center mb-[30px]`; intro `<p className="text-[15px] leading-[22px] lg:text-[16px] lg:leading-[26px] text-[#4c4c4c] text-justify">` with expanded copy (715–1,178 chars target; current DB 97–115 chars → seed/CMS)
- `TypeShowcase` list (`src/components/products/TypeShowcase.tsx`): fetch all types via `getTypesForRoom(room.id)` **and products for every type** (`Promise.all(types.map(t => getProductsByType(t.id)))`), not slice(0,6)/slice(0,3).
  - Wrapper `mt-[70px] lg:mt-[80px] mb-[30px] lg:mb-[55px] space-y-2`.
  - Each type row `<TypeRow>` with alternating full-bleed bg: `odd:lg:bg-[#f8f8f8]` implemented as outer `<section className={i%2===0 ? 'lg:bg-[#f8f8f8]' : 'lg:bg-white'}>` with container inside so background spans viewport (equivalent to D'LIFE ::before/::after trick).
  - Desktop body `mx-auto grid grid-cols-1 xl:grid-cols-12 py-0 xl:pt-[70px] xl:pb-[50px]`:
    - left `xl:col-span-4 pr-5 min-[1441px]:pr-10`: `<h3 className="hidden xl:block text-[30px] leading-[1.2] font-bold text-black mb-[30px]">{type.name}</h3>`; paragraph `hidden xl:block text-[16px] leading-[26px] text-[#4c4c4c] text-justify mb-[30px]` (needs type description; fallback to tagline/room description until seeded); `View More` link `hidden xl:flex items-center justify-center w-[120px] h-[38px] text-[17px] text-white bg-evergreen hover:btn-sweep [--sweep-color:#996c9a] btn-sweep` → `/products/${room}/${type}`.
    - right `xl:col-span-8 min-[1200px]:pl-[22px] min-[1441px]:pl-[42px]`: preview grid `flex flex-wrap -m-1` with first **2** products, each `w-1/2 p-1`; card fixed height `h-[230px] xl:h-[290px] min-[1441px]:h-[340px] min-[1551px]:h-[396px]` image cover + hover `group-hover:scale-[1.08] transition-transform duration-600` (no labels, no borders); if fewer than 2 products, show available count or a placeholder tile.
  - Mobile (`xl:hidden`): `<details open className="group bg-[#f2f2f2] rounded-[5px]">` with `<summary>` styled as D'LIFE accordion button: `flex cursor-pointer list-none items-center justify-between px-5 py-4 text-[20px] font-medium text-black bg-[#f2f2f2] rounded-[5px] group-open:bg-[#9a6c9a] group-open:text-white group-open:rounded-b-none [&::-webkit-details-marker]:hidden` + ChevronDown white when open (or Bootstrap-like ::after). Inside: `px-5 pt-[30px] pb-[30px]`: paragraph 15/22 justify; `h4` `text-[18px] font-medium text-black mb-[18px]` “{type.name} Models”; 3-col grid `flex flex-wrap -mx-[2px] -mb-[22px]` all products as `ModelCard` `w-1/3 p-[2px]` with `h-[126px]`, code 12px/pb-2; centered `View More` button `bg-[#9a6c9a] text-white w-[120px] h-[38px] rounded-[5px] text-[17px] hoveranim` `mt-0 mx-auto`.
  - Desktop note: on desktop `<details>` content forced open via CSS (`xl:[&]:open`? native details closed would hide; better use client `TypeRow` with `useState` open + `matchMedia` or CSS only: render `<details open>` uncontrolled with summary `hidden xl:hidden`? If user can't close because summary hidden, content stays open - but on resize from desktop open persists; fine: `<details open>` default, summary hidden `xl:hidden`; desktop content always visible if user hasn't closed on mobile then resized? If closed on mobile and resized to desktop, content remains closed since details closed; add CSS `@media (min-width:1280px){ details.product-type-row > div { display:block !important } }` or simply force with `open` attribute on desktop via CSS not possible. Use a small client component `TypeDisclosure` that sets `open=true` when `matchMedia('(min-width:1280px)').matches`.)
- After rows: centered CTA `<ProductCtaButton label="Talk to our Interior designing expert" />` opening modal.
- Remove `Featured` section, `SectionHeading`, `CtaBand`, old type link cards. Keep `JsonLd`.
- **Fallback for 14 empty types:** show copy + `View More` without preview grid; on mobile hide “Models” grid and hide `View More` (or show “Designs coming soon” text) - decide and document; D'LIFE doesn't have empty types so use minimal empty tile or omit the right column.

**P0-4. Subcategory `/products/[room]/[type]/page.tsx`**
- Replace `PageHero` with `ProductBanner variant="subcategory"` + `<BreadcrumbBar crumbs=[Products, Room, Type] />` (hidden mobile per D'LIFE).
- Section wrapper `bg-white pt-[30px] pb-[50px] md:pt-[35px] md:pb-[80px]`.
- Heading block: `text-center mb-[55px] sm:mb-[64px] lg:mb-[72px] min-[1441px]:mb-[80px]`; H1 `text-[22px] leading-[28px] font-bold text-black mb-[15px] sm:mb-[20px] lg:text-[34px] lg:leading-[38px] lg:font-normal lg:mb-[25px] min-[1441px]:mb-[30px] text-center` (remove `-Shape` hyphen mismatch? Use DB `type.name` e.g. “L-Shape Kitchen” fine). Intro paragraph: `text-[15px] leading-[22px] sm:text-[16px] sm:leading-[26px] text-[#4c4c4c] text-justify` using `type.description` (needs seeding; fallback copy in code until CMS populated; target ~500 chars).
- `ModelGrid` client component (`src/components/products/ModelGrid.tsx`) + `ModelCard` (in `Cards.tsx` or `ModelCard.tsx`):
  - Grid classes: `flex flex-wrap -mx-[2px] -mt-[2px] sm:-mx-1 sm:-mt-1 lg:-mx-[5px] xl:-mx-[6px] min-[1441px]:-mx-2 min-[1441px]:-mt-[7px]`; items `w-1/3 lg:w-1/4 p-[2px] sm:p-1 lg:p-[5px] xl:p-[6px] min-[1441px]:px-2 min-[1441px]:py-[7px]`.
  - Card: `<Link className="group relative block w-full overflow-hidden h-[126px] sm:h-[170px] md:h-[200px] lg:h-[230px] xl:h-[290px] min-[1441px]:h-[340px] min-[1551px]:h-[396px]">` + `SmartImage` fill cover `transition-transform duration-600 group-hover:scale-[1.08]` + gradient `absolute inset-x-0 bottom-0 h-[20%] bg-gradient-to-t from-black opacity-80 z-[1] pointer-events-none` + name `relative z-[2] flex h-full w-full items-end justify-center pb-2 text-[12px] font-medium text-white sm:pb-3 sm:text-[15px] md:pb-[14px] md:text-[18px] lg:pb-4 lg:text-[20px] xl:pb-[18px] xl:text-[22px] min-[1441px]:pb-5 min-[1441px]:text-[24px]` (name = `product.name` or short code).
  - Load more logic: initial visible = 4 when `matchMedia('(min-width: 992px)')`, else 6; step +3 both; hide button when all visible; animate newly revealed items (`motion` or CSS fade/slide). Render initial batch **visible on SSR** (use CSS or initial state 6 with desktop hiding items ≥4 via `lg:hidden`/media class) to avoid D'LIFE's blank flash. Add `aria-controls`, `aria-expanded`/live count, and reset/handle resize.
  - `Load More` button: `className="btn-sweep [--sweep-color:#996c9a] ml-auto mt-2 flex items-center justify-center bg-[#f5eaf5] text-evergreen text-[14px] min-w-[112px] h-7 sm:text-[15px] sm:min-w-[128px] sm:h-8 sm:mt-[14px] lg:text-[16px] lg:min-w-[144px] lg:h-9 lg:mt-[18px] xl:text-[18px] xl:min-w-[165px] xl:h-10 xl:mt-6 min-[1441px]:text-[20px] min-[1441px]:min-w-[185px] min-[1441px]:h-[45px] min-[1441px]:mt-7"` with `<span className="pr-3 sm:pr-4 lg:pr-5 xl:pr-[25px]">Load More</span>` + ChevronDown `size-[9px] sm:size-[11px] lg:size-[13px]`; ensure hover text/icon white.
- After grid: `<ProductCtaButton label="Contact Our Interior Designer for Details" />` centered (MainBtn 38/45px, 12/13px, radius 5/8, mt-[15px] desktop / mt-[30px] mobile) → modal pre-filled with `type.name` interest.
- Remove count bar, product-card meta/price, 3-col info strip, `CtaBand` (`#enquiry` anchor), unused imports.

**P0-5. Model `/products/[room]/[type]/[model]/page.tsx`**
- Remove `PageHero`. Render `<div className="bg-[#f8f8f8] pt-[15px] lg:pt-10 ...">` (remember `main` already has `padding-top:var(--header-h)`; model has no `.hero-under-header`, so content starts below header; D'LIFE leaves 40px gap before breadcrumb bar: `pt-[15px] lg:pt-10`).
- `HeaderClient.tsx`: add model path to `NO_HERO_RE`: `^\/products\/[^/]+\/[^/]+\/[^/]+$` so it renders solid white header from first paint, no transparent flash.
- `<BreadcrumbBar crumbs=[Products, Room, Type, Model] />` with `bg-[#f8f8f8]` (no white strip; D'LIFE wrapper bg `#f8f8f8`, crumbs padding 20px 0 desktop; hidden `max-sm`). Container padding 60px.
- Detail wrapper `<section className="pb-[55px] pt-[15px] sm:pb-[70px] lg:pb-[85px] min-[1441px]:pb-[100px]">`:
  - Main image: container `w-full overflow-hidden mb-[22px] sm:mb-7 md:mb-[34px] lg:mb-10 xl:mb-[50px] min-[1441px]:mb-[58px] min-[1551px]:mb-[68px]`; image box `relative w-full h-[200px] sm:h-[320px] md:h-[420px] lg:h-[510px] xl:h-[590px] min-[1441px]:h-[680px] min-[1551px]:h-[745px]`; `SmartImage fill priority sizes="100vw" className="object-cover"` (cover, no radius/border). Use primary gallery image.
  - White description card: `bg-white px-[15px] pt-[25px] pb-[55px] mb-5 sm:px-[30px] sm:pt-8 sm:pb-[60px] sm:mb-10 lg:px-[60px] lg:pt-10 lg:pb-[65px] lg:mb-[60px] min-[1441px]:px-[90px] min-[1441px]:pt-[50px] min-[1441px]:pb-[70px] min-[1441px]:mb-20`. Inside: H1 `text-center text-[22px] leading-[28px] font-bold text-black mb-3 sm:text-[28px] sm:leading-[34px] lg:text-[34px] lg:leading-[38px] lg:font-normal lg:mb-6 min-[1441px]:mb-[30px]`; description paragraph(s) `text-[15px] leading-[22px] sm:text-[16px] sm:leading-[26px] text-[#4c4c4c] text-justify` (use `product.description`; expand to ~500 chars in DB).
  - **Optional Gracewood conversion add-on (recommended, kept clearly secondary):** below description paragraph inside the card (or a slim strip directly under the card) show “From ₹1,85,000” (font-display 24–28px evergreen), lead time/warranty inline, and small `Get exact price` + WhatsApp `MainBtn`-sized CTAs; do not recreate the 2-col sticky PDP.
  - Divider: `<div className="relative hidden text-center sm:block mb-6 lg:mb-[35px] xl:mb-[45px] min-[1441px]:mb-[55px] before:absolute before:left-0 before:top-1/2 before:h-px before:w-full before:bg-[#ddd]"><h3 className="relative z-[1] mx-auto inline-block w-fit bg-[#f8f8f8] px-[30px] text-[20px] font-normal text-black lg:px-[38px] xl:text-[26px] min-[1441px]:px-[48px] min-[1441px]:text-[30px]">View More</h3></div>`
  - Sibling grid: reuse `ModelGrid` with **all siblings** (`siblings` from `getProductBySlug`; do not `.slice(0,4)`), initial 4 desktop/6 mobile, **step 4 desktop / 3 mobile**, load-more hidden at end; our current DB yields 0 siblings → seed models per type (or hide divider+grid when empty and keep CTA).
  - CTA: `<ProductCtaButton label="Talk to an Interior Design Consultant" variant="model" />` centered below grid (MainBtn style + modal with `source="product_enquiry"`, snapshot `{kind:'product', product, slug, room, type}`).
  - Keep `JsonLd` (breadcrumb + Product schema).
- Remove old gallery+aside two-column, About/Materials/Finishes/Specs cards (or relocate compactly), and sand `#product-enquiry` LeadForm section (LeadForm now lives in modal; if keeping an inline fallback for no-JS/accessible, keep it visually hidden or below the fold as optional).

**P0-6. Update `Breadcrumbs.tsx` / `Section` / tokens**
- `Breadcrumbs`: add `variant="product"` or new `BreadcrumbBar`; use `ChevronRight` rotated/sized down-arrow 12×8 with opacity; active color `#4c4c4c`; link color `#814882`.
- `globals.css`:
  - container gutter mobile for product pages (or global): min 20px (`--page-gutter: clamp(1.25rem, 3.2vw, 1.875rem)`) to match 20px@390 / 30px@1440 (content still 1320 @1440).
  - add `.product-type-title` etc. only if not using Tailwind arbitrary values; shared `.dl-model-card` heights could be a CSS utility to avoid unwieldy arbitrary `min-[1441px]` classes.
  - ensure `duration-600` doesn't exist in Tailwind default (use `[transition-duration:600ms]` or `duration-[600ms]`).
- `HeaderClient.tsx`: update `NO_HERO_RE` for model routes as above.

### P1 - Content, data and component polish

1. **Seed/author content**:
   - 24 type descriptions (`product_categories.description`): 350–600 chars each, editorial intro style like D'LIFE (no keyword stuffing; include model names, layouts, materials, finishes).
   - Expand 6 room `description` fields to ~500–900 chars (D'LIFE 715–1,178) and add hub intro copy (~750 chars) + row 2 paragraph (~700 chars) + 9-item row 1 list in page/CMS.
   - Product model descriptions: 250–500 chars (`products.description`); add short model code/name if using overlay labels (consider `modelName` field or derive first word).
   - Add models: aim ≥6 per active type (at least for kitchen L-shape, U-shape, wardrobe, TV unit) to exercise Load More; for remaining types either add ≥3 or use empty-state fallback.
2. **Model card hover/focus/active states**: implement exact scale 1.08 (600ms), focus-visible ring, `prefers-reduced-motion` disable.
3. **Load More motion**: D'LIFE uses jQuery `.fadeIn("slow")` (~600ms opacity); use `motion` (`AnimatePresence`/layout or opacity fade) consistent with existing `Reveal`; ensure layout doesn't jump (button positioned after grid, grid height grows).
4. **Modal form**: keep Gracewood LeadForm consent, Turnstile, attribution, SLA success state; map Project Location → `city`; Email → `email`; update `/api/leads` validation if needed (currently compact requires name/phone/consent only; email optional). Prefill `interestLabel` with product/type/room for attribution and WhatsApp handoff message.
5. **Image assets**:
   - Hub/category banners: dedicated desktop 1920×670 + portrait mobile 428×745 assets per room/hub (currently PageHero uses random gallery album images); subcategory banner 1366×621 caption-less per type (fallback to type heroImage/room hero).
   - Product galleries: ensure primary photo suits 1320×590 crop; render mobile 350×200.
6. **Empty states**: define for zero-product types on category rows and subcategory grids (D'LIFE has none; Gracewood currently 14 types). Recommendation: category row shows left copy + View More and hides right preview grid if 0 products; subcategory shows editorial intro + CTA modal with “Designs coming soon - tell us your requirement” and no Load More. Sibling divider hidden when no siblings.
7. **SEO/schema**: keep `CollectionPage`/`ItemList`/`Product`/`BreadcrumbList` JSON-LD; update model page Product schema image to new hero image; keep h1 single per page.
8. **Fixed rail overlap check**: verify Free Estimate button (right x=1275–1440 at ≥1200) doesn't cover Load More/desktop View More buttons or modal; reserve right margin or keep CTA widths within content like D'LIFE.

### P2 - QA & fidelity verification

1. Screenshot-compare at **390, 576, 768, 992, 1200, 1440, 1441, 1600** after build (`node /tmp/batch-shot.mjs`).
2. Verify measurements:
   - Hub banner 503px desktop / 679px mobile; mosaic 860px tall at 1440, 62/38 split, title 58px; rows 95/90 & 90/100 padding at 1440.
   - Category banner 503/679; crumbs strip 59px desktop hidden mobile; H1 34/38 centered; rows odd `#f8f8f8`, body pt 70 pb 50; preview cards 422×290 with 2-up; mobile header bg `#9a6c9a` open, 3-col 126px cards all shown.
   - Subcategory banner 655px @1440 / 177px @390 caption-less; H1 34/38; cards 321×290 @1440; initial 4 visible (6 mobile), +3/click, button hides at end.
   - Model white header 101px, wrapper `#f8f8f8`, image 1320×590, card padding 40/60/65 mb60, divider "View More" 26px on `#f8f8f8`, grid 4-col, +4/+3 per click, CTA modal opens with 4 fields + submit.
3. Accessibility: modal focus trap/return focus/Esc, `aria-expanded` on categories, `aria-controls` on Load More, keyboard access on cards/tiles, meaningful `alt` on model images, no horizontal scroll at 390.
4. Performance: no D'LIFE-style blank-grid flash; SSG/ISR data fetching unchanged; images `sizes` set for 4/3-col layouts.

---

## 8. Reference measurement tables

### 8.1 Page height comparison (px, full page incl. footer)

| Page | D'LIFE 1440 | Gracewood 1440 | D'LIFE 390 | Gracewood 390 |
|---|---|---|---|---|
| Hub | 4240 | 3412 | 5316 | 5833 |
| Room category (kitchen) | 4583 | 3457 | 8792 | 4756 |
| Subcategory (l-shape) | 2178 (items hidden pre-JS; grows to ~4.0k when all 23 shown) | 2578 | 2382 | 3388 |
| Model (sunray / ivory-arch) | 2395 (initial; grows with siblings) | 3113 | 2514 | 4224 |

### 8.2 D'LIFE hero/banner specs summary

| Template | Asset (desktop / mobile) | Height 1440 / 390 | Caption | Breadcrumb |
|---|---|---|---|---|
| Hub | 1920×670 / 428×745 | 503 / 679 | 2 lines, strong underlined + light span, 52/56 desktop, 26/32 mobile, x=60/20, bottom offset 70px desktop / 45% mobile | None |
| Category | 1920×670 / 428×745 | 503 / 679 | same pattern, copy varies by room | White strip below, 59px, 16px, hidden ≤576 |
| Subcategory | 1366×621 (same both) | 655 / 177 | None | White strip below, 59px, hidden ≤576 |
| Model | single content photo (no banner) | 1320×590 (contained) / 350×200 | H1 in white card (34/38 desktop, 22/28 bold mobile) | On `#f8f8f8`, below white header, hidden mobile |

### 8.3 Load-more behavior summary

| Template | Initial visible (desktop ≥992 / mobile <992) | Increment per click (desktop / mobile) | End behavior | Button style (1440) |
|---|---|---|---|---|
| Category `/products/[room]/` | preview: 2 models **desktop only**; mobile: all models per type | none (no Load More) | `View More` per type; desktop left square button, mobile centered `#9a6c9a` button | n/a |
| Subcategory `/products/[room]/[type]/` | 4 / 6 | +3 / +3 | `#loadMore` fades out; `#Mainbtn` gets `.spac` | 165×40, 18px, `#f5eaf5`/`#814882`, right-aligned, mt 24 |
| Model `/products/[room]/[type]/[model]/` | 4 / 6 | +4 / +3 | `#loadMore` fades out | same as subcategory (22 siblings for Sunray) |

### 8.4 Files / components involved (Gracewood)

- Templates: `src/app/(frontend)/products/page.tsx`, `src/app/(frontend)/products/[room]/page.tsx`, `src/app/(frontend)/products/[room]/[type]/page.tsx`, `src/app/(frontend)/products/[room]/[type]/[model]/page.tsx`
- Cards: `src/components/cards/Cards.tsx` (`ProductCard`, `RoomCard`; add `ModelCard`)
- Chrome: `src/components/layout/PageHero.tsx` (source of hero patterns; add/replace with product banner), `src/components/layout/Breadcrumbs.tsx`, `src/components/layout/HeaderClient.tsx` (`NO_HERO_RE`, hero detection)
- Sections/UI: `src/components/sections/CtaBand.tsx`, `src/components/ui/Section.tsx` (`Container`, `Section`, `SectionHeading`), `src/components/ui/Accordion.tsx`, `src/components/ui/Button.tsx`, `src/components/ui/SmartImage.tsx`
- Forms: `src/components/forms/LeadForm.tsx`
- Styles: `src/app/(frontend)/globals.css` (`.container-page`, `.btn-sweep`, `.dl-heading`, `--radius-control: 8px`, `--color-evergreen: #814882`, `--color-sand: #f8f8f8`)
- Data: `src/lib/data.ts` (`getRooms`, `getAllCategories`, `getTypesForRoom`, `getProductsByType`, `getProductBySlugs`)
- DB: `product_categories` (rooms/types, descriptions NULL for 24 types), `products` (12 rows, `products_specs`, `products_rels` media).

---

*Prepared as analysis-only; no source files were modified.*
