# 12 - Global Design System & Cross-Page Consistency Audit (v2)

**Date:** 2026-12-19
**Sites:** D'LIFE - https://dlifeinteriors.com (live) · Gracewood - http://localhost:3000 (live dev server, current working tree)
**Type:** Deep independent audit - **analysis only, no source files modified.**
**Viewports:** 1440×900 and 390×844 for every Gracewood route; D'LIFE probed at 1440×900 and 390×844 (14 inner pages + 3 product/blog templates + live modals/cards/containers).

**Method / evidence (all under `/tmp/audit2/design/`)**
- Scripts: `audit-ours.mjs` (34 routes × 2 widths = 68 loads: computed styles of h1–h4, paragraphs, buttons, sections, containers, cards, eyebrows, breadcrumbs, links, colour census, horizontal overflow), `banners.mjs`, `modals3.mjs`, `debug-modal.mjs`, `focus2.mjs`, `tab-focus.mjs`.
- D'LIFE probes: `probe-dlife.mjs` (`dlife-1.txt`, `dlife-2.txt`, `dlife-summary.txt`), `probe-dlife-banner.mjs` (`dlife-banner.jsonl`), `dlife-modal.mjs`, `dlife-cards.mjs`, `dlife-container.mjs`, `dlife-shot.mjs`.
- Raw data: `ours.json`, `modals3.json`, `modals3.txt`, `heading-census.txt`, `ours-summary.txt`.
- Screenshots: `/tmp/audit2/design/ours/` (`home-1440/390.png`, `about-*`, `offers-*`, `offers_signature-*`, `products-*`, `contact-*`, `faq-*`, `blog-*`, `services-*`, `estimate-*`, `careers-*`, `testimonials-*`, `referrals-*`, `privacy-policy-*`, `gallery-*`, `design-and-build-*`, `locations_nagercoil-*`, `products_kitchen_l-shape-kitchen_ivory-arch-*`, `modal-{dl,product,job,services}-{1440,390}.png`), `/tmp/audit2/design/dlife/` (`dlife-faq-1440.png`, `dlife-kitchen-1440.png`, `dlife-company-1440.png`, `dlife-modal-1440/390.png`).
- Routes audited (Gracewood): `/`, `/about`, `/design-and-build`, `/offers`, `/offers/signature`, `/products`, `/products/kitchen`, `/products/kitchen/l-shape-kitchen`, `/products/kitchen/l-shape-kitchen/ivory-arch`, `/gallery`, `/projects`, `/projects/palayamkottai-warm-minimal-flat`, `/videos`, `/contact`, `/locations/nagercoil`, `/showrooms/nagercoil`, `/blog`, `/blog/home-interior-cost-nagercoil-2026`, `/faq`, `/careers`, `/careers/interior-design-consultant`, `/testimonials`, `/testimonials/suresh-meena`, `/referrals`, `/privacy-policy`, `/terms`, `/sitemap`, `/thank-you`, `/services`, `/services/kitchen-wardrobes`, `/factory`, `/estimate`, `/style-quiz`, `/search`.

---

## 0. Executive summary

**Verdict: the D'LIFE design language is present at the base layer (container, linez heading, banner caption, main purple button, body copy), but it is re-implemented page-by-page on top of it. Measured live, the site renders 67 distinct H1–H3 styles at 1440, 59 distinct section-padding pairs (43 of them one-offs), 40 distinct text colours and four incompatible modal implementations. There is no single typography, spacing, button, card or modal contract - only conventions that most pages happen to follow.**

What already matches D'LIFE well (verified live):
- **Container**: `.container-page` = 60px gutters / 1320 content at 1440, 20px gutters at 390, max 1440 / 1640 - identical to D'LIFE `.container` (measured 60px @1440, 20px @390). All 30 container-based routes use it consistently; no horizontal overflow on any of the 68 loads.
- **Linez heading** (`.dl-line-heading`): 34/38 w400 centered black on a hairline at 1440; 22/28 w700 at 390 - matches D'LIFE `.HeadingSec.linez`.
- **Banner caption** (`.dl-banner-title`): 52/56 w500 + block `em` 300 on desktop, 26/32 w500 on mobile, `text-shadow:0 1px 3px rgba(0,0,0,.5)`, 2px white underline on the first line, bottom caption - matches D'LIFE `#InnerBanner .caption`. Desktop banner 503px matches.
- **Primary button** (`.dl-btn-main`): 45px / radius 8 / 13px 500 / 1px #814882 border / sweep #996c9a 0.6s; 38px / r5 / 12px below 468px - matches D'LIFE `.MainBtn`.
- **Body copy**: 16px/26px justified #4c4c4c is the dominant editorial paragraph (70 sampled paragraphs) - matches D'LIFE.

