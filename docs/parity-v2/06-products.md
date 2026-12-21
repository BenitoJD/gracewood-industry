# 06 · Products templates - D'LIFE vs Gracewood (v2 audit)

**Date:** 2026-12-19
**Scope:** D'LIFE `/custom-made/`, `/custom-made/products/kitchen/`, `/custom-made/products/kitchen/l-shape-kitchen/`, `/custom-made/products/kitchen/l-shape-kitchen/sunray/` vs Gracewood `/products`, `/products/kitchen`, `/products/kitchen/l-shape-kitchen`, `/products/kitchen/l-shape-kitchen/ivory-arch`; also `/products/bedroom` (room with empty type), `/products/bedroom/wardrobe` (2 products), `/products/bedroom/wardrobe/three-door-hinged` (sibling-grid state), `/products/bedroom/dressing-unit` (empty type).
**Method:** live Playwright DOM + computed-style measurements at 1440×900 and 390×844, full-page screenshots, hover/click tests (mosaic/type-preview image hover, View More/CTA sweeps, mobile type accordion collapse/expand, Load More logic & button CSS, `ProductEnquiryModal` open/focus-trap/validation/mock-submit success/X/Esc/backdrop), and source comparison. Analysis only - no source files changed.
**Note on D'LIFE headless state:** D'LIFE's Nitro page did not load jQuery in headless Chromium (`window.jQuery === undefined`), so its `.item { display:none }` grids rendered empty and Bootstrap modals did not open on click. Grid geometry was therefore measured after forcing the first 4 (desktop) / 6 (mobile) `.item`s visible exactly as D'LIFE's inline script does; modal/product-form geometry was measured by forcing `.modal.show` and reading computed styles. Load More increments are taken from D'LIFE's inline script: subcategory `slice(0,3)` for both breakpoints, model `slice(0,3/4)` (4 desktop, 3 mobile).

---

## 0. Executive summary

The four product templates are now **structurally rebuilt and close to D'LIFE**; no P0 blocker was found. The remaining gaps are a small set of geometry/typography defects, a model-page top-offset chain, breadcrumb hierarchy/line-height, the enquiry-modal styling and a tailwind-merge bug that silently drops the model-card title line-height.

