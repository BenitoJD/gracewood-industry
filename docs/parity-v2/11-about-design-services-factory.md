# 11 · About, Design & Build, Services, Service detail, Factory parity audit v2 - D'LIFE Interiors vs Gracewood Industry

**Date:** 2026-12-19 · **Scope:** D'LIFE `https://dlifeinteriors.com/company/`, `/design-and-build/`, `/custom-made/` vs Gracewood `http://localhost:3000/about`, `/design-and-build`, `/services`, `/services/cnc-cutting`, `/factory` at **1440×900** and **390×844**.
**Mode:** analysis only (no source files edited). Report written to `docs/parity-v2/11-about-design-services-factory.md`.
**Method:** fresh live Playwright loads with slow scroll warm-up; full-page screenshots, DOM geometry + computed styles for every block; live interaction tests (auto-advance, click, hover, arrows, modals, Read more). D'LIFE JS is NitroPack-delayed, so every D'LIFE measurement was taken twice: once on a cold/untouched load and once after a pointer/wheel/tap interaction booted Splide/Owl. Evidence: `/tmp/audit2/company/` - `{dlife,ours}-{page}-{1440,390}-full.png` (16 full-page PNGs), `{dlife,ours}-{page}-{W}.json`, `detail-*.json`, `detail-*.mjs`, `interact-*.json`, `crops/*.png`, `probe-*.json`. Measurements were captured during concurrent fixes by other agents; line numbers in shared files may drift.

---

## 0. Executive summary

### 0.1 Live truth vs assumptions (independently verified)

