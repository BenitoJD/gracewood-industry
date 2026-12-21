# 05 - Offers pages parity audit v2

- **Date:** 2026-12-19
- **Scope:** D'LIFE `https://dlifeinteriors.com/offers/` (+ its detail template `/offers/essential/`) vs Gracewood `http://localhost:3000/offers` and `/offers/signature`, `/offers/craft`, `/offers/signature-luxe`.
- **Viewports:** 1440×900 and 390×844 live Playwright (Chromium) DOM + computed styles + real clicks/hovers; 360×800 overflow check; breakpoint probes at 576 / 768 / 900 / 992 / 1200 / 1240.
- **Method:** Fresh independent capture. Not derived from `docs/parity/03-offers.md`; where that report disagrees with live D'LIFE it is noted explicitly in §6.
- **Evidence:** raw JSON `/tmp/audit2/dlife3.json`, `/tmp/audit2/dlife-detail2.json`, `/tmp/audit2/gw.json`, `/tmp/audit2/gw-probe.json`, `/tmp/audit2/gw-detail.json`, `/tmp/audit2/gw-final-probe.json`; D'LIFE live CSS extract `/tmp/audit2/dlife-offers-all.css.txt`; screenshots `/tmp/audit2/dlife-offers-{1440,390}-revealed.png`, `/tmp/audit2/v2offers-dlife-detail-{1440,390}.png`, `/tmp/audit2/v2offers-offers-gw-{1440,390,390-expanded}.png`, `/tmp/audit2/v2offers-detail-{1440,390}.png`, `/tmp/audit2/v2offers-detail-390-expanded.png`, `/tmp/audit2/v2offers-anchor-landing-1440.png`, `/tmp/audit2/v2offers-detail-{1440,390}-enquiry-landing.png`.
- **Analysis only:** no source files changed.

---

## 0. Verdict

The D'LIFE architecture is now **implemented end-to-end** on both templates: image-only banner, line-flanked H1, mobile-only intro, desktop-only anchor cards, three shared showpieces (image → 65%-white plate → cream panel with 2-column room lists → 3 square outlined CTAs), desktop-only Buy Direct trust block, and a detail page that is the same single showpiece under a white header + Gracewood extras. All three detail routes render, mobile disclosure works, buttons sweep correctly, no duplicate IDs, no console errors, no failed requests, no horizontal overflow at 360/390/1440.

**P0 remaining: none.**

**P1 remaining (4):**

