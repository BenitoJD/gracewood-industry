# Parity Audit v2 — 07 Gallery, Projects & Videos

**Reference:** D'LIFE Interiors (`https://dlifeinteriors.com/gallery/`, `/gallery-images/`, `/completed-projects/`, `/home-interior-videos/`, `/celebrity-gallery/`)
**Target:** Gracewood Industry Next.js app (`http://localhost:3000/gallery`, `/projects`, `/projects/chettikulam-courtyard-home`, `/videos`), repo `/Users/benito/Desktop/Gracewoodindustry`
**Mode:** Analysis only (no source files modified by this audit)
**Method:** Live Playwright (Chromium 1243) DOM + computed styles at **1440×900** and **390×844**; hover/click/keyboard interaction probes; Tailwind v4 computed `scale`/`translate` properties checked separately from `transform`; D'LIFE CSS rules from `/tmp/dlife-all.css` + page inline scripts.
**Evidence:** `/tmp/audit2/gallery-projects-videos/` contains all screenshots, scripts, JSON metrics and interaction logs from this audit (copied into a dedicated subfolder to avoid other agents writing to the shared `/tmp/audit2/` root).

---

## 1. Executive summary

The D'LIFE-style *construction* is now present on all four Gracewood pages, and several desktop dimensions already match D'LIFE to the pixel (gallery grid, project row height, carousel slide widths, video wall gutters). The remaining gaps are no longer “missing sections”; they are **fidelity bugs inside the rebuilt sections, a duplicated mobile project row, and content density**.