1. **D'LIFE `/company/` 5-circle slider and `/design-and-build/` 5-step strip are BOTH live and working - but only after first pointer interaction.** On a cold load with no wheel/tap, NitroPack/Zaraz has not booted Splide or Owl:
   - Company `#ImplementationSec` collapses to **915px** (1440) / **814px** (390) instead of **1059px** / **964px**; `.ThumbSplide`/`.MainSplide` have no `is-initialized`, no active circle, no click/autoplay, content card is **108px** / **95px** tall with no visible active slide.
   - Design `.CompletionSteps` is **`display:none`, height 0** (`owl-carousel` only, no `owl-loaded`); `#DesignSec` is 500px/491px instead of **669px** / **644px**.
   - After a wheel/tap, both initialise: slider auto-advances 2500ms, click works, no arrows/dots; design steps auto-advance cumulatively every ~3s. Do **not** copy the lazy-boot collapse; our instant-init version is correct. (v1 audit happened to observe the cold state; live behaviour after first interaction matches v1's intended CSS spec.)
2. **D'LIFE design rows DO have CTAs**, but they use `class="MainBtn hoveranim"` (not `.btn`), which is why a `.btn` selector misses them. All four labels match ours exactly: *Meet Our Interior Designer*, *Get Customized Home Interiors*, *Plan an Interior Project*, *Deal Directly with the Company*.
3. **D'LIFE design steps progress cumulatively, not one-at-a-time.** Live classes over 15s: `11000 → 11100 → 11110 → 11111 → reset 10000…` (each passed step stays purple/filled, its connector stays drawn, its arrow turns purple; all five hold briefly then reset). Ours cycles a **single** active step (`10000 → 01000 → 00100 → 00010 → 00001 → reset`). Same mismatch in `DesignSteps` and `ProcessStrip`.
4. **D'LIFE live company `#FactorySection .imgListing` is still empty (height 0).** Intended CSS defines the 2-col tall photo grid (652×560 cells at 1440, gap 16px). Our `/about` fills it (section 1482px vs D live 399px), which is the intended template - keep, do not revert to 399px. Note our `/about` and `/factory` use **different mobile ratios** (4:5 = 438px vs 4:3 = 262px) for the same grid.
5. **D'LIFE company slider's horizontal hairline is 1320px** (`.splide__track::before`, x60–1380), not full viewport; our hairline is `w-screen` 1440px. Active vertical connector in D turns `#814882`; active circle border stays `#e2e2e2`; ours stays grey connector and turns border purple.
6. **D'LIFE lazy-loaded JS is not the only live bug:** company `#InteriorSec .infoBx` is height 230px with `overflow:auto` over a 338px paragraph (inner scroll clips copy). Our full 156px paragraph is a deliberate improvement per v1 - do not copy the inner scroll.
7. **Modals match the D'LIFE `.jobPopup` shell closely.** Verified ours vs D: 450px wide at 1440 / 374px at 390, radius 10, no shadow, title 20/500 (19/500 at 390), body padding 25/40/40 desktop & 25/25/40 mobile, fields 50px/r5, purple submit 45px/r8 desktop & 38px/r5 mobile. ESC/backdrop close and scroll lock pass on all 5 pages. Differences: consent checkbox (intentional unified lead form), mobile field font 15px vs D 13px, placeholder “Project Location / City” vs “Project Location”, submit label “Submit Enquiry” vs “Submit”, autofocus on Name (ours).
8. **Factory “Read more” works** (4-line clamp 104px → expanded 234px; section 1660 → 1790px; label & `aria-expanded` toggle). D's factory/company template has **no** Read more/clamp there and no 2×2 stats grid; this is a Gracewood adaptation, not D parity.
9. **Hover/pointer parity:** button sweep matches exactly (`#996c9a`, `scaleX(0→1)`, 0.6s); mosaic hover matches (image `scale(1.1)` + `opacity .2`, title `#814882`, white tile bg); slider/card hover-pause works in ours (D design steps pause, D company Splide did not pause in our sample test). No arrows/dots exist on either site for the slider or steps.

### 0.2 Section height matrix (live, px)

**`/about` vs D'LIFE `/company/`** (D values = post-boot live)

| Section | D 1440 | Ours 1440 | Δ | D 390 | Ours 390 | Δ / note |
|---|---:|---:|---:|---:|---:|---|
| Banner | 537 | 537 | 0 ✓ | 678 | 680 | +2 ratio |
| HeadingSection | 379 | 373 | −6 | 507 | 445 | −62 (copy/h1 wrap; see §2.1) |
| InteriorSec | 503 | 503 | 0 ✓ | 954 | 730 | −224 (copy length; lh26 vs22 bug) |
| ImplementationSec | 1059 | 953 | −106 | 964 | 841 | −123 (card/para copy + mb/lh detail) |
| FactorySection | 399* | 1482 | - | 410* | 2118 | *D live grid empty bug; ours populated intended grid |
| FactoryDiscount | 789 | 803 | +14 | 916 | 1238 | +322 custom chart copy on mobile |
| BranchLocation | 542 | 542 | 0 ✓ | 707 | 691 | −16 (copy + 8/8 gaps) |
| customerSupport | 422 | 396 | −26 | 545 | 479 | −66 (copy lines 3 vs 4 / 11 vs 14) |
| Total (excl. footer) | 4630 | 5588 | - | 5679 | 7221 | - |

**`/design-and-build` vs D'LIFE `/design-and-build/`**

| Section | D 1440 | Ours 1440 | Δ | D 390 | Ours 390 | Δ |
|---|---:|---:|---:|---:|---:|---|
| Banner | 503 | 503 | 0 ✓ | 679 | 679 | 0 ✓ |
| DesignSec (intro + steps) | 669 | 669 | 0 ✓ | 644 | 696 | **+52** |
| Rows (4) | 576 / 406 / 438 / 374 = 1792 | 374 / 374 / 374 / 391 = 1513 | content-driven; min 374 ✓ | 829 / 610 / 611 / 583 = 2634 | 581 / 581 / 607 / 664 = 2433 | images/copy |

**`/services` vs D'LIFE `/custom-made/`**

| Section | D 1440 | Ours 1440 | Δ | D 390 | Ours 390 | Δ |
|---|---:|---:|---:|---:|---:|---|
| Banner | 503 | 503 | 0 ✓ | 679 | 679 | 0 ✓ |
| Intro + mosaic | 1284 (mosaic 860) | 1262 (mosaic 860) | −22 (copy) | 957 (mosaic 438) | 953 (mosaic 446) | **+8 mosaic** |
| HomeInteriorSec / ValueRows | 798 + 631 = 1428 | 914 + 631 = 1545 | +117 row1 | 1203 + 770 = 1973 | 1066 + 801 = 1867 | copy-driven |

**`/services/cnc-cutting` (no direct D page - compared to D primitives)**

| Block | Ours 1440 | Ours 390 | D comparison |
|---|---:|---:|---|
| Banner | 503 | 679 | matches D banner ✓ |
| Intro | 265 | 201 | D `/custom-made/` intro heading block uses pb 90 vs ours 70 |
| Row A (sand) | 798 | 766 | desktop height exact (image 604×613 + 95/90) ✓; mobile img 246 vs D 267 + CTA left |
| Row B (white) | 631 | 692 | desktop 631 exact ✓; paragraph type mismatch; mobile img 246 vs D 260 |
| ProcessStrip | 408 (strip 160) | 660 (grid 484) | D design steps strip 169; mobile D strip **153** vs ours **484** |
| More services mosaic | 1078 (mosaic 860) | 584 (mosaic 446) | mosaic desktop geometry exact; title lh bug |

**`/factory` (compared to D factory/design/custom primitives)**

| Block | Ours 1440 | Ours 390 | D comparison |
|---|---:|---:|---|
| Banner | 503 | 679 | ✓ |
| Overview + stats + grid | 1660 | 1781 | D `#FactorySection` live 399/410 (empty grid); desktop split/33px heading vs D centred 37px; grid 652×560 ✓; mobile grid 262px cells |
| Machine rows (4) | 386 / 450 / 418 / 450 = 1704 | 659 × 4 = 2636 | D design rows 576/406/438/374 desktop, 829/610/611/583 mobile; same EditorialRow gaps |
| Quality (ValueRow) | 798 | 920 | D row0 798 desktop ✓; same ValueRow gaps |
| ProcessStrip | 428 (strip 160) | 665 (grid 484) | D strip 169 / mobile 153 |
| Visit split | 540 | 619 | D Branch 542/707; cols 648 vs 652, CTA left on mobile |

### 0.3 Priority overview

- **P0:** ProcessStrip mobile 2-col stacked grid vs D 3-up single-row rail + hidden mobile connectors; DesignSteps desktop constrained to 1170px vs D 1320 (mobile 133px items vs 116.7); ValueRow template mismatches (row0 copy width 590 vs 660; row2 paragraph 18/28 `#4c4c4c` vs 16/26 `#000`; mobile paragraph 15/25 vs 15/22 `#000`; h2 mobile lh 33.6 vs 28.8; mobile image 246 vs 267/260; ul mb32 vs 36); mobile CTA left-aligned in ValueRow + factory Visit (`.dl-btn-main` inline-flex margin-auto no-op).
- **P1:** Steps progress is single-active vs D cumulative (both components); company slider mobile auto-advance leaves active circle off-screen (D Splide shifts track); MosaicTiles title line-height 1.6× (92.8px at 58px) instead of D normal 68px due `twMerge` dropping `leading-[1.05]`; EditorialRow h3 line-height 40.8 vs 33.6 (28 vs 24 mobile) + mobile image fixed 244 vs D natural 231/204/205/203; factory overview desktop heading 33px left-col vs D 37px centred + Read more/stats structural deviation; company slider visual details (hairline width, active connector/border, arrow glyph, closing paragraph margins).
- **P2:** Button line-height 1.2 vs D 1.5; banner title `pb-0.5` +2px / y −3px; about kicker lh, mobile H1 wrap, Branch mobile heading alignment/gap, FactoryDiscount mobile density; mosaic mobile tile 146 vs 142 + services H1 wrap + ALL SERVICES sizing; modal mobile field font 15 vs 13/placeholder/submit label; about-vs-factory photo-grid mobile ratio inconsistency; poster padding 56/60 vs 60/65.

---

## 1. Shared component discrepancies (measured + fixes)

### P0-1 · `ProcessStrip` (used on `/services/[slug]` + `/factory`) does not match D'LIFE `CompletionSteps`
**Files:** `src/components/services/ProcessStrip.tsx`; consumers `src/app/(frontend)/services/[slug]/page.tsx` (lines ~176–188), `src/app/(frontend)/factory/page.tsx` (lines ~280–291).

| Aspect | D'LIFE `.CompletionSteps` live | Ours `ProcessStrip` live |
|---|---|---|
| 1440 layout | x60, w1320, 5 cols × 264px; strip height 169 | x60, w1320, 5 cols × 264px; strip height 160 |
| Label gap | Txt y1038 − Round bottom 1013 = **25px** | `mt-4` = **16px** (`ProcessStrip.tsx:104`) |
| Connector arrow | 18px CSS square rotated 45° → **25×25px** bounding; right/top border; purple when filled | **7px** CSS (`size-[7px]`, line 85) → **10×10px** bounding |
| Active circle border | stays `#707070` | changes to `#814882`; adds `shadow 0 0 0 7px #fff` |
| 390 layout | **single row, 3-up Owl**: container x20 w350, items 116.7px, 5 items, 84px circles at x37/153/269, total strip height **153**; progress lines 28px + 14×14 arrow visible between visible steps | **2-col grid, 3 rows** (`grid-cols-2`, line 55): items 167px, rows y2470/2642/2814, last item spans 2 cols; 84px circles; height **484**; connectors hidden below 992 (`hidden min-[992px]:block`) |
| Mobile labels | 12/18, centred, width 116 (wraps 3–4 lines) | 13/20 (`text-[13px]`), width 167 / last 350 |
| Active behaviour | cumulative `11111` then reset; pause on hover | single active cycles every 3s; pause on hover (verified) |

**Impact:** `/services/cnc-cutting` process section 660px at 390 instead of D-equivalent 153px strip (3× taller); `/factory` process section 665px. Desktop labels sit 9px closer and arrowheads are 2.5× too small.
**Fix:** unify `ProcessStrip` with `DesignSteps` (one D'LIFE-style step-strip component). At ≥992 use 25px label margin-top, 18px CSS arrow, keep `#707070` circle border; below 992 render a single-row snap rail inside the container (350px content width at 390, ~116.7px per item / 3 visible, show 28px connector + arrow for visible pairs), not a 2-col grid.

### P0-2 · `DesignSteps` geometry on `/design-and-build`
**Files:** `src/components/dl/DesignSteps.tsx`; wrapper in `src/app/(frontend)/design-and-build/page.tsx:186–207`.

- **1440:** Our `<DesignSteps />` sits inside `<div className="min-[1200px]:px-[75px] min-[1441px]:px-[125px]">` (line 186, shared with the intro text), so the strip is **1170px wide at x135** vs D **1320px at x60**. Consequences measured: columns 234px vs 264px; circle centers 252/486/720/954/1188 vs D 193/456/719/982/1245 (pitch 234 vs 263); connector 122px vs 188px; labels wrap in narrower boxes. Headline/intro text staying in the 1170px padded box is correct - only the step strip must escape it (move `<DesignSteps />` outside the padded wrapper or `-mx-[75px] min-[1441px]:-mx-[125px]`).
- **390:** Wrapper `-mx-5 min-[768px]:mx-0` (design page line ~205) makes the rail full-bleed 390px with `w-[34%]` items = **133px** at x0/141/281/422/562; circles x24/165/305/446/587 → **2.5 visible, third circle ends at 389px (0 gutter, clipped)**. D mobile: container 350px (x20), items **116.7px** (5×, 3 visible), circles x37/153/269/385/501 (84px; third ends 353 inside 350). Fix: remove negative margin, width 350 / items `calc(100%/3)` (or 1/3 of container), circle centres at 78/195/311.
- **Arrows/connectors:** desktop arrow is `size-[13px]` (`DesignSteps.tsx:68`) → 18.4px bounding vs D 18px CSS → 25px bounding; change base/1200–1440 to 18px (22px at 768–991 if tablet handled, 28px at 992–1199 per D CSS; ≥1441 keep 28? check D CSS). Connector/arrow spans are `hidden min-[992px]:block` (line 53) and `ol` has no mobile line; D shows `.Progrs` line (28px) + 14px arrow between the 3 visible mobile circles. Enable connectors at base with mobile geometry (line starting at right edge of circle to next circle, arrow 10px CSS rotated).
- **Active circle border:** ours `border-[#814882]` (line 87) vs D border stays `#707070` when active; fix active class to keep `border-[#707070]`.
- **Labels gap:** ours 25px at 992–1440 matches D (both label y1038, height 44); icons 50×50 lucide vs D SVG line icons max-width 50px (50×48, 50×45, 50×48, 50×27, 50×50) - acceptable substitute, note icon art differs (D step icons are custom line drawings including truck/key).
- **Mobile `ol` `pb-2`:** adds 8px (wrap 161 vs D 153); remove pb-2 or account.
- **375/768 breakpoints:** code still has `w-[34%]` and `min-[576px]:w-[30%]`, `min-[768px]:w-[24%]`; D uses Owl 3-up below 992 with item width 116.7 at 390; align widths to 1/3 below 992 instead of the older w-30/24% ladder (verify 576–991 in follow-up).

### P1-1 · Step-strip active progression is single-active, D'LIFE is cumulative
**Files:** `src/components/dl/DesignSteps.tsx:17–31`, `src/components/services/ProcessStrip.tsx:39–49`.
- D live (1440, 3s cadence): `11000 → 11100 → 11110 → 11111` then reset `10000` (cycle ≈15s); circles stay `#814882`, label white, line stays filled, arrow border turns purple; hover pauses (verified - `10000` held for 3.6s under hover).
- Ours: `10000 → 01000 → 00100 → 00010 → 00001` every 3s; previous circle resets white, previous line resets to 0 width. Hover pause works in both components (re-verified with `elementFromPoint`, 3.4s hold stable).
- Click: ours buttons jump to the clicked step (good a11y); D steps are `<div>`s with no click handler (click does nothing). Keep our click as enhancement, but make it set progress to that index cumulatively resetting the sequence from there if desired.
- Also each step active hover fills circle purple in both (D `.Step:hover`), ours `group-hover/step` - matches.

### P0-3 · `ValueRow` template mismatches (`/services`, `/services/[slug]`, `/factory` quality row)
**File:** `src/components/services/ValueRow.tsx` (lines 48–107). Affects `services/page.tsx` ×2, `services/[slug]/page.tsx` ×2, `factory/page.tsx` quality ×1.

| Property | D'LIFE `#HomeInteriorSec` live | Ours live | Fix |
|---|---|---|---|
| Row-1 copy column (bullets row, image left) | `.ritSec` x720 w**660**, `pr:0`; `ul` w660 | wrapper pr70 → `ul` w**590** (`ValueRow.tsx:79`) | Apply `pr-[70px]` only on reversed/text-left row (`reverse`), not row 1 |
| Row-2 paragraph desktop ≥1200 | **16px/26px, colour `#000`**, justified, mb30 (h234 at 590w) | **18px/28px, `#4c4c4c`** (h252) | `min-[1200px]:text-base min-[1200px]:leading-[26px] min-[1200px]:text-black` (keep 15/22 mobile, 16/26 ≥576) |
| Row-2 paragraph mobile | **15px/22px `#000`** | 15px/**25px** `#4c4c4c` | leading 22 base, `text-black` |
| H2 mobile line-height | **28.8px** (1.2-ish; 22px) | **33.6px** | `leading-[28.8px] min-[992px]:leading-[33.6px]` |
| Row-1 `ul` bottom margin | 36px (desktop), 28px mobile | 32px, 28px | `min-[992px]:mb-9 min-[1441px]:mb-10` |
| Mobile image above text | D row0 **267px**, row1 **260px** (natural ratios) | fixed `aspect-[763/481]` = **246px** both | match natural ratio or per-row aspect (e.g. 390/267 & 390/260) |
| Mobile CTA alignment | centred (`margin:auto`; x96 row0, x107 row1) | **left aligned x20, `ml:0`** - `.dl-btn-main` is inline-flex inside block, `mx-auto` computes 0 | render button inside `flex justify-center min-[576px]:justify-start` wrapper or make it block/flex with `w-fit mx-auto` |
| Desktop row 1 height | 798 (image 604×613 + 95/90 pad) | 914 because bullets narrower + longer copy | geometry fixes above close ~70px; remainder copy |
| Row 2 height desktop | 631 | 631 ✓ | - |

**Other `mx-auto` CTA failures at 390** (same inline-flex-in-block root cause): `/factory` Visit `Book a Factory Visit` measured x20 `ml:0` (D Branch CTA centred, x107); `/factory` Quality `See Our Quality Process` x20. Audit also about page uses flex wrappers on its buttons (those are centred ✓).

### P0-4 / P1-2 · `EditorialRow` (`/design-and-build` rows + `/factory` machine rows)
**Files:** `src/components/services/EditorialRow.tsx:42–76`, `src/components/dl/DesignRows.tsx:38–74`.

- **H3 line-height:** ours 1440 `34px/40.8px` (box height 41) vs D `34px/33.6px` (height 34); mobile `22px/28px` vs D `22px/24px`. Fix desktop `leading-[33.6px]`, mobile `leading-[24px]` (`min-[1200px]:leading-[33.6px]`, base `leading-[24px]`).
- **Mobile row image:** ours fixed `aspect-[16/10]` = 390×**244** for all rows; D live mobile images follow each row's source ratio: row1 **231**, row2 **204**, row3 **205**, row4 **203** (390px wide). Consider per-row aspect classes (row1 `aspect-[390/231]`, rows 2–4 ~`aspect-[390/204]`) or let image height auto with explicit widths; keeps full-bleed.
- **Desktop row heights:** D content-driven 576/406/438/374; ours 374/374/374/391 (min-h 374 drives first three). Not a bug per se (shorter Gracewood bullets), but row 4 is 391 because 5 bullets; D has 3–5 longer bullets. If exact D cadence is desired, enrich row 1/3 copy or accept content-driven heights.
- **Buttons:** labels and styles match D row CTAs (purple 45/38, sweep hover exact); `.dl-btn-main` line-height 1.2 vs D 1.5 issue is global (P2). Mobile CTA centring works here because copy wrapper is `flex flex-col` (measured x108 etc centred ✓).
- Verified matches: bg alternation `#f8f8f8`/white desktop & mobile; 50/50 columns x60/720 w660; flush images, radius 0; h3 34px/400 desktop, 22/500 mobile; bullets 19/32 `#4c4c4c`, 6px `#814882` dot at top 14, pl20, gap 5, mobile 15/26 top10; text padding 38px 20px mobile; desktop text col x755/w625 (img-left) and x60/w615 (img-right); desktop row1 CTA `Meet Our Interior Designer` x755 y1445 196×45; all four modal titles = button labels.

### P1-3 · `MosaicTiles` title line-height silently dropped by `twMerge`
**File:** `src/components/services/MosaicTiles.tsx:17–18, 38, 139–143`.
- `TITLE_CLASS` contains `leading-[1.05]`, but `cn(TITLE_CLASS, item.titleClassName)` runs `twMerge`; the later `text-[...]` font-size utilities conflict with `leading-*`, so **`leading-[1.05]` is removed from the rendered class list**. Live computed line-height = **92.8px** at 58px desktop and **51.2px** at 32px mobile (1.6×). D `.Title` is `line-height: normal` → 68px at 58px desktop (box h68), single-line; multi-line "CNC CUTTING" / "ALL SERVICES" show huge gaps in ours.
- Fix: add line-height after the merged title classes (e.g. `cn(TITLE_CLASS, item.titleClassName, 'leading-[normal]')` - last class wins in twMerge - or inline `style={{ lineHeight: 'normal' }}`). Match D: normal (≈1.17), not 1.05.
- Mobile grid: D visible tile boxes **173×142** inside 177×146 wrappers (4px gutters, 438 total); ours tiles **173×146**, gap 4px (pitch 150, 446 total; +8). Set tile `h-[142px]` (or wrapper `h-[146px] p-[2px]`) to match; keep 576/768 heights if intended.
- Mobile long-word titles: ours step down to 27px for `FURNITURE`/`WARDROBES` (9 chars) to fit 173px; D only has ≤8-char titles at 32px - reasonable intentional adaptation, keep but note `ALL SERVICES` is 28px vs 32px & desktop 52px vs 58px (custom `titleClassName` in `services/[slug]/page.tsx`); with lh fix 58px “ALL SERVICES” fits 817px tile.
- Desktop pinwheel geometry is exact: tiles 60,841 817×280 / 60,1124 406×284 / 60,1412 406×284 / 470,1124 406×572 / 881,841 499×564 / 881,1408 499×288 (ours y off by −24 only because intro paragraph is 1 line shorter) - sizes/positions/gaps match D.
- Hover verified match: image `scale:1.1` (ours Tailwind v4 individual `scale` property; D transform matrix), wrapper `opacity:.2`, white bg, title `#814882`; 0.3–0.5s transition. D bg remains transparent white body; ours `a` bg turns white on hover due `bg-white` on link - visually identical.

### P2-1 · Global button typography
**File:** `src/app/(frontend)/globals.css` `.dl-btn-main` (≈line 728–750; line 745 `line-height: 1.2`).
- D `.btn` computed line-height **19.5px** desktop (13px × 1.5) / **18px** mobile (12 × 1.5); ours **15.6px** desktop / **14.4px** mobile. Height/padding/radius/bg/border/hover sweep all match. Fix `line-height: 1.5`.
- Hover sweep verified exact: `::before` bg `rgb(153,108,154)` (#996c9a), `scaleX(0) → scaleX(1)` over 0.6s, text stays white; ours transition property `transform 0.6s` vs D `transform 0.6s, -webkit-transform 0.6s`.

### P2-2 · Banner caption offset (shared `PageHero`)
**Files:** `src/components/layout/PageHero.tsx` (two-line title span), `src/app/(frontend)/design-and-build/page.tsx` title JSX, services/cnc/factory title JSX, globals `.dl-banner-title`.
- D 1440 title rect y**321** h**112** (52/56 × 2); ours y**318** h**114**. Difference is the `pb-0.5` (2px padding-bottom) on the underlined `<span>`: it grows the inline box by 2px and the bottom-anchored caption sits 3px higher. Remove `pb-0.5` (keep `border-b-2 border-white`); mobile 390 D y277 h96 vs ours y276 h97 same cause.
- Everything else on banners matches: 503/679 height, 52/56 medium + 300 second line, 26/32 mobile, caption only (no crumbs/eyebrow/buttons), image-only on `/about` (no caption), `div` titleTag keeps page H1 in body.

### P2-3 · Modals (measured interactions, shell parity pass, small deltas)
**Files:** `src/components/dl/EnquiryDialog.tsx`, `EnquiryModal.tsx`, `formTokens.ts`.
- Pass: widths 450/374 (D 450/374), x495/x8 centred, r10, white bg, no shadow, body padding 25/40/40 & 25/25/40, title 20/500 desktop & 19/500 mobile, inputs 50px r5 border `#707070`, purple submit 45/r8 & 38/r5; ESC, backdrop click, body/html scroll lock (`overflow:hidden`) all verified on all 6 CTA entry points; focus autofocus first field (border `#814882` focused).
- Deltas: mobile input font **15px vs D 13px** (desktop both 15px); placeholder `Project Location / City` vs D `Project Location`; submit text `Submit Enquiry` vs D `Submit`; 4 fields + consent checkbox vs D 4 fields (company variant 5 incl. Contact Number 2) - consent is a deliberate unified lead-form addition, likely keep; D company modal helper shows `+91` phone variants while ours uses Gracewood SLA subtitle copy (fine). Close button ours 44×44 hit area with 18–27px X vs D `.btn-close` 20×20/18×18.
- D 1440 content heights 535 (design) / 569 (company, 5 fields); ours 559 (4 fields + consent). Panel content y D 183/166 vs ours 171.

---

## 2. Page-by-page measured discrepancies + fixes

### 2.1 `/about` vs D'LIFE `/company/` - `src/app/(frontend)/about/page.tsx`, `src/components/dl/CompanyStepSlider.tsx`

**Matches (verified):** image-only banner 537/678–680; HeadingSection palette/typography (h1 34/38 fw300 `#4c4c4c`, span fw700, mobile 22/28 fw700; purple kicker 24/500; justified body 16/26 `#4c4c4c`); InteriorSec 2-col geometry (img 636×401, text x772 w593, h3 28/33.6, mb22, button x772 202×45; mobile full-bleed img 390×246 then text x20 + mt38, h3 22/24/500 mb30, button centred 180×38 at 390); FactoryDiscount desktop geometry (poster 395×506 shadow `0 3px 30px rgba(0,0,0,.08)`, right chart column x645 w640, CTA gap 90, mt50 mobile); Branch desktop geometry (x60/732, image 390h, `mt-20 pt80 pb72` desktop); Support styles/CTA; watch: `#HeadingSection` desktop 373 vs 379 because kicker line-height.

**Discrepancies:**

1. **ImplementationSec details (P1/P2)**
   - `CompanyStepSlider.tsx:43` hairline `w-screen` = 1440px across viewport; D `.splide__track::before` = **1320px** (x60–1380, top −96, 1px `#e2e2e2`). Change to container-width (`w-full` / `inset-x-0` within the max-w wrapper; not `w-screen`).
   - Active vertical connector: D `.roundBx::before` turns `#814882` when active; ours connector `span` is static `bg-[#e2e2e2]`. Pass `isActive` color to the connector.
   - Active circle border: ours `border-[#814882] bg-[#814882]` (`CompanyStepSlider.tsx:66`); D keeps border `#e2e2e2` (`bg #814882`, white label). 
   - Active arrow: D `::after` uses arrow image `26×24px` at left 91.5/top 183 (−13px translate); ours SVG chevron 24×22 (`mt-[2px]`), visually a V not D's down-arrow glyph. Match D asset or redraw arrow with stem.
   - Mobile h3 `Just One Company…` fw **700** ours vs D **500** (`about/page.tsx:240` add `min-[992px]:font-normal` already; mobile needs `font-medium` per D live). Desktop both 400.
   - Closing paragraph: D desktop has margin-bottom 30 (p rule) & mobile infoBox margin-top **48**; ours `mt-16` (64) and mb0 (`about/page.tsx:246`). Set `mt-12 min-[992px]:mt-16 mb-[15px] min-[992px]:mb-[30px]` (verify D mobile p margin; measured infoBox mt48 vs ours 64 → −16). Also D desktop info paragraph 112px (4 lines) vs ours 84 (3 lines, copy shorter).
   - Extra `pb-[24px]` on each li and card `mt-[32px]` desktop compensate visually (card starts same 56px below circles) but root height is 305 vs D 281; harmless unless spacing below changes. Card copy shorter: 204/195 vs D 252/245 (copy-length driven; D card height = tallest slide).
   - Mobile auto-advance: **P1 bug** - at 390 `ol` (x20, clientWidth 350, ends x370) keeps `scrollLeft` 0 while active goes 1→2→3→4→5: step 3 circle x378–478 is fully clipped outside the scroller, step 4 x495 off-screen; the active indicator disappears for two of five beats. D Splide translates the track (`−116.6 / −233.3px`, snaps back at loop) keeping the active circle inside the 3-up viewport. Fix: on active change scroll/translate the strip so the active circle stays visible (reset offset for first slides; smooth scroll or Splide-like track offset).
   - Hover pause works in ours (verified); D company Splide did not pause in our hover sample - ours is acceptable/nicer.
   - Mobile 3-up layout otherwise matches: circles 100px at x28/145/262/378/495 (D 28/145/262/378/495), li pitch 116.7, scrollWidth 583 vs client 350 (D track 350, slides 116.7).
2. **InteriorSec mobile paragraph line-height (P2):** `about/page.tsx:212` `leading-[26px]` at base → measured **15px/26px** at 390; D base **15/22px** (`min-[576]:26`). Fix `leading-[22px] min-[576px]:leading-[26px]`. Section height diff 730 vs 954 is mostly copy length (12 lines vs 22); our paragraph 260 vs D 484; D clips its desktop paragraph in a 230px scroll box (338 scrollHeight) - do not copy that clip.
3. **HeadingSection (P2):** kicker line-height 28.8/21.6 vs D 19.2/16 (`leading-[1.2]` box h29/22 vs D h19/16); mobile H1 wraps 2 lines (56px) vs D 1 line (28) due longer brand name; body is 2 paragraphs 4 lines (h114/264) vs D 1 paragraph 5 lines (h130/374) - optional copy consolidation; section heights 373 vs 379 desktop, 445 vs 507 mobile.
4. **FactorySection (P1/P2 consistency):** about page uses its own inline grid with `aspect-[4/5]` mobile (cells **350×438**, gap6, section **2118**), while `FactoryPhotoGrid` used on `/factory` uses `aspect-[4/3]` (cells **350×262**, section 1781). Desktop identical 652×560 gap16 ✓. D live grid is empty (bug); D intended CSS = natural aspect under 576, 390/440/500/560/595/630 heights. Reuse `FactoryPhotoGrid` on `/about` (and pick intended mobile ratio once).
5. **FactoryDiscount (P2):** poster card padding ours **56/60** vs D **60/65** (`about/page.tsx` poster classes); desktop text col 520 vs D image 409 (section +14); mobile section **1238 vs 916 (+322)** because custom chart carries eyebrow/title/labels/legend/disclaimer (D just a 350×224 graphic); poster mobile padding 45/46 vs D 65/60. Acceptable Gracewood adaptation (no 30% claim) but compress mobile chart spacing or hide legend/disclaimer at <576 if parity height desired.
6. **BranchLocation (P2):** desktop columns **648×390** each (gap 24) vs D **652×390** (gap 16; left box x60 w652, image x728 w652) - set `gap-4` & cols 652 or Bootstrap-like 660 cols/12px pads; mobile text top gap **32** (`pt-8`) vs D **40** (`mt:40`); mobile h3 ours **centred fw700 mb30** vs D live **left fw500 mb22** (`about/page.tsx:436`; D CSS measured ta start, fw500, col #000, 22/28); desktop h3 wraps 2 lines (copy longer) vs D 1 line; copy shorter gives 691 vs 707. CTA centred ✓.
7. **customerSupport (P2):** styles match; copy 78px/242px vs D 104/308 → section 396 vs 422 / 479 vs 545. No fix needed beyond copy density.

### 2.2 `/design-and-build` vs D'LIFE `/design-and-build/` - `design-and-build/page.tsx`, `dl/DesignSteps.tsx`, `dl/DesignRows.tsx`, `dl/designStepsData.ts`

**Matches:** banner 503/679 + 52/56/300 title; DesignSec 669 desktop exact (heading x135 w1170, h1 34/38, p 16/26 justified, interiorSec mt75, h2 mb65); mobile DesignSec styles except copy/steps wrapper; 4 row CTA labels, row bg alternation, bullet styles, image column geometry x60/720 w660, h3 34/400, CTA styles & modals; row 2 & 4 text left/image right; mobile order image-first, text 38px 20px.
**Discrepancies:** P0-2 (wrapper 1170 vs 1320, mobile 133px items vs 116.7, connectors hidden, arrow 13 vs 18 CSS, active border), P1-1 (cumulative vs single active), P1-2/EditorialRow (h3 lh 40.8 vs 33.6 desktop / 28 vs 24 mobile; mobile image 244 vs D 231/204/205/203). DesignSec mobile 696 vs 644: p 286 vs 242 (+44 copy) + steps wrap 161 vs 153 (+8 `pb-2`). InteriorSec margins match (mt55 mobile, mt75 desktop). D row CTA button line-height 19.5 vs ours 15.6 (global P2). Row desktop heights differ purely from shorter/longer bullet copy (388/450/418/450 factory rows similarly).

### 2.3 `/services` vs D'LIFE `/custom-made/` - `services/page.tsx`, `MosaicTiles.tsx`, `ValueRow.tsx`

**Matches:** banner & intro block (pt70 pb90 desktop / pt35 pb60 mobile, h1 34/38 & 22/28 fw700, justified p 16/26 & 15/22); desktop mosaic pinwheel exact geometry (817×280 / 406×284 / 406×284 / 406×572 / 499×564 / 499×288; gaps 2px sides); hover invert+zoom; ValueRow row2 height 631 desktop exact; CTA/modals; no CTA band / inline form.
**Discrepancies:** P1-3 mosaic title line-height/twMerge (92.8 vs 68), mobile tile 146 vs 142/446 vs 438, ALL SERVICES title sizes; P0-3 ValueRow column width/type/mobile image/CTA centring + ul mb; mobile H1 “Custom-Made Interiors & Wood Components” wraps 2 lines (56px) vs D one-line 28px “Custom-Made Home Interiors” (copy length; consider shortening to D label); intro paragraph 104 vs D 130 (copy); row0 914 vs 798 (narrower bullet column + longer bullets).

### 2.4 `/services/cnc-cutting` vs D'LIFE primitives - `services/[slug]/page.tsx`

**Matches:** banner 503/679; intro heading 34/38 → 22/28 & description; Row A geometry 604×613 + text x720 w590/pr70 + 18/30 purple-dot bullets + CTA 205×45; Row B geometry 660×441 + text x60 w590 + CTA 141×45; desktop section heights 798/631 exact; Process grid x60 w1320 5×264, 100px circles, 15/22 fw300 labels, CTA modal; More services mosaic pinwheel geometry exact & hover.
**Discrepancies:** P0-1 ProcessStrip (desktop label gap 16 vs 25, arrow 10 vs 25 bounding, active border, mobile 484px grid vs 153px 3-up rail + no connectors); P1-1 progress single vs cumulative; P0-3 ValueRow (Row A/B); P1-3 mosaic title line-height/ALL SERVICES sizing (52 vs 58 desktop, 28 vs 32 mobile); intro section pb 70 vs D `/custom-made/` 90 (P2); process/other heading sizes: Process h2 full 1320 vs D design h2 1170 padded (P2 minor); describe row1 paragraph ours 18/28 `#4c4c4c` vs D custom row2 16/26 `#000` (same ValueRow fix).

### 2.5 `/factory` vs D'LIFE factory/design/custom primitives - `factory/page.tsx`, `FactoryPhotoGrid.tsx`, `ExpandableText.tsx`

**Matches:** banner 503/679; photo grid desktop 4×652×560 gap16; machine rows 4 alternating `#f8f8f8`/white 50/50 with same row template; quality ValueRow image 604×613 + desktop section 798 exact; visit split image 255 mobile, ordering, modal; map link inline; all CTA labels & modals.
**Discrepancies:**
1. **Overview header/structure (P1/P2):** desktop uses 2-col split: h2 **33px/38 fw400 left** in 632px col + clamped story (`line-clamp-4`, 104px of 234px) + `Read more` (21px, mt8) + 2×2 stats (34px purple values, border-top `#e2e2e2`, pt20; note 36px) vs D `#FactorySection`: centred h4 **37px/38px** at x60 w1320 (2 lines), full-width justified p 16/26 ×4 lines 104px, no toggle/stats. Mobile h2 matches D (22/28 fw700 left, mb18, y717) ✓. Minimum fix: desktop heading `min-[992px]:text-[37px]` and centre within full container if pursuing D template; decide whether stats/Read more are intentional (currently section 1660 vs D 399 live / intended 399 + grid). Stats/Read more work; Read more verified 104→234px, section 1660→1790, label toggles, aria-expanded toggles.
2. **Grid mobile consistency (P2):** `/factory` cells 350×262 (`aspect-[4/3]` in `FactoryPhotoGrid.tsx:30`) vs `/about` 350×438 (`aspect-[4/5]` in `about/page.tsx:278`); unify.
3. **Machine rows (P1-2):** same EditorialRow h3 lh 40.8/28 vs D 33.6/24; mobile image 244 vs D 231/204/205/203; rows 386/450/418/450 vs D 576/406/438/374 (content).
4. **Quality row (P0-3):** ValueRow desktop copy col 590 vs D 660 (bullets wrap more), ul mb32 vs 36, mobile h2 lh33.6 vs28.8, mobile CTA left x20 vs centred, mobile img 246 vs D 267.
5. **ProcessStrip (P0-1, P1-1):** desktop 160 strip (label gap 16, 10px arrow, purple active border) vs D 169; mobile **484px grid** vs D 153 3-up rail, missing connectors.
6. **Visit (P2):** cols 648×388 (gap 24, aspect `652/390` scaled) vs D 652×390 gap 16; mobile gap above text 30 (`pt-[30px]`) vs D 40; mobile h2 **centre fw700 mb18** vs D live **left fw500 mb22**; desktop h2 2 lines vs D 1 (longer copy); mobile CTA left x20 ml0 vs D centred; section 619 vs 707 (shorter copy); inline Google Maps link is an addition not in D branch template (fine).
7. **Banner title offset (P2-2)** applies.

---

## 3. D'LIFE live bugs vs intended (do not copy breakage)

1. **Company 5-circle slider (`/company/ #ImplementationSec`)**
   - **Intended/live after boot:** 5 thumbnail circles (185px @1440; 100px @390, perPage 3 cover) connected to 1320px hairline; active circle `#814882` white label, connector purple, arrow asset below; auto-advance 2500ms; synced 455px card crossfade 0.4s (white r10 shadow `0 3px 30px rgba(0,0,0,.1)`, padding 42/50, 16/24 justified desktop & 15/25 mobile); thumbnail click navigation; no arrows/dots; mobile Splide track translates to keep active visible; card height driven by tallest slide (252/245).
   - **Live bug:** NitroPack defers Splide until first wheel/tap: cold load leaves no active circle/card/click/autoplay and a shorter 915/814px section (card 108/95px empty). Do not copy; our instant-init works. Hover pause: D sample did not pause; ours pauses.
   - **Live intent we missed:** 1320 hairline (ours 1440 full-bleed), active connector purple (ours grey), active border `#e2e2e2` (ours purple), arrow asset vs chevron, mobile auto-scroll active into view (ours off-screen bug), closing paragraph mb/mt.
2. **Design steps (`/design-and-build/ #DesignSec .CompletionSteps`)**
   - **Intended/live after boot:** 5 columns × 264px inside 1320 (x60), 100px circles border `#707070` (white, icon black; active `#814882`, icon inverted white); labels 15/22 fw300 25px below; connector overlay line+arrow (arrow 18px CSS/25px bounding at 1200–1440; purple fill `width 0→100%` 3s; arrow border turns purple delayed 3s); steps `.active` accumulate every ~3s (`11000→11100→11110→11111→reset 10000`), all five hold then reset; hover fills circle purple and pauses; mobile Owl renders single-row 3-up rail (350px, items 116.7px, height 153) with 28px line + 14px arrow between visible circles; no nav arrows/dots (owl-nav/dots disabled); steps are non-interactive divs (click no-op).
   - **Live bug:** cold load has `display:none` 0px until first pointer interaction. Do not copy. Also `fa` etc not relevant. Our differences: single-active progress, 1170px desktop strip, 133px full-bleed mobile items, hidden mobile connectors, smaller arrow, purple active circle border, `pb-2` extra 8px, lucide icons instead of custom line-art SVGs (acceptable substitute), still clickable buttons (enhancement).
3. **Company factory photo grid (`#FactorySection .imgListing`) is empty live (height 0).** Intended CSS 2-col tall cells (560px @1200–1440, gaps 6/10/16/26) - ours filled ✓; keep.
4. **Company `#InteriorSec .infoBx` inner-scroll clip (230px box, 338px content at 1440).** Ours shows full copy; keep.
5. **Live cold-load collapse also affects AOS/Splide on `/custom-made/`?** Not observed; custom page mosaic is CSS hover only, no widget dependency.

---

## 4. Interaction test log (live, measured)

| Test | D'LIFE | Gracewood | Verdict |
|---|---|---|---|
| Company slider auto-advance | 2500ms, synced card crossfade (post-boot) | 2500ms, synced opacity 400ms | ✓ (desktop); mobile active off-screen bug (P1) |
| Company slider click | Desktop click thumb 4 → active 3, card text updates; mobile Splide drag/track shift | Click circle → active/card updates immediately | ✓ (ours also works pre-warm) |
| Company slider arrows/dots | **None** (arrows:false, pagination:false) | None | ✓ |
| Slider hover pause | Did not pause in sample (advanced 3→4 over 2.8s hover) | Pauses on wrapper hover/focus | ours nicer; optional align |
| Design steps auto-advance | Cumulative `11000→11100→11110→11111→reset→10000`, ~3.1s/step; arrows/line cumulative purple | Single active `10000→01000→00100→00010→00001→10000` | **P1 mismatch** |
| Design steps hover | Hover fills circle purple; progression pauses (state held 3.6s) | Hover fills circle purple; pauses (state held 3.4s) | ✓ |
| Design steps click | Non-interactive divs; click no-op | Buttons; click jumps to step (`01000`, `00010` etc) | ours enhancement |
| ProcessStrip hover/cnc/factory | n/a | Pauses (stable active under hover 3s; hover circle fills purple) | ✓ |
| Editorial row CTA / modals | 4 row labels; click opens modal 450px r10 title = label (verified titles "Meet Our Interior Designer", "Get 100% Customized Interiors" etc) | All 4 labels identical; modal 450px r10, ESC & backdrop close, scroll lock, focus first input | ✓ shell; P2 form deltas |
| About CTA/modals | "Discuss Your Requirements", "Reach Us to Avail 30% Discount", CTA titles; 450×535/569 r10 borderless | All 4 about CTAs open context modal (450×559, r10, ESC/backdrop/scroll lock pass) | ✓ |
| Mosaic hover | img scale(1.1) + opacity .2 (0.5s); title `#814882`; white body shows through | wrapper `scale:1.1` + `opacity:.2` (500ms); title `#814882`; white bg | ✓ |
| Button hover sweep | ::before `#996c9a`, scaleX(0→1) 0.6s; white text | Identical (`--sweep-color:#996c9a`, `btn-sweep`) | ✓; line-height 15.6 vs 19.5 (P2) |
| Factory Read more | No clamp/toggle on D factory template | Works: `line-clamp-4` 104px → expanded 234px, section 1660→1790, label Read more↔Read less, `aria-expanded` false↔true | works; D-parity deviation |
| Modal mobile (390) | 374px wide, x8, content y162 h521, title 19/500, inputs 50h fs13, submit 38h fs12 | 374px wide, x8, y133 h578, title 19/500, inputs 50h fs15, submit 38h fs12, consent checkbox | ✓ shell; field fs D13 vs ours15 (P2) |
| Console/errors | `fancybox is not a function`, `zaraz loaded twice`, storage-access denial (site-wide, unrelated) | none observed on audited pages | - |

---

## 5. Prioritised fix checklist (file → change)

**P0**
1. `src/components/services/ProcessStrip.tsx` - replace mobile 2-col grid with D 3-up single-row rail (container width, 116.7px items at 390, 153px strip, 28px mobile line + arrow connectors); desktop label margin-top 25px, arrow 18px CSS, keep/border `#707070`; or delete and reuse unified `DesignSteps`.
2. `src/components/dl/DesignSteps.tsx` + `design-and-build/page.tsx:186–207` - move strip outside the 75/125px padding to full 1320 container; mobile rail in 350px container with 1/3-width items (no `-mx-5`, no 133px items), enable mobile connector lines/arrows; arrow 18px CSS at 1200–1440; active border `#707070`; remove `pb-2` on `<ol>`.
3. `src/components/services/ValueRow.tsx` - row-1 copy col `pr-0` (ul 660), row-2 paragraph 16/26 `#000` ≥1200 and 15/22 `#000` mobile, h2 mobile `leading-[28.8px]`, row-1 ul mb36 desktop, mobile image ratios (267/260), centre mobile CTA via flex wrapper; fixes `/services`, `/services/[slug]`, `/factory` quality.
4. `src/app/(frontend)/factory/page.tsx:330` (Visit) + any ValueRow/EnquiryButton inside block containers - wrap button in `flex justify-center min-[576px]:justify-start` (or make `.dl-btn-main` flex-block w-fit) so mobile CTA centres; also check newsletter/other inline buttons (`mx-auto` no-op on inline-flex).
5. (P1 boundary) `src/components/dl/DesignSteps.tsx` & `ProcessStrip.tsx` - switch 3s cycle to cumulative active progress (0→5 then reset) for D parity.

**P1**
6. `src/components/dl/CompanyStepSlider.tsx` - mobile auto-advance scroll/translate track so active circle stays in 3-up viewport; hairline 1320 (`w-full` not `w-screen`); active connector `#814882`; active circle border `#e2e2e2`; arrow glyph match D 26×24 down-arrow; (closing paragraph `mb-30` desktop, `mt-48` mobile in `about/page.tsx:246`; mobile h3 `font-medium`).
7. `src/components/services/MosaicTiles.tsx` - restore title line-height (`leading-[normal]`/≈1.17 applied last, defeating twMerge conflict); mobile tile height 142 inside 146 pitch (438 total); ALL SERVICES title size 58/32 if desired. Applies to `/services`, `/services/[slug]` More services.
8. `src/components/services/EditorialRow.tsx` + `dl/DesignRows.tsx` - h3 line-height `leading-[24px] min-[1200px]:leading-[33.6px]` (34px/33.6 desktop, 22/24 mobile); mobile row image ratios per row (D 231/204/205/203 vs ours 244).
9. `src/app/(frontend)/factory/page.tsx:219–245` - overview heading desktop 37px (currently 33px) & consider D centred full-width layout/no clamp; if keeping stats/Read more, document as intentional adaptation; unify photo-grid mobile ratio with about (`FactoryPhotoGrid`).
10. `src/components/services/ValueRow.tsx` paragraph/mobile fixes also resolve `/services/[slug]` rows (same as P0-3).

**P2**
11. `src/app/(frontend)/globals.css` `.dl-btn-main` - `line-height: 1.5` (D 19.5px desktop / 18px mobile; ours 15.6/14.4).
12. `src/components/layout/PageHero.tsx` + page banner JSX - remove `pb-0.5` on underlined first line (title box 114→112, y318→321; mobile 97→96).
13. `src/components/dl/EnquiryDialog.tsx`/`formTokens.ts` - mobile field font 13px (`text-[13px] min-[576px]:text-[15px]`), placeholder `Project Location`, submit `Submit` (optional; keep consent checkbox).
14. `src/app/(frontend)/about/page.tsx` - kicker `leading-[0.8]`/normal (19.2/16px); `#InteriorSec p` base `leading-[22px]`; Branch `gap-4`/652 cols, mobile `pt-10` gap 40, mobile h3 left `font-medium` `mb-[22px]` (match D live), poster padding 60/65; factory grid reuse `FactoryPhotoGrid` (fix 4:5 vs 4:3 inconsistency); FactoryDiscount mobile density (optional); support copy density.
15. `src/app/(frontend)/services/page.tsx` - optional H1 “Custom-Made Home Interiors” to stay one line at 390 (currently 2 lines 56px vs D 28px); `/factory` Visit cols 652/gap16, mobile gap 40 & heading left `font-medium` `mb-[22px]`; `/services/[slug]` intro pb 90 desktop.
16. Add responsive regression tests (Playwright) asserting: steps strip x60/w1320 @1440, 3-up @390; `ol` active progression cumulative; slider active circle visible at 390 for all 5 steps; ValueRow mobile CTA centred; mosaic title computed line-height ratio; no doc horizontal overflow at 390 (`docW==clientW` on all 5 pages verified at capture: all docW 390/1440 ✓).