| # | Issue | File(s) |
|---|---|---|
| P1-1 | Cream-panel room lists do **not** match D'LIFE typography: bullets + 20px indent, 25.5px line-height (D'LIFE: no bullets, 0 indent, 20px), room heading 26.4px line-height (D'LIFE 33.6px), mobile list line-height 24px (D'LIFE ~19px). Makes every panel looser and visually different from the reference. | `src/components/offers/InclusionsDisclosure.tsx:79-96` |
| P1-2 | Inclusions append machine-style `· 1 No` / `· As per layout` to almost every item; D'LIFE uses natural labels with quantity only when >1 (e.g. `Briano dining chair (3 Nos)`). Clutters and lengthens the list, causes wraps and inflates panel heights. | `InclusionsDisclosure.tsx:10-15` |
| P1-3 | Anchor landings are offset by the **double** scroll offset: listing top cards land the package at `targetTop = 170px` (60px fixed header + 110px blank; previous cards' bottom panels visibly remain above); detail `#enquiry` lands at `eqTop = 206px` (146px blank under 60px desktop header / 136px under 70px mobile header). Cause: `html { scroll-padding-top: 110px }` **plus** `scroll-mt` on each section. | `src/app/(frontend)/globals.css:92`, `src/components/offers/PackageShowcase.tsx:28`, `src/app/(frontend)/offers/[slug]/page.tsx:145` |
| P1-4 | Buy Direct mobile block: H2 is `font-bold` 700 (D'LIFE 22/28 **weight 400**, second line 500) and wrapper `px-5` narrows H2/paragraph to 310px at x=40 (D'LIFE: 350px at x=20). Also adds unwanted 20px side inset at 768–991 and under-pads at ≥1441 (D'LIFE 0 / 0 20 / 0 40). | `src/components/offers/BuyDirectBadges.tsx:18,22-25` |

**P2 remaining (8):** plate/card line-height system (`leading-normal` = 1.5 and `leading-none` vs CSS `normal`) inflates card/showcase plates (119.5 vs 110; 186 vs 183; mobile 88 vs 83) and tightens price rows (31 vs 45px); anchor-card image aspect 536/358 renders 286.8px vs D'LIFE fixed 280px (397.8 vs 390 card); H1 hairline spans container 1320px vs D'LIFE full-bleed 1440px; detail top spacing is 40px (desktop) / 35px (mobile) tighter than D'LIFE and lacks the 40px white band / grey header strip, and detail shows the eyebrow D'LIFE hides (plate 186 vs 153); Buy Direct badge tablet breakpoints (576–991) differ (3+1/lilac vs D'LIFE 2×2 ≤768 / 3+1 white >768); compare-table old-price strike is a 2px red diagonal at 12px text and wraps awkwardly + its “On mobile…” hint shows on desktop; optional add-ons are not indented 15px on mobile; minor card-shine gradient difference + banner source is a portrait site hero rather than a dedicated wide banner.

---

## 1. Live measurements at a glance

| Page | 1440 height | 390 height | Notes |
|---|---:|---:|---|
| D'LIFE `/offers/` | **8041px** | **4995px** (6156px with first panel expanded) | Reference long page |
| Gracewood `/offers` | **10408px** | **7288px** (8579px with Craft expanded) | Core parity blocks end 7425px; extras add ~2983px desktop |
| D'LIFE `/offers/essential/` | **2867px** | **2321px** | Single showpiece + footer (desktop 241→2102, footer 1025; mobile item 154, footer 1707) |
| Gracewood `/offers/signature` | **5073px** | **4469px** | Showpiece 201–2102px, then Make it yours / Terms / Enquiry / FAQ / Others |
| Gracewood `/offers/craft` | **4784px** | not separately re-run (same components) | 1440 verified |
| Gracewood `/offers/signature-luxe` | **5390px** | not separately re-run (same components) | 1440 verified |

### 1.1 D'LIFE authoritative behaviour (live 2026-12-19, CSS rev `da8ad17`)

- **Banner `#InnerBanner`**: image-only. 1440: `1440×502.5` (1920/670 ratio); 390: `390×678.8` (428/745 ratio). Empty caption. Header `position:absolute`, 101px desktop / 84px mobile, transparent over the banner, **not sticky** (scrolls away, `y=-600` at scroll 600).
- **H1**: 1440 `34px/38px` weight 400, `#000`, `padding: 0 32px`, `#fff` background, hairline `::before` `1px #ddd` spanning the **full viewport** (1440px), line-box height 38px. 390: `22px/28px` weight 700, `padding: 0 12px`, no hairline, `margin-bottom: 25px`.
- **Intro `.infoBox`**: desktop `display:none`; mobile 15px/22px `#4c4c4c` justified.
- **Anchor cards**: hidden ≤992; ≥992 3-up, gap 16px (outer padding 8px), card `429.3×390`; image box **fixed** 280px high (258/266/280/335/355 across breakpoints); plate bottom-centred `min-width:265px; min-height:110px; padding:18px 13px 10px; background:rgba(255,255,255,.65)`, flex centred; `.Sub` 26px/400, `.Main` 35px/900 `#b7000c`; bottom CBox `padding:25px 15px 35px`, price row: label 15px, old 22px, new 25px/600, unit 17px; tagline 14px uppercase; panel hint via `box-shadow:0 3px 25px rgba(0,0,0,.1)` strip 225px tall behind bottom panel; hover = diagonal white shine (`rgba(255,255,255,0) → rgba(255,255,255,.5)`), no zoom/lift.
- **Showpieces**: `margin-bottom:32px` between (28px mobile); `.ImgBox` heights **260 / 320 / 380 / `calc(100vh - 94px)`** (→806px at 1440×900). Plate: bottom-centre, `600px` wide ≥992 / `min-width:260px` mobile, `background:rgba(255,255,255,.65)`, `padding:18px 13px 10px`; `Sub 26px/400` (normal lh ≈30px), `Main 35px/900` (lh ≈41px), tagline 15px (hidden <992), price row hidden <992; mobile plate only Sub 17px + Main 23px → plate `260×83px`. **Plate has no background gradient, no border-radius.**
- **Cream panel `.CBox`**:
  - Desktop ≥992: padding `55px 32px 55px` (75/58 at ≥1200; 95/80/90 at ≥1441), `text-align:start`, bg `#f8f0e7` odd / `#f4f2ee` even.
  - Mobile <992: padding `22px 12px 26px`, `text-align:center`; collapsed `#f4f2ee` → expanded `#f8f0e7`; price row + 12/13px tagline + toggle shown here (hidden ≥992).
  - Inclusions `.cntSec`: `column-count:2` ≥992; **column gap normal (16px)**; room blocks `margin-bottom:35px`; mobile single column, `.cntdiv` margin `45px 0 20px` (0 desktop).
  - Room heading: 1440 **22px / line-height 33.6px (1.5 inherit) / 500 / #000 / mb 8px**; mobile 20px/24px / 500 / centered / mb 12px.
  - Lists: **no bullets** - `ul { margin:0; padding:0; list-style:none }` (computed `padding-left:0`, `list-style-type:none`), `li` 1440 **17px / line-height normal (20px) / 400 / #000**, `li:not(:last-of-type) { margin-bottom:8px }`; ≥1441 18px; mobile 16px centered (`lh ~19px`), no bullets.
  - Optional sub-list `.subCnt`: `margin-top:30px; padding-left:15px` **all widths**; `h5` 18px/24px 400 `#000` mb 10px; inner `li` 15px mobile / 16px ≥992, no bullets.
  - CTA row `.BtnGrp`: `padding-top:45 / 70 / 95 / 125px` at base/992/1200/1441; margin −6px mobile / −10px desktop; item padding 6px mobile / 10px desktop (full-width mobile). `.intBtn`: height 55px (58 ≥992), `width:fit-content` desktop / 100% mobile, `border:1px solid #814882`, white bg, `#000` text, 16px/400, padding `0 30px`, **radius 0**, label span `padding-right:20px`, icon 22px (play icon 15px). Min-widths desktop 306 / 292 / 320px. Hover: `::before` `#996c9a` sweeps `scaleX(0)→scaleX(1)` 0.6s (origin right→left), label + icon turn white (`filter:brightness(10)`).
  - Mobile disclosure `.ViewMore`: `min-width:142px; height:39px; background:#dfd4bd; border-radius:5px; font-size:15px; margin:20px auto 0`, label span pr 12px, chevron 12×7; JS toggles `.hide` on `.CBox` and `.extend` on the button, swaps text **View details ⇄ Close details** + chevron direction; per-package independent. Hover sweep + white text (inline CSS). Collapsed panel 150px total; expanded first panel 1311px.
- **Buy Direct `.companySpecSec`**: `margin-top:60/72/88/108px`; container 1320; HeadingSec padding `0` mobile / `0 20px` ≥992 / `0 40px` ≥1441, margin-bottom `40/50/60px`; H2 desktop 34/38 weight **400** `#4c4c4c` (span 500), mb 30; H2 mobile 22/28 weight **400** `#000` (span 500), mb 20; paragraph 16/26 (`15/22` mobile) `#4c4c4c` justified; badges flex wrap, 4-up at ≥992 (items padding `0 20px`, ≥1441 `0 24px`), tablet rules: 33.33% for 769–992, 50% for ≤768; circles 125 / 140(≥468) / 155(≥576) / 200(≥1441) / 230(≥1551); desktop white with `1px #e2e2e2`, title 20px/700 `#814882` + sub 16px `#4c4c4c`; ≤768 non-active circles `rgba(129,72,130,.2)`; hover purple with white text; first `.active` always solid `#814882`.
- **Detail template `/offers/<slug>/`**: body `#fff`; header absolute white 101 (desktop) / bg `#f8f8f8` 84px (mobile), scrolls away; `#pageWrapper` bg `#f8f8f8` with `margin-top:141px` desktop (= 101 header + **40px white band**), mobile wrapper starts at 84px. `#PackageOffers` padding `60px 0 85px` desktop / `35px 0 50px` mobile; `.offerPackageSec` margin-top `40px` / `35px` → image starts at **y=241px desktop**, **y=154px mobile**. Single package = same plate + cream panel + 3 buttons; **eyebrow `.Sub` is not shown on detail** (only item is `:last-of-type`, CSS hides Sub ≥992) → plate `600×153`; no H1/H2, no cards, no badges, no FAQ, no form. 1440 total 2867px; 390 collapsed total 2321px.

### 1.2 Gracewood measured state

**`/offers` 1440 matches D'LIFE on every structural anchor:**

| Element | D'LIFE 1440 | Gracewood 1440 |
|---|---|---|
| Banner | 0–502.5 | 0–502.5 ✓ (same ratio breakpoints `428/745`, `1920/670`) |
| H1 | y 562.5, 34/38/400, pad 0 32, `#ddd` hairline | y 563, identical sizes ✓ (line width 1320 vs 1440, P2) |
| Cards row | y 643 → 1049, 3 cards 429.3 wide | y 643 → 1057, card 429.3×397.8 ✓ (details below) |
| First showpiece | y 1080.5, image 1320×806 | y 1080.8, image 1320×806 ✓ |
| Second showpiece | y 2628.9 | y 2724.1 (+95px = panel contents) |
| Third showpiece | y 4365.5 | y 4657.2 (+292px = panel contents) |
| Plate x / width / bg / padding | x 420, 600, `rgba(255,255,255,.65)`, 18 13 10 | x 420, 600, `bg-white/65`, 18 13 10 ✓ (height 186 vs 183/153) |
| CBox padding / colours | 75/58; `#f8f0e7` / `#f4f2ee` / `#f8f0e7` | 75/58; `#f8f0e7` / `#f4f2ee` / `#f8f0e7` ✓ |
| CBox columns / gap | 2 / 16px effective | 2 / 16px ✓ |
| CTA row padding-top | 95px | 95px ✓ |
| CTA sizes | 306 / 292 / 320 × 58 | 306 / 324.2 / 320 × 58 (middle grows with longer label) |
| CTA hover | `#996c9a` sweep, label+icon white | identical ✓ (measured mid-sweep + end state) |
| Buy Direct start | last panel end + 88px | last panel end + 88px ✓ (6989.3) |
| Page end of core block | 7015.8 | 7425 (same 85px pb) ✓ |

**`/offers` 390**: banner 390×678.8 ✓; H1 22/28/700, 2 lines, pad 0 12 ✓; mobile intro 15/22 justified ✓ (shorter copy → 110px vs 220px); top cards hidden ✓; first showpiece y 939.4 (35px after intro ✓); image 350×260 ✓; plate 260×88 (D'LIFE 260×83, P2); collapsed CBox 151px `#f4f2ee` (D'LIFE 150px) ✓; toggle 142×39 `#dfd4bd` radius 5, 15px ✓; expanded panel `#f8f0e7`, centered single column, no bullets, buttons 326×55 ×3 at 12px spacing ✓; View details ⇄ Close details with aria-expanded ✓; expanded Craft panel 1442px (D'LIFE 1311px - larger because of data volume + line-height P1-1/P1-2).

**`/offers/signature` (detail)** - 1440:
- Header top: absolute, white, 101px ✓; scrolled: fixed white 60px (global header behaviour; D'LIFE scrolls away).
- Wrapper `main > div` bg `#f8f8f8` starts y=101 (D'LIFE 141, missing 40px white band); first section `pt-60`; showcase `mt-10` (40px) → image starts **y=201** (D'LIFE 241); 390: image y=119 (D'LIFE 154).
- Section bottom = CBox end + 85px ✓. Showcase: image 1320×806 ✓, plate 600×186 at x=420 bottom ✓, eyebrow shown (`MOST POPULAR`), CBox 1320×1095.1 `#f8f0e7`, padding 75/58 ✓, columns 2 ✓, 7 rooms, buttons 306 / 324.2 / 320 × 58 at y=1959.1: `/faq`, `/estimate?pkg=signature`, `#enquiry` ✓.
- Extras after showpiece: Make it yours (white 226px, H2 34/38/400, link + description/customisationNote) → Terms & notes + 1 gallery image (transparent on `#f8f8f8`, 317.5px) → `#enquiry` `#f8f8f8` 585px (H2 34px, LeadForm card 678×315) → FAQ (white 276px, 3 `<details>` all closed) → Other packages (`#f8f8f8` 599px, two 420×391.5 offer cards linking `/offers/craft` and `/offers/signature-luxe`) → footer 883px. All H2s 34px/400 `#4c4c4c`, Roboto - same calm vocabulary as D'LIFE. No sticky chips/aside remain anywhere (`sticky` count = 0).
- **`#enquiry` jump:** clicking “Contact Us for More Details” sets hash `#enquiry` and lands `eqTop = 206px` (146px gap below the 60px fixed header). Direct load `/offers/signature#enquiry` also eqTop 206. At 390: eqTop 206 under 70px fixed purple header (136px gap).
- 390: image 350×260, plate 260×88 (eyebrow shown), CBox collapsed 151px `#f4f2ee`; expand → `#f8f0e7`, label Close details, aria-expanded true, height 1968px; extras stack cleanly; width 390 = scrollWidth 390.

**`/offers/craft`** (1440): 4784px, H1 `CRAFT`, image `/api/media/file/package-craft.jpg`, CBox `#f8f0e7` h=805.3, buttons `/faq`, `/estimate?pkg=craft`, `#enquiry`; others = Signature, Signature Luxe. **`/offers/signature-luxe`** (1440): 5390px, H1 `SIGNATURE LUXE`, image `package-signature-luxe.jpg`, CBox `#f8f0e7` h=1438.1, buttons `/faq`, `/estimate?pkg=signature-luxe`, `#enquiry`; others = Craft, Signature.

---

## 2. Remaining discrepancies + fixes

### P0 - none

### P1

#### P1-1 - Cream inclusions list typography/indent differs from D'LIFE
- **D'LIFE (live, 1440):** `ul` `padding-left: 0`, `list-style: none`; `li` `17px / line-height normal (20px) / 400 / #000`, `margin-bottom: 8px`; `h3` `22px / 33.6px / 500 / mb 8px`; columns 594px each. Mobile: `li` 16px / normal (~19px), centered, no bullets; `h3` 20/24 centered.
- **Gracewood (live, 1440):** `ul` `padding-left: 20px`, `list-style: disc`; `li` `17px / 25.5px / 400`, `margin-bottom: 8px`; `h3` `22px / 26.4px / 500 / mb 8px`. Mobile: `li` `16px / 24px`, centered, no bullets. Result: every item row is ~5.5px taller (25.5 vs 20), text is indented 20px with bullets D'LIFE doesn't have, and the desktop room heading is 7.2px shorter. Visually the panel reads looser and heavier than D'LIFE (compare `/tmp/audit2/crop-dl-1440-craft.png` vs `/tmp/audit2/crop-gw-1440-craft.png`).
- **Cause:** `src/components/offers/InclusionsDisclosure.tsx:80` (`h3` has `leading-[1.2]`) and `:83` (`ul` has `leading-normal` = **1.5 in Tailwind**, `min-[992px]:list-disc min-[992px]:pl-5`).
- **Fix:**
  - `h3`: use `leading-[1.5]` at ≥992 (keep 1.2 mobile / 20px font 24px lh), or `min-[992px]:leading-[33.6px]`.
  - `ul`: remove `list-disc` / `pl-5`; use `list-none p-0` at all widths, `leading-[normal]` (or `leading-[1.2]`), keep `space-y-2` = 8px; mobile stay `text-[16px] leading-[1.2]` (19.2px).
  - Keep `text-start min-[992px]` and `break-inside-avoid` (safe improvement over D'LIFE).

#### P1-2 - Item text appends internal notation `· 1 No` / `· As per layout` to nearly every line
- **D'LIFE:** labels are plain sentences with quantity embedded only when meaningful: `Shoe rack unit with cabinets and shutters`, `Briano dining chair (3 Nos)`, `3 Seater dining bench – (1 No)`; brands/warranties inline (`Hettich (German Made – 15 years warranty) Accessories – 6 Nos*`).
- **Gracewood:** `itemLine()` does `parts = [name, qty, brand]` joined with ` · `, so every row becomes `Shoe rack unit with cabinets & shutters · 1 No`, `Overhead cabinets with soft-close shutters · As per layout`, `Hettich soft-close hardware & accessories · 6 Nos · 15-year manufacturer warranty*`. It adds noise, forces wraps (warranty line wraps mid-phrase in Signature/Luxe), and inflates panel heights (Craft panel 805 vs D'LIFE 710; Luxe 1438).
- **Fix:** in `InclusionsDisclosure.tsx:10-15`, drop `· 1 No` when qty ≤1 and omit `As per layout` (or render `(qty Nos)` only when >1, and render brand/warranty as quiet muted text/asterisk footnote). Best: clean the `qty` values in the Packages seed data (`src/scripts/seed-data.ts` / CMS) to natural labels, and suppress `qty === '1' || qty === '1 No' || /layout/i.test(qty)` in `itemLine()` as a safety net. Also reposition brand to parenthetical `(Brand)`.

#### P1-3 - Anchor landings double-offset (listing cards + detail `#enquiry`)
- **Measured:** click top card `#craft` at 1440 → `location.hash="#craft"`, `scrollY=911`, target top **170px** from viewport top while fixed header is 60px high → **110px of empty gap plus the bottom of the previous cards row** visible above the package (screenshot `/tmp/audit2/v2offers-anchor-landing-1440.png`). Detail CTA / deep link `#enquiry` → **eqTop=206px** (desktop 60px header → 146px gap; mobile 70px purple fixed header → 136px gap, screenshot `v2offers-detail-390-enquiry-landing.png`). D'LIFE anchors land target top at 0 (header is not sticky there).
- **Cause:** `html { scroll-padding-top: 110px }` (`src/app/(frontend)/globals.css:92`) **adds to** `scroll-mt` on the target: `PackageShowcase.tsx:28` (`scroll-mt-[70px] min-[1024px]:scroll-mt-[60px]`, plus `min-[992px]:mt-10` on detail) and `offers/[slug]/page.tsx:145` (`scroll-mt-24` = 96px). Both apply: 110 + 60 = 170; 110 + 96 = 206.
- **Fix:**
  - Remove `scroll-mt-*` from `PackageShowcase.tsx:28` and `offers/[slug]/page.tsx:145`.
  - For these routes set the scroll offset to the sticky header height only: add a page-level override in `globals.css` (e.g. `html:has(#offers), html:has(#enquiry) { scroll-padding-top: 60px; }` plus `@media (max-width: 1023px) { scroll-padding-top: 70px; }` if the scrolled mobile header is kept), or scope via a class on `<main>`/`useEffect` setting `document.documentElement.style.scrollPaddingTop`. Desired landing: package image top / `#enquiry` section top at 60px desktop (flush under fixed header) and ~70px mobile (or 0 if mobile header remains off-screen when scrolled).
  - Verify smooth scroll from the top cards (header switches to fixed at scrollY≥400) and direct load with `#enquiry`/`#signature`.

#### P1-4 - Buy Direct mobile: wrong heading weight + extra side padding
- **D'LIFE (measured 390):** H2 wrapper `x=20 w=350` (no extra side padding), `22px / 28px / weight 400 / #000`, second line span 500; paragraph `x=20 w=350`, 15/22 justified. 1440: wrapper `x=80 w=1280` (HeadingSec `padding: 0 20px`), ≥1441 `padding: 0 40px`; block mb 40/50/60.
- **Gracewood (measured 390):** wrapper `x=40 w=310` and paragraph `x=40 w=310` because `px-5` is applied at all widths; H2 `22px / 28px / weight 700` (`font-bold`) with `<span>` also 700. Screenshot: `/tmp/audit2/crop-gw-390-buy.png` vs D'LIFE revealed mobile. Desktop 1440 matches (`x=80 w=1280`, H2 34/38/400) ✓.
- **Fix (`BuyDirectBadges.tsx:18-26`):**
  - Wrapper: `px-0 min-[992px]:px-5 min-[1441px]:px-10` (and keep `mb-10 md:mb-[50px] min-[1441px]:mb-[60px]`).
  - Mobile H2: `font-normal`, and wrap second line in `<span className="font-medium">` to match D'LIFE's 400 + 500.

### P2

#### P2-1 - Tailwind `leading-normal` (1.5) / `leading-none` misuse distorts plates, card panels and price rows
- `leading-normal` in Tailwind is **1.5**, whereas D'LIFE uses CSS `line-height: normal` (~1.15–1.2). Measured impact:
  - Card plate: D'LIFE `265×110` (min-height governs; text lh 30+41 = 71 + 28 padding = 99 < 110). Gracewood eyebrow (26px × 1.5 = 39) + main (35px × 1.5 = 52.5) + 28 = **119.5** → card height 397.8 vs 390. Files: `OfferAnchorCard.tsx:32,36,43` (`leading-normal` on eyebrow/main/tagline; tagline 14px lh 21 vs D'LIFE ~16).
  - Showcase plate: Gracewood 186px vs D'LIFE 183px with eyebrow / 153px without: `PlateSub 39px` vs D'LIFE 30, `PlateMain 52.5px` vs 41, tagline 26.5 vs 26, price row **31px vs 45px** (`PriceTag.tsx:55-64` uses `leading-none` on the row and all spans; D'LIFE prices keep normal line-height + `4px 0` vertical padding on plate children → 20/33/37px row children). Mobile plate **88px vs 83px** (sub 25.5 vs 20, main 34.5 vs 27).
  - Mobile collapsed panel 151px vs 150 (tagline `leading-normal` 18px vs D'LIFE ~14px; `InclusionsDisclosure.tsx:49`).
- **Fix:** replace `leading-normal` with `leading-[normal]` (arbitrary value = CSS normal) in `OfferAnchorCard.tsx:32,36,43`, `PackageShowcase.tsx:42,46,51`, `InclusionsDisclosure.tsx:49`; in `PriceTag.tsx` use `leading-[normal]` on label/old/new/unit and drop `leading-none` on the outer row, add `py-1` (4px) where D'LIFE's `.TitleBox > *` adds it; re-check plate heights.

#### P2-2 - Anchor-card image ratio vs D'LIFE fixed heights
- `OfferAnchorCard.tsx:23` uses `aspect-[536/358]` → 429.3 wide = **286.8px** high; D'LIFE `.PackgBox .ImgBox` fixed **280px** ≥992 (258 base, 266 ≥576, 280 ≥992, 335 ≥1441, 355 ≥1600). Card total 397.8 vs 390.
- **Fix:** replace aspect class with D'LIFE height ladder: `h-[258px] min-[576px]:h-[266px] min-[992px]:h-[280px] min-[1441px]:h-[335px]` (showcase uses its own ladder in `PackageShowcase.tsx:34` already matching 260/320/380/calc(100vh−94px) ✓).

#### P2-3 - H1 hairline not full-bleed
- D'LIFE `.linez::before` spans the full 1440 viewport; Gracewood `.dl-line-heading::before` sits inside `.container-page` → 1320px (x=60..1380).
- **Fix:** `src/app/(frontend)/globals.css:551` `.dl-line-heading::before { left: calc(50% - 50vw); right: calc(50% - 50vw); }` (like `.dl-heading::before`), or move the heading outside the container. (Also `html` has `overflow-x: clip`, safe.)

#### P2-4 - Detail page spacing, header strip and eyebrow vs D'LIFE detail
- **Top spacing:** D'LIFE wrapper `#f8f8f8` starts at 141px desktop (101 header + **40px white band**), image at **241px**; mobile image at **154px** (84 + 35 + 35). Gracewood: wrapper starts at 101px, image at **201px** desktop; mobile image at **119px**. Missing 40px desktop white band and 35px mobile offerPackageSec top margin, plus 40px desktop inner margin (currently `min-[992px]:mt-10` on the detail `PackageShowcase` only).
  - **Fix:** in `offers/[slug]/page.tsx:69,73`: `<div className="bg-[#f8f8f8] min-[992px]:mt-10">` and `PackageShowcase className="mt-[35px] min-[992px]:mt-10"`; or adjust section padding. Result: wrapper 141, image 241 (40+60+40); mobile 84+35+35 = 154.
- **Header strip / sticky:** at top, Gracewood header is white on `<div className="#f8f8f8">` (D'LIFE mobile header bg is `#f8f8f8` so it blends); on scroll Gracewood becomes fixed white 60px desktop / **purple 70px mobile** (D'LIFE header scrolls away). This is the global header pattern (not offers-specific); if keeping it, account for 60/70px in P1-3 and optionally set detail header bg to `#f8f8f8` on mobile so the 84px strip blends.
- **Detail eyebrow:** D'LIFE hides `.Sub` on its single-item detail (plate 600×153, no eyebrow). Gracewood shows eyebrow on detail (`PackageShowcase.tsx:40-44`) → plate 186px. Either hide eyebrow when `mode === 'detail'` (pass a prop / `{mode !== 'detail' && pkg.eyebrow ? …}`) for exact parity, or keep as a deliberate on-brand choice; note that combined with P2-1 it makes the detail plate noticeably taller than D'LIFE's.

#### P2-5 - Buy Direct badge breakpoints at tablet
- Gracewood `BuyDirectBadges.tsx:38-49`: items `w-1/2` <576 then `w-1/3` 576–991, `w-auto` ≥992; non-active circle lilac `rgba(129,72,130,.2)` until 992, white ≥992.
- D'LIFE: items **50% until 768**, **33.33% for 769–992**, auto ≥993; non-active circle lilac **≤768**, white **≥769**. So at 576–768 Gracewood shows a 3+1 arrangement with lilac circles where D'LIFE shows 2×2; at 769–991 Gracewood shows 2×2 lilac vs D'LIFE 3+1 white (verified at 576/768/900: Gracewood 3+1 at 576 & 768 with lilac, 2×2 at 900).
- **Fix:** item classes `w-1/2 min-[769px]:w-1/3 min-[992px]:w-auto`, and circle non-active `bg-[rgba(129,72,130,0.2)] min-[769px]:bg-white` (keep `min-[769px]:hover:bg-[#814882]`).

#### P2-6 - Compare table old-price strike + desktop hint
- The 2px rotated red slash (`priceStrikeClass`) was sized for 26px old prices; in `offers/page.tsx:168` it's applied to `text-xs` (12px) full INR (e.g. `₹7,85,000`) → the 2px slash is 1/6 of the glyph height and visually dominates/extends past digits at both 1440 and 390 (crops `/tmp/audit2/crop-gw-1440-compare.png`, `/tmp/audit2/crop-gw-390-compare.png`).
- **Fix:** for the compare table use `line-through decoration-[#d80f0f] decoration-[1.5px]` or a dedicated 1px diagonal variant at 14px; and hide the note `On mobile, swipe the table sideways…` on `md+` (`md:hidden`) since it's desktop-visible today.
- Otherwise the extras are **visually consistent with D'LIFE's vocabulary**: compare/FAQ/made-to-fit H2s are 34px/38px weight 400 `#4c4c4c`/`#000`, Roboto, plain sentence case; sections alternate `#fff`/`#f8f8f8`; table header `#f4f2ee`, 12px uppercase; FAQ cards square bordered, 15px answers; made-to-fit 3 cards square bordered; the CtaBand is a Gracewood brand block (purple bg, brass eyebrow, uppercase 36.8px display, yellow submit) - intentionally outside D'LIFE's calm vocabulary but consistent with the rest of Gracewood; no change required unless strict D'LIFE quietness is wanted.

#### P2-7 - Optional add-ons mobile indent + DOM nesting
- Desktop matches D'LIFE: `Optional add-ons` h5 18/24 400, nested li 15/16px, 15px left offset (measured nested ul x=153 vs room x=118) ✓.
- Mobile: Gracewood `Optional add-ons` block starts at x=32 (same as room text, 0 indent) because the `pl-[15px]` is only `min-[992px]:pl-[15px]` (`InclusionsDisclosure.tsx:91`); D'LIFE `.subCnt` has `padding-left:15px` at all widths. Also the block is an `<li>` inside the main `<ul>` rather than a sibling `.subCnt` div, so it inherits list-item behaviour/margins.
- **Fix:** render the optional block as a sibling `<div className="mt-[30px] pl-[15px] break-inside-avoid">` after the main list inside the room block (matches D'LIFE `.subCnt`), or at minimum add base `pl-[15px]`.

#### P2-8 - Minor cosmetic/reference deltas
- Card shine gradient: Gracewood `0 → rgba(255,255,255,.8) 50% → 0` (`globals.css:412`), D'LIFE `rgba(255,255,255,0) → rgba(255,255,255,.5)`; same 0.95s skew/sweep. Low priority.
- Banner image: Gracewood uses `site.heroImage` (`hero-home-2.jpg`, portrait 1050×1200) cropped into the landscape/portrait banner; D'LIFE uses dedicated `offers-banner.jpg` (1920×670) + `offers-mobile-banner.jpg` (428×745). Layout/aspect ratios match exactly; consider seeding a dedicated offers banner for sharpness/composition.
- CTA middle button label length (“Customise & See Live Estimate”, 324.2px vs D'LIFE's 292px video button) is content-driven; row wraps 2+1 at 1200–~1226px vs D'LIFE 1200–~1213px. Negligible.
- Detail other-package cards inherit P2-1/P2-2 (420px wide → image aspect 280.4 vs D'LIFE fixed 280 - effectively fine).
- `videoUrl` is null for all packages → “View Package Video” is replaced by “Customise & See Live Estimate” (`OfferCtaRow.tsx:42-52`); if videos are later seeded, raw `<a target=_blank>` is used instead of D'LIFE's lightbox - acceptable fallback, note for future.
- Global FixedRail on mobile has vertical tab + glass pill (D'LIFE `/offers/` mobile only shows the purple Free Estimate tab); site-wide pattern, leaving as-is.

---

## 3. Package showpieces - content/placement summary at 1440

| | Craft | Signature | Signature Luxe |
|---|---:|---:|---:|
| Image | 1320×806 y=1080.8 | 1320×806 y=2724.1 | 1320×806 y=4657.2 |
| Plate | 600×186 x=420, bottom 0, 65% white | same | same |
| CBox | 1320×805.3 `#f8f0e7` | 1320×1095.1 `#f4f2ee` | 1320×1438.1 `#f8f0e7` |
| Rooms / columns | 5 rooms / 2 cols | 7 rooms / 2 cols | 7 rooms / 2 cols |
| Optional add-ons | 3 (Pooja unit +₹22,000; Loft +₹15,000; Chimney & hob +₹38,000) in 3 rooms | 3 (Round mirror & ledge +₹9,000; Lined curtains +₹26,000; Accent panelling +₹34,000) | none in data |
| CTA links | `/faq` · `/estimate?pkg=craft` · `/contact?package=craft#enquiry` | `/faq` · `/estimate?pkg=signature` · `/contact?package=signature#enquiry` | `/faq` · `/estimate?pkg=signature-luxe` · `/contact?package=signature-luxe#enquiry` |
| Detail CTA third | `#enquiry` | `#enquiry` | `#enquiry` |

- Detail pages use the same component consistently (Craft detail CBox 805.3 matches listing Craft panel height; Signature/Luxe detail panels equal listing panels exactly: 1095.1 / 1438.1). That verifies the shared-component goal.
- `OfferAnchorCard` eyebrow width: longer copy (“Everything you need”, “The complete home”) grows the plate to ~309px wide vs D'LIFE's 265px (D'LIFE's content is shorter; `width:fit-content; min-width:265` behaves the same). Not a bug; P1-1/P2-1 fixes will bring height back to 110.

---

## 4. Interactions verified live

| Behaviour | Gracewood | Verdict |
|---|---|---|
| Top anchor card click → smooth scroll + hash | works, hash `#craft`, but lands at targetTop 170 (P1-3) | ⚠ offset |
| Detail CTA → `#enquiry` | works, hash `#enquiry`, eqTop 206 (P1-3) | ⚠ offset |
| CTA hover sweep (desktop + mobile expanded) | `::before` `#996c9a` `scaleX(0→1)` mid 0.77 → 1; label + Lucide icon white; 0.6s ease | ✓ |
| View details toggle | 142×39 (143.9 on Close details), `#dfd4bd`, radius 5, 15px; label swaps + chevron rotates; `aria-expanded`/`aria-controls`; independent per package | ✓ |
| Mobile panel bg | collapsed `#f4f2ee` → expanded `#f8f0e7`; padding 22/12/26; centered; no bullets | ✓ |
| Mobile expanded CTA | 3 × 326×55 at x=32, 12px gaps, square, purple border, white bg | ✓ |
| Anchor card hover | shine sweep `opacity .7`, skew −25°, no zoom (`imgTransform:none`, `cardTransform:none`) | ✓ (minor gradient P2-8) |
| Badge hover | non-active circle fills `#814882`, title 20/700 + sub 16px turn `#fff`; active stays purple | ✓ |
| Sticky header | top: absolute transparent over banner (white text) / white on detail; scroll ≥400: fixed 60px white desktop, 70px purple mobile; D'LIFE header scrolls away (global pattern) | noted P2-4 / P1-3 offsets |
| Sticky chips/aside | removed (0 `sticky` elements on listing & detail) | ✓ |
| Mobile header overlap | mobile fixed header 70px + `#enquiry` landing gap 136px (same P1-3) | ⚠ |
| Console/network | 0 console errors, 0 failed requests on all audited routes | ✓ |
| Overflow | `scrollWidth == clientWidth` at 360, 390, 1440 (listing + detail); table scrolls inside its own wrapper | ✓ |
| A11y basics | no duplicate IDs (listing & detail), all `main img` have alt, H1 count 1 on listing and each detail, detail H1 = package name, buttons are real `<button>` with aria-expanded | ✓ |
| Package detail routes | `/offers/signature`, `/offers/craft`, `/offers/signature-luxe` all 200; “Others” excludes current package; links valid | ✓ |

---

## 5. Fix order (suggested)

1. **P1-3** anchor offsets (one CSS/JS tweak fixes both listing cards and detail `#enquiry`; large UX win).
2. **P1-1 + P1-2** room list typography + item label cleanup (core showpiece look on all 3 packages and both templates).
3. **P1-4** Buy Direct mobile weight + padding.
4. **P2-1 + P2-2 + P2-7** plate/card line-height system, fixed ImgBox ladder, optional add-on sibling div with 15px pad.
5. **P2-4** detail spacing/white band/eyebrow; **P2-3** full-bleed H1 line; **P2-5** badge breakpoints; **P2-6** compare table strike/hint; P2-8 at will.

---

## 6. Corrections to `docs/parity/03-offers.md` (live D'LIFE contradicted two assumptions)

1. **“List `ul li`: default disc bullets desktop”** - false live. D'LIFE `/offers/` computes `ul { padding-left:0; list-style:none }`, `li { list-style-type:none; padding-left:0; x = h3 x }`; the revealed 1440 screenshot confirms bullets are not rendered. `InclusionsDisclosure.tsx` inherited that error (`list-disc pl-5`). Remove bullets/indent.
2. **“Buy Direct mobile H2: 22px/28px, weight 700”** - live computed style is **weight 400** (span/line 2 is 500); Gracewood's `font-bold` also inherited that error.
3. **“li line-height 20px (1.18–1.5 normal since body 1.5)”** - live computed is `normal` (20px at 17px, ~19px at 16px); it is not 1.5. Tailwind `leading-normal` (1.5) is the source of the list/plate height drift.
4. Everything else in 03 that was re-checked still holds (banner ratios, anchor cards, plate/CBox geometry, price split/two decimals - Gracewood now outputs 2 decimals in `PriceTag`. ✓ - CTA min widths/sweep, mobile disclosure sizes, Buy Direct desktop, D'LIFE detail being a single showpiece).
