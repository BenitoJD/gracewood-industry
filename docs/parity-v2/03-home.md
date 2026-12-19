# 03 · Home page parity audit v2 — D'LIFE Interiors vs Gracewood Industry

**Date:** 2026-12-19 · **Scope:** D'LIFE `https://dlifeinteriors.com/` vs Gracewood `http://localhost:3000/` at **1440×900** and **390×844**.
**Mode:** analysis only (no source files edited). Report written to `docs/parity-v2/03-home.md`.
**Method:** fresh live Playwright loads (slow scroll to trigger Nitro lazy JS/Owl/AOS, then settle), computed styles/geometry for every section, full-page and section screenshots, plus live hover/click/timer tests. Evidence: `/tmp/audit2/home-v2/` (`dlife-{1440,390}-extract.json`, `ours-{1440,390}-extract.json`, section PNGs, interaction logs `int-*.log`, `dlife-video-*.png`, `ours-modal-*.png`). D'LIFE CSS rules verified against freshly downloaded combined stylesheets (`css1.css`/`css2.css`).

---

## 0. Executive summary

### 0.1 Live truth vs prior assumptions (independently verified)

1. **Testimonials at 1440 are 5-up, not 6-up.** Live D'LIFE Owl config (`customerSlider`): `items:2, margin:10; 575:{3,15}; 992:{4}; 1200:{5,margin:20}; 1551:{6,margin:20}`. Measured at 1440: **5 cards visible, each 247.7px wide, 20px gap, 2 dots** (dot 10px, 50px gap). Gracewood renders **6 cards of 203.3px static grid with 0 dots** (`perViewFor()` returns 6 at ≥1200 and `maxIndex===0` falls back to a non-carousel grid). Section height D **594** vs ours **534** (−60).
2. **Blogs at 1440 are 3-up live, not 5-up.** Live D'LIFE `blogSlider`: `items:1, margin:10; 576:{2,15}; 768:{2,20}; 992:{3,25}; 1200:{3,35}; 1551:{3,50}`, autoplay 3500, loop, hover pause, no dots/nav. Measured: **3 cards × 416.3px, 35px gap** at 1440. Gracewood renders **5 cards × 244px, 25px gap**. At 390 D'LIFE is a **1-up horizontal carousel (section 398px)**; Gracewood stacks all 5 cards (**1606px**, +1208px). *Note: the brief called D'LIFE a “5-card row”; that does not match live 1440 behaviour — likely an older/fallback screenshot. Recommendation: match live 3-up and confirm with product.*
3. **What We Do mobile does NOT replace the mosaic with an intro block.** At 390 D'LIFE still renders the full mosaic (`#WatVDo` height **702**: KITCHEN 350×195, BEDROOM 173.5×155, LIVING 173.5×155, DINING 350×195, 3px gaps) **plus** an additional `#FlxSection.FlxSectionMob` intro block (**499px**, located before `#WatVDo`, hidden ≥468px). The main `#FlxSection` after `#ProjCompletion` shows **only the second editorial row, text only (380px)** at <468px. Gracewood has no intro block, puts both editorial rows after process (1330px) and shows the mosaic at 715px.
4. **D'LIFE live video is an auto-playing YouTube iframe, not a poster/overlay/modal.** `#videoSec .videoBx` holds a `1320×750` (390: `350×285`, letterboxed 16:9) iframe `youtube.com/embed/HohSXHPC5-c?autoplay=1&mute=0&controls=1&modestbranding=1&rel=0&showinfo=0` inserted after 1s. `.contentBx` overlay CSS exists in the stylesheet, but its DOM is commented out. Our overlay/play circle matches the **dormant** D'LIFE `.contentBx` CSS (77px circle etc.), not the live site.
5. **Stats / hover / read-more behaviours match well** (3s rotation + hover select, hover zoom 1.08, mosaic 1.1 + 0.2 opacity + white bg + purple title, package shine, button sweep `#996c9a` 0.6s, Read more/Read less toggle). Remaining gaps are mostly mobile layout/spacing, carousels and a few typography details.

### 0.2 Section height matrix (live, px)