What is broken / inconsistent (ranked; full list in §13):
1. **Modals are four incompatible products** (all live React implementations, none fully matching D'LIFE): panel widths 450 vs 500 at 1440; backdrops `rgba(54,54,54,.8)` vs `bg-black/70`; z-index 1050 vs 120 vs 130; field radius 4px vs 5px and borders `#ced4da` / `#d6d6d6` / `#707070`; submit 45px full-width vs 140px centred vs 38px mobile; one full-bleed mobile sheet vs D'LIFE's 374px inset card; sentence-case vs uppercase titles; purple success icon vs green. Two implementations of the same enquiry modal and two `EnquiryButton`s exist in parallel (`src/components/dl/` and `src/components/services/Enquiry.tsx`).
2. **Eyebrows - explicitly non-D'LIFE - are still live on 10 route templates** in three different styles (hero 11px/12px uppercase 0.22em white/80; `.eyebrow` 12px 600 1.92px purple; `.eyebrow` brass on purple CtaBand). D'LIFE has zero eyebrows on the 14 inner pages probed.
3. **Heading system drift**: 67 distinct H1–H3 styles at 1440. `CRAFT / SIGNATURE` is 35px **w900** purple uppercase on `/offers` and `/offers/signature`, 35px w900 **black** on `/`, 24px w500 on `/blog` and `/locations/*`; CtaBand headings are 36.8px w400 uppercase; services/products H2 are 32px vs 34px elsewhere; product-type cards are 30/36 w700. 25% of H1–H3 at 1440 (63/252, 13 routes) are CSS-uppercased; D'LIFE headings are typed-case, 34/38 w400.
4. **Button system fragmentation**: yellow (`brass` #fcc524) is the Submit button in every `LeadForm` (offers/contact/locations/showrooms/estimate/quiz/search) while D'LIFE submits are purple; 11+ `.dl-btn-main` links have lost the hover sweep; product-model CTAs are 38px/r5 while the CTA directly below is 45px/r8; `Button` `sm/md/lg` ignores the D'LIFE ≥1681 50px/18px step and `lg === md`.
5. **Section rhythm chaos**: 59 distinct padding pairs at 1440 (43 used once), 50 at 390 - including 22/56, 76/18, 45/30, 30/45, 35/40 one-offs. D'LIFE clusters at 60–90 desktop / 35–55 mobile.
6. **Mobile banner heights are split**: default `PageHero` is 540px at 390 (620 from 468px) while D'LIFE inner banners are 679px; `/offers`, `/products`, `/products/kitchen`, `/blog`, `/faq`, `/careers/[slug]` are 679px, so the site jumps between 540 and 679 page-to-page.
7. **Free Estimate rail tab overlaps content**: the 165px tab sits over the last ~105px of the 1320 container (verified covering legal copy on `/privacy-policy`, the heading rule on `/about`, the product price card, and the hero paragraph on `/estimate` at 390). D'LIFE's rail has the same geometry but its content leaves room; ours does not.
8. **Focus indicator invisible on brand-purple surfaces**: the single global `:focus-visible` ring is 2px `#814882`; on the `#814882` CtaBand the boxed submit button's ring resolves to `rgb(129,72,130) solid 2px` on `rgb(129,72,130)` - no visible focus.
9. **Legacy "Warm Modernist" remnants**: cream/beige panels (`#f8f0e7`, `#f4f2ee`, `#dfd4bd`), `#f7eff7`, brass eyebrows/icons/stars/progress bar, `success` green `#198754` on form success states, plus misnamed tokens (`evergreen` = purple, `brass-dark` = purple, `brass-light` = same yellow as `brass`, `dark` = same as `body`) and ~10 dead CSS/legacy components (`Cards.tsx` exports unused, `.dl-heading*`, `.text-display-xl/lg`, `.dl-outline-btn`, `SectionHeading` used once).
10. **`/referrals` is a separate microsite** (Cormorant Garamond 92px gradient H1, gold `#ffb914` 9999px-radius pill buttons, 45px/600 uppercase H2s, 971/1223px container) mirroring D'LIFE's off-brand Platinum Membership landing, and `/thank-you` is another one-off palette (`#2c2a31`, `#51545a`, uppercase headings). Neither consumes site tokens.

---

## 1. D'LIFE reference values (measured live, 2026-12-19)

| Element | D'LIFE measured value (1440 / 390) | Source |
|---|---|---|
| Container | 20px gutter <768; 60px 768–1440 (max 1440 → 1320 content); 100px ≥1441 (max 1640). Verified `/company/`: 1440w, pl/pr 60px @1440; 20px @390. FAQ page inner column is 1275px + 20px padding. | live `dlife-container.mjs`; `#InnerBanner`/`.container` CSS |
| Inner banner | 503px desktop (careers plain 600px, contacts 527px); **679px mobile** (location pages 728px). Caption bottom-left: 52/56 w500 + 2px white underline first line + block second line 300; `text-shadow 0 1px 3px rgba(0,0,0,.5)`; mobile 26/32 w500. No eyebrow, no breadcrumb, no description inside the banner. | `dlife-banner.jsonl`, `/tmp/dlife-all.css` |
| Page heading | 34/38 w400, #000 or #4c4c4c, centred or left; **22/28 w700 mobile**. Linez variant (hairline rule): 22/28 w700 <576, 28/34 576+, 34/38 992+, 40/45 1441+. FAQ blocks: 34/38 **w700**. | `probe-dlife.mjs`, `/faq/` |
| Editorial H2/H3 | 32/33.6 w400, 28/33.6 w400; card H3 18–22 w500. | `/custom-made/`, `/location/nagercoil/` |
| Body `p` | 15/22 base → 16/26 ≥576 → 17/28 ≥1681; `text-align: justify`; color #4c4c4c (black in forms/legal); margin-bottom 25/35. | `/tmp/dlife-all.css`, live |
| Primary button `.MainBtn` | 45px h, radius **8px**, 1px solid #814882, 13px/500, padding 9px 20px, white, sweep #996c9a 0.6s; 38px/r5/12px <468; 50px/18px ≥1681. | live + CSS |
| Free Estimate button | 46px h, radius 8, **15px/700**, #814882, white; rail geometry: rail x=1383 w57 y=418 h154; button x=1275 y=590 w165 h46. | live `dlife-shot.mjs` |
| Load More button | 43px h, radius 0, #f5eaf5 bg, #814882 text, 18px/400. | live `/gallery/` |
| Cards / images | Package card square (radius **0**), no border, no shadow; image hover zoom **scale(1.08)** transition `.6s` (gallery grid 1.06; mosaic tiles 1.10 + opacity .2 / .5s); package image shine sweep on hover. | live `/offers/`, CSS |
| Enquiry modal `#freeestimate` | 1440: dialog **450px**, radius 10, white, **no shadow**; backdrop rgba(54,54,54,.8) z1050; header pt24/pb18 margin 0 40 border-b 1px #ccc; title **20/30 w500** (text typed uppercase); body pad 25/40/40; subtitle 16/26 justified black; inputs **50px / r5 / 1px #707070 / 15px / pl20**; submit **full-width 45px/r8/15px 500**; close 20px icon. 390: dialog **374px (8px margins)**, inputs 13px r5, submit **full-width 38px/r5/12px**, subtitle 15/22, title 19/28.5. | live `dlife-modal.mjs` |
| Breadcrumb | Below banner on product/category pages only, 16px: purple "D'LIFE" link › grey separator › dark current ("D'LIFE > Kitchen"). None in any hero (14 pages checked). | `dlife-kitchen-1440.png` |
| Links | `a { text-decoration: none; transition: all .3s }`, purple #814882; hover **#fcc524** (legal, footer, testimonials). | `/tmp/dlife-all.css` |
| Yellow #fcc524 | Accent only (hero badge, select-option hover, link hover, a few price/label accents) - **not** a submit-button fill. | CSS grep |
| Eyebrow | None. | 14-page probe |

---

## 2. Containers, gutters, layout widths

| Route | Container in `main` | Verdict |
|---|---|---|
| 30 routes | `.container-page` - 1320 content @1440 (60px gutters), 20px gutters @390 | ✅ matches D'LIFE |
| `/faq` | custom `max-w-[1275px] px-5` (`faq/page.tsx:44`) → content starts at x=102.5 | Deliberate D'LIFE FAQ clone (D'LIFE FAQ content also starts ~x=104) - keep, but document as exception |
| `/products/*` product/type/model | `.container-page` + `BreadcrumbBar`; model page inner `max-w-[1200px]`-style block | ✅ |
| `/offers/[slug]` | `.container-page` + inner `max-w-[1080px]` duo block (`offers/[slug]/page.tsx:80,106`) | ✅ intentional editorial width |
| `/blog/[slug]` | `max-w-[1440px] px-0 lg:px-[60px]` (`blog/[slug]/page.tsx:84`) → at 390 the article card is edge-to-edge (`px-0`) while every other route uses 20px gutters | ⚠️ P2 - read side gutters |
| `/referrals` | own `mx-auto max-w-[971px] px-10 min-[1200px]:px-0 min-[1551px]:max-w-[1223px]` (`ReferralLanding.tsx:11`) | ⚠️ separate system (see §11) |
| `/blog/home…`, `/thank-you` | article card `px-5`, card `max-w-[520px]` (`thank-you/page.tsx:25`) | ✅ |

No horizontal overflow on any audited route at 1440 or 390 (`scrollWidth === innerWidth` on all 68 loads).

---

## 3. Section rhythm & backgrounds

- **Measured non-banner sections**: 120 at 1440 with **59 distinct `padding-top/padding-bottom` pairs; 43 pairs occur exactly once**. At 390: 111 sections, **50 distinct pairs, 33 one-offs**.
- **D'LIFE** inner sections run 48–86px top / 52–115px bottom at 1440, clustered 60–90 / 60–90 (e.g. company 68/64, 70/90, 80/72, 86/86; design-and-build 60/90; offers 60/85; custom-made 70/90; gallery 65/85; faq 75/60; careers 68/95; sitemap 70/90); mobile ≈ 35–55.
- **Our most common pairs @1440**: `80/80` ×6, `70/90` ×5, `64/64` ×4, `90/100` ×3, `95/90` ×3, `75/90` ×2, `80/72` ×2, `75/60` ×2 - then one-offs: `/` (`55/35`, `35/40`, `45/30`, `30/45`, `105/120`, `90/100`, `75/90`), `/about` (`60/94`, `48/54`, `68/64`, `68/80`, `86/86`), `/locations/nagercoil` (`76/18`, `68/72`, `65/55`, `64/54`, `22/56`, `82/68`, `62/66`), `/showrooms/nagercoil` (`76/26`, `20/58`, `64/66`, `66/68`, `46/46`, `0/56`), `/contact` (`62/46`, `68/74`, `62/70`, `20/85`), `/products/kitchen` (`35/45`), `/products/kitchen/l-shape-kitchen` (`35/80`), `/offers/signature` (all `40/40` desktop, `32/32` mobile), `/careers` (`68/95` desktop, `48/50` mobile), `/blog` (`50/80` + `30/44` + `32/44` + `34/44` + `22/36`), `/terms`/`/privacy-policy` (`0/0` wrapper + inner `pb/pt`).
- **Mobile** one-offs: `/` (`40/14`, `35/40`, `25/20`, `20/25`), `/about` (`0/45`, `38/0`), `/locations/nagercoil` (`42/16`, `14/34`), `/showrooms/nagercoil` (`42/18`, `12/34`), `/contact` (`35/30`).
- Sources: mostly hand-written `pt-[Npx] pb-[Npx] min-[576px]:… min-[992px]:… min-[1441px]:…` strings per page (e.g. `offers/page.tsx` section class, `products/[room]/page.tsx`, `locations/[city]/page.tsx`, `showrooms/[slug]/page.tsx`), plus two competing abstractions: `Section` (`src/components/ui/Section.tsx:11-27`, `py-12 md:py-20`, used 15×) and raw utility classes.
- **Backgrounds @1440**: white ×76, `#f8f8f8` ×32, transparent ×6, `#814882` ×4 (CtaBand on `/offers`, `/estimate`, `/style-quiz`, `/search`), `#f6f6f6` / `#fefefe` ×1 each (`/referrals`). `Section` supports `tone="dark"` (`bg-[#4c4c4c]`) and `tone="white"` - both never used. No section uses a dark/deep-purple band (`#2b172c` only appears as banner/overlay/card-image background).
- **Target**: replace per-page paddings with 3 section-rhythm tokens matching D'LIFE clusters - `section-sm` 48/48 (mobile 32/32), `section-md` 64/64 (mobile 40/40), `section-lg` 80/80 (mobile 48/48), optional `section-band` 60/90 desktop. Keep intentional full-bleed/0 wrappers documented. Add `Section` tones actually needed (`white | sand | purple`) and delete unused tones.

---

## 4. Typography

### 4.1 Global facts
- Fonts: Roboto only (300/400/500/700/900) on 33/34 routes; `/referrals` adds Cormorant Garamond (`referrals/page.tsx:1`, `referrals.module.css:2`) for its hero/H2 display.
- **Distinct visible H1–H3 style combinations** (`tag|size|weight|line-height|transform|colour`): **67 at 1440, 58 at 390**.
- **CSS-uppercased H1–H3**: 63 of 252 at 1440 (25%) across 13 routes (`/`, `/offers`, `/offers/signature`, `/projects/[slug]`, `/videos`, `/locations/nagercoil`, `/showrooms/nagercoil`, `/careers/[slug]`, `/referrals`, `/thank-you`, `/estimate`, `/style-quiz`, `/search`); 37 of 212 at 390.
- Tokens that could enforce this are unused: `.text-display-xl` and `.text-display-lg` have 0 TSX usages, `.text-display-md` 2 (`SectionHeading`, `CtaBand`), `.dl-heading` / `.dl-heading-left` / `.dl-heading-lg` / `.dl-heading-plain` have 0 usages (dead CSS in `globals.css:221-324`), `.dl-outline-btn` 0 usages (`globals.css:331-362`). Every page hand-codes `text-[Npx]` strings.

### 4.2 Banner titles (hero H1)
Consistent where `PageHero` is used: 52/56 w500 → mobile 26/32 w500; `em` = block 300 (`PageHero.tsx:122-131`, `globals.css:453-460`). Exceptions:
- The first-line underline is hand-written per page with `<span className="border-b-2 border-white pb-0.5">` (contact, gallery, blog, faq uses `<strong className="border-b-2 border-white pb-[2px] font-medium">`), while `/about` relies on `em`/no underline; `/services`, `/factory`, `/products` etc. each repeat the span with slightly different padding (`pb-0.5` vs `pb-[2px]`). In `/products` the underline extends visibly past the bold text (see `products-1440.png`) because the strong/span width differs from D'LIFE's inline `strong` border.
- **Pages that add extra banner content D'LIFE never has**:
  - Hero eyebrow (`text-[11px] md:text-[12px] uppercase tracking-[0.22em] text-white/80`): `/estimate`, `/style-quiz`, `/search`, `/careers/interior-design-consultant`, and any non-legal `CmsPage` (`CmsPage.tsx:58-59`).
  - In-banner breadcrumb (`Breadcrumbs tone="dark"` 12/13px): the same 4 templates (`estimate/page.tsx:89`, `style-quiz/page.tsx:41`, `search/page.tsx:48`, `careers/[slug]/page.tsx:72`).
  - Hero description under the title (`text-[14px] md:text-[15.5px] text-white/85`): `/estimate`, `/style-quiz`, `/search`, `CmsPage` non-legal. At 390 the `/estimate` caption block is 318px tall inside a 540px banner and collides with the mobile rail tab (`estimate-390.png`).
- **Banner heights at 390**: `540px` for every default `PageHero` page (about, design-and-build, gallery, projects, contact, locations, showrooms, factory, services, testimonials, privacy, terms, sitemap, estimate, style-quiz, search) vs **679px** for `/offers`, `/products` (`OffersBanner.tsx:11`, `ProductBanner.tsx:53` `aspect-[428/745]`), `/products/kitchen`, `/blog`, `/faq`, `/careers/[slug]` (className `h-[679px] md:h-[503px]` at `faq/page.tsx:40`, `blog/page.tsx:53`, `blog/page/[page]/page.tsx:46`, `blog/category/[slug]/page.tsx:50`, `careers/[slug]/page.tsx:73`) and `163px` for `/careers` plain. D'LIFE = 679px. At 468–767px `PageHero` is 620px - a third value (`PageHero.tsx:74-76`).
- `/about` uses `variant="imageOnly"` (no caption at all, `about/page.tsx:149`) - D'LIFE `/company/` has no caption either; parity OK, but note the same `/about` also has no page-title in the banner while its visible H1 is the in-body "WELCOME TO GRACEWOOD INDUSTRY".
- `/gallery`, `/videos`, `/projects`, `/sitemap`, `/services`, `/design-and-build`, `/services/[slug]` use `titleTag="div"` and put the real `<h1>` on the first in-body `LineHeading` - fine for semantics, but the hero `div` visually reads like an H1 while the body H1 is 34/38; keep one H1 rule documented.

### 4.3 In-body headings - canonical vs deviants (1440)

**Canonical (matches D'LIFE)**
| Use | Spec @1440 | Spec @390 | Where |
|---|---|---|---|
| Page intro H1 (linez) | 34/38 w400 #000 center (hairline) | 22/28 w700 | offers, products, products/kitchen, products/type, gallery, projects, videos, sitemap, services, services/slug |
| Section H2 (no hairline) | 34/38 w400 #000 or #4c4c4c center/left | 22/28 w700 | design-and-build, contact, gallery, showrooms, factory, locations, faq (H2 "FAQ's"), offers |
| Editorial H3 | 34/40.8 w400 | 22/28 w500 | design-and-build, factory, about |
| Legal subheads | 24/28.8 w500 #000 | 24/28.8 w500 | privacy-policy, terms (`CmsPage.tsx:10-25`) |
| FAQ block heading | 34/38 w700 left | 22/28 w700 | contact, locations, showrooms (D'LIFE `/location/nagercoil/` uses 34/38 w700) |

**Deviants that break the system (each is a one-off decision)**
| Route | Element | Computed @1440 | Issue / target |
|---|---|---|---|
| `/offers`, `/offers/signature` | Package title "Craft", "Signature", "Signature Luxe" | **35/52.5 w900 uppercase #814882** (`OfferAnchorCard.tsx:36`, `PackageShowcase.tsx:46`) | Weight 900 + purple uppercase exists nowhere on D'LIFE; other pages show same titles as 24px/500. Make 22/26 w500 (package card) or 34/38 w400 heading; at most one accent style. |
| `/` | Same package titles | 35/35 **w900 uppercase #000** (`page.tsx:319`) | Black 900 vs purple 900 on `/offers` - same object, two colours. Pick one (22–26px w500 or D'LIFE `PackgBox` text style). |
| `/offers`, `/estimate`, `/style-quiz`, `/search` | CtaBand H2 | **36.8/44.16 w400 uppercase white** (`CtaBand.tsx:30`, `.text-display-md` clamp) | 36.8px is not in the D'LIFE scale (34/38 or 40/45). Use 34/38 w400 (mobile 22/28) sentence/title case (drop `uppercase`). |
| `/projects/palayamkottai…`, `/estimate`, `/search` | SectionHeading H2 | 36.8/44.16 w400 **uppercase** (`.text-display-md uppercase`, `Section.tsx:83`) | Same as above; SectionHeading is used once - remove or align. |
| `/products/[room]` (kitchen) | Type card H3 "L-Shape Kitchen" | **30/36 w700** (was measured on /products/kitchen) | Other card titles are 20–24px w500; unify to 22/26 w500. |
| `/products`, `/services`, `/services/[slug]`, `/factory` | Section H2 | **32/33.6 or 32/38.4 w400** | Should be 34/38 (D'LIFE `#custom-made` uses 34/38 for page H1 and 32/33.6 as an inner editorial size - acceptable only as an editorial sub-size; the page-level sections should use 34/38). |
| `/videos` | H2 "Reels from the factory floor" | **26/26 w400 uppercase** left | 26px heading style exists nowhere else; H3 cards 14.5px/500 → lift to 18–20px/500 or 22px. |
| `/blog` | Sidebar H2 "Search", "Categories", "Offer Package" | **22/20 w500** (`#191919`) | 1.0 line-height is below the 1.15–1.2 minimum and clashes with card titles 17/22 w500. |
| `/locations/nagercoil` | Section H2 "100% Customized Interiors…" | **28/42 w400 uppercase** | 42px line-height on 28px; different from home's 28/36 uppercase. |
| `/locations/nagercoil` | H3 "Gracewood Factory & Experience Centre" | 18/24 w500 uppercase centred purple | Other eyebrow-like card titles are 11–12px uppercase or 20px sentence. |
| `/showrooms/nagercoil` | H2 "See the Machines…" 33/33.6 w400; H3 "What You'll Find" 20/24 w500 uppercase purple; H2 "Nearby Service Areas…" 26/30 w500 #292929 | four styles in one page | Consolidate to 34/38 H2 + 20/26 H3. |
| `/offers` | Room list H3 "Foyer" | 22/26.4 w500 uppercase (matches D'LIFE `#offers h3` 22/33.6 w500) | OK - keep as the documented D'LIFE room label. |
| `/about` | H2 "Just One Company for…" 34/38 #4c4c4c; H3 "Interior Design & Manufacturing" 28/33.6 #212529; H4s 37/38; huge poster words 57/50, 68/59, 66/59, 44px/66px | Poster words use `Impact` fallback (`POSTER_FONT`, about page) - off-system display face | Explicitly font-family `Impact, Arial Narrow` - not Roboto and not on D'LIFE. Rebuild poster as image/SVG or Roboto 900 caps. |
| `/testimonials/[slug]` | H1 "CUSTOMER TESTIMONIALS" | 34/38 **w300** uppercase | Mirrors D'LIFE's testimonial page H3 34/38 w300 (acceptable if intentional, but it's the only w300 34px heading in our site). |
| `/careers/[slug]` | H2 "About the role" 22/33.6 w400; H3 "Apply for this role" 20/30 w500 uppercase | - | Use canonical 34/38 + 22/26, no forced uppercase. |
| `/referrals` | H1 92/96.6 w400 uppercase gradient-text Cormorant; H2 45/67.5 & 45/51.75 w600 uppercase; H3 24/28.8 w600 uppercase | separate microsite | See §11. |
| `/thank-you` | H3 "Thank you" 28/33.6 **w700 uppercase #2c2a31**; H5 18/25 `#51545a`; H3 22/27.5 w500 uppercase purple | Off-palette uppercase stack | Bring to canonical H1 (34/38) + body scale, tokens only. |

---

## 5. Body copy

- Dominant editorial style matches D'LIFE: **16px/26px justified #4c4c4c** (70 of the sampled paragraphs at 1440).
- Fragmentation around it (sample of 22 paragraphs per route at 1440): **~35 distinct size/line-height/alignment combinations** - `15/22 center` ×20, `14/20 start` ×18, `12/19.2 start` ×16, `12/16 start` ×14, `15/24.375` ×12, `15/24` ×8, `16/26 start` ×7, `16/24 justify` ×5, `14/22`, `20/24`, `17/21.08`, `17/27.625`, `15.5/25.19`, `17/29.75`, `18/28 justify`, `11/24`, `15/25` etc. Fractional line-heights (24.375, 25.1875, 27.625) come from Tailwind `leading-relaxed`/`text-sm` defaults applied instead of the token.
- Non-justified intro copy: `/offers/signature` hero column is `start`, `/products/[room]/[model]` intro is justified but the product card copy is `start` (fine, card copy), `/contact` intro justified.
- D'LIFE-faithful exceptions: legal pages `15/22 → 16/26` justified black (`CmsPage.tsx:17-31` `LEGAL_PROSE`), blog post body `15/25 → 16/26` justified (`post-body.module.css`).
- **Target tokens**: `--text-body: 16px/26px` (mobile `15px/24px`), `--text-body-sm: 14px/20px` (cards/meta), `--text-lead: 18px/28px`; justified only for editorial/legal prose, left for UI/cards/hero copy. Replace `leading-relaxed`/`text-sm` in content blocks with these tokens.

---

## 6. Eyebrow usage (should be absent on D'LIFE-style pages)

D'LIFE uses **no eyebrows** anywhere on the 14 pages probed. Gracewood still uses them in 3 styles:

| Style | Definition | Where (live) |
|---|---|---|
| A. Hero eyebrow | `text-[11px] md:text-[12px] font-normal uppercase tracking-[0.22em] text-white/80` (`PageHero.tsx:117-120`) | `/estimate` ("Instant estimate"), `/style-quiz` ("Style quiz"), `/search` ("Search"), `/careers/interior-design-consultant` ("Design & Sales · Nagercoil"), CmsPage non-legal catch-all |
| B. `.eyebrow` purple | 12px / w600 / ls 1.92px (0.16em) / uppercase / `--color-evergreen` (`globals.css:517-526`) | `/projects/palayamkottai…` ×6 ("The brief", "Our approach", "The result", "Before / after", "Inside the home", "More case studies"), `/blog/home…` ("Quick answer"), `/estimate` ("Pricing questions"), CmsPage sidebar ("Free estimate"), `SectionHeading` eyebrow (`Section.tsx:82`), `StyleQuiz` result ("Made for …", conditional), `/testimonials/suresh-meena` ("The home behind this review", conditional `testimonials/[slug]/page.tsx:110`), `not-found` ("404: Page not found") |
| C. `.eyebrow` brass on purple | same class + `text-brass` (#fcc524) | `CtaBand.tsx:29` on `/offers` ("Still comparing?"), `/estimate` ("Prefer to talk it through?"), `/style-quiz` ("Found your style?"), `/search` ("Didn't find it?"), CmsPage ("Let's talk") |

- 12 `.eyebrow` elements were visible across 6 routes at 1440 in the live crawl, plus hero eyebrows on 5 templates.
- Adjacent small-caps labels that are *not* `.eyebrow` but compete with it: `Indicative starting price` (12px/400 #818285 uppercase, product model), `Key takeaways` (12px/600 uppercase, blog post), `Your indicative estimate` (11px/600 brass, estimate summary), gallery filter labels (11px/600 #818285), contact "Call/WhatsApp" micro-labels (11px/500), project/package overlines (D'LIFE-style, 13–26px light inside package photo cards - these are legitimate D'LIFE "EVERYTHING YOU NEED / MOST POPULAR" overlines and should stay).
- **Target**: delete style A and B/C from D'LIFE-style pages. Replace the informational role with an existing heading (34/38 w400) or plain sentence-case lead; keep uppercase only for the D'LIFE package-card overline, badges, and form micro-labels. If the SEO "Quick answer" box stays, style it as a plain bordered callout without an eyebrow.

---

## 7. Buttons & CTA interactions

### 7.1 Live button census @1440 (visible button-like elements, grouped)
| Style | Count | Routes (examples) | D'LIFE verdict |
|---|---|---|---|
| **h45 / r8 / purple / 13px 500** (`.dl-btn-main`, 1px border) | 37 | about, design-and-build, products, products/kitchen, product type/model, factory, services, locations, showrooms, offers, … | ✅ canonical |
| **h45 / r8 / purple / 13px 500 / no border** (`Button` `primary` md/lg) | 10 | `/`, `/offers`, `/offers/signature`, `/contact`, `/locations/nagercoil`, `/blog`, … | ✅ visually equal; merge with `.dl-btn-main` |
| h46 / r8 / purple / **15px 700** "Free Estimate" | 34 (header/rail on every page incl. D'LIFE-matched rail) | all | ✅ matches D'LIFE's dedicated Free Estimate button |
| **h45 / r8 / yellow #fcc524 / 13px 500 `brass`** | 6 + every LeadForm submit | `/offers` ("Request callback"), `/projects/[slug]`, `/showrooms/nagercoil`, `/estimate`, `/style-quiz`, `/search`; `LeadForm.tsx:546` | ❌ D'LIFE submits are purple `.MainBtn`; yellow is an accent only |
| **h48 / r8 / yellow / 14px 600** | 2 | `/estimate` ("Get my exact quote"), `/search` ("Search") | ❌ off-scale height + yellow |
| **h38 / r5 / purple / 13px 500** + outline twin | 2 | `/products/kitchen/l-shape-kitchen/ivory-arch` ("Get exact price", "WhatsApp") - directly above a 45/r8 CTA | ❌ two button sizes in one card; at 1440 use 45/r8/13 (r5/38 is the <468 mobile spec) |
| **h38 / r8 / purple / 17px 400** "Apply Now" | 2 (+ per job) | `/careers` (`CareersList.tsx:43`) | ❌ D'LIFE careers buttons are 38px **r5 17px 400** (`/careers/` probe) - ours switches radius at 576 (r5→`rounded-lg` r8); D'LIFE stays r5 |
| **h38 / r0 / purple / 17px 400** "View More" | 5 | `/products/kitchen` | ❌ D'LIFE uses 45/r8/13 for MainBtn; 38/r0/17 matches D'LIFE gallery's MainBtn size variant - pick one |
| **h40 / pill / white or purple / 14px 500** filter chips | 27 | gallery, projects, signature, contact, location | D'LIFE-style toggle chips; keep as one chip component |
| **h43 / r0 / #f5eaf5 / 18px 400** "Load More" | 1 | `/gallery` | ✅ matches D'LIFE `.loadBtn` |
| **h44 / r8 / outline-white / whatsapp-green / 14px 500–600** | 5 | CtaBand tel + WhatsApp (`CtaBand.tsx:44,52`) | ❌ 44px is off-scale (45); WhatsApp green + 600 weight is a 5th button style |
| **h36 / pill green / 13px 600** WhatsApp + **h36 / r0 outline** | 2 | `/blog/home…` | ❌ third WhatsApp style and a r0 outline |
| **h47–48/56 / r9999 / #ffb914 gold / 15–20px 600 uppercase** | 2+ | `/referrals` | separate microsite (§11) |
| **h45 / r8 white bg purple text** "Call …" | 1 | `/showrooms/nagercoil` | acceptable outline variant |
| **h42 / r8 yellow / 24px 500 shadow** hero price badge | 1 | `/` | ✅ D'LIFE hero badge (flat yellow in D'LIFE, ~38px; home audit tracks) |

### 7.2 Issues
1. **Two primary systems** - CSS classes in `globals.css:653-755` (`.dl-btn-main`, `.dl-load-btn`) vs `src/components/ui/Button.tsx` (`buttonClasses`, `VARIANTS`, `SIZES`). `Button` `sm` = 38/r5/12 → 45/r8/13 at ≥468; `md` and `lg` are identical (both `h-[45px] rounded-[8px] px-5 text-[13px]`) so `size="lg"` is meaningless; neither implements the D'LIFE ≥1681 `50px/18px` step; `Button` primary lacks the 1px border; `Button` has no `btn-sweep` on outline/ghost (fine) but adds a **brass** variant (`Button.tsx:11`) and a `dark` variant nobody needs.
2. **Missing hover sweep on `.dl-btn-main`** (D'LIFE `hoveranim` sweeps on every MainBtn): 11+ instances without `btn-sweep`:
   - `src/app/(frontend)/locations/[city]/services/[service]/page.tsx:167`
   - `src/app/(frontend)/showrooms/[slug]/page.tsx:259, 264, 311`
   - `src/components/locations/RoomMosaic.tsx:95`
   - `src/components/locations/EditorialRows.tsx:55`
   - `src/components/locations/PackageBand.tsx:81`
   - `src/components/locations/MosaicGallery.tsx:62`
   - `src/components/locations/PlanningCta.tsx:75`
   - `src/components/locations/ExperienceCentreCards.tsx:109, 135`
   Sweep colour values also drift: `#996c9a` ×23, `#f3e7f3`, `#ffffff`, `#ffd449`, `#814882` (`Button.tsx:12-16`, `CtaBand`, `OfferCtaRow`).
3. **CtaBand buttons** are h11 (44px) `rounded-control` with `text-sm font-medium` vs the 45px `.dl-btn-main` everywhere else (`CtaBand.tsx:44-56`); its submit is the yellow `brass` variant.
4. **`.dl-btn-main` inside `.dl-btn-main`-sized overrides**: modals hard-code `h-[45px] w-full text-[15px]` on top of `.dl-btn-main` (15px size never exists in the D'LIFE MainBtn scale; modal buttons in D'LIFE *are* 15px/500 at 45px - so this is correct for modals but should be a documented modal-button token, not ad-hoc overrides).
5. **CTA text casing**: button labels are sentence case everywhere (good, D'LIFE same) except `/referrals` uppercase and some "Get Factory-Direct Pricing" Title Case in buttons - unify sentence case.
6. **Duplicate `EnquiryButton` implementations** with different prop names and modal behaviour (`src/components/dl/EnquiryButton.tsx` used by `/about` + `DesignRows`; `src/components/services/Enquiry.tsx:439` used by `/factory`, `EditorialRow`, `ValueRow`).

**Target**: one `Button` component + one CSS class set: `primary` (45/r8/13/500, 1px #814882, sweep #996c9a 0.6s; 38/r5/12 <468; 50/18 ≥1681), `outline` (white bg, 1px #814882, purple text, hover fill), `load-more` (43/r0/#f5eaf5/18), `free-estimate` (46/r8/15/700), `whatsapp` (same height/radius as primary, green fill, 500 weight). Remove `brass` and `dark` variants from buttons; migrate all raw `<Link className="dl-btn-main…">` to the component.

---

## 8. Cards, radii, shadows, image hover

### 8.1 Radii & shadows in source (`src/app/(frontend)` + `src/components`)
- Radius utilities: `rounded-card` (2px token) ×33, `rounded-control` (8px token) ×16, `rounded-lg` (8px) ×9 (JobApplyModal, ApplyForm, BlogSidebar, StyleQuiz, CareersList), arbitrary `rounded-[5px]` ×20, `rounded-[10px]` ×10, `rounded-[8px]` ×9, `rounded-[3px]` ×8, `rounded-[6px]` ×6, `rounded-[4px]` ×6, `rounded-[2px]` ×5, `rounded-[28px]` ×1, `rounded-[20px]` ×1, plus `rounded-full` everywhere. `rounded-panel` (4px token) used 2×.
- Shadows: `shadow-soft` ×12, `shadow-overlay` ×5, plus **~20 distinct arbitrary shadows** (`0_2px_6px_rgba(0,0,0,0.16)` ×7, `0_3px_25px_rgba(0,0,0,0.1)` ×4, `0_2px_25px_rgba(0,0,0,0.07)` ×4, `0_3px_20px_rgba(0,0,0,0.1)` ×3, `0_20px_60px_rgba(0,0,0,0.55)`, `0_10px_40px_rgba(0,0,0,0.35)`, `0_10px_30px_rgba(0,0,0,0.12)`, `0_0_6px…`, `0_8px_28px…`, `0_8px_24px…`, `0_6px_24px…`, `0_4px_18px…`, `0_3px_30px…`, `0_3px_20px…`).
- D'LIFE reference: package cards and cards are **square (r0), no border, no shadow** on white; only photos sit in rounded containers where explicitly styled (modal r10).

### 8.2 Live card variants @1440
| Variant | Radius / border / shadow | Where | Verdict |
|---|---|---|---|
| Flat bordered card | r2 / 1px #e2e2e2 / none | offers disclosures, project/estimate/legal cards (`rounded-card border border-line bg-card`) | Closest to D'LIFE flat; drop radius to 0 or keep 2px token consistently |
| Soft card | r2 / 1px #e2e2e2 / `shadow-soft` (0 3px 20px .08) | LeadForm wrapper, `showrooms`, `locations` forms, style quiz cards | D'LIFE has no shadowed form card on inner pages; pick flat border or shadow, not both |
| Offer anchor card | r2 / none / `shadow-[0_3px_25px_rgba(0,0,0,0.1)]` (`OfferAnchorCard.tsx`) | `/offers` | duplicates legacy `PackageCard` shadow; D'LIFE package = no shadow |
| Testimonial cards | `shadow-[0_2px_6px_rgba(0,0,0,0.14/0.16)]`, `shadow-[0_8px_24px_rgba(0,0,0,0.14)]` (`testimonials/TestimonialCard.tsx`) | testimonials, home | 2 shadow values for same card; align to D'LIFE's 0 2px 6px .16 |
| Estimate option cards | r2 / 2px purple or line border; selected = 2px border | `/estimate` | custom selection pattern - fine but should consume `--radius-card` |
| Careers job cards | r5 / `shadow-[0_2px_6px_rgba(0,0,0,0.16)]` (`CareersList.tsx:26`) | `/careers` | r5 inconsistent with r2 cards; keep D'LIFE r5? D'LIFE job cards are white shadow cards - document |
| Project detail callout | `rounded-card border-l-4 border-brass bg-sand/70` (`projects/[slug]`) and blog quick answer `border-l-4 border-brass bg-sand/70` | projects/[slug], blog/[slug] | **brass accent bar** = old warm-modernist remnant |
| Referrals cards | gradient `#353537→#1f1f21`, 28px radius | `/referrals` | separate system |

- **Image hover zooms** (source): `1.03` ×1, `1.04` ×7, `1.05` ×5, `1.06` ×8, `1.08` ×9, `1.10` ×5; durations 300ms / 500ms / 600ms / 700ms (`transition-transform duration-700 ease-out` is the most common; D'LIFE card zoom = `scale(1.08)` `.6s`, gallery 1.06, mosaic 1.10 + opacity .2 / .5s). Target: `1.08` @ `600ms ease-out` for all card/photo tiles, `1.06` for gallery grid, `1.10` + opacity `.2` @500ms for mosaic tiles; remove 1.03/1.04/1.05/1.1 variants and 700ms.
- Dead legacy card components: `src/components/cards/Cards.tsx` `PackageCard` (uses `ring-brass/50`, `shadow-[0_3px_25px]`, `Badge tone="brass"`), `RoomCard` (`text-brass-light` numbering, gradient evergreen-deep), `ProductCard`, `PostCard` (`text-brass-dark` CTA), `ServiceCard` (`hover:border-brass/50`, brass index), `LocationCard` (brass arrow & hover) have **0 usages**; only `ProjectCard`, `Stars` are imported (`projects/[slug]/page.tsx`). `TestimonialCard` is duplicated in `cards/Cards.tsx:223` and `components/testimonials/TestimonialCard.tsx`. All the brass-on-white styling in `Cards.tsx` is legacy and should be deleted, not migrated.

---

## 9. Colour system & tokens

### 9.1 Token layer (`globals.css:3-53`)
- Working palette: `--color-evergreen` = **#814882 (purple)**, `--color-evergreen-soft` = #965b97 (used 1×), `--color-evergreen-deep` = #2b172c (6×), `--color-brass` = #fcc524, `--color-brass-dark` = **#814882** (11× - a purple named brass-dark), `--color-brass-light` = #fcc524 (24× - identical to brass), `--color-ink` #212529, `--color-body` #4c4c4c, `--color-dark` **#4c4c4c** (duplicate of body, 0 utilities use it), `--color-muted` #818285, `--color-line` #e2e2e2, `--color-sand` #f8f8f8, `--color-canvas/card` #fff, `--color-success` #198754 (Bootstrap green), `--color-warning` #b45309, `--color-error` #dc3545, `--color-whatsapp` #25d366, plus `:root` aliases `--dl-purple` #814882, `--dl-purple-dark` #2b172c, `--dl-yellow` #fcc524.
- **Literal-heavy reality**: ~50 distinct hex literals in `src/app/(frontend)` + `src/components`. Top: `#814882` 362, `#4c4c4c` 213, `#f8f8f8` 44, `#e2e2e2` 41, `#fcc524` 27, `#2b172c` 27, `#996c9a` 26, `#818285` 20, `#212529` 18, `#292929` 17, `#707070` 13, `#f5eaf5` 12, `#ececec` 9, `#f2f2f2` 8, `#525252` 7, `#e9e4ea` 6, `#e8d9eb` 6, `#bdbdbd` 6, `#6c757d` 6, `#6b3a6c` 6, `#ffb914` 5, `#f5f4f5` 5, `#d9d9d9` 5, `#d6d6d6` 5, `#afafaf` 5, `#263948` 5, `#191919` 5, `#f8f0e7` 4, `#f4f2ee` 4, `#ffc107` 3, `#f7eff7` 3, `#dfd4bd` 1, `#ffb914` 5 (referrals), `#2c2a31`/`#51545a` (thank-you).
- Live text colour census @1440: **40 distinct colours** across sampled text nodes; top: #4c4c4c (2090), #000 (435), #fff (386), #814882 (246), #212529 (72), #818285 (59), plus off-palette greys #292929/#282828/#191919/#505050/#525252/#d1d1d1/#afafaf/#bdbdbd, #2c2a31/#51545a (thank-you), #17365d/#1c355e (referrals).

### 9.2 Old "Warm Modernist" / off-brand remnants (specific)
| Remnant | Where | Replace with |
|---|---|---|
| Cream `#f8f0e7` panel, `#f4f2ee` collapsed panel | `CmsPage.tsx:79` (sidebar card), `InclusionsDisclosure.tsx:39,43` | `--color-sand` #f8f8f8 or white + `--color-line` |
| Beige Load-more chip `#dfd4bd`, black text, r5 39px | `InclusionsDisclosure.tsx:58` | `.dl-load-btn` (#f5eaf5, r0, 43px) or white outlined link |
| `#f7eff7` "sand" badge tone & ghost hover | `Badge.tsx:16`, `Button.tsx:13-14`, `StyleQuiz` ghost | `#f5eaf5` (D'LIFE pale lilac) |
| **Brass (#fcc524) used as UI fill / icon colour** | `Badge tone="brass"` (`Badge.tsx:19`, PackageCard/ProjectCard "Offer"/BHK), `Cards.tsx` Stars/arrows/service index, `LeadForm` progress bar (`LeadForm.tsx:354`) & submit (`:546`), `Estimator` step dots (`Estimator.tsx:182`), `hover:border-brass/60` (207), sparkle icon (344), `bg-brass` 48px "Get my exact quote" (458), brass-light labels on the dark summary panel (399/415/427/433), `text-success` savings (222/371); `StyleQuiz` progress bar (`StyleQuiz.tsx:72`), result panel brass text/check icons (117-124), brass submit (`:129`), brass arrows (193); `CtaBand` eyebrow & check icons, `projects/[slug]` callout border (124), quote icon (175), brass CTA (204); `blog/[slug]` "Quick answer" `border-l-4 border-brass bg-sand/70` (136); `not-found.tsx:19` brass CTA; `projects/page.tsx:147` hover `border-brass/50`; `TestimonialCard` star fill | Keep yellow **only** for D'LIFE-accurate accents: hero price badge, package price/offer callouts and small "Save" markers; primary buttons/submits/progress bars/check icons/stars → purple `#814882` or `#2b172c`, neutral `#4c4c4c`. Stars → D'LIFE style (purple or dark), not yellow. |
| Green `#198754` (`success`) | `LeadForm.tsx` (success circle `bg-success/10 text-success`; trust badge `text-success`), `ApplyForm.tsx`, `ProductEnquiryForm` success, `blog/[slug]` check icons `text-success`, `TestimonialCard` "Verified client" text-success (`Cards.tsx:230`), `estimator` savings text | Use purple `#814882` (D'LIFE forms use purple confirmation icons; or a single neutral `#2b172c`); keep `error` red for validation only |
| `#e9e4ea`, `#e8d9eb`, `#6b3a6c`, `#9a6c9a`, `#bdbdbd`, `#ececec` misc lilac/grey one-offs | various (checkout-style blocks, Estimate, Testimonials) | Map to `#f5eaf5`, `#996c9a`, `#814882`, `#e2e2e2`, `#f8f8f8` |
| Bootstrap greys `#6c757d`, `#263948`, `#707070`, `#d6d6d6`, `#ced4da`, `#ccc`, `#222` | JobApplyModal, ApplyForm, ProductEnquiryForm, modals | One form palette: border `#707070` (D'LIFE), text `#212529`, placeholder `#818285`, focus `#814882` |
| `#ffb914` gold + `#ffc107` + `#171717` + `#525252` | `referrals.module.css`, `ReferralLanding.tsx` | separate microsite - see §11 |

**Target token set (purple + neutrals only, D'LIFE-accurate)**
`--color-primary: #814882`, `--color-primary-hover/sweep: #996c9a`, `--color-primary-soft: #f5eaf5`, `--color-primary-ink: #2b172c`, `--color-ink: #212529` (headings `#000`/`#4c4c4c`), `--color-body: #4c4c4c`, `--color-muted: #818285`, `--color-line: #e2e2e2`, `--color-border-strong: #707070` (D'LIFE inputs/modals), `--color-surface: #ffffff`, `--color-surface-alt: #f8f8f8`, `--color-footer: #ececec`, `--color-footer-bar: #4c4c4c`, `--color-accent: #fcc524` (accent only: badge/price/select hover/link hover), `--color-whatsapp: #25d366`, `--color-error: #dc3545`. Rename `evergreen*` and `brass-dark/light` to semantic names in one pass (they are the single biggest source of mis-use: `text-brass-dark` currently renders purple).

---

## 10. Breadcrumbs

Three live implementations, none matching each other:

| System | Styling | Where |
|---|---|---|
| 1. `Breadcrumbs` inside `PageHero` (`Breadcrumbs.tsx:9-37`, tone dark) | 12px→13px, `text-white/65`, link hover white, ChevronRight 14px, sits above eyebrow/title in banner | `/estimate`, `/style-quiz`, `/search`, `/careers/[slug]`, `CmsPage` non-legal. D'LIFE has **no in-banner breadcrumbs** on any probed page |
| 2. `BreadcrumbBar` below banner (`Breadcrumbs.tsx:40-80`) | 14→17px responsive, links `#814882`, hover `#996c9a`, current `#4c4c4c`, Chevron 12px; `hidden sm:block` (hidden at 390); white bg except `tone="sand"` on product model | `/products/[room]`, `/products/[room]/[type]`, `/products/[room]/[type]/[model]` (`BreadcrumbBar` at room:75, type:92, model:77). Closest to D'LIFE ("D'LIFE › Kitchen", 16px, purple link) - **but starts with "Home"** where D'LIFE starts with "D'LIFE", and adds a "Products" level D'LIFE often omits |
| 3. Blog post inline nav (`blog/[slug]/page.tsx:87`) | `text-[12px] text-muted` (#818285) for **both** parent and current, no purple link, no separator styling, visible on mobile | `/blog/[slug]` |

- 29 of 34 routes have no breadcrumb at all.
- Structured data (`breadcrumbSchema`) is emitted separately on most pages - keep JSON-LD even if visible crumbs are removed.
- **Target**: one policy - keep a single `BreadcrumbBar` below the banner on product/category (and optionally blog post) pages only, starting with "Home" (or "Gracewood" if brand parity to D'LIFE's "D'LIFE ›" is wanted), purple links / `#4c4c4c` current, 16px desktop, and align the blog-post crumbs to it (use purple link + separator). Remove hero breadcrumbs from the 4 templates (and delete `tone="dark"` usage) so banners match D'LIFE's caption-only composition.

---

## 11. Modal components - 4 implementations vs D'LIFE

| Property | **D'LIFE `#freeestimate`** (live) | **`dl/EnquiryModal.tsx`** (about, DesignRows) | **`services/Enquiry.tsx`** (factory, EditorialRow, ValueRow) | **`products/ProductEnquiryModal.tsx`** (product CTAs) | **`forms/JobApplyModal.tsx`** (careers) |
|---|---|---|---|---|---|
| Source | `/faq/` live | `dl/EnquiryModal.tsx:249-439` | `services/Enquiry.tsx:238-430` (copy of dl) | `ProductEnquiryModal.tsx:96-149` | `JobApplyModal.tsx:164-353` |
| Panel width @1440 | **450px** | **500px** (`min-[768px]:w-[500px]`, line 269) | **500px** (`min-[1200px]:w-[500px]`, line 264) | **450px** (`xl:w-[450px]`, line 115) | **450px** (`min-[1200px]:max-w-[450px]`, line 177) |
| Width @390 | **374px** (8px side margins) | **100vw full-bleed** (`w-full max-w-full`, no gutter <576) | **100vw full-bleed** | **360px** (`calc(100vw-30px)`) | `max-w-[450px]` in `p-4` ≈ 358px |
| Width other breakpoints | 450 / 600 @≥1551 | 450 @576, 500 @768, 600 @1551 | 450 @576, 500 @1200, 600 @1551 | 450 @sm, `md:min-w-[500px]` + `xl:w-[450px]` (500→450 at 1280!) | 450, 500 @768, 450 @1200, 600 @1551 |
| Border radius / shadow | 10px / **none** | 10px / `0 10px 40px rgba(0,0,0,.35)` | 10px / same | 10px / `shadow-overlay` (0 12px 36px .16) | 10px / none |
| Backdrop / z-index | `rgba(54,54,54,.8)` / 1050 | `bg-black/70` / **z-[120]** (line 251) | `bg-black/70` / **z-[120]** (line 245) | `bg-black/70` / **z-[130]** (line 98) | `rgba(54,54,54,.8)` / **z-[1050]** (line 166) - only one matching D'LIFE |
| Outer padding @390 | 8px each side | 0 | 0 | 15px (`p-[15px] sm:p-6`, line 104) | 16px (`p-4`) |
| Header (desktop) | pt24 / pb18 / mx40 / border-b 1px #ccc | pt24 / pb18 / mx40 / #ccc (line 273) ✅ | same ✅ | pt24 / pb18 / mx40 / #ccc (line 117) ✅ | pt24 / pb18 / mx40 / #ccc (line 179) ✅ |
| Header @390 | pt25 / pb20 / mx25 | pb20 / pt25 / mx25 ✅ | pb20 / pt25 / mx25 ✅ | **pt22 / pb18** / mx25 (line 117) ❌ | pb20 / pt25 / mx25 ✅ |
| Title | 20/30 w500, **uppercase text** | 19→**20**px w500 lh 1.3, **sentence case** (`h2`, line 274) | 19→20px w500 sentence (`h2`) | 19→22→**20px** lh 1.35 sentence, **rendered in a `div`, not a heading** (line 118) | 19→22→24→**20px/30** w500 **uppercase** (`h2`, line 180) |
| Body padding (desktop) | 25 / 40 / 40 | 25 / 40 / 40 ✅ | 25 / 40 / 40 ✅ | 25 / 40 / 40 (at lg) | 25 / 40 / 40 (at 1200) |
| Subtitle | 16/26 justified black, no trailing period | 15/22 #4c4c4c centred, no period (line 333) | 15/22 centred, no period | 15/22 centred, **with period** (line 131) | none |
| Field style | 50px, **r5**, 1px **#707070**, 15px, pl20, focus purple | 50px, **r4**, 1px **#ced4da**, 15px, pl20, `focus:ring-1 #814882` (`FIELD_CLASS` line 13-14) | identical to dl (`FIELD_CLASS` line 12-14) | 50px, **r4**, 1px **#d6d6d6**, 15px, pl20, placeholder `#767676`, `ring-2 #814882/15` (`ProductEnquiryForm.tsx:77`) | 50px, **r5**, 1px **#707070**, 15px pl20, `ring-2 #814882/15`; phone row is a bordered group with +91 prefix (line 243); select + file input |
| Fields | Name, Contact Number 1, Contact Number 2, Email Address, Project Location | Name, Contact Number, Email Address, Project Location/City + **consent checkbox** (`accent-[#814882]`) | same 4 + consent (city is **required** here, optional in dl) | Name, Phone, Email, City + consent + Cloudflare Turnstile (`ProductEnquiryForm.tsx:291`) | Name, Phone (+91, required), Email (required), Job select, Biodata PDF upload + 11px note |
| Submit button | full-width, 45 / r8 / 15px 500; **390: full-width 38 / r5 / 12px** | full-width 45 / r8 / 15px (stays 45/15 at 390) (`dl-btn-main` + override, line 427) | full-width 45/8/15 (line 423) | **140px centred** 45/r8/**13px** 500 at 1440 (`ProductEnquiryForm.tsx:319`); 38/r5/12 at 390 | full-width 45 / r8 / 15px (`rounded-lg`, line 324) |
| Close button | 20px icon | 32px round hover purple, X 20 stroke 1.5 (line 277-284) | same | 32px round, hover bg `#f2f2f2` + purple, X 20→22 (line 121-128) | bare X **20px (no hit padding)**, hover opacity .6, X 18→27 (line 183-194) |
| Success state | n/a | purple circle `bg-[#f5eaf5]` check; "Thank you…"; WhatsApp `.dl-btn-main` h45 + white outline tel h45 r8 + "Submit another enquiry" (lines 289-330) | same visuals but copy lacks `contact`/`design` (hardcodes `SITE_FALLBACK` phone, "5 minutes": `Enquiry.tsx:294,307-313`) | **green** `bg-success/10` check; centred `.dl-btn-main` max 280px WhatsApp; text-link phone; grey "Submit another enquiry" (`ProductEnquiryForm.tsx:178-203`) | **green** `bg-success/10` check; "Application received"; purple Close button `rounded-lg` h45 (line 198-214) |
| Focus / Esc / scroll-lock | (Bootstrap modal) | Esc + focus trap + scroll lock + restore focus ✅ | same ✅ | Esc closes **even while submitting**, focus trap, restores focus | Esc blocked while submitting ✅, focus trap, restores focus |
| ARIA labelling | `aria-labelledby` | `aria-labelledby` → `<h2>` ✅ | → `<h2>` ✅ | `aria-labelledby` → **`div`** (no heading) (line 118) | `aria-labelledby` → `<h2>` ✅ |

**Additional modal-level defects**
- **Duplicate enquiry modal**: `services/Enquiry.tsx` re-implements `dl/EnquiryModal.tsx` almost line-for-line; the copies have already drifted (width at 768–1199 = 450 vs 500; at ≥1200 both 500 but dl is 450 at 576–767; consent city required vs optional; success copy). Pick `dl/EnquiryModal.tsx` as the single implementation, add the `contact` prop and delete the duplicate + the second `EnquiryButton`.
- **Hidden header drawer is permanently in the DOM as `role="dialog" aria-modal="true"`** (`HeaderClient.tsx` drawer wrapper `fixed inset-0 z-[80] invisible`, `translate-x-full` panel) - screen readers/focus order see two "modal" dialogs on every page; it also makes any generic `[role="dialog"]` query ambiguous. Add `aria-hidden`/`inert` when closed or only mount when open, and remove `aria-modal` while closed.
- **Z-index ladder** is improvised: header 60 (header audit), rail 40, drawer 80, dl/services modal 120, product 130, job 1050. D'LIFE modal = 1050, rail 99. Define `--z-rail: 90`, `--z-header: 100` (per header audit), `--z-modal: 1050`.
- **Form field focus styles** differ 5 ways across the codebase (`focus:ring-1 ring-[#814882]`, `focus:ring-2 ring-[#814882]/15`, `focus-within:ring-2`, `focus:border-evergreen focus-visible:ring-2`, plain `focus:border`): standardise on D'LIFE-style 1px `#707070` border → `#814882` border + `0 0 0 2px rgba(129,72,136,.15)` ring.
- **D'LIFE modal target to converge on**: 450px panel @≥992 (374px = 100vw−16px at mobile), radius 10, no shadow, backdrop `rgba(54,54,54,.8)` z1050, header pt24/pb18 mx40 border-b #ccc, title 20/30 w500 (sentence case per site convention), subtitle 15–16px/22–26, inputs 50px r5 #707070 15px (13px @390), submit full-width 45/r8/15 (38/r5/12 @390), close 32px hit target, single success pattern (purple icon, 45px buttons). Keep the consent checkbox (GDPR/DPDP need) and Turnstile, but place them identically in the shared modal.

---

## 12. Links & focus states

### 12.1 Links
Live link styles in `main` at 1440 (excluding card/button links): 74 plain `#4c4c4c` no-underline, 47 plain `#814882` no-underline, 14 white no-underline (on purple CtaBand), 12 **underlined purple** (`link-underline`), 6 plain `#292929` (contact cards), 6 `#afafaf` ("more…" testimonials), breadcrumb 5× white/65 + 2× muted `#818285`. Source definitions:
1. `.link-underline` (`globals.css:528-541`): underline, 1px, colour = 50% purple mix, offset 4px; **hover = full purple** (no colour change). 16 usages.
2. `.prose-gracewood a` (`globals.css:784-788`): `color: var(--color-evergreen); text-decoration: underline; underline-offset: 3px` - **hover stays purple**.
3. `CmsPage.tsx:26` legal prose: `text-[#814882] no-underline hover:text-[#fcc524]` - matches D'LIFE's legal links (D'LIFE: no underline, purple, hover yellow).
4. `post-body.module.css`: blog body links `#814882`, underlined, no hover change.
5. Footer links: plain `#4c4c4c`/no underline with purple hover (footer audit).
6. `/thank-you` links: purple, no underline, hover `#fcc524` (`thank-you/page.tsx:58,67`).
- **Target (D'LIFE)**: inline/editorial links = `#814882`, **no underline**, hover `#fcc524`; nav/footer/card links = no underline, purple hover; remove `.link-underline`'s 50% underline treatment or restrict to prose where D'LIFE has none. Use one rule for all rich-text renderers (`prose-gracewood`, legal, blog).
- Text casing in links follows each block (sentence case mostly; "Read More"/"View All Blog" title case on some components vs "Read all FAQs" on others) - unify sentence case.

### 12.2 Focus states
- Only one global focus rule exists: `:focus-visible { outline: 2px solid var(--color-evergreen); outline-offset: 2px; border-radius: 4px }` (`globals.css:143-147`) plus `.btn-sweep:focus-visible::before` (runs the hover sweep, fine) and `.dl-btn-main:focus-visible { color:#fff }`.
- **Verified defect**: on `/offers`, tabbing to the CtaBand submit button (brass `Button`) yields computed `outline: rgb(129, 72, 130) solid 2px; offset 2px` on a `rgb(129, 72, 130)` section background → **invisible focus**. Same for any purple button/link placed on the purple CtaBand or on purple overlays. The `HeaderClient` drawer & `JobApplyModal` use `focus-visible` overrides; 14 `focus:outline-none` utilities exist on inputs that rely on `focus:ring-*` instead (acceptable but inconsistent: ring-1 vs ring-2 vs ring-15%).
- No focus ring defined for dark surfaces (`bg-[#2b172c]`, image overlays, footer `#4c4c4c` bar). Add `--focus-ring: #814882` on light surfaces and `#ffffff` or `#fcc524` on dark/purple surfaces (`:focus-visible` on `.bg-evergreen *`, `[data-tone=dark] *`, footer bar), and remove `border-radius:4px` from the global focus rule (it can conflict with component radii).
- `/referrals` defines its own `.goldBtn:focus-visible` (outline none, uses box-shadow) - a sixth focus treatment.

---

## 13. Page-specific / route-level notes

| Route | Findings |
|---|---|
| `/` | Home headings are uppercase at 28/40/34/32/30/33px (D'LIFE home: 28px default, 40px blogs/customers - audit 01 covers sizes). Package "Craft" title 35px **w900**. Hero h1 60/75 w500 ✅. Stats heading 28px uppercase. |
| `/about` | No banner caption (`variant="imageOnly"`); body H1 34/38 **w300 #4c4c4c** (D'LIFE company H1 34/38 w300 #4c4c4c ✅). Poster wall uses **Impact** fallback font (`POSTER_FONT`), 57–68px words. Mixed 16/24 & 16/26 paragraphs. CtaBand-less. |
| `/offers` | Linez H1 ✅. Package titles **35/52.5 w900 purple uppercase** (anchor cards + showpieces). Room list H3 22px/500 uppercase ✅ (D'LIFE). CtaBand 36.8px uppercase + brass eyebrow + brass submit. InclusionsDisclosure cream/beige panels `#f4f2ee`/`#f8f0e7` + beige `#dfd4bd` 39px/r5 button. FAQ/accordion 58px? (FAQ items 16px). |
| `/offers/signature` | Linez absent (package hero starts directly); "Make it yours" H2 34/38 #4c4c4c ✅; section paddings all 40/40 desktop & 32/32 mobile - different rhythm from `/offers` (60/85 hero band, 80/80). |
| `/products`, `/products/kitchen` | Linez H1 ✅; section H2 **32/33.6**; product type H3 **30/36 w700**; "View More" buttons 38/r0/17/400; breadcrumbs via `BreadcrumbBar` ✅. |
| product type / model | `BreadcrumbBar tone="sand"` on model page, white on room/type. Model page body H1 34/38 ✅; price card `rounded-card`, buttons 38/r5/13 (primary + outline) plus a separate 45/r8 "Talk to an Interior Design Consultant" band below - two button sizes in one viewport; metadata 12px #818285 uppercase `Indicative starting price`; page bg mixes white card on `#f8f8f8`. |
| `/gallery` | Linez H1 ✅; linez H2 "Interior Gallery"/"Video Gallery" 32/38 (not 34/38); Load More 43/r0 ✅; filter chips r-full h36; white card grid on `#f8f8f8`; custom pills `rounded-[3px]`; `GalleryGrid.tsx:205,220` hover `border-[#814882]/40 hover:bg-[#f5eaf5]` (D'LIFE-like). |
| `/projects`, `/projects/[slug]` | Projects list: Linez H1 ✅, sections 70/46, 46/50. Detail: H1 52/56 ✅ but H2s 24/32 & 20/28 w500, "Explore other homes" 36.8 uppercase, 6 purple `.eyebrow`s, `border-l-4 border-brass bg-sand/70` callout (`projects/[slug]/page.tsx:134` area) with brass accents; project cards 2px border + `hover:-translate-y-1 hover:shadow-overlay`. |
| `/videos` | Linez H1 ✅; H2 "Reels from the factory floor" **26/26 uppercase**; video card titles 14.5/19.9 w500; buttons primary h45 + outline h45 white (`View More Videos on Our YouTube Channel` border white - outline primitive not in Button). |
| `/contact` | Banner ✅ (52/56 + hand underline). Intro H2 34/38 center ✅. H3 24/32 w500 ("Tell us about your project"), H3 22/24.2 & 20/24 (#292929) contact cards; body 16/26 justified; "FAQ" H2 34/38 **w700** left ✅ D'LIFE; branch tabs purple; form `LeadForm` r2 shadow-soft (vs D'LIFE flat) with brass submit. `Free Estimate` tab overlays right side of branch cards. |
| `/locations/nagercoil` | Enormous page (9030px @1440); 11 sections with 11 different padding pairs; mixes H2 34/38 ✅ with H2 28/42 uppercase, H3 33/33.6, H3 34/38, H3 18/24 uppercase purple centred, H4 18/24; PackageBand titles 35px **w900** + brass-coloured heading?; buttons mostly `.dl-btn-main` without sweep (`PackageBand.tsx:81`, `RoomMosaic.tsx:95`, `MosaicGallery.tsx:62`, `PlanningCta.tsx:75`, `EditorialRows.tsx:55`, `ExperienceCentreCards.tsx:109,135`). |
| `/showrooms/nagercoil` | H2 mix 34/38, 33/33.6, 26/30 (#292929); H3 20/24 uppercase purple; `dl-btn-main` without sweep (`showrooms/[slug]/page.tsx:259,264,311`); `Call +91…` white 45/r8; "Request visit slot" form shadow card; FAQ H2 34/38 w700 ✅. |
| `/blog` | Banner ✅ 679 mobile; body column has sidebar; H2 sidebar 22/20 w500; post titles 17/22 w500; metadata 14/20; section rhythm 50/80 + 30–34/44 cards; sidebar "Offer Package" brass-accent code in `BlogSidebar.tsx`; `LoadMorePosts.tsx:67` uses `btn-sweep` custom 15px link button. |
| `/blog/[slug]` | No banner; 12px muted breadcrumb (3rd system); H1 **27/38.4 w400 #232323**; quick-answer box `border-l-4 border-brass bg-sand/70` + `.eyebrow` "Quick answer"; "Key takeaways" box white bordered; `.body` custom prose 15/25→16/26; buttons h36 pill green WhatsApp + h36 r0 outline "All articles"; sidebar `rounded-lg` offer card; heading hierarchy h2 22/33 justified body headings (h2 used as body headings) vs h3 18–22; comments none. |
| `/faq` | Banner 679 mobile ✅; content container 1275px/px20 (D'LIFE FAQ parity ✅); H2 "FAQ's" 34/38 w700 left ✅; accordion cards r2 border; body 16/26 justified ✅; section 75/60 ✅. |
| `/careers` | Plain banner 600/163 ✅ D'LIFE. H1 34/38 w400 left ✅. Job cards r5 + shadow `0 2px 6px .16`; H2 19/30.4 w500; Apply Now h38/r5→r8/15→17px 400 (`CareersList.tsx:43`); section 68/95 desktop / 48/50 mobile. |
| `/careers/[slug]` | Hero eyebrow (uppercase 12px) + breadcrumb on dark; body H1 dupe? (banner title H1 + body section H2 22/33.6); H3 "Apply for this role" 20/30 w500 uppercase; `ApplyForm` inputs r5 border #707070 15px `text-[#263948]`, submit `btn-sweep h45 rounded-lg` (no `dl-btn-main`/font-size 13) → 15px; inline form card `rounded-[10px] shadow-[0_2px_6px_rgba(0,0,0,0.16)]` (`ApplyForm.tsx:142`). |
| `/testimonials` | Banner 503 ✅; H2 "REAL HOMES, REAL VOICES…" 34/38 w400 centre; H3 names 20/24 w500 **purple**; cards shadow variants; "more…" links `#afafaf`; CtaBand-less; body intro 18/25.2 purple center. |
| `/testimonials/[slug]` | No banner (white header); H1 34/38 w300 uppercase centre; 65/130 top/bottom; H2 34/38 ✅; quote 18px/25 purple; H3 names 20/24 purple; "The home behind this review" `.eyebrow`. |
| `/estimate` | Hero eyebrow + breadcrumb + description (D'LIFE-incompatible) inside 503/540 banner; body H2 30/36 w500; option cards white/2px border; estimate summary panel **bg-[#2b172c]** (not in `Section` tones) with brass text/labels `#fcc524` & `success` savings green; form card r2 shadow-soft; brass submit; CtaBand 36.8 uppercase; step buttons 45/r8; right rail Free Estimate tab overlaps hero copy at 390. |
| `/style-quiz` | Same hero extra cluster; H2 30/36 w500; option cards r2 shadow; `Button variant="brass"` for "See my match" (`StyleQuiz.tsx:129`); quiz uses `rounded-lg`, `shadow-soft`, `shadow-overlay`; CtaBand eyebrow brass. |
| `/search` | Same hero extra cluster; search input 48px with brass? / purple "Search" button 48px r8 yellow (`Search` button in form) + suggestion chips 36/r-full border white/75; H2 36.8 uppercase for CtaBand; result titles 20/28 w500; "Didn't find it?" eyebrow. |
| `/privacy-policy`, `/terms` | Image-only banner without caption; visible H1 is sr-only, body starts with plain paragraphs (no visible page title, no intro heading), H2 subheads 24/28.8 w500, links no-underline purple hover yellow (D'LIFE-accurate), justified black 16/26, 40px paragraph spacing. `Free Estimate` tab visibly covers the first paragraph right edge on `/privacy-policy` (screenshot). |
| `/sitemap` | Banner no caption; Linez H1 34/38 ✅; body columns links purple; 70/90 ✅. |
| `/thank-you` | No banner; `#f8f8f8` page, white card `max-w-[520px]` with `shadow-[0_20px_30px_rgba(0,0,0,0.08)]`, dashed rule, palette `#2c2a31` / `#51545a` / `#d1d1d1` / `#c9c9c9`; uppercase H3 28/24 w700 + H5 18/25; uppercase purple H3 22 w500; 14/25.9 body #51545a; links hover yellow. One-off D'LIFE-style clone; H1 sr-only. |
| `/design-and-build` | Caption ✅; H2 34/38 centre ✅; H3 step titles 34/40.8 w400; sections 60/90. Clean. |
| `/factory` | Caption ✅; H2s 33/38 & 32/33.6 & 34/38; stats 34px purple; H3 34/40.8; 70/90 + 95/90 + 80/72; `EnquiryButton` from duplicate `services/Enquiry` (500px modal). |
| `/services`, `/services/[slug]` | Banners ✅ (titleTag div); Linez H1 ✅; section H2 32/33.6; mosaic giant words **58px w900 uppercase** (`MosaicTiles.tsx:18`, `RoomsMosaic.tsx:46`) with hover scale-1.10 + opacity dim (D'LIFE-like); section paddings 70/90, 95/90, 70/70, 75/70, 35/90; service rows use duplicate `EnquiryButton`; `ProcessStrip.tsx:48` uses max-w-[1320px] own wrapper. |
| `/referrals` | Separate microsite - see §14. |
| `not-found.tsx` | `.eyebrow` "404: Page not found", H1 36→48px `text-4xl md:text-5xl` (not on scale), `ButtonLink variant="brass"` yellow + `primary`. |

---

## 14. `/referrals` - isolated sub-brand

- `src/app/(frontend)/referrals/page.tsx:1-12` loads **Cormorant Garamond** as `--font-referral-display`; `referrals.module.css:1-100+` defines gradient hero text (92px/96.6 w400 uppercase, transparent fill, `#fff→#999`), dark gradient cards (`#353537→#1f1f21`, radius 28px), gold pill buttons (`#ffb914`, color `#171717`, radius 9999px, 15–20px/600 uppercase, 47–56px tall, hover `#e5a40f`), own `.goldBtn:focus-visible`.
- Page body: H2 45/67.5 & 45/51.75 w600 uppercase, H3 24/28.8 w600 uppercase, paragraphs 22/28.6 #525252 & 20/24 #666, sections 86/60, 78/78, 71/71 on `#f6f6f6`/`#fefefe` - **none** of the site tokens (no Roboto display, no #814882, no 34/38, no 1320 container: uses 971px / 1223px ≥1551).
- It mirrors D'LIFE's **Platinum Membership** landing (`/platinum-membership/` measured: 92px hero, 45px/600 uppercase H2s, `rgb(255,185,20)` pill buttons, 22px body) - i.e., it is parity with an off-brand D'LIFE microsite, not with D'LIFE's core system. Note: `/referrals` also carries the site header/footer/FixedRail, so the visual jump happens inside one page.
- **Recommendation**: treat as an intentional campaign landing and isolate it explicitly (document as "campaign theme", scope under `.referralTheme`), or normalise to the core system (34/38 headings, purple buttons). At minimum map its chrome to the same tokens and add the missing `scroll`/spacing alignment; ensure its gold isn't reused elsewhere.

---

## 15. Prioritised fix list

### P0 - system blockers (visible on every template / revenue or a11y critical)
1. **Unify modals into one component** (target §11): fix `dl/EnquiryModal.tsx` as base (450px at ≥768/992, 374px mobile with inset, backdrop `rgba(54,54,54,.8)`, z 1050, radius 10 no shadow, fields 50/r5 `#707070`, submit full-width 45/r8/15 → 38/r5/12 mobile, sentence-case title in `<h2>`), delete the `services/Enquiry.tsx` duplicate modal + duplicate `EnquiryButton`, migrate `ProductEnquiryModal` and `JobApplyModal` onto the same shell/tokens, and make the Product modal's submit full-width. Fix `aria-labelledby` on product modal (use a heading). Unify success states (purple icon, same button pair).
2. **Remove eyebrow layer from D'LIFE-style pages**: drop `eyebrow` rendering in `PageHero.tsx:117-120` (and stop passing it in `estimate`, `style-quiz`, `search`, `careers/[slug]`, `CmsPage`), remove `.eyebrow` from `CtaBand.tsx:29`, `estimate/page.tsx:148`, `projects/[slug]/page.tsx:113-164`, `blog/[slug]/page.tsx:137`, `testimonials/[slug]/page.tsx:110`, `CmsPage.tsx:80`, `not-found.tsx:10`, `SectionHeading` (`Section.tsx:82`), and the `StyleQuiz` result eyebrow. (Keep D'LIFE package overlines.)
3. **Kill the 35px/900 "Craft/Signature" style and other H1–H3 rogue styles**: normalise package titles (`OfferAnchorCard.tsx:36`, `PackageShowcase.tsx:46`, `page.tsx:319`, `PackageBand.tsx:57`) to 22–24px w500 (or a single 34/38 w400 if used as section title), CtaBand/SectionHeading H2 to 34/38 w400 title-case (mobile 22/28), services/products H2 to 34/38, product-type H3 to 22/26 w500, videos H2 to 34/38. Set explicit tokens `.text-h1-page`, `.text-h2-section`, `.text-h3-card`, `.text-h3-editorial` and replace per-page `text-[Npx]` heading strings.
4. **Standardise mobile banner heights** to D'LIFE 679px (`PageHero.tsx:74-76`: `h-[679px] md:h-[503px]`, drop 540/620), remove the per-page `h-[679px]` overrides once default matches; keep careers plain `h-[163px] md:h-[600px]`. Remove eyebrow/breadcrumb/description from banner caption entirely (P0.2).
5. **One button system**: fold `Button.tsx` into `.dl-btn-main` contract (45/r8/13/500 + ≥1681 50/18; 38/r5/12 <468; `lg` removed), delete `brass`/`dark` variants, replace yellow LeadForm/estimate/search/quiz submits with purple primary; add `btn-sweep` to every `.dl-btn-main` usage listed in §7.2; bring CtaBand links to 45/r8 and one secondary (outline) style; replace product-model CTAs 38/r5 with 45/r8; align careers "Apply Now" to canonical 45/r8/13 or D'LIFE careers 38/r5/17 (not r8).
6. **Fix focus visibility on purple/dark surfaces**: add a light focus ring (`#fff` or `#fcc524`) for elements on `bg-evergreen`, `bg-[#2b172c]`, image overlays and `#4c4c4c`; remove `border-radius:4px` from the global rule (`globals.css:143-147`); unify field focus to border `#814882` + 2px 15% ring; ensure the hidden header drawer is not exposed as `role="dialog" aria-modal="true"` while closed.

### P1 - high-impact consistency & parity
7. **Section rhythm tokens**: replace one-off paddings with `section-sm/md/lg` (48/64/80 desktop; 32/40/48 mobile per D'LIFE 60–90 desktop / 35–55 mobile clusters); convert `Section` and at least `/about`, `/contact`, `/locations/*`, `/showrooms/*`, `/factory`, `/services/*`, `/offers/signature`, `/careers`.
8. **Fixed-rail clearance**: keep D'LIFE geometry but reserve 105px right clearance for full-container content at ≥1024 (legal pages, product price card), reposition the desktop button to D'LIFE y=590 (ours ≈553), and at 390 keep the vertical tab clear of hero copy / description (hide or lower it on hero pages, or add right padding to hero content - `PageHero` already uses `max-md:pr-[64px]`; the estimate description still collides).
9. **Body-text token**: replace `leading-relaxed`/`text-sm`/fractional line-heights in content paragraphs with `16/26` desktop / `15/24` mobile, justified only for editorial/legal; unify `.body` (blog) and `.prose-gracewood` to one rich-text contract with D'LIFE link style (purple, no underline, hover `#fcc524`).
10. **Colour cleanup**: rename tokens (`evergreen*` → `primary*`, delete `brass-dark/light/evergreen-soft`, merge `dark`/`body`); remove cream/beige remnants (`#f8f0e7`, `#f4f2ee`, `#dfd4bd`), `#f7eff7`, brass UI fills/icons/stars/progress/checkouts, `success` green from success states and trust badges; define `--color-border-strong: #707070` and `--color-primary-soft: #f5eaf5`; delete legacy unused `Cards.tsx` exports or rewrite against tokens.
11. **Breadcrumb single policy**: remove hero breadcrumbs (`PageHero.tsx:115`, 4 templates), delete `tone="dark"` branch; align blog-post crumbs (`blog/[slug]/page.tsx:87`) to `BreadcrumbBar` (16px, purple link, `#4c4c4c` current); keep `BreadcrumbBar` product pages (consider "D'LIFE→Gracewood" label parity) and make it visible/compact at 390.
12. **Cards & image hover**: adopt D'LIFE flat square cards (radius 0, no shadow) for package/offer tiles and pick **one** shadow token for functional cards (`0 2px 6px rgba(0,0,0,.16)` as in D'LIFE job/testimonial cards) - remove `0 3px 25px`, `shadow-soft`+border combos; set image zoom to 1.08/600ms (gallery 1.06; mosaic 1.10+opacity .5s) and delete 1.03–1.05 / 700ms variants; replace `rounded-lg`/`rounded-[10px]` on buttons/cards with the tokens.
13. **Link styling**: make all inline/editorial links D'LIFE-style (purple, no underline, hover `#fcc524`) - update `.prose-gracewood a` (`globals.css:784-788`), `.link-underline` (`globals.css:528-541`), `post-body.module.css`; keep card/nav links underline-less.
14. **Remove CSS-forced uppercase from headings** (CtaBand, SectionHeading, careers/[slug], referrals, thank-you; home section headings if home audit allows) so only D'LIFE-style overlines/badges are uppercase; typed-case headings.

### P2 - cleanup & polish
15. **Modal micro-polish** after unification: product-modal header pt22/pb18 → 24/18; consistent subtitle punctuation; consistent close-button 32px hit area; same mobile body padding; title as `<h2>`.
16. **`/referrals` & `/thank-you`**: document referrals as scoped campaign theme with its own tokens (or normalise); rebuild `/thank-you` on canonical tokens/headings; remove `#2c2a31/#51545a/#d1d1d1` literals.
17. **Dead code**: delete `.dl-heading*`, `.text-display-xl/lg`, `.dl-outline-btn` from `globals.css`; remove unused `Section` tones (`dark`, `white` duplicates) or map them; remove unused `Cards.tsx` exports and duplicate `TestimonialCard`/`EnquiryButton`; drop `rounded-panel` or use it.
18. **Blog/legal detail**: blog post H1 27/38.4 → 34/38 w400; align `thank-you`; legal pages need a visible page title above the content (currently jump straight to paragraph; D'LIFE legal pages start with H1 34/38) while keeping the sr-only H1 or replacing it; `/products/kitchen` "View More" 38/r0 vs careers 38/r8; `/videos` H3 14.5px → 18–20px; `/blog` sidebar H2 22/20 → 22/28.
19. **About poster wall**: replace `Impact` fallback (`POSTER_FONT`) with Roboto 900 or pre-rendered images; align 57–68px poster words to the display scale.
20. **Header/utility consistency with new buttons**: once Button is unified, sweep the remaining raw `inline-flex h-11 … rounded-control` CTAs (CtaBand, LeadForm success, Product form success, quiz) onto it.

---

## 16. Route × issue matrix (1440 / 390)

| Issue | Routes affected |
|---|---|
| Eyebrow (hero or `.eyebrow`) | estimate, style-quiz, search, careers/[slug], CmsPage catch-all; `.eyebrow`: offers, estimate, style-quiz, search, projects/palayamkottai…, blog/home-interior…; not-found |
| Banner extra content (eyebrow+breadcrumb+desc) | estimate, style-quiz, search, careers/[slug] |
| Banner height ≠ D'LIFE mobile 679 | default PageHero: about, design-and-build, gallery, projects, projects/[slug], videos, contact, locations/nagercoil, showrooms/nagercoil, factory, services, services/[slug], testimonials, privacy-policy, terms, sitemap, estimate, style-quiz, search (540 vs 679) |
| Heading outlier (≥1 visible H1–H3) | offers, offers/signature, `/`, projects/[slug], estimate, style-quiz, search, products/kitchen, products, services, services/kitchen-wardrobes, factory, videos, blog, locations/nagercoil, showrooms/nagercoil, careers/[slug], testimonials/[slug], thank-you, referrals, privacy-policy? (legal subheads ok), about (Impact poster) |
| Section-padding one-offs (>3 distinct pairs) | `/`, about, offers, offers/signature, products/kitchen, locations/nagercoil, showrooms/nagercoil, contact, blog, factory, services/kitchen-wardrobes, estimate |
| Brass/yellow UI remnant | offers, offers/signature, `/`, contact, locations/nagercoil, showrooms/nagercoil, estimate, style-quiz, search, projects/[slug], blog/[slug], not-found, thank-you (hover), referrals |
| Green `success` | contact (LeadForm card), offers (LeadForm), offers/signature, locations/nagercoil, showrooms/nagercoil, estimate, style-quiz, search, blog/[slug], careers/[slug] (ApplyForm), product modal success, testimonials (Verified client), lead-form/estimate savings |
| `.dl-btn-main` without sweep | locations/[city], locations/[city]/services/[service], showrooms/[slug] |
| Non-canonical buttons (yellow/38px/gold/etc.) | offers, estimate, search, style-quiz, projects, showrooms/nagercoil, products/kitchen, product type/model, careers, careers/[slug], offers/signature, referrals, `/` (hero badge ok), blog/[slug] |
| Modal | about/factory/services (dl + duplicate), product pages (modals 450/360), careers (job modal 450/358) |
| Breadcrumbs extra system | estimate, style-quiz, search, careers/[slug], blog/[slug], CmsPage |
| Container exception | faq (1275/20 - D'LIFE parity), blog/[slug] (px-0 mobile), referrals (971/1223) |

*End of report. No source files were modified; all measurements are reproducible from the scripts in `/tmp/audit2/design/` against the running dev server and live D'LIFE.*