| Template | Verdict | Remaining gaps |
|---|---|---|
| **Hub** `/products` | **Near-parity** - banner 1440×503, mosaic 1320×860 with exact 6-tile geometry, editorial rows 1320 wide; overlay header ✓ | Row 2 paragraph wrong size/margin (18/28 mb50 vs 16/26 mb30 desktop; 15/25 mb40 vs 15/22 mb15 mobile); row 2 copy top-aligned instead of vertically centred; headings line-height 38.4/26.4 vs 33.6/28.8; row CTAs left-aligned on mobile (inline-flex defeats `mx-auto`); banner scrim not in D'LIFE |
| **Category** `/products/[room]` | **Near-parity** - banner, H1/intro, alternating type rows, 2-up tiles, View More, mobile `#9a6c9a` accordion all present and interactive | Breadcrumb hierarchy + bar height (66 vs 59px); desktop row h3 line-height 36 vs 33.6, copy column 420 vs 409px, preview card 425×290 vs 422×290, p→button gap 34 vs 30; mobile summary 58 vs 61px (line-height 26 vs 28.8), mobile h4 23.4 vs 20.5px, p→h4 22 vs 20px; banner scrim |
| **Subcategory** `/products/[room]/[type]` | **Near-parity** - caption-less banner aspect 1366:621 ✓ (655px / 177px), H1/intro ✓, 4-col 321×290 cards at 1440 and 114×126 at 390 ✓, hover scale 1.08 ✓, Load More logic matches | Model-card title line-height silently dropped by `twMerge` (`35.2px/19.2px` vs D'LIFE normal ≈26/14); breadcrumb hierarchy/height; Load More button CSS is larger than D'LIFE at mobile & 1200–1440 (hidden today because page has only 1 product); grid→Load More gap 2–6px; banner scrim |
| **Model** `/products/[room]/[type]/[model]` | **Near-parity** - white desktop header ✓, hero 1320×590 / 350×200 ✓, white card padding 40/60/65 & 25/15/55 ✓, View More divider (h3 199×34, 26px, px 38, bg #f8f8f8) ✓, sibling cards 321×290 ✓ | Missing 40px white gap between header and `#f8f8f8` wrapper on desktop + 7px taller crumb bar ⇒ everything below sits **33px too high** (hero 222 vs 255, card 862 vs 895); wrapper has extra 10px bottom padding before footer; breadcrumb hierarchy; card H1→paragraph gap 24 vs 30px; p has no bottom margin (price strip replaces it); mobile header bg `#fff` vs `#f8f8f8`; modal differences below |
| **Empty type** `/products/bedroom/dressing-unit` | **Graceful fallback** (no D'LIFE equivalent) | Same banner/crumb/H1/intro template; "Designs coming soon" + CTA; 0-product rows on room pages still show copy/View More (mobile shows fallback copy) - acceptable |

**Cross-cutting:** (1) D'LIFE breadcrumb = `D'LIFE > Kitchen [> Type] [> Model]` (2/3/4 levels); Gracewood = `Home > Products > …` (3/4/5 levels). (2) `.dl-btn-main` is `inline-flex`, so `margin-inline:auto` cannot centre it (D'LIFE `.MainBtn` is `display:flex`). (3) `ModelCard` uses `cn('… leading-[1.2] …', nameClass)` and `tailwind-merge` drops `leading-[1.2]` when `nameClass` contains arbitrary `text-[12px]`/`text-[22px]` - confirmed with `twMerge('leading-[1.2] text-[12px]')` → `'text-[12px]'`. (4) Modal form styling differs from D'LIFE's `.jobPopup` CF7 form. (5) Banner scrim (`from-black/45 via-black/10`) is not in D'LIFE (text-shadow only).

---

## 1. Shared findings (banners, breadcrumb bar, header, modal)

### 1.1 Banner (`ProductBanner.tsx`)

| Item | D'LIFE | Gracewood | Gap / fix |
|---|---|---|---|
| Hub/category banner desktop | 1440×503 (`aspect 1920/670`) | 1440×503 ✓ | - |
| Hub/category banner mobile | 390×679 (`428/745`) | 390×679 ✓ | - |
| Subcategory banner | natural 1366:621 → 1440×655, 390×177; **no caption** | 1440×655, 390×177; no caption ✓ | - |
| Caption typography | 52px/56 fw500, strong underlined 2px white, light span fw300; mobile 26/32; `text-shadow:0 1px 3px rgba(0,0,0,.5)` | matches at 1440 & 390 (strong 52/56 + border-b-2; span 52/56 fw300; 26/32 mobile) ✓ | - |
| Caption vertical | strong/title box y=321 (1440), y=309 (390) | strong y=318/light y=377; y=310/341 | 3px desktop rounding only; visually equal |
| Scrim | **None** (only title text-shadow) | `bg-gradient-to-t from-black/45 via-black/10 to-transparent` over full banner | **P2** - removes contrast dimming from photos; if kept for legibility, document as intentional deviation |

### 1.2 Breadcrumb bar (`Breadcrumbs.tsx` → `BreadcrumbBar`)

| Item | D'LIFE | Gracewood | Gap / fix |
|---|---|---|---|
| Levels - category | `D'LIFE > Kitchen` | `Home > Products > Kitchen` | **P1** - extra "Products" level; root should be a single brand/home crumb. Pass `[room]` only. |
| Levels - subcategory | `D'LIFE > Kitchen > L Shape Kitchen` | `Home > Products > Kitchen > L-Shape Kitchen` | same (4 vs 3) |
| Levels - model | `D'LIFE > Kitchen > L Shape Kitchen > Sunray` | `Home > Products > Kitchen > L-Shape Kitchen > Ivory Arch L-Shape Kitchen` | same (5 vs 4) |
| Bar height desktop (≥576) | **59px** (`padding:20px 0`, list 19px high, font 16) | **66px** (`padding:20px 0`, list 25.6px high) | **P1** - add `leading-[normal]` (≈19px) to `ol`/links in `BreadcrumbBar`; fixes model-page 7px shift too. |
| Mobile | hidden (`display:none`) at 390 | hidden ✓ (`hidden sm:block`) | - |
| Colors/size | links `#814882`, active `#4c4c4c`, 16px desktop / 14px mobile, gap 8px | matches ✓ | - |

### 1.3 Header per template

| Template | D'LIFE | Gracewood | Gap |
|---|---|---|---|
| Hub / Category / Subcategory desktop | header absolute, transparent, white logo block `160×101 #814882`, white nav text | absolute transparent, logo block `160×101 #814882`, white nav ✓ | - |
| Hub / Category / Subcategory mobile | header absolute height 84; white logo block `x22,152×84`; rest transparent (banner starts y=0) | same geometry ✓ (`logo 152×84`, banner y=0) | Logo artwork differs (D'LIFE wordmark 120×52; Gracewood emblem 70×70) - global brand asset, not template |
| Model desktop | header absolute, **white** `rgb(255,255,255)`; nav text `#4c4c4c` | absolute white, nav `#4c4c4c` ✓ | - |
| Model mobile (390) | header bg **`#f8f8f8`** | header bg `#ffffff` | **P2** - set model mobile header bg to `#f8f8f8` if matching exactly |

### 1.4 Product enquiry modal (`ProductEnquiryModal/Form`) - measured on hub/model CTAs

D'LIFE CTA labels/modals map correctly (title = CTA label; 4 fields: Name · Contact Number · Email Address · Project Location; `Submit`).

| Element | D'LIFE (1440 / 390) | Gracewood (1440 / 390) | Gap / fix |
|---|---|---|---|
| Overlay | `rgba(54,54,54,.8)` | `bg-black/70` (`oklab(0 0 0/.7)`) | P2 minor |
| Panel | 450px wide, radius 10; mobile **374px** (8px side margin) | 450px, radius 10 ✓; mobile **360px** (15px margin) | **P2** - mobile panel should be `calc(100vw-16px)` |
| Header | padding 24/0/18, margin 0 40; mobile 25/0/20, margin 0 25; title 20px/**30px** desktop / 19px/**28.5px** mobile; close **20×20** / 18×18; header height 73 (1-line) / 103 (2-line) | padding 24/0/18 desktop ✓ but mobile 22/0/18; title 20/**27** / 19/**25.65**; close **32×32** circle; header 75 | **P2** - set title `leading-[1.5]`; header padding mobile 25/0/20; close icon 20×20 (18 mobile) |
| Subtitle | 16px/26px, margin-bottom 30, color `#000`; mobile 15/22 mb15 | 15/22 mb20 color `#4c4c4c`; mobile 14/22 mb20 | **P1** - use `mb-[15px] text-[15px] leading-[22px] sm:mb-[30px] sm:text-[16px] sm:leading-[26px]`, color `#000` |
| Inputs | 370×50; border **1px solid #707070**, radius **5px**; padding **10px 20px**, font **15px**; mobile 324×50, padding **5px 10px**, font **13px**; field gap/margin-bottom **10px** desktop / **12px** mobile | 370×50 desktop / 310×50 mobile; border `#d6d6d6`, radius 4; padding `0 20px` both; font 15 both; gap **15px** both | **P1/P2** - restyle `inputCls`: border `#707070`, radius 5, mobile font 13 + padding 5px 10px; grid gap `12px` base → `10px` at ≥576 |
| Submit | **full-width** 370×45 desktop (font 15, mt 12, radius 8); mobile 324×38 (font 12, mt 20, radius 5) | **140px** wide centred button, 45/38 high; font 13/12; mt 20 | **P1** - make submit `w-full`; desktop font 15/mt 12; keep mobile mt 20 |
| Consent | none (D'LIFE) | agreement checkbox + privacy link (54px block, 16px gap) | **Keep** for DPDP compliance; document as intentional controlled addition (adds ~70px to panel height) |
| Focus on open | - (Bootstrap: dialog/first control) | lands on **Close** button (querySelector matches header button before inputs) | **P2** - focus first field `Name` on open |
| Focus trap | - | Tab/Shift+Tab cycles correctly within dialog ✓ | - |
| Esc / X close | - | closes, restores focus to CTA ✓, restores `body` overflow ✓ | - |
| Backdrop close | - | closes, but focus ends on `body` (click-through mouseup) and trigger focus not restored | **P2** - close on `click` (or `preventDefault` mousedown) and restore trigger focus |
| Validation | CF7 inline response | alert `"Please enter your name"` shown; submit remains focused, no `aria-invalid`/focus move | **P2** - mark invalid fields + focus first invalid |
| Success | CF7 response text | Gracewood-only success card: check icon, "Thank you, Audit!", reference, 5-min SLA, **Continue on WhatsApp** full-width `.dl-btn-main`, phone link, "Submit another enquiry". Verified with mocked `/api/leads` (`{ok:true, reference}`); payload carries interest, snapshot, pageUrl, consent, honeypot, formStartedAt ✓ | **Keep** - but move focus to success heading/status after substitution (currently `body`) |
| Heading/body padding | desktop 25/40/40 ✓ | matches ✓ | - |

---

## 2. Hub `/products` (`src/app/(frontend)/products/page.tsx`, `RoomsMosaic.tsx`)

**Matches:** banner 1440×503 / 390×679 ✓; H1 34px/38 regular desktop, 22/28 bold mobile, margins 35/15 ✓; intro 16/26 (desktop) 15/22 (mobile) justify ✓; mosaic outer 1320×860 at 1440 (61px below intro at 1440, 65px top margin) ✓; tile geometry **identical**: living 817×280, bedroom 406×284, kitchen 406×284, partition 406×572, dining 499×564, kids 499×288, 4px gutters; mobile 2-col tiles 173×146 at x20/197 ✓; labels 58px fw900 uppercase at 1440 / 32px at 390 ✓; hover image opacity `.2` + scale 1.1 via Tailwind `scale` property, title → `#814882`, 0.5s ✓; editorial rows 1320 wide, row1 `#f8f8f8`, row2 white, image left/right order ✓, row1 image 604×613 inside 660 col, row2 660×441 at right, copy col 590 ✓, bullets 18/30 desktop, 15/30 mobile, 7px `#814882` dots at top 8px desktop ✓; CTA button dimensions/radius/font (#814882, 222×45 / 198×38, radius 8/5, 13/12px) ✓.

**Remaining gaps:**

| # | Pri | D'LIFE | Gracewood now | Fix |
|---|---|---|---|---|
| H1 | **P1** | Row 2 copy vertically centred against 441px image: row top 2674, h2 top **2692** (+18) | Row 2 copy top-aligned: image top 2649, h2 top 2649 (+0) | Add `min-[1200px]:self-center` (or flex column justify-center with min-h matching image) to row 2 copy col in `products/page.tsx` |
| H2 | **P1** | Row 2 paragraph: **16px/26px, mb 30px** desktop; **15px/22px, mb 15px** mobile | 18px/28px, mb 50px; 15px/25px, mb 40px | Change row 2 `<p>` to `text-[15px] leading-[22px] mb-[15px] min-[576px]:text-[16px] min-[576px]:leading-[26px] min-[992px]:mb-[30px]` |
| H3 | **P1** | Row headings: 32px/**33.6px** desktop; 22px/**28.8px** mobile | 32px/**38.4px**; 22px/**26.4px** (`leading-[1.2]`) | Set h2 line-height `min-[992px]:leading-[33.6px]` and base `leading-[28.8px]` (or 1.05 desktop / 1.31 mobile) |
| H4 | **P1** | Row CTAs centred on mobile: row1 x=96, row2 x=107 (38px high); desktop left x=720/60 | Both at **x=20** (left) on mobile | `.dl-btn-main` is `inline-flex` so `margin-inline:auto` has no effect. Wrap hub row buttons in `<div className="flex justify-center min-[1200px]:justify-start">` or change `.dl-btn-main` to `display:flex` (matches D'LIFE `.MainBtn`) and regression-check global uses |
| H5 | P2 | No banner scrim | bottom black scrim | Section 1.1 |
| H6 | P2 | Row 1 h2 width fit-content (474px) | block 660px | no visual impact; optional |

---

## 3. Category `/products/[room]` (`[room]/page.tsx`, `TypeShowcase.tsx`, `TypeDisclosure.tsx`)

**Matches:** banner + caption ✓; H1 34/38 regular → 22/28 bold ✓, mb 30 ✓; intro 16/26 (15/22) justify, 1320 wide ✓; showcase margins 80 0 55 desktop / 70 0 30 mobile ✓; rows alternate `#f8f8f8`/white (pixel verified full-width), 8px gap; desktop copy + 2-up previews at same y (+70px from row top) ✓; preview card height 290 ✓; images use 1.08 scale hover (Tailwind `scale` property) ✓; desktop View More 120×38, #814882, radius 0, font 17 fw400, sweep `#996c9a` 0.6s ✓; mobile accordion opens all by default with `#9a6c9a` header/white text/radius 5, collapses to `#f2f2f2` header, body `#f2f2f2` padding 30 20 ✓; mobile 3-col cards 101×126 with name 12px/500/pb8 and gradient 20% ✓; mobile View More 120×38 `#9a6c9a` radius 5 font 17 centred ✓; preview heading h4 in mobile body "… Models" present ✓; bottom CTA label/size/position centred ✓.

**Remaining gaps:**

| # | Pri | D'LIFE | Gracewood now | Fix |
|---|---|---|---|---|
| C1 | **P1** | Breadcrumb `D'LIFE > Kitchen`, bar 59px | `Home > Products > Kitchen`, bar 66px | Section 1.2 |
| C2 | P2 | Desktop h3 30px/**33.6px**, copy col content **409px** wide (x60), preview card **422.3×290** at x527 | 30px/**36px**, copy **420px**, card **425×290** at x522 | Set h3 `leading-[33.6px]`; to match col gutters add row `-mx-2` + each col `px-2` (Bootstrap 8px gutters), keep copy `pr-5`, right `pl-[22px]`, card cells `p-1` ⇒ copy 409, cards 422.3×290 |
| C3 | P2 | Copy p→View More gap **30px** (p ends 1268, btn 1298) | p ends 1277, btn 1311 → **34px** (`mb-[24px]` + `mt-[10px]`) | Make total 30px (e.g. p `mb-[30px]`, button `mt-0`) |
| C4 | P2 | Row 1 height 512px (desktop) | 518px | resolved by C2/C3 |
| C5 | P2 | Mobile summary **61px** high (padding 16/20, line-height **28.8px**) | **58px** (line-height 26px) | `TypeDisclosure` summary `leading-[28.8px]`/`leading-[1.44]` |
| C6 | P2 | Mobile h4 `18px/500`, line-height **20.5px**, mb 18; p→h4 gap **20px** | line-height 23.4px (`leading-[1.3]`); gap 22px (`mb-[22px]`) | h4 `leading-[20.5px]`; p `mb-[20px]` (or `mb-5`) |
| C7 | P2 | Accordion item whole card bg `#f2f2f2` radius 5 | bg on body + open summary (#9a6c9a) only; visually equivalent | optional: put `bg-[#f2f2f2] rounded-[5px]` on `<details>` |
| C8 | P2 | No scrim | banner scrim | Section 1.1 |

**Interactions verified:** preview tile hover → image `scale:1.08` (D'LIFE `transform:scale(1.08)`, transition 0.6s) ✓; mobile accordion click: `open=true` → click → `open=false`, summary bg `rgb(242,242,242)` / color `#000` / radius 5, body hidden ✓; re-open restores `#9a6c9a` ✓. (Hover/click screenshots: `/tmp/audit2/hover-test.png`, `/tmp/audit2/catD-390.png`, `/tmp/audit2/catG-390.png`.)

---

## 4. Subcategory `/products/[room]/[type]` (`[type]/page.tsx`, `ModelGrid.tsx`, `ModelCard.tsx`)

**Matches:** caption-less banner ratio 2.1997 (1440×655, 390×177) ✓; H1 34/38 400 desktop / 22/28 700 mobile + mb 25 ✓; intro 16/26 (15/22) justify ✓; section padding 35 0 80 desktop / 35 0 50 mobile ✓; grid 1332 (‑mx) at 1440 with 6px cell padding → cards **321×290**; 3-col mobile cards **114×126** ✓; card 0 radius, 20% bottom black gradient, name bottom-centred 22px/500/pb18 desktop and 12px/500/pb8 mobile ✓; borderless, no price/meta ✓; image hover 1.08 over 0.6s ✓; CTA centred, 275×45 desktop / 247×38 mobile, 15px/30px top gap ✓; bottom section padding leaves 80px before footer ✓.

**Remaining gaps:**

| # | Pri | D'LIFE | Gracewood now | Fix |
|---|---|---|---|---|
| S1 | **P1** | Grid card title line-height **normal** (22px → ≈25.8px; 12px → ≈14px) | **35.2px** desktop / **19.2px** mobile (inherited 1.6) - `leading-[1.2]` is dropped by `twMerge` because it precedes arbitrary `text-[12px]`/`text-[22px]` | In `ModelCard.tsx`, put leading **after** nameClass: `cn('line-clamp-2 font-medium text-white', nameClass ?? DEFAULT_NAME, 'leading-[1.2]')` (verified twMerge keeps it when last; or set `leading-[26px]` per breakpoint). D'LIFE uses `line-height: normal` |
| S2 | **P1** | Breadcrumb `D'LIFE > Kitchen > L Shape Kitchen`, 59px | `Home > Products > Kitchen > L-Shape Kitchen`, 66px | Section 1.2 |
| S3 | **P1** (latent) | Load More button: **112×28, font 14** mobile; 576: 128×32/15; 992: 144×36/16; 1200: **165×40/18**; 1441: 185×45/20; pale lilac `#f5eaf5`, purple text, radius 0 | CSS `.dl-load-btn`: **142×39/15** base; 992: 144×42/16; 1200: **165×43/18**; 1441: 185×45/20 | Button is **not rendered** on current content (1 product; needs >4 desktop / >6 mobile). Fix `globals.css` `.dl-load-btn` sizes: base height 28 / min-width 112 / font 14; add 576 (32/128/15), 992 (36/144/16), 1200 height 40; adjust mobile padding/span padding to fit 112 |
| S4 | P2 | Grid bottom → Load button effective gap **18px** desktop / **6px** mobile (grid has `-6px`/`-2px` negative margin) | Wrapper margins 24px / 8px after a grid with no negative bottom margin | Add `-mb-[2px] min-[992px]:-mb-[6px]` to grid or reduce wrapper mt to 6/18 |
| S5 | P2 | Card bg transparent until image paints | `bg-[#ececec]` | optional visual neutral |
| S6 | P2 | No scrim | banner scrim | Section 1.1 |

**Load More logic check (source):** initial 4 desktop / 6 mobile ✓; subcategory adds +3 desktop / +3 mobile ✓; model adds +4 desktop / +3 mobile ✓; 0.6s fade-in ✓; button hides when all items shown ✓ (D'LIFE also fades button out + adds `.spac` to `#Mainbtn`; ours hides immediately - trivial). D'LIFE currently exposes 23 L-shape models vs 1 Gracewood model, so Load More / multi-tile states are unexercised on current data.

---

## 5. Model `/products/[room]/[type]/[model]` (`[model]/page.tsx`, `ModelGrid.tsx`, `ModelCard.tsx`)

**Matches:** desktop header white/absolute ✓ (mobile bg: see §1.3); wrapper `bg-[#f8f8f8]` ✓; section padding 15 0 85 desktop / 15 0 55 mobile ✓; container pad 60/20 ✓; hero **1320×590** desktop / **350×200** mobile, mb 50/22 ✓; white card padding **40 60 65** / **25 15 55**, margin-bottom 60/20 ✓; H1 34/38 400 / 22/28 700, mb 24/12 ✓; paragraph 16/26 justify / 15/22 ✓; View More divider at 1440: 1320×34, mb 45, h3 199×34, 26px/400, padding 0 38px, bg `#f8f8f8`, hairline `#ddd` at 50% ✓; sibling grid cells 333×302 padding 6, card 321×290 ✓; bottom CTA 254×45 centred, 15px top gap ✓; sibling page `/products/bedroom/wardrobe/three-door-hinged` correctly shows View More + 1 sibling card (and `ivory-arch` has 0 siblings so those blocks are absent - data, not template).

**Remaining gaps:**

| # | Pri | D'LIFE | Gracewood now | Fix |
|---|---|---|---|---|
| M1 | **P1** | Header 101 → 40px white gap → wrapper starts **y=141**, padding-top 40 → breadcrumb at **181–240**, section 240, hero **y=255**, card **y=895** | Wrapper starts at y=101 (immediately `#f8f8f8`) with pt 40 → breadcrumb 141–207, section 207, hero **y=222**, card **y=862** (33px too high) | Add `min-[992px]:mt-10` to the model wrapper (body stays white for 101–141). With breadcrumb height fix (§1.2) this resolves the full chain: 141 + 40 → crumb 181–240 → section 240 → hero 255 → card 895 exactly. Keep mobile unchanged (starts 84). |
| M2 | **P1** | Wrapper bottom padding 0 (section pb 85 ends at footer) | Wrapper has `pb-[10px]` → extra **10px** `#f8f8f8` strip before footer | Remove `pb-[10px]` |
| M3 | **P1** | Breadcrumb 4 levels (`D'LIFE > Kitchen > L Shape Kitchen > Sunray`) on sand, 59px | 5 levels (`Home > Products > …`), 66px | Section 1.2 |
| M4 | P2 | Paragraph starts **30px** below H1 (H1 bottom 973 → p 1003; H1 mb 24 + 6px extra in D) and has `margin-bottom:30px` | Paragraph starts 24px below H1; p has no bottom margin (price strip follows `mt-7 pt-6`) | Add 6px top spacing before description; keep controlled price strip but note its 38px desktop / 82px mobile height delta vs D'LIFE card |
| M5 | P2 | View More grid starts at listing top with margin `-6px` all sides (grid y=1309) | Grid margin `-4px -6px 0` (2px lower relative to divider) | Add `-mt-[6px]` at ≥1200 in `ModelGrid` for model sibling grid (stay `-4px` for subcategory? D sub uses -6px too - use -6px at ≥1200) |
| M6 | P2 | Sibling card title line-height normal | 35.2px inherited | S1 |
| M7 | P2 | Bottom CTA is `<a class="btn ComnBtn hoveranim">` | `<button class="dl-btn-main btn-sweep">` (same visuals) | optional semantic parity |
| M8 | P2 | Model mobile header bg `#f8f8f8` | `#fff` | §1.3 |
| M9 | - | Model has no price strip | Controlled Gracewood addition: "Indicative starting price / From ₹1,85,000 / lead time · warranty / Get exact price · WhatsApp" inside white card (verified renders at 1440/390; `Get exact price` opens modal title "Get exact price") | Keep as intentional conversion addition; it adds 38px desktop / 82px mobile to card height vs D'LIFE |

**Modal/interaction:** verified open from model CTA (`Talk to an Interior Design Consultant`), 450px/360px panel, 4 fields + consent, validation, mocked success (`GW-TEST-001`), focus trap, X/Esc close + trigger focus restore, scroll lock/restore; backdrop close focus loss; success focus loss (details §1.4). D'LIFE model CTA is an anchor; ours is button; both open their own title-matched modal.

---

## 6. Empty/fallback states

- `/products/bedroom/dressing-unit` (0 products): renders subcategory banner (`aspect 1366/621`), crumbs, H1 "Dressing Unit", 16/26 intro, centred "Designs coming soon" + copy + "Contact Our Interior Designer for Details" CTA; screenshots `emptyG-1440/390.png`. No D'LIFE counterpart (all D'LIFE types have models) - acceptable.
- `/products/bedroom` (3 types; Dressing Unit has 0 products): desktop row shows copy + View More + empty preview area; mobile accordion shows "Designs coming soon…" with View More; no errors (`roomG-1440/390.png`). Note: "View More" on a 0-product row leads to the empty type page (fine), but D'LIFE never shows an empty preview column; consider hiding the empty right grid (already hidden) and keep copy full-width? ours leaves blank 8-col area - acceptable.
- `/products/bedroom/wardrobe`: 2 products, no Load More, grid shows 2 cards; same template as kitchen subcategory.

---

## 7. Prioritised fix list

### P0 - blockers
- None. All four templates exist, hydrate, navigate and open the enquiry modal.

### P1 - visible parity / functional defects
1. **Model page top geometry**: add `min-[992px]:mt-10` to the model wrapper; remove `pb-[10px]`; reduce breadcrumb bar height to 59px (line-height normal). Restores hero y=255 (currently 222) and card y=895 (currently 862) at 1440.
2. **Breadcrumb hierarchy**: single root crumb (brand/home) instead of `Home > Products`; pass room → type → model only. Category 2 levels, subcategory 3, model 4.
3. **Hub row 2**: centre copy vertically (`self-center`), change paragraph to 16/26 mb30 desktop, 15/22 mb15 mobile; set hub H2 line-heights to 33.6px desktop / 28.8px mobile.
4. **Hub mobile CTA centring**: `.dl-btn-main` is `inline-flex` so `mx-auto` is ignored (buttons stay x=20 vs D'LIFE centred x=96/107). Wrap the two hub row buttons in `flex justify-center min-[1200px]:justify-start` or change `.dl-btn-main` to `display:flex` and regression-test.
5. **Model card title line-height**: `twMerge` strips `leading-[1.2]` in `ModelCard` (`35.2px/19.2px` vs D'LIFE normal ≈26/14). Place `leading-[1.2]` after `nameClass` in `cn()`.
6. **Modal styling**: subtitle 16/26 mb30 desktop (15/22 mb15 mobile, #000); inputs border `#707070`, radius 5, mobile font 13/padding 5px 10px, gap 12px→10px; submit full-width (`w-full`, desktop 15px, mt 12); mobile panel width 374px; title line-height 1.5; header mobile padding 25/0/20.
7. **Load More button CSS** (latent): base 112×28/font14 and 1200 height 40 (currently 142×39/15 and 43) so seeded catalogs match D'LIFE.

### P2 - polish / optional parity
- Banner scrim removal (or document deviation).
- Category desktop column gutters/widths (copy 409, preview 422.3), h3 leading 33.6, p→button gap 30.
- Category mobile summary leading 28.8 (61px), h4 leading 20.5, p→h4 20px.
- Model card H1→paragraph 6px, grid `-mt-6`, mobile header bg `#f8f8f8`.
- Modal initial focus on Name instead of Close; restore focus after backdrop close; focus success heading after submit; `aria-invalid` + focus first invalid field.
- Card background transparent vs `#ececec`.
- Sidebar/fixed rail overlap artifacts in full-page screenshots are capture artifacts only (fixed elements).

---

## 8. Catalog/content gaps (not template code)

- **Product depth:** D'LIFE L-shape has **23** models (4 before Load More, 2-up previews, sibling grids); Gracewood `l-shape-kitchen` has **1** (`ivory-arch`, 0 siblings); `u-shape-kitchen` 1; wardrobe 2; most of 24 types have 0. This makes 2-up preview rows, Load More, and model sibling grids appear sparse/absent.
- **Intros:** all 24 types have `description = null`; Gracewood falls back to `TYPE_COPY` (lengths 500–800 chars vs D'LIFE's page-specific 350–700; e.g. subcategory intro 1440 height 104px vs D'LIFE 78px). Room intros similarly generated; `roomIntro` 130px matches D'LIFE height only by coincidence of copy length.
- **Naming/typography data:** "L-Shape Kitchen" vs D'LIFE "L Shape Kitchen"; banner captions "Built for Your Dream Home" vs "Your Dream Home Deserves" (intentional brand copy).
- **Empty type fallback** is Gracewood-only and acceptable; ensure seeded over time.

---

## 9. Artifacts

- Screenshots (`/tmp/audit2/`): `hubD-1440.png`, `hubD-390.png`, `hubG-1440.png`, `hubG-390.png`, `catD-1440.png`, `catD-390.png`, `catG-1440.png`, `catG-390.png`, `subD-1440.png`, `subD-390.png`, `subG-1440.png`, `subG-390.png`, `modelD-1440.png`, `modelD-390.png`, `modelG-1440.png`, `modelG-390.png`, `emptyG-1440.png`, `emptyG-390.png`, `roomG-1440.png`, `roomG-390.png`, `typeG-1440.png`, `typeG-390.png`, `hover-test.png`, `debug-modal.png`.
- Raw measurements (`/tmp/audit2/`): `dlife-metrics.json`, `gw-metrics.json`, `modal-metrics.json`, `model-probe.out`, `d-prodmodal.out`, `dcat-rows.out`, `dcat-mobile.json`, `header-probe.out`.
- Test scripts: `/tmp/audit2/{measure-dlife,measure-gw,modal-audit,model-probe,header-probe,dcat-rows,dcat-mobile,d-prodmodal,check-sub,hover2,success-probe}.mjs`.