| Section | D'LIFE 1440 | Ours 1440 | Δ | D'LIFE 390 | Ours 390 | Δ / status |
|---|---:|---:|---:|---:|---:|---|
| Hero | 702.6 | 702.6 | 0 ✓ | 728 | 728 | 0 ✓ |
| Stats | 296 | 296 | 0 ✓ | 381 | 383 | +2 |
| Package offers | 543 | 543 | 0 ✓ | 1190 | 1236 | +46 (mobile padding) |
| FlxSectionMob (intro) | 0 (hidden) | missing | — | 499 | — | missing at <468 |
| What We Do | 904 | 904 | 0 ✓ | 702 | 715 | +13 |
| Project completion | 326 | 326 | 0 ✓ | 279 | 282 | +3 |
| Editorial (main) | 1003.6 | 1002.9 | −0.7 ✓ | 380 | 1330 | +950 / wrong order |
| Testimonials | 594 | 534 | **−60** | 423 | 424 | +1 (but wrong cards/dots) |
| Video band | 750 | 750 | 0 ✓ | 285 | 285 | 0 ✓ (different content model) |
| Factory | 612 | 613 | +1 ✓ | 1097 | 1138 | +41 |
| Blogs | 622 | 622 | 0 ✓ | 398 | 1606 | **+1208** |

(Global y positions match at 1440 until Testimonials; at 390 cumulative drift follows the deltas above. Ours Footer 883 vs D 1025 at 1440 and 771 vs 1005 at 390 — chrome/footer out of primary scope but visibly shorter.)

### 0.3 Priority overview

- **P0:** Editorial mobile structure/order + missing mobile intro block; Blogs mobile carousel (and 1440 3-up vs 5-up); Testimonials 1440 5-up carousel/dots + mobile dots/card geometry/photos; Editorial desktop row-2 mid-line clipping.
- **P1:** Hero caption metrics/position/typography (desktop + mobile); Process connectors/labels/mobile arrows; mobile CTA button sizing (all sections); Package mobile vertical padding; What We Do mobile gaps; Factory mobile spacing/CTA/gap; Video live parity decision + modal video aspect.
- **P2:** Stats mobile row gap/offset & heading padding; Package TitleBox line-height/align, rupee-sign font, eyebrow-width content; Mosaic title line-height; Process 468–1199 breakpoint values; Testimonials badge inset/responsive name/circle margins; Factory caption inset & 992/1024 breakpoint; button border/tracking detail; 4th hero slide/dot count.

---

## 1. Prioritized discrepancies with exact values + fixes

### P0 — major layout/UX gaps

#### P0-1 · Editorial rows: desktop clip + completely different mobile structure/order
**File:** `src/app/(frontend)/page.tsx` (`case 'editorial'`), `src/components/home/ReadMoreText.tsx`, `globals.css`.

**Desktop (1440)**
- Row 2 `CUSTOM-MADE HOME INTERIORS`: D'LIFE shows **5 clean full lines** in a 130px overflow-auto box (`p` height 260 clipped to 130). Ours has two paragraphs with `p+p` margin-top 10px inside `max-h-[130px]`, so line 5 is **cut horizontally mid-glyph** (screenshot `crop-ours-editorial-row2.png`) and desktop hides the Read more button. Same 130px height but broken line. Fix: remove inter-paragraph margin inside the desktop clamp (`min-[1200px]:[&>p+p]:mt-0`) or merge/clamp at an exact 5-line boundary; optionally style the thin scrollbar. Also row 1 text width: D'LIFE paragraph content **588px** (`infoBx` 600 with `padding-right:12px` at ≥992) vs ours **600px** (`#FlxSection .Sec .RitSec .infoBx .CntntBox{padding-right:12px}` ≥992) → add `min-[1200px]:pr-3` to row 1 text wrapper. Row 2 alignment/CTA otherwise matches (D button 187.8×45 at x780; ours 187.3×45).
- Verified matches: `#f8f8f8`, no section padding, rows 501.8 vs 501.4 tall, 660×501.4 images, desktop row 1 image right/no CTA, row 2 image left + CTA, text 16px/26px justified `#4c4c4c`, heading 28px/400.