| Page | Parity state | Biggest remaining gaps |
|---|---|---|
| `/gallery` | **Good desktop grid; hub cards off-fidelity** | Hub title is single-line title-case (D'LIFE: 2-line uppercase “VIDEO / GALLERY”), image 403px vs 414–427px, solid white/purple play disc vs white outline ring, mobile hub button 79×38 vs 60×36; hairline is 1320px not full-bleed 1440px; mobile hub heading wraps to 2 lines; filters add 163/295px before grid |
| `/projects` | **Desktop close; mobile duplicated** | Mobile renders the 255px left label card **and** the main carousel per row → row 803px vs D'LIFE 468px; filters add 165/253px; intro uses a hairline heading that D'LIFE does not have; carousel arrow is Lucide 32px vs D'LIFE 24×78 thin arrow; only 3 projects so no Load More; name/city/pl/pr use wrong breakpoint tokens at 1440 |
| `/videos` | **Wall geometry exact; wall only has 1 tile** | Only 1 landscape video → one tile leaves 2/3 of row blank (D'LIFE: 9 videos in 3×3); “YouTube Channel” button links to Instagram because `site.youtube` is null; mobile CTA buttons stretch 350px instead of fit-content; “Start Planning” navigates to `/contact#enquiry` instead of opening D'LIFE's 5-field planning modal |
| `/projects/[slug]` | **Media interactions work** | Before/After slider is draggable + keyboard accessible, but Chettikulam's “Before” image is a **different room** (living room) from the “After” image (kitchen), making the comparison meaningless; no project has `videoUrl`, so walkthrough video never renders; shared Lightbox lacks a focus trap |
| Unmapped D'LIFE pages | **N/A** | `/gallery-images/` (189 photos, no hub) and `/celebrity-gallery/` (8 groups × 6 photos) have no Gracewood route; D'LIFE aliases (`/completed-projects/`, `/home-interior-videos/`) 404 |

### P0 / P1 / P2 counts
- **P0:** 3 (mobile project row duplication; 1-vs-9 video wall content; 3-project dataset / no Load More)
- **P1:** 7 (hub card fidelity, full-bleed headings/wrap, banner geometry/caption, projects intro/filters/desktop tokens, videos CTA/modal/link, before/after media, shared focus-trap)
- **P2:** 10 polish/alias/tablet/tile-size items (details in §10)

---

## 2. D'LIFE live runtime caveat (verified again in v2)

D'LIFE's front end is still shipping **dead JavaScript** in headless/desktop Chromium:

- `window.jQuery === "undefined"` and `jQuery.fn.fancybox` is undefined at both 1440 and 390 on all five URLs.
- The page's jQuery/Splide/Fancybox inline scripts are emitted as `<script type="nitropack/inlinescript">` and never execute; only Tidio (`code.tidio.co/...js`) is a normal external script.
- `img.nitro-lazy` placeholders (270 on `/gallery/`, 913 on `/completed-projects/`) use `data:image/svg+xml` `src` until `nitro-lazy-src` is copied over; `[data-aos]` elements carry AOS hidden transforms.
- Consequently `/gallery/` renders no grid items and `/completed-projects/` renders no carousels until forced. Forced captures and measurements below copy `nitro-lazy-src` → `src`, add `.aos-animate`, and slice the first 16/6 gallery items or 4/3 project rows as the D'LIFE scripts intend.
- D'LIFE carousel motion cannot be observed live (Splide never mounts; dead-state slides compute 594.7px wide — **not** the intended geometry). Target slide/rail numbers are derived from D'LIFE CSS + the inline Splide config (`type:"loop", perPage:2, autoplay:true, interval:2000, pagination:false`): track 982px − 170px right padding = 812px → **406px slides** (398px image inside 4px side padding). Gracewood's 406px slides / 398px images confirm that derivation.

### D'LIFE forced-state targets actually measured (new/confirmed in v2)

| Metric | D'LIFE 1440 | D'LIFE 390 |
|---|---|---|
| `/gallery/` doc height (16 items revealed) | 3902px | 6325px (6 items) |
| `/gallery-images/` doc height (16 revealed) | 2922px | 4213px (6) |
| `/completed-projects/` doc height (4 desktop / 3 mobile rows revealed) | 3663px | 4480px incl. dead-JS gap |
| `/home-interior-videos/` doc height | 2674px | 4387px |
| `/celebrity-gallery/` doc height | 8221px | 6749px |
| Banner height | **502.5px** all pages | **678.8px** gallery/completed (428×745 portrait); **542.7px** videos (1006×1400 portrait) |
| Gallery hub heading wrapper | x=0, w=1440 (hairline full viewport) | x=0, w=390, 1 line 28px high |
| Gallery hub cards | 429.3×808; images 427 / 427 / 414 | 350×648.5 / 648.5 / 670.5; images 337.5 |
| Gallery grid item / tile | 331.5×276 / **325.5×270**; 3px padding | 356×276 / **350×270**; 1 column |
| Videos wall item / tile | 445.3×257.5 / **429.3×241.5**; 8px padding | 362×208.9 / **350×196.9**; 6px padding; 1 col |
| Videos ytBtn / MainBtn | 344.8×45 / 244.8×45 | **299.6×38 / 219.2×38 (fit-content, centered)** |
| Completed intro / first row y | h1 y572.5, copy y645.5 h104, btn y781.5, row y874.5 | h1 y713.8, copy y794.8 h330, btn y1154.8, row y1216.8 |
| Completed row | 426px high, pad 46 0 50, y-step 426 | **468px high**, y-step **500px** (32px gap), white bg, no padding |
| Completed mobile main / thumbs | — | 350×395 + 3px + 70px thumbs (5-up, 70px each, 1.5px padding) |
| Load More | 165×43, right aligned, margin-top −35px | gallery 142×39 r3; completed **117×32 r3, margin-top −22px**; font 15 |

---

## 3. Shared components

### 3.1 Inner banner (`PageHero.tsx`)

| Check | D'LIFE live | Gracewood live | Verdict |
|---|---|---|---|
| Height ≥468px | Natural image ratio: 1920:670 → 503@1440, 419@1200, 346@992, 268@768 (`#InnerBanner{height:auto}` + `<picture>` source ≥468px) | Fixed: 540 (<468), **620 at 468–767**, **503 ≥768** | **P1** tablet & 468–767 mismatch |
| Height <468px | Separate portrait `<picture>`: gallery/completed 428×745 → **678.8@390**; videos 1006×1400 → **542.7@390** | Same landscape image; fixed **540@390** for all | **P1** |
| Caption position | `.caption` full-height flex-end then `translateY(-70px)` ≥992, `-45%` <468. At 390 gallery title y277.4 h96 (bottom 373.4 = 55% of 678.8); completed title y309.4 h64 (2 lines) | Positioned with `pb-10` (40px) at mobile; gallery title y403 h97; **projects title wraps to 3 lines** (`Timely Project / Completion / Ensuring Satisfaction`) because of `max-md:pr-[64px]` leaving 306px | **P1** |
| Caption typography | 52/56 w500 desktop, 26/32 mobile; strong line `border-bottom:2px solid #fff`; span w300; text-shadow 0 1px 3px rgba(0,0,0,.5) | 52/56 w500 desktop / 26/32 mobile; `border-b-2 pb-0.5`; `em` w300. Title block 1024×114.1@y318.9 vs D'LIFE 952.3×112@y320.5 | Match, except +2px from `pb-0.5` / `em` margin |
| Overlay | No gradient overlay on inner banner | `bg-gradient-to-t from-black/55 via-black/15 to-black/5` darkens bottom half | **P2** (D'LIFE banners are visibly brighter) |
| Videos banner | Image-only, no caption | Caption “Homes. Factory. Craft. / See It All in Motion” | **P2** decision (keep brand line or use `variant="imageOnly"`) |
| Crumbs/eyebrow/desc | None | None (already fixed) | Pass |

**Fix (`src/components/layout/PageHero.tsx`):**
- Replace fixed height classes with aspect-driven banner: desktop ≥468px `h-auto aspect-[1920/670]` (302? compute: 1440/2.866 = 502.4 → keep 503 equivalent); <468px `aspect-[428/745]` for gallery/projects (or new `mobileAspect` prop; videos `aspect-[1006/1400]`), using a real mobile image prop.
- Caption: full-height absolute flex-end wrapper with `translateY(-45%)` (<468), matching D'LIFE. Remove `max-md:pr-[64px]` (reserve only ~20px so “Timely Project Completion” fits its measured 308px on one line at 390) and remove `pb-10` mobile. Desktop keep `pb-[70px]`.
- Reduce/remove the dark gradient for D'LIFE parity (`from-black/25 via-transparent to-transparent` or none), keep `text-shadow`.
- Remove `pb-0.5` on the underline span if exact 112px block height is desired.

### 3.2 LineHeading / hairline (`src/components/ui/Section.tsx`, `src/app/(frontend)/globals.css`)

| Check | D'LIFE | Gracewood | Verdict |
|---|---|---|---|
| Wrapper / hairline width @1440 | **x=0 → w=1440** full viewport | **x=60 → w=1320** (inside `Container`) | **P1** |
| Mobile hub heading @390 | “ACTUAL PROJECT PHOTOGRAPHS” 22/28 w700, **1 line** (wrapper w390, h1 fit-content) | 22/28 w700, **2 lines** (wrapper 350 minus 24px padding → 326px available; h=56.6) | **P1** |
| Interior Gallery heading | Desktop 34/38 w400, pad 0 32px, span 700; mobile **24/28 w400**, span 700, pad 0 12 | Desktop 34/38 w400, pad 0 32, strong 700; mobile **22/28 w700 + strong 700** (all bold) | **P2** |
| Completed projects intro | Plain centered h1 (34/38 w400 desktop; 22/28 w700 mobile; 2 lines), **no hairline** | Uses `LineHeading` → hairline + 45px bottom margin | **P1** |

**Fix (`Section.tsx` / `globals.css`):**
- Make `.dl-line-heading` full-bleed: `width: 100vw; max-width: none; position: relative; left: 50%; transform: translateX(-50%);` (ensure `overflow-x: clip` on `html/body`) and keep `::before` spanning 100% of the wrapper. This fixes both the shorter hairline and the mobile wrap without changing markup.
- Wide variant: under 576px set `font-size: 24px; font-weight: 400;` (keep `strong { font-weight:700 }`), matching D'LIFE interior heading.
- `/projects` intro must not use `LineHeading` (see §5).

### 3.3 Buttons/utilities
- `.dl-btn-main`, `.dl-load-btn`, `.btn-sweep` match D'LIFE desktop values and hover sweeps (verified: background `#996c9a`, `::before` scaleX 0→1 over 0.6s; Load More hover text/chevron white). Good.
- `.dl-load-btn` needs a project-mobile variant or utility override (`117×32`, r3, 15px, padding 0) for `/projects` Load More.

---

## 4. `/gallery` — hub + interior grid

### 4.1 Hub cards (`.ProjectSec`)

| Element | D'LIFE 1440 / 390 | Gracewood 1440 / 390 | Status |
|---|---|---|---|
| Grid | 3 cols, card w429.3, 16px gutters, shadow `0 3px 25px rgba(0,0,0,.1)` | Same 429.3 w, 16px gap, same shadow | Pass |
| Card height | **808px** (bodies 381/381/394; all equal height) | **729.9px** (bodies 327) | **P1** |
| Image area | **427 / 427 / 414px** high (natural 786×758 = 1.037 ratio; flex makes cards 0/1 427) ; mobile **337.5** | **402.9px** (`aspect-[536/503]`); mobile **328.4** | **P1** |
| Play icon | 82×82 (mobile 56) white **outline ring + white triangle** (`playBtnWhite.svg`, stroke 4 at 120 scale, transparent fill) | 82×82 (mobile 56) **solid white/95 disc + purple Lucide triangle + drop shadow** | **P1/P2** |
| Title | `<h5>` **32/38 w400**, first line regular, second line span w900; **desktop has `<br>` → 2 lines, 76px high** (“VIDEO” / “GALLERY” uppercase); mobile `<br>` hidden → one line 29px | 32/38 w400, span w900, but **no `<br>` / no `uppercase`** → single line “Video Gallery” **38px high** | **P1** |
| Body padding | 35px 30px 42px desktop; 30px 30px 40px mobile | Same | Pass |
| Copy | 16/26 #4c4c4c justify desktop; **15/22 mobile**; heights 130/130/156 desktop (5/5/6 lines); margin-bottom 25px ≥576 | 16/26 justify both; heights 104/130/104 (4/5/4 lines); `mb-[22px]`; mobile 16/26 | **P1** |
| View button | Desktop 78.8×38, 17px/400, r8, pad 9 20; mobile **60.1×36, 13px/400, r5, pad 9 15** | Desktop 79×38, 17/400, r8, pad 0 20; mobile **79×38, 17/400, r8, px 20** | **P1** (mobile) |
| Links | `/home-interior-videos/`, `#galleryList`, `/completed-projects/` | `/videos`, `#interior-gallery`, `/projects` | Pass |
| Hover | image `transform: scale(1.08)` 0.6s; Our `scale:1.08` (Tailwind v4 `scale`) verified | Works | Pass |

**Fix (`src/app/(frontend)/gallery/page.tsx`):**
- Title: `{card.titleTop} <br className="hidden lg:block" /> <span className="font-black">{card.titleBottom}</span>` with `uppercase` class on h2. Result: desktop 2 lines / 76px, mobile 1 line; raises card height by 38px.
- Image wrapper: `aspect-[536/503]` → `aspect-[786/758]` (or natural auto) gives 414px desktop / 337.5px mobile; to match D'LIFE's 427px on cards 0/1 either allow flex growth (`flex-1` / `min-h` layout) or set wrapper `aspect-[786/758]` plus copy length; do not use 536/503.
- Copy: extend copy to 5–6 lines at 429×369 (D'LIFE 130/130/156px) or set `min-h-[130px]` (third card `xl:min-h-[156px]`) so cards reach ≈808px; add `text-[15px] leading-[22px] sm:text-base sm:leading-[26px]`, `mb-[22px] sm:mb-[25px]`.
- Button: `h-9 min-w-0 rounded-[5px] px-[15px] text-[13px] sm:h-[38px] sm:min-w-[79px] sm:rounded-[8px] sm:px-5 sm:text-[17px]`.
- Play icon: replace the span+Lucide with a 56/72/82/100px inline SVG of `playBtnWhite.svg` (circle r58 stroke `#fff` width 4 in 120 viewBox + white triangle, transparent fill) or local asset; remove shadow.

### 4.2 Interior gallery grid + lightbox

| Check | D'LIFE | Gracewood | Status |
|---|---|---|---|
| Grid desktop @1440 | 4 cols ≥1200; 3 ≥768; 2 ≥576; 1 <576; li 331.5 with p3; tile **325.5×270**; list x57 | **Exact match** (li 331.5×276, p3, tile 325.5×270, list x57) | **Pass** |
| Tile mobile @390 | **350×270** fixed height (all widths `height:270px`) | 350×**262.5** (`aspect-[4/3]`, 270 only at `xl`) | **P2** |
| Initial / Load More | 16 desktop, 6 mobile; +4 / +3; Load More 165×43@1440, 142×39 r3@390, right aligned ≥992, centered mobile; margin-top 20 | **Verified:** 16→20→21 desktop; 6→9→12→15→18→21 mobile; button hides at end; count line updates; geometry 165×43 / 142×39 | Pass (content only 21 → second click reveals 1; D'LIFE has 266) |
| Tile hover | overlay rgba(0,0,0,.5) + 45×45 white zoom icon + img scale 1.06, 0.6s | overlay black/50 + 45px Lucide `ZoomIn` (stroke 1.25) + `scale:1.06`, 0.6s; verified on hover | Pass |
| Filters | None | 3 rows Room/Style/City, 36px rounded-3px pills, count line; **163px tall desktop / 295px mobile** inserted between heading and grid; URL `?room=&style=&city=` via `replaceState` | P2 decision / simplify mobile |
| Lightbox | Fancybox: backdrop rgba(30,30,30,.9); `buttons:["close"]`, `loop:false`, `protect:true`, `infobar:false`; desktop fit-content, mobile cover | Custom: bg `#1e1e1e/95` + blur; counter + close + prev/next (hidden at ends, no loop), `object-contain`, caption + meta; Esc/←/→ + body lock + focus restore **verified**; backdrop click closes | Keep ours; **P2** focus trap missing + alpha 0.95 vs 0.9 |
| Total images | 266 on `/gallery/` (189 on `/gallery-images/`) | 21 (15 album + 6 project shots) | P2 content |

**Interaction evidence:** filter clicks update count/URL/items correctly (`Kitchen` → 8 of 8 desktop / 6 of 8 + Load More mobile; `+ Contemporary` → 3 of 3; reload with query works; toggling removes dimension; empty state `Factory + Coastal` shows “No photos match…” and Clear all resets to 16/6). Lightbox counter `1 / 21 → 2 / 21 → 1 / 21`, `Previous photo` absent at index 0, Esc closes, focus returns to `Open photo: …`, body overflow restored. Focus trap **fails**: Tab from `Next photo` moves to footer buttons behind the dialog.

### 4.3 Mobile heading wrap
GW’s “ACTUAL PROJECT PHOTOGRAPHS” wraps into two lines at 390 (heading h56.6 vs D'LIFE 28) solely because `LineHeading` lives inside `Container` (350px minus 24px text padding = 326px). The full-bleed `LineHeading` fix in §3.2 brings available width to 390 → single line, matching D'LIFE. Also set `.dl-line-heading` `margin-bottom: 1.375rem` (22px) at base for gallery hub (currently 24px).

---

## 5. `/projects` — completed projects showcase

### 5.1 Desktop @1440

| Check | D'LIFE | Gracewood | Status |
|---|---|---|---|
| Banner | 502.5; title 2 lines “Timely Project Completion / Ensuring Satisfaction” | 503; title 52/56.4 w500 + em w300; matches except 114 vs 112 block height | Pass (desktop) |
| Intro block | Section pad 70px 0 52px; `.HeadingSec` mb 48; **plain h1** 34/38 w400 centered, **mb 35px, no hairline**; copy 16/26 justified 1320px wide, **h=104** (4 lines); MainBtn 221.5×45 at y781.5, **mt 32px**; first row y874.5 | Section pt70 pb46; `LineHeading` (hairline 1320 + mb45) h1 34/38 w400; copy h=**52** (2 lines); button 221.5×45 exact at y740.6, mt 32; then **filters 165px tall**; first row y996.6 | **P1** |
| Heading copy | “14000+ Completed Projects Across India” | “**3+** Completed Projects Across Tamil Nadu & Kerala” (`+` when only 3 exist) | **P2** copy |
| Rows | 36 rows; initial 4 desktop, Load More +2; row 426px, pad 46 0 50, odd `#f8f8f8`, even white; y-step 426 | 3 rows (no Load More); row 426px, pad 46 0 50, odd `#f8f8f8`, even white; y-step 426 | Desktop row **Pass**; content/Load More **P0** |
| Left label card | 320×330; name **22px/500 #b351b5**, mb 6; city **16px/300 #fff**; cnt pb 15 | 320×330; name **24px** (`xl`), city **18px**; mb 6/6; pb 15; gradient overlay + link to detail (enhancement) | **P2** sizes at 1440 |
| Right column | `.ritSec` w1000, `padding-left:18px`; splide x398 w982; track pr **170px**; rail `.projectSplide::after` **166px rgba(0,0,0,.7)**; arrow **24×78, right 45px**, thin 2px-stroke white arrow SVG (`arrwwhite.svg`); slides 406, px4 (8px gaps), image 398×330 | `.ritSec` w1000, `xl:pl-[22px]`; viewport x402 w978; clip `pr-[166px]`; rail 166 `black/70`; arrow hit 24×78 at right 44px but **32×32 Lucide ChevronRight**; slides 406, px4, image 398×330 | **Mostly pass**; fix pl 18 / pr 170 / right 45 / 22×16 name-city / thin arrow **P2** |
| Autoplay / controls | Splide loop, perPage 2, autoplay 2000ms, pagination off, prev hidden, next advances | **Verified:** track `translate3d(0 → -50% → -100%)` at ~2.1s/4.1s; pause on mouse hover held for 2.6s; arrow click advances; loops `(a+1)%count`; 5 slides rendered (3 + 2 clones) | **Pass** (pause-on-focus not implemented; enhancement) |
| Load More | 165×43 right, `margin-top:-35px`; style matches | No Load More (only 3 rows). When data ≥5, container `lg:-mt-[35px] lg:pb-4` uses same button | **P0** content; remove `pb-4` if exact |

### 5.2 Mobile @390 — **P0 defect**

| Check | D'LIFE | Gracewood | Status |
|---|---|---|---|
| Banner | 678.8 high; title 2 lines (64px) at y309 → bottom 373 | 540 high; 3 lines (97px) at y403 → bottom 500 (`max-md:pr-[64px]`) | **P1** |
| Intro | pad 35 0 46; h1 22/28 w700 2 lines; copy 15/22 justified h330; btn 197.7×38 y1154.8; first row y1216.8 | pt36 pb46; h1 22/28 2 lines; copy h154; btn 197.7×38 exact; filters 253px; first row y1179.6 | **P1** intro copy/filters |
| Row structure | **Only `.slideSec`**: main 350×395 + 3px gap + thumb strip 350×70 = **468px**, followed by **32px** gap (y-step 500); row **no padding, no stripe background**; container x20 | **Left label card 350×255 (visible) + 16px gap + `.slideSec` 350×395 + 3px + thumbs 3×114.7×70 = 739px + py32 = 803px**; row stripes alternate `#f8f8f8`/white; y-step 803 | **P0** |
| Main slide | Cover 350×395; gradient `linear-gradient(transparent,#000)` 115px; overlay cnt bottom padding **15px**; name 20/500 #b351b5 mb5; pos 14/300 #fff | 350×395; overlay bottom 12px; `from-black/80` 115px; name 20/500, pos 14/300 | **P2** (12→15, full black bottom) |
| Thumbnails | Splide `ProThumb`: `perPage:5`, height **70px** (120 ≥576), px 1.5 each (3px gutters), autoplay 2000ms synced with main, rewind; all full opacity; arrows hidden; 5 slots (70px each) | 3 buttons `flex-1` → **114.7×70** each with 3px gaps; inactive `opacity-60`; click syncs main (verified); autoplay continues after touch tap (verified) | **P2** 5-up geometry / opacity |
| Row Load More | 117×32, radius 3, 15px, right aligned, `margin-top:-22px`; 3 initial +1 mobile | Uses `.dl-load-btn` 142×39 r3 15px, container `mt-5`; not visible with 3 projects | **P2** (with content fix) |

**Verified mobile interaction:** touch-tapping thumbnail 2 switches main image to `…-gallery-1.jpg` and `aria-current="true"` on thumb index 1; after 2.6s autoplay advances to image 0 (touch tap does not permanently pause). In mouse-emulated mobile (hasTouch + Playwright `.click()`), `mouseenter` pauses the row; real touchscreen tap does not.

**Fix (`src/components/projects/ProjectShowcase.tsx`):**
1. Hide the left label card at mobile: add `hidden lg:block` to the first `<Link>` (it already only needs to show inside the desktop split at ≥1024; if aligning D'LIFE's 769 breakpoint, use `hidden min-[769px]:block`).
2. Row: `className={cn('w-full bg-white mb-8 last:mb-0 lg:mb-0 lg:py-[46px] lg:pb-[50px]', index % 2 === 0 ? 'lg:bg-[#f8f8f8]' : 'lg:bg-white')}`. Remove unconditional `py-[32px]` and mobile stripes.
3. Mobile thumbs: use 5 slots: `className="relative h-[70px] w-1/5 flex-none overflow-hidden min-[576px]:h-[120px]"`; wrap strip in `overflow-hidden` and translate/horizontally page by active index when images >5; drop `opacity-60` or replace with a non-dimming indicator. Active click still sets `active`.
4. Overlay: `bottom-[15px]` and gradient `from-black via-black/60 to-transparent` (115px).
5. Desktop tokens: use `min-[1441px]` (not `xl` 1280) for name 22→24, city 16→18, pl 18→22; clip `pr-[170px] xl:pr-[170px] min-[1441px]:pr-[210px]`; arrow `right-[45px]`, thin SVG `25×78` stroke 2 (no Lucide 32px chevron). At 1440 target: name 22px, city 16px, pl 18px, pr 170px, rail 166px, slides 406px.
6. Load More container: `mt-[-22px] lg:-mt-[35px]`; add mobile class overrides on button (`.dl-load-btn` + `max-lg:min-w-[117px] max-lg:h-8 max-lg:text-[15px] max-lg:px-0`).

### 5.3 Projects intro/filter fix (`src/app/(frontend)/projects/page.tsx`)
- Replace `<LineHeading as="h1">…</LineHeading>` with a plain centered `<h1>`: `text-center text-[22px] font-bold leading-[28px] text-black md:text-[34px] md:font-normal md:leading-[38px] mb-[25px] lg:mb-[35px]`. Remove hairline and the default 45px bottom margin.
- Copy: add 2 more sentences so desktop copy reaches ~4 justified lines (h≈104; current 2 lines/52px, mobile 154 vs 330); keep 15/22 mobile, 16/26 desktop.
- Spacing: intro container `mb-6 lg:mb-12` (24/48) so first row lands at 874.5 desktop after the 32px button gap; remove duplicate section bottom padding before rows.
- Heading wording: drop the “+” for the real count (“3 Completed Projects…” / “Completed Projects Across Tamil Nadu & Kerala”); if count is dynamic, use `{projects.length}` not `{projects.length}+`.
- Filters: currently 165px desktop / 253px mobile (`border-t` + 3 rows) inserted between intro and rows. D'LIFE has none. Either keep as a compact single-row/scrollable chip bar or collapse under a `Filters` toggle below `lg`; at minimum remove the top border/gap cost on mobile. Square 3px active `#814882` pills already match D'LIFE language.
- Seeds: add ≥3 more projects (target ≥6) in `src/scripts/seed-data.ts` `PROJECTS` so desktop initial 4 + Load More 2 (and mobile 3 +1) is demonstrable, and each project has ≥5 images so the 2-up carousel and 5-up thumb strip behave like D'LIFE.

---

## 6. `/videos` — video wall, CTA row, reels

| Check | D'LIFE | Gracewood | Status |
|---|---|---|---|
| Banner | 502.5 desktop / 542.7 mobile, **no caption** | 503 / 540, caption “Homes. Factory. Craft. / See It All in Motion” | **P2** |
| Section padding | 55 0 90 desktop; 25 0 50 mobile | **Exact** (55 0 90 / 25 0 50) | Pass |
| Heading | h1 “VIDEO GALLERY” 34/38 w400, full-width hairline x0 w1440; wrapper mb 60 (titleSec), 35 mobile; no copy | 34/38 w400, wrapper mb 60, mobile 22/28, 35; **hairline only 1320px** | **P1** via LineHeading |
| Wall count | **9 videos = 3×3** | **1 landscape video** + 6 portrait reels | **P0 content** |
| Wall geometry | margin −8 (desktop) / −6 (<1200); item 33.33% p8 (≥1200)/p6; tile 16:9 **429.3×241.5** desktop, **350×196.9** mobile; 1 col <468, 2 ≥468, 3 ≥768; flat, no captions/shadow/play icon; only `.6s` transition, no hover scale | margin −8 / −6; item 445.3×257.5, tile **429.3×241.5** desktop; mobile 362×208.9 / **350×196.9**; 1 col <468, 2 ≥468, 3 ≥768 | **Geometry exact**; count **P0** |
| Wall hover | none | `scale:1.06`, 48px white/90 play disc fade-in, 15% dark overlay (verified) | P2 enhancement (keep or remove for strict parity) |
| CTA row | `btnGrp` pt 95 desktop / 35 mobile, margins −7 −9, child padding 7 9; centered; buttons fit-content even on mobile | Same margins/padding/pt; desktop buttons fit-content | Geometry pass |
| ytBtn | 344.8×45 / **299.6×38 mobile**; 13/500 desktop, 12/500 mobile; border #4c4c4c, r8/r5, pad 9 20/9 15; text “View More Videos on Our Youtube Channel” + 36×25 full-color YouTube image; href YouTube channel; hover sweep white + purple text/border | 347.8×45 (3px wider from “YouTube” capitalization) / **350×38 full width** (`w-full`); svg 36×36 box (visual shape ~36×25) red; **href `https://www.instagram.com/gracewood_industry`** (`site.youtube` is null at `getSiteSettings()`); hover sweep ok | **P1 link bug**; **P1 mobile width**; P2 3px text |
| MainBtn | 244.8×45 / **219.2×38 mobile** fit-content centered; opens **#Planning modal** (Bootstrap dead live, forced measured: white card 450×567 r10, title 20/500 “Start Planning Your Home Interiors”, divider, intro “Please fill out the enquiry below and we will get back to you as soon as possible”, 5 fields 370×50 r5 1px #707070 15px pad 10 20 [Name, Contact Number 1, Contact Number 2, Email Address, Project Location] 10px gaps, Submit 370×45 r8 purple 15/500, close X 20×20; backdrop rgba(54,54,54,.8)) | 244.8×45 exact desktop; **350×38 full width** mobile; `<Link href="/contact#enquiry">` → navigates away (verified final URL `/contact#enquiry`, no modal) | **P1 interaction**; **P1/P2 mobile width** |
| Video modal | Fancybox iframe YouTube embed (`youtube.com/embed/{id}`), close-only, loop false, full-viewport mobile | Custom overlay z-80 bg `#170d18/95` + blur; wall video is `<video>` mp4 1024×576 (no YouTube items seeded → no iframes); title/description/Instagram link; Esc/backdrop/close button/body lock **verified**; **focus returns to BODY, not tile; Tab not trapped** | Works; **P2** focus restore/trap |
| Mobile modal sizes | Fancybox iframe fits viewport | Wall modal `<video>` 358×201 @x16,y229; reel modal 358.8×637.9 (max 80vh) | Pass |
| Reels | None | 6 portrait reels; 6-col xl (206.7×367.4 each, grid 1320), 2-col mobile (167×296.9); “REELS FROM THE FACTORY FLOOR” + Follow on Instagram; duration badges; always-visible play disc; modal opens mp4 + “View on Instagram” | **Keep as secondary enhancement** |
| Order | Wall → CTA row → footer | Wall → CTA row → reels → footer (`ctaBeforeReels:true`) | Pass per prior recommendation |

**Fixes (`src/app/(frontend)/videos/page.tsx`, `src/components/videos/VideoGallery.tsx`, seed/DB):**
1. **P0 content:** add 8 landscape videos so wall has **9** (3×3) — use YouTube IDs (`youtubeUrl`) or mp4 + poster with `orientation:'landscape'`; currently only “Inside Gracewood: From Raw Boards to Finished Interiors” is landscape. Keep 6 reels as secondary.
2. **P1 link:** `site.youtube` is unset (`src/globals/SiteSettings.ts` has field; `src/scripts/seed.ts` only seeds instagram). Seed the real YouTube channel URL into `socials.youtube`, and do **not** fall back to `instagramUrl` for a button labelled “YouTube Channel”. If Gracewood has no channel yet, relabel button to Instagram / hide it, or link to `/videos`.
3. **P1 modal:** add `PlanningModal` (client) wired to MainBtn; reuse existing lead API/server action. Match D'LIFE forced spec: 450px white card r10, backdrop `rgba(54,54,54,.8)`, header 20/500 + close X, 5 inputs 50px r5 `#707070` 15px, submit 370×45 `#814882` r8 15/500, Esc/backdrop close, body lock, focus trap + restore. Use native `<button type="button">` (not Link) to open.
4. **P1 mobile width:** remove `w-full` from ytBtn and MainBtn anchors (keep wrapper `w-full` so they center as fit-content, like current `.dl-btn-main` width fit-content + `mx-auto`): target 299.6×38 / 219.2×38 at 390; add `max-lg:mx-auto`.
5. **P2:** match “Youtube” capitalization if exact width desired (344.8px), or accept 347.8px. Add video modal focus restore (`triggerRef`/last focused) and Tab trap. Decide on hover scale/play disc (D'LIFE has none) and banner caption (D'LIFE textless).

---

## 7. `/projects/[slug]` — project detail components

D'LIFE has no project detail page, so this is judged against D'LIFE-grade media conventions and the prior parity plan.

| Component | Measured / verified | Status |
|---|---|---|
| Hero | 503px desktop / 540 mobile; title 1 line 56px at 1440; 2 lines (64px) mobile; no crumbs/eyebrow/desc | Fine (mobile fixed banner height covered by shared PageHero item) |
| Facts strip | #f8f8f8 strip 93px desktop (4 × 330px cells) / 162.6px mobile (2×2), labels 11px uppercase #818285 with purple icon, values 17/19px | Pass |
| Main grid | `lg:grid-cols-[minmax(0,1fr)_320px]` at 1440: main 960, aside 320; mobile stacked; aside sticky `top-28` | Pass |
| Hero image | 960×600 16/10 rounded-panel | Pass |
| Story | Brief / Approach / Result blocks; result sand box with left brass border | Pass |
| Before/After | 960×600 desktop (350×218.8 mobile); `role="slider"`, `tabIndex=0`, aria 0–100; pointer drag 75%→25% produced `aria-valuenow="25"` & clip `inset(0 75% 0 0)`; keyboard ArrowLeft/Right ±5, Home/End work; labels Before (black/70) / After (#fcc524); 44px white handle with brand purple arrow; 2px divider; flush rounded-2px frame | **Component pass**; **content fail (P1)** |
| Before/After content | Chettikulam “Before” (`project-chettikulam-courtyard-home-before.jpg`) is a **living room**; “After” (`project-…jpg` hero) is a **kitchen**. Slider compares unrelated rooms. | **P1 content** |
| Walkthrough video | `project.videoUrl` exists on Projects collection (`src/collections/Projects.ts:94`) and page renders iframe/video when set, but **no project has `videoUrl`**; 0 iframes/videos in DOM | **P2 content** (seed at least one) |
| Room by room | 2 images 472×354 desktop 2-col grid; mobile 350×262.5 1-col; hover overlay 50% + 45px zoom + scale 1.06 verified; click opens `Lightbox` at 1/2; ArrowRight → 2/2; Esc closes and restores focus to `Open photo: Kitchen` | Pass |
| Lightbox focus trap | Tab leaves dialog into footer links (shared `Lightbox.tsx`) | **P2 a11y** |
| Testimonial | 5 stars, quote 24px desktop, author/home/city, “Verified client” chip; card border-line | Pass |
| Sidebar | Project snapshot (359px), Scope (222), Materials (210) cards; estimate brass button; sticky | Pass |
| Related projects | 2 cards at 1440 each **648×664.5** (image 646×484.5, 2 cols); mobile 350×441; images load (475×356 natural); hover shadow → `0 12px 36px rgba(0,0,0,.16)`; images were blank only in fast full-page capture, they load in normal scroll | Pass (large but fine; no empty 3-col hole) |
| Page height | 5050px desktop / 5835px mobile | — |

**Fixes:**
- **P1 content:** regenerate/replace each project's `*-before.jpg` so it shows the same room/angle as the corresponding after image (Chettikulam before should be the kitchen scene, not a living room). Files: `media/project-*-before.jpg` + seed references in `src/scripts/seed.ts` / seed-data.
- **P2:** set `videoUrl` on at least one project (e.g., Chettikulam → existing factory/home walkthrough YouTube or MP4) to exercise the walkthrough block; verify iframe uses `youtube-nocookie` via `youtubeEmbed` and add rounded/frame styling consistent with hero image.
- **P2 a11y:** add focus trap to shared `Lightbox` (used by `/gallery` and project gallery).

---

## 8. Unmapped D'LIFE pages / route aliases

| D'LIFE URL | Live measurement | Gracewood | Recommendation |
|---|---|---|---|
| `/gallery-images/` | Same banner + “Interior Gallery” grid only (no hub); 189 items, 16 initial +4, docH 2922 forced; same CSS as `/gallery/` grid | **404** | Optional P2: add `redirects()` in `next.config.ts` `/gallery-images` → `/gallery#interior-gallery` (or a lightweight alias page). Canonical Gracewood page is `/gallery`. |
| `/celebrity-gallery/` | 8 named groups × 6 photos = 48 tiles; left heading 27/38 w700 + full hairline, 3 cols ≥576 (434×325@1440, 9px gutters), 2 cols mobile (173×140); docH 8221 | **404** | Likely intentional (privacy / no celebrity clients). If parity needed, requires new route + content; otherwise record as intentionally omitted. |
| `/completed-projects/`, `/home-interior-videos/` | D'LIFE canonical paths | 404 (Gracewood uses `/projects`, `/videos`) | Optional P2 301 redirects for D'LIFE-URL backlink parity. |
| `/projects/chettikulam-courtyard-home` etc. | No D'LIFE equivalent | 200 | Gracewood-only SEO addition; keep. |

---

## 9. Interaction verification summary (Gracewood live)

| Probe | Result |
|---|---|
| Gallery hub hover (card image) | `scale:1.08` after 700ms; View button sweep `::before` matrix(1) + `#996c9c` fill, white text — **pass** |
| Hub links | `/videos`, `#interior-gallery`, `/projects`; anchor scrolls to grid (lands 230px below top due scroll-margin/scroll-padding; acceptable), hash `#interior-gallery` — **pass** |
| Gallery tile hover | overlay opacity 1 (`black/50`), zoom opacity 1 (45px), image `scale:1.06` — **pass** |
| Gallery lightbox | opens `1 / 21`; focus `Close`; body overflow hidden; ArrowRight `2 / 21`; ArrowLeft `1 / 21`; prev hidden at index 0; Esc closes + focus restored; body overflow restored; filtered lightbox `1 / 3 → 3 / 3` with Next hidden at end — **pass**; Tab escapes dialog — **fail (P2)** |
| Gallery filters | Room Kitchen 8/8 desktop, 6/8 + Load More mobile; + Contemporary 3/3; URL query sync; reload restores; toggle off; empty state; Clear all restores 16/6 — **pass** |
| Gallery Load More | desktop 16→20→21; mobile 6→9→12→15→18→21; hides at exhaustion — **pass** |
| Projects autoplay | 0% → −50% → −100% at ~2.1/4.1s on all rows — **pass** |
| Projects pause on hover | hovered row held at −100% for 2.6s while others advanced — **pass** |
| Projects arrow | click advanced row 0 by one slide — **pass** |
| Projects mobile thumbs | 3 thumbs rendered; click thumb 2 sets `aria-current` + swaps main image; autoplay resumes — **pass** (geometry/opacity differ, P2) |
| Projects filters | `Coastal` → URL `?style=Coastal`, 1 row, all 3 active “All” reset links work, no Load More — **pass** |
| Videos wall/reel modal | opens, title/description/link, `<video>` controls/autoplay, body lock, Esc/backdrop/close button all close + unlock — **pass**; wall is mp4 not YouTube iframe (no YT seed); focus returns to BODY — **fail (P2)** |
| Videos CTA | ytBtn href Instagram (**fail P1**); MainBtn navigates to `/contact#enquiry` (**no planning modal, P1**) |
| Project detail BeforeAfter | drag 50→25 updates aria/clip; ArrowLeft×2, End, Home work; focus stays slider — **pass**; content unrelated rooms (**P1**) |
| Project detail gallery | hover overlay/zoom/scale, lightbox 1/2→2/2, Esc closes + focus restored — **pass**; no focus trap — **P2** |
| Reduced motion | code checks `prefers-reduced-motion` before advancing project carousels; not separately measured in v2 | Code-reviewed only |

---

## 10. Prioritized remaining fix list

### P0 — fix first
1. **P0-1 `/projects` mobile row duplication** — `src/components/projects/ProjectShowcase.tsx`: hide left label card below desktop, render only `.slideSec` on mobile (468px = 395 + 3 + 70), white rows with 32px vertical gap, no mobile stripes/padding; 5-up 70px thumbnail slots; row y-step 500px. See §5.2 for exact classes.
2. **P0-2 `/videos` wall content** — seed/API/DB (`Videos` collection + `src/scripts/seed*`): add 8 landscape videos so 9 render in 3×3. Currently 1 landscape + 6 portrait reels. Without content, the 3-col wall can never visually match D'LIFE.
3. **P0-3 `/projects` content + Load More** — add ≥3 more projects (≥6 total, ≥5 images each) in `src/scripts/seed-data.ts` (`PROJECTS`) and `src/scripts/seed.ts`; then desktop 4 initial +2, mobile 3+1 Load More becomes testable; apply D'LIFE mobile Load More style (`117×32`, r3, 15px, `-mt-[22px]`).

### P1 — visible parity / functional
4. **P1-1 Gallery hub cards** — `src/app/(frontend)/gallery/page.tsx`: uppercase title + `<br className="hidden lg:block" />` (2 lines/76px desktop); image wrapper `aspect-[786/758]` (414/337.5) instead of `536/503`; extend copy to 5–6 lines or `min-h` so cards ≈808px; mobile copy 15/22, mobile View button 60×36/13px/r5; outline-ring play SVG (`playBtnWhite.svg`) instead of solid disc/purple Lucide; margin 22/25px.
5. **P1-2 Shared headings** — `src/components/ui/Section.tsx` + `globals.css`: make `.dl-line-heading` full-bleed viewport width (hairline x0→1440, mobile hub heading one line, wrapper 390 at mobile); wide variant 24/28 w400 mobile + bold span; base margin-bottom 22px mobile. Metrics: GW hairline 1320 vs D'LIFE 1440.
6. **P1-3 Inner banner** — `src/components/layout/PageHero.tsx`: aspect-driven height with `<picture>`-style desktop (1920:670) and mobile portraits (428:745 gallery/projects → 678.8@390; 1006:1400 videos → 542.7@390); remove `max-md:pr-[64px]` (fix 3-line project title at 390); mobile caption `translateY(-45%)` full-height flex-end instead of `pb-10`; reduce/remove dark gradient; add mobile image prop for art direction. Keep desktop caption 70px bottom.
7. **P1-4 `/projects` intro + desktop fidelity** — `src/app/(frontend)/projects/page.tsx`: replace `LineHeading` with plain h1 (no hairline, 35px desktop / 25px mobile mb; heading→copy gap 35 desktop); lengthen intro copy to ~4 desktop lines (104px / 330px mobile); remove “+” from count; compact filters (no D'LIFE equivalent; currently +165px/+253px). `ProjectShowcase.tsx`: use 1440 token values name 22/city 16/pl 18/pr 170/arrow right 45 + thin 24×78 arrow SVG; use 1441 breakpoint for 24/18/22 values.
8. **P1-5 `/videos` CTA + modal + link** — `src/scripts/seed.ts`/SiteSettings: seed `socials.youtube` (ytBtn currently points to Instagram). `VideoGallery.tsx` / new `PlanningModal.tsx`: MainBtn opens 5-field planning modal (spec §6) instead of `/contact#enquiry`; remove `w-full` from mobile CTA anchors (fit-content 299.6 / 219.2 at 390).
9. **P1-6 Project detail Before/After media** — replace `media/project-*-before.jpg` with same-room before shots; seed at least one `videoUrl` walkthrough. Files: `media/`, `src/scripts/seed.ts`, `src/app/(frontend)/projects/[slug]/page.tsx` (component already works).
10. **P1-7 Focus management in media dialogs** — `src/components/gallery/Lightbox.tsx` + video modal in `VideoGallery.tsx`: add Tab/Shift+Tab focus trap; store/restore trigger element on close in video modal (currently focus falls to BODY). (Could be P2, grouped here because it affects both lightboxes and keyboard users.)

### P2 — polish / decisions
11. **Gallery grid tile height:** `GalleryGrid.tsx` remove `aspect-[4/3]` / `xl:aspect-auto`; use `h-[270px] w-full` at all breakpoints (mobile 350×262.5 → 350×270).
12. **Gallery filters footprint:** 163px desktop / 295px mobile before grid; consider collapsible filter disclosure on mobile or compact single row; keep URL state/count as Gracewood enhancement.
13. **Gallery photo count:** 21 photos → add to ≥24 (two full +4/+3 Load More steps) and aim for D'LIFE density (266). D'LIFE `/gallery-images/` 189.
14. **Projects mobile polish:** thumbs 5-up geometry (done in P0-1), remove inactive opacity-60 (D'LIFE full opacity), overlay bottom 15px + gradient to solid black; tablet breakpoint 769–1023 uses desktop split in D'LIFE but mobile in GW (GW switches at `lg` 1024) — align to `min-[769px]` if desired; D'LIFE card heights 255/305/330/360 vs GW 255/305/330/330 at 1440+.
15. **Projects post-card details:** remove `lg:pb-4`; optional pause on focus; project titles are long 2-line names vs D'LIFE short client names (consider client name + city like D'LIFE, with project title as secondary or shorten names).
16. **Lightbox styling:** background `#1e1e1e/95` + blur vs D'LIFE `rgba(30,30,30,.9)` no blur; D'LIFE shows only close until hover with prev/next on hover; GW always-visible counter/arrows is better a11y — keep with optional alpha 0.90/no blur.
17. **Video polish:** “YouTube” vs D'LIFE “Youtube” (+3px width, 347.8 vs 344.8); keep hover scale/play disc as intentional enhancement or remove for strict parity; decide banner caption vs image-only; reels section is Gracewood-only enhancement (keep).
18. **Route aliases / unmapped pages:** add redirects for `/gallery-images` → `/gallery#interior-gallery`, `/completed-projects` → `/projects`, `/home-interior-videos` → `/videos` (`next.config.ts` redirects); decide whether `/celebrity-gallery/` is intentionally omitted.
19. **Category filter:** VideoGallery category chips only render when >1 category; currently 0 rendered. Fine.
20. **SSR/hydration CLS:** GalleryGrid server-renders 16 items then shrinks to 6 on mobile in `useEffect`; initial HTML contains 16 `<li>` (mitigated by CSS? no) — consider SSR-safe initial count or CSS hiding (`hidden` classes driven by media query) to avoid mobile hydration reflow.

---

## 11. Acceptance checklist (v2)

- [ ] `/gallery` hub: 2-line uppercase titles at ≥1024, images 414–427px desktop / 337.5 mobile, copy 5–6 lines, cards ≈808px, white outline play ring, mobile View 60×36/13px/r5.
- [ ] Shared LineHeading hairline spans full viewport x0→x1440; mobile hub heading single line; wide mobile heading 24/28 w400 with bold “Gallery”.
- [ ] `/gallery` grid: tile 270px at every breakpoint, 16+4 (desktop) / 6+3 (mobile), 3px gutters, overlay 50% + 45px zoom + scale 1.06, Load More 165×43 / 142×39, filters functional but compact, lightbox trapped + Esc/←/→ + focus restore.
- [ ] `/projects` desktop: plain centered h1 (no hairline), 16/26 justified copy 4 lines, 45px purple CTA centered, first row at y≈875, 426px rows, 4 initial +2 Load More, 320×330 left card (22px name / 16px city), 2-up carousel 406px slides, 170px track padding, 166px rail, 24×78 thin arrow right 45px, autoplay 2s + hover pause + arrow.
- [ ] `/projects` mobile: 350×395 main + 3px + 70px 5-up thumbs only (468px row, 32px gap, white background), 3 initial +1 Load More (117×32), no duplicate label card.
- [ ] `/videos`: 9 landscape thumbnails in 3×3 (429×241.5 / 8px gutters), flat tiles, centered CTA row with fit-content 45px/38px buttons, real YouTube URL, planning modal with 5 fields, wall/reel modals focus-trapped and focus-restoring.
- [ ] Banners: 503px desktop at 1440; mobile 679px (gallery/projects) / 543px (videos) with portrait image; caption 2 lines at 390, positioned at 55% height; no 3-line wrap; minimal/no dark gradient.
- [ ] Project detail: same-room before/after, draggable + keyboard slider, room gallery lightbox, ≥1 seeded walkthrough video, related cards fill grid.
- [ ] No dead-JS-only content (Gracewood server-renders all tiles/items; D'LIFE regression not replicated).

---

## 12. Evidence index (`/tmp/audit2/gallery-projects-videos/`)

**Screenshots — D'LIFE forced-reveal / normal top**
- `dl-gallery-1440-forced.png`, `dl-gallery-390-forced.png` (hub + 16/6 grid slice, lazy images swapped, AOS forced)
- `dl-gallery-images-1440-forced.png`, `dl-gallery-images-390-forced.png`
- `dl-completed-projects-1440-forced.png`, `dl-completed-projects-390-forced.png` (dead Splide state; carousels blank)
- `dl-videos-1440-forced.png`, `dl-videos-390-forced.png`
- `dl-videos-planning-modal-1440-forced.png` (D'LIFE #Planning modal forced open)
- `dl-celebrity-1440-forced.png`, `dl-celebrity-390-forced.png`
- `*-normal-top.png` for all five D'LIFE URLs at 1440 and 390

**Screenshots — Gracewood**
- `gw-gallery-1440.png` / `gw-gallery-390.png` (+ `-top` fold captures)
- `gw-projects-1440.png` / `gw-projects-390.png` / `gw-projects-390-row.png` (duplicate mobile label card evidence)
- `gw-videos-1440.png` / `gw-videos-390.png`
- `gw-project-detail-1440.png` / `gw-project-detail-390.png`

**Metrics / logs / scripts**
- `dlife-metrics.json` (all D'LIFE measurements 1440 & 390)
- `gw-metrics2.json` (GW projects rows/videos/detail measurements; numeric values used in this report)
- `gallery-interactions.log`, `projects-interactions.log`, `videos-interactions.log`, `videos-interactions2.log`, `detail-interactions.log`, `dlife-modal.log`
- Scripts: `measure-dlife.mjs`, `measure-gw.mjs`, `measure-gw2.mjs`, `interact-*.mjs`, `check-*.mjs`, `dlife-modal.mjs`, `dlife-shots.mjs`
- D'LIFE assets: `playBtnWhite.svg`, `youtube.svg`, `arrwwhite.svg`