**Mobile (390)**
| Aspect | D'LIFE live | Gracewood current |
|---|---|---|
| Order | PackageOff → **FlxSectionMob intro (499px)** → WatVDo → … → ProjCompletion → **main FlxSection (380px, text-only row 2)** | PackageOff → WatVDo → Proj → **single editorial section (1330px, both rows + images)** |
| Intro block | `width 350` x20; heading mobile variant 22px/600 `#4c4c4c`, line-height 18 with `<br><br>` between “HOME INTERIOR DESIGNERS IN” / “INDIA” (box 315×54), wrapper mb25; paragraph 15px/22px justified, 6-line clamp 132px + ellipsis, Read more.. flush (mt 0); **image below text 350×169** (aspect 1280/618) + `padding-bottom:30px`; bottom padding 20 | row 1 heading 26px black 4 lines 120px + mb35; paragraph 15px/**24px** 2-para hard-clipped at 144px without ellipsis; Read more mt8; image 350×**260** below; same heading/copy for both rows |
| Main block | only row 2 text; image hidden; background #f8f8f8; heading centered 26/28 mb25; paragraph 15/22 justified clamped 6 lines (132px); Read more.. flush; CTA **166.6×38**, 12px, radius 5, centered, **margin-top 25** | row 2 shows image 350×260 above text; heading 26px mb35; clip 144px no ellipsis; CTA **187.3×45**, 13px, radius 8, **margin-top 15** |

**Fix:**
- Emit D'LIFE-style mobile-only intro block before `rooms` (`#FlxSection FlxSectionMob`, `max-[467px]:block hidden`): text first (heading variant + 6-line clamp + Read more), then image at `aspect-[1280/618]` (169px) with `pb-[30px]`, block bottom pad 20. Hide first editorial row inside main editorial section at <468px and hide row 2 image at <468px.
- Editorial mobile typography: paragraph `text-[15px] leading-[22px]` (not 24px), `line-clamp` 6 lines / 132px with ellipsis (`-webkit-line-clamp:6`, `display:-webkit-box` on a single paragraph or wrapper), Read more.. no top margin, heading `mb-[25px] min-[768px]:mb-[35px]` and `leading-[28px] min-[468px]:leading-[normal]`.
- Row 2 editorial CTA wrapper: `mt-[25px] min-[468px]:mt-[35px] min-[992px]:mt-[55px]` (current base 15px) and use the corrected responsive `ButtonLink` size below.
- Optional content field: a separate mobile heading (D'LIFE uses a distinct mobile headline) if product wants the same copy pattern.

#### P0-2 · Blogs: wrong column count at 1440 and stacked list on mobile
**File:** `src/app/(frontend)/page.tsx` (`case 'blogs'`).
- **Live D'LIFE 1440:** 3 cards, each **416.3×380**, 35px gaps; images 255px; title 20px, mt24/mb18, 2-line clamp; meta divider 1px `#e6e6e6` pt15; date 16px `#814882`; section 75/90 padding; heading 40px, 45px outlined button 148px wide. Ours: 5 cards 244px with 25px gap — all card *styles* are correct but density/wrap differs. At ≥1551 D'LIFE config stays 3 items (margin 50). Change grid to 3 columns at ≥992 with gaps 25px @992, 35px @1200, 50px @1551; remove `xl:grid-cols-5`. (If product deliberately wants 5-up per old brief, document it as intentional; live D'LIFE is 3-up.)
- **Live D'LIFE 390:** `blogSlider` 1 card per view, autoplay/loop 3500ms, swipe, no dots; section **398px**, one card 350×262 (image 180, title 16/2-line, date 13). Ours: 5-card single-column grid = **1606px**. Need a responsive carousel: items **1 base / 2 ≥576 / 3 ≥992**, margins **10 / 15–20 / 25–35–50**, loop/autoplay 3500/hover pause/no dots. Card internal values already match D'LIFE exactly (350×262 mobile, 380 desktop, title 16/20, date 13/16, image 180/255).
- Heading row/button already match (D 30px row, button 104×30 mobile / 148×45 desktop, 2px `#bbb`, 16px desktop; ours identical).

#### P0-3 · Testimonials: 1440 is 5-up with dots; mobile cards/dots wrong; no photos
**Files:** `src/components/home/TestimonialCarousel.tsx`, `src/app/(frontend)/page.tsx` (`case 'testimonials'`), data/seed.
- **1440:** D'LIFE **5 cards per view** (`247.7px` card + `20px` gap, spans x58.6–1378), loop, autoplay 3500, hover pause, **2 dots** at y4259 (10×10, 50px apart = margin-right 50px; active `#814882`, inactive `#dbdbdb`); card content 174px purple-photo circle, quote badge 40px, name 20px mb8, message 15px 2-line clamp; section 594 (90/100 padding). Ours: 6-up static grid, no dots, section 534, initials placeholders (all six `photoUrl` null in live data). Fix `perViewFor`: `>=1551 6, >=1200 5, >=992 4, >=575 3, else 2`; implement looping/paged carousel with dots = page count (2 at desktop, 3 at mobile); remove the `maxIndex===0` static grid fallback.
- **390:** D'LIFE 2 cards per view: card **169.6px**, **10px gap**, spanning x18.9–368.2; ring 132 + `margin-bottom:10px`; name 16px `mb-[5px]`; message 13px; **3 dots**, **7×7px**, **28px gap** (centers 160/195/230), wrap margin-top 30. Ours: card 151px (due to `overflow px-1` + `px-2.5`), 20px gap, pitch 171 vs D 179.6, dots **5** (step-by-1 maxIndex=4) **10×10 `gap gap-10`**. Section heading also differs: D `22px/28px` line-height, wrap mb25; ours 22px normal (50px high) with `mb-[35px]`, plus card wrap mb20/name mb8 (D 10/5 at base). Fix:
  - No outer `px-1`/per-item `px-2.5`; set items to `calc(100%/perView - gap*(perView-1)/perView)` with gap **10 base, 15 ≥575, 20 ≥1200**; render 6 visible with cyclic/clone logic.
  - Dots: `size-[7px] min-[575px]:size-[8px] min-[992px]:size-[10px]`, gap `28px min-[575px]:gap-[40px] min-[992px]:gap-[50px]`; page dots = `ceil(items.length/perView)` (2 @1440, 3 @390).
  - Card margins: ring wrapper `mb-[10px] min-[768px]:mb-[15px] min-[992px]:mb-[20px]`; name `mb-[5px] min-[575px]:mb-[6px] min-[768px]:mb-[7px] min-[992px]:mb-[8px]`; heading `leading-[28px] min-[468px]:leading-[normal]` and `mb-[25px] min-[768px]:mb-[35px]`.
  - Quote badge: D'LIFE has it **7px inside** the ring border box (`::before bottom:0;right:0` inside `.roundBx` with 7px border); ours sits at outer edge (`right-0 bottom-0` on wrapper) → move to `bottom-[7px] right-[7px]` (sizes 28/32/36/40 and icon 13/15/17/19 match).
  - Photos: seed actual customer photos for the 6 items (D'LIFE shows photos for all 5 visible items); initials fallback remains grey `#f3f3f3`. Optional copy: D'LIFE count label “16000+” vs ours “500+”.

### P1 — visible high-impact mismatches

#### P1-1 · Hero caption: position/scale/badge/note and slide count
**File:** `src/components/home/HeroSlider.tsx`.
- **Desktop (1440):** D'LIFE is baked banner art; measured slide 1 text: title glyphs x≈159–683, line1 y347–388, line2 y418–450; yellow badge **194×37** at x156–349 y483–519 (radius ≈4–5px, bg `#fcc524`), note x158–210 y539–547. Gracewood: text wrapper x**150** (inner `max-w-[1140px]` centred in container) vs ~158–162; caption bottom anchored at `pb-[135px]` (note bottom 567.6) vs D ~155 from bottom (note ends ~548); badge **42px** tall (`padding 6px 14px`, `leading 1.25`, `radius 8px`), badge y498–540 vs D y483–519; title→badge gap 20px vs ~30px visual; badge→note gap **8px** vs **20px**. Badge text 24px/500 matches D visual weight but D badge is 5px shorter and squarer. Fix: inner left padding ~10–12px (wrapper x≈160); `items-end pb-[150px]` (+ tune); title→badge `mt-[28px]`–`mt-[30px]`; badge `py-[4px] px-[13px] leading-[1.1] h-[37px] rounded-[5px]`; note `mt-[20px] text-[13px]`; constrain title `max-w-[720px]` (D line lengths 447/525px; ours long 800px-wide 60px/75px lines dominate the hero) and/or shorten slide copy to D-like 2-line headlines.
- **Mobile (390):** D'LIFE captured banner art: text left **x≈41**, title y≈202 with tight line pitch ~33–34px (~36px font). Ours: `pt-[205px]`, text left **x=20** (container 20px), font **34px/42.5px**, badge at y395 (38px) etc. Fix: horizontal padding **40px** for hero caption on <576, font ~36px, `leading-[1.05]` (~34px), keep top ~202px; no dots (both hidden) ✓.
- **Slides/dots:** D'LIFE 4 slides (4 dots at 1440); ours 3 slides (3 dots). Add 4th slide if content parity desired (data/CMS). Dots: both 10×10, 22px gap, 50px from bottom, active `#814882` / inactive white ✓.
- Hero box/height: both 702.6 at 1440 (aspect 2560/1249) and 728 at 390 ✓; autoplay 2500/fade matches (D Bootstrap `carousel-fade`, data-bs-interval 2500, `pause:false`).

#### P1-2 · Project completion: connectors, labels, mobile arrows & typography
**File:** `src/components/home/CompletionSteps.tsx`.
- **Desktop 1440:** circles 100px x=142/406/670/934/1198 vs D 142.6/405.7/668.9/932/1195.2 ✓; icons 50px ✓; labels 15px/22px w300 ✓. But:
  - Connector line currently runs from circle edge x242 all the way to next circle edge x406 (arrow tip touches next circle). D'LIFE `.Progrs` runs **behind** the circle and ends at **x387.4**, leaving **18.3px** before next circle x405.7 (arrow rotated 18×18 at right 4px; visible line starts at circle edge). Fix connector width from `calc(100% - 100px)` to **`calc(100% - 119px)`** (or use D's `.Progrs` left/width rules), keeping arrow right 4px.
  - Step text: D'LIFE has two-line labels on all 5 steps via `<br>` (e.g. “Talk to our Interior Designer / & Get an Estimate”, “Detailed Drawing / and Approval”, “Production at Own / Factories”, “Material Delivery / & Execution”, “On Time Project / Hand Over”); hidden `<468`. Ours single-line for steps 2–5 (4 labels only 22px high vs D 44px) and different wording (“Detailed Drawings & Approval”, “Production at Our Own Factory”, “On-Time Project Handover”). Align copy/add `<br>` visible ≥468.
- **Mobile 390:** D'LIFE slider 350×153, 3 items visible (item 116.7px), **connectors/arrows visible between circles** (`Progrs` 28px, 1px line, 10px arrow at right 1px, top 32.5px, centered between circles), labels **12px/18px**, round 84, icon 36, round margin-bottom **15px** (ours label mt **18px** → +3px/section height 282 vs 279), span **font-weight 600** (ours 400). Ours mobile carousel omits connectors entirely. Fix:
  - Render `.Progrs` in mobile steps too (line/arrow, active fill animation 3s, delay arrow 3s; hidden on last item).
  - Label: base `text-[12px] leading-[18px]` (remove 13px at 390), margin-top via round `mb-[15px] min-[468px]:mb-[18px] min-[768px]:mb-[25px] min-[992px]:mb-[35px] min-[1200px]:mb-[25px] min-[1441px]:mb-[35px]`; at ≥428 `14/20`, ≥768 `19/26`, ≥1200 `15/22`, ≥1441 `21/28`.
  - Heading span: `font-semibold min-[576px]:font-normal`; slider behavior (autoplay 6s, rewind, 3-up, one-item step) already matches.
- **Other breakpoints (P2):** D'LIFE circle is 94px ≥468, 150px ≥992, 100px ≥1200, 165px ≥1441; ours 84→100 at 1024→165 at 1441. Icon D 40px ≤576, 50px 577–1440, 75px ≥1441; ours 40 to 1023. Label D 15/22 starts at 1200, ours at 1024.

#### P1-3 · Mobile CTA button sizing is wrong on every section
**Files:** `src/components/ui/Button.tsx`, `src/app/(frontend)/page.tsx`.
- D'LIFE `.btn` base (<468): **38px tall, 12px font, padding 9px 15px, radius 5px, 1px border**, font-weight 500. At ≥468: 45px, 13px, padding 9px 10px, radius 8px; ≥992 padding 9px 20px.
- Ours (`size="md"`): always **45px, 13px, radius 8px, padding 8px 20px, no border**. Measurements at 390:
  - What We Do CTA: D **191.5×38** x99.3 vs ours **214.6×45** x87.7.
  - Editorial row 2 CTA: D **166.6×38** radius 5 x111.7 vs ours **187.3×45** radius 8 x101.3.
  - Factory CTA: D **242.5×38** radius 5 x73.7 vs ours **270.5×45** radius 8 x59.8.
- Fix `SIZES.md`: base `h-[38px] rounded-[5px] px-[15px] py-[9px] text-[12px] border border-evergreen`; `min-[468px]:h-[45px] min-[468px]:rounded-[8px] min-[468px]:px-[10px] min-[468px]:text-[13px]`; `min-[992px]:px-5`; remove tracking 0.005em (D has none). Keep existing `btn-sweep` (`#996c9a`, 0.6s) — verified matching. Desktop widths/heights already match (within 0.4px).

#### P1-4 · Package offers mobile section padding
**File:** `src/app/(frontend)/page.tsx` (`case 'packages'`).
- D'LIFE `#PackageOff { padding:14px 0 15px }`; ≥576 `35px 0 40px`. Ours always `pt-[35px] pb-10` → at 390 height 1236 vs D 1190 (+46 = +21 top +25 bottom). Fix: `pt-[14px] pb-[15px] min-[576px]:pt-[35px] min-[576px]:pb-10`. Everything else inside the cards matches D'LIFE geometry at 390 (350×351 cards, 258 images, 192px TitleBox, 93px CBox, card item 371 with 10px vertical padding; heading 26px mb20; 3 full-width stacked cards) and at 1440 (432 vs 430.6 card width, 280 image, 390 height).
- Desktop content quirks (P2): eyebrow strings “EVERYTHING YOU NEED” / “THE COMPLETE HOME” expand TitleBox to 308.8/309.3px vs D's 265px min-width boxes (D's copy is shorter; CSS same); our sub/main line boxes are 34/43px (leading-none + py-1 per child) vs D 30/41px (padding 4px 0 on `.Align`, line-height normal) → text sits ~3px higher/lower; move `py-1` to wrapper and use `leading-[normal]` on children. ₹ sign uses Roboto vs D's `Source Sans Pro` in `.Sign`. Hover shine matches D (`opacity .7`, 0.95s, 2-stop `.5` gradient, 50% width, skew −25deg) and shadow matches `0 3px 25px rgba(0,0,0,.1)`.

#### P1-5 · What We Do mobile gaps (and button)
**File:** `src/app/(frontend)/page.tsx` (`case 'rooms'`).
- At 390 D'LIFE grid gap is **3px** (`.GridFlx { margin:-1.5px }`, children `padding:1.5px`; outer width 353 at x18.5; tile boxes still x20..370) → tile sizes KITCHEN 350×195, BEDROOM/LIVING **173.5×155**, DINING 350×195, grid 551px. Ours gap **6px** → tiles 172×155, grid 557px, section 715 vs 702 (+13 including 7px button height from P1-3).
- Fix: outer and left-inner grid gaps `gap-[3px] min-[576px]:gap-[6px]`; button fixed via P1-3. Desktop geometry already matches (70/30, 320/320/646, 80px/900 titles, CTA 214.6×45 at y2370.6; D 214.8×45). Optional P2: title `line-height:normal` (D box 94px) vs ours `leading-none` (80px) — same optical center.

#### P1-6 · Video band: live model differs; modal video collapses before metadata
**Files:** `src/components/home/HomeVideoBand.tsx`, `page.tsx` video fallback.
- Dimensions match exactly: frame **1320×750** at 1440 and **350×285** at 390, zero extra section padding. `CTA overlay`: ours has gradient scrim + pulsing white circle (77px @1440, 44px @390) + “Watch Our Story” (24px/300 @1440) + extra title line, and opens a modal. D'LIFE live has no overlay: inline YouTube iframe auto-playing (16:9 → letterboxed with black bars top/bottom inside the 350×285 mobile box), no modal, click `.videoBx` adds `.vdoSec` with no CSS effect. Our overlay values actually match D'LIFE's *commented-out* `.contentBx` CSS (playBtn 34/44/55/66/77/88, watchBtn 12/15/18/22/24). **Decision needed:** keep performance/privacy modal as intentional deviation, or swap to inline YouTube iframe for live parity.
- If keeping modal: add explicit `aspect-video` (or width/height 1920×1080) to the `<video>` — in live 1440 test the video element rendered **1024×0** for several seconds while the 6MB MP4 metadata loaded, leaving an empty dark panel (only title/description visible; at 390 it loaded 358×201 correctly). Give it `aspect-video h-auto w-full` + poster so it never collapses; current close/Escape/background-click/body-lock all work.

#### P1-7 · Factory mobile spacing, image gap, CTA margin
**File:** `src/app/(frontend)/page.tsx` (`case 'factory'`).
- Desktop 1440 is near pixel-perfect: section 612 vs 613; heading 33px at +105; paragraph 16/26 justified at +213, 6-line clamp 156px; Read more.. 15px; CTA 270×45 at +448; images 350.7×350.7 at x658.7 & 1029.3, 20px gap, object-position bottom; hover scale 1.08 matches.
- Mobile 390 differences causing +41px:
  - Section grid `gap-9` (36px) between text/CTA and image column vs D visual **20px** (D CTA bottom 5196 → first image top 5216). Set base `gap-y-[20px] min-[992px]:gap-x-[58px] min-[992px]:gap-y-0`.
  - Image grid gap **10px** vs D **3px** (D `margin:-1.5px`, child padding 1.5px; ≥576 10px, ≥992 20px). Set `gap-[3px] min-[576px]:gap-[10px] lg:gap-[20px]`.
  - CTA wrapper margin-top: D **25px** base (35 ≥468, 55 ≥992) vs ours **35px** base (`mt-[35px] lg:mt-[55px]`) → use `mt-[25px] min-[468px]:mt-[35px] lg:mt-[55px]`. CTA button size fixed by P1-3 (D 242.5×38 vs ours 270.5×45).
  - Read more.. paragraph margin: D `p margin-bottom:5px`; ours button `mt-[6px]` → 5px.
  - Image sizes at 390: both **350×350** square, aligned x20, object-fit cover + bottom ✓.
  - P2: desktop caption inset measured from D's baked art ≈ right 38px / bottom 28px (mobile proportionally ≈26/19) vs ours `right-16px; bottom-14px`; text-shadow ours explicit, D baked. Move inset if visual parity wanted. Breakpoint columns: D switches two columns at ≥992 (Bootstrap lg), ours `lg` = 1024 (992–1023 mismatch).

### P2 — minor typography/spacing/polish

1. **Stats (StatsCircles / page.tsx):** Desktop positions/circles (138px, 18/14px, `#814882`, border `#e2e2e2`, 188px cells) match exactly. Mobile: D `.ProList { margin:-5px }` + `.panel { padding:5px }` → row pitch 128px, **10px gap** between rows, total 381px; ours `mx-[-5px]` + `row-gap:12px` → 383px (+2). Change to negative vertical margin + li padding. D mobile circles at x20/140/260 (D's `.Round` overflows the 110px padded cell left-aligned, ending at x378); ours centered x16/136/256..374 (`justify-center`) — 4px left shift. Optional. Stats heading: D 28px padding 0 40px at desktop, ours 0 20px (no visible wrap difference); add `min-[1200px]:px-10` and mobile first-span 22px markup if strict.
2. **Packages:** see P1-4 quirks. TitleBox width min values match CSS; only copy length differs.
3. **What We Do:** desktop outer grid x60 921/393 gap6 vs D x57 928.2/397.8 (0.6–1.2px rounding); title line-height normal vs none; hover verified identical effect.
4. **Project completion breakpoints:** circle 94px at 468–991 / 150px at 992–1199 vs our 84/100; icon 40px to 1023 vs D 50px from 577; label 15/22 from 1200 vs ours 1024. Desktop/mobile target values otherwise fixed by P1-2.
5. **Testimonials:** badge inset 7px; circle margin/name margin responsive; heading line-height/mb — all in P0-3. Message/name fonts/colors match (20px/16px `#814882`, 15px/13px `#4c4c4c`).
6. **Typography tokens:** D'LIFE standard CTA has 1px border `#814882` and no letter-spacing; ours has no border and `tracking-[0.005em]` (box sizes equal at desktop). Set border + remove tracking in `Button.tsx`.
7. **Hero slide 4 / copy:** add if content parity desired (D 4 slides vs ours 3).
8. **Chrome/footer (outside requested section scope, observed):** D'LIFE footer 1025px desktop / 1005px mobile vs Gracewood 883 / 771; unchanged header/rail/drawer gaps from `docs/parity/01-home.md` remain unless separately assigned.

---

## 2. Interactions & hover audit

| Interaction | D'LIFE live | Gracewood current | Verdict |
|---|---|---|---|
| Hero autoplay/fade | 2500ms, Bootstrap fade, pause false; 4 slides; indicators 10px/22px gap, hidden <576 | 2500ms, 600ms opacity fade, reduced-motion aware; 3 slides; same dot metrics | ✓ timing/controls; slide count P2 |
| Stats rotation | 3s cumulative active step, hover selects & pauses, mouseout resumes; active solid `#814882` + white text | 3s cumulative, hover selects/pauses, resumes; measured active sequence `[0,0,1,1,1,2,2,2]` identical to D | ✓ |
| Package hover | `.PackgBox:hover .ImgBox::after` opacity .7, `shine .95s`, 50% width, skew −25°, `linear-gradient(to right, transparent, rgba(255,255,255,.5))`; no image zoom; CBox shadow 0 3px 25px | Measured identical opacity .7, packShine .95s, 50% width, gradient same (Tailwind `after:` override), no zoom; shadow computed same after ring layers | ✓ |
| What We Do hover | ImgBox bg #fff, img scale 1.1 opacity .2 (.5s), title → #814882 (.5s) | Wrapper scale 1.1 opacity .2, title → #814882, 0.5s | ✓ (visually identical) |
| Blog / testimonial / factory image hover | scale 1.08 (.6s / .5s all) | scale 1.08 (Tailwind `scale` property; 0.6s/0.5s cubic-bezier) | ✓ |
| Button hover sweep | `#996c9a` sweep left→right .6s ease | `#996c9a` sweep .6s; verified transform scaleX(0→1) | ✓ |
| Read more.. (factory) | click toggles `.mOres`, expands text (179→543px, section 612→976), label Read less; second click restores | click expands 156→240px, section 613→697 (shorter copy), Read less → Read more.. | ✓ behaviour |
| Mobile completion carousel | autoplay 6s, 1s slide, rewind, 3-up; connectors visible | autoplay 6s, 0.5s transform, 3-up, rewinds page; **connectors missing** | ✗ P1-2 |
| Video click | inline autoplaying YouTube iframe; `.vdoSec` class has no styling | opens accessible modal with video + description + Instagram/All videos; video 358×201 @390, briefly 1024×0 @1440 while loading | intentional deviation / add `aspect-video` |
| Reduced motion | not explicitly honored on D'LIFE | ours disables autoplay/reveals/pulse | ✓ enhancement |

Swipe/drag exists on D'LIFE Owl carousels (packages, testimonials, blogs, mobile process); our static package grid and (current) static testimonials/blogs lack swipe/loop; fixing P0-2/P0-3 restores it where D'LIFE has it.

---

## 3. Verified parity (no action needed)

- Hero container/height/aspect (702.6 @1440, 728 @390), autoplay interval, dot size/gap/bottom position/colors, dots hidden at 390.
- Stats desktop and mobile circle sizes (138/118), border/colors/fonts, rotation timing and hover logic; desktop heading 28px/400.
- Package cards: image sizes (280/258), TitleBox min-width/min-height & colors, CBox paddings/shadow, 10deg red 2px strike `#d80f0f` across APrice, price font sizes/weights/colors, tagline sizes, hover shine, desktop 3-up and mobile full-width stacking.
- What We Do desktop 70/30 geometry, tile heights (320/320/646), 80px/900 titles, 6px gaps, hover effect, CTA 45px desktop.
- Project completion desktop circle 100px/border `#707070`, active fill `#814882`, icon 50px, label 15/22/300, 3s step/line timing, 6s mobile carousel cadence.
- Editorial desktop background, no padding, 50/50 660px images, row order (text/image then image/text), row 1 no CTA, row 2 CTA 45px, typography 16/26 justified, Read more hidden at desktop (except clipping bug P0-1).
- Testimonials circle 174px desktop / 132px mobile, white 7px ring + shadow `0 3px 20px rgba(0,0,0,.1)`, purple quote badge sizes/colors, name/message fonts/colors, 3.5s autoplay cadence, card hover 1.08, header 40px desktop / 22px mobile.
- Video frame sizes 1320×750 / 350×285; factory desktop layout, heading 33px, 16/26 justified 6-line clamp, images 350.7px square with bottom object-position, hover zoom 1.08; blogs card typography/date/divider/button/heading sizes (22/26→40px) and 350×262 mobile card internals.
- Button sweep colours/duration, read-more labels, focus-visible styles, reduced-motion handling.
