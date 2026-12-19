# Parity Audit v2 — 08 Contact & Locations

**Reference:** D'LIFE Interiors (`https://dlifeinteriors.com/contacts/`, `/location/bangalore/`, `/location/nagercoil/`)
**Target:** Gracewood Industry Next.js app (`http://localhost:3000/contact`, `/locations`, `/locations/nagercoil`, `/locations/kanyakumari`, `/locations/nagercoil/services/kitchen-wardrobes`, `/showrooms/nagercoil`), repo `/Users/benito/Desktop/Gracewoodindustry`
**Mode:** Analysis only (no source files modified by this audit)
**Snapshot:** 19 Dec 2026 ~10:40 IST. Other agents edited these files concurrently at 10:22–10:37 IST; see §2.3 for what changed during the audit and what still reproduces at snapshot time.
**Method:** Live Playwright (Chromium) loads at **1440×900** and **390×844**; computed styles + DOM geometry for every section; live click / hover / keyboard interaction probes (desktop state tabs, mobile accordion, FAQ, maps, video, CTAs). Evidence: `/tmp/audit2/contact/` (screenshots, crops, interaction logs, JSON measurements, probe scripts).

---

## 1. Executive summary

The D'LIFE page architecture is now present on all audited Gracewood pages: state-tab branch directory, mosaic CTA, packages band, room mosaic, experience-centre map card/row, process strip, video/review split, editorial rows, numbered FAQ, enquiry form, planning CTA, showroom gallery/info/FAQ/nearby sections. Maps load, videos play, all internal links return 200, FAQ single-open and keyboard behaviour work, and several measurements already match D'LIFE exactly (content width 1320/350, contact directory panel/card widths, FAQ item paddings, CTA heights, banner ratios).

The major remaining problems are **fidelity gaps inside the rebuilt sections**, plus one **live P0 regression introduced by a concurrent CSS change**:

| Page | Parity state | Biggest remaining gaps |
|---|---|---|
| `/contact` | **Good shell, rail/detail gaps** | P0 regression is not on this page. Contact hero/intro/panel/cards/mosaic block all present. Tabs are 340×64 centred with 24px line-height vs D'LIFE 244×68 left with normal line-height; intro→tabs gap 46 vs 82px desktop (30 vs 42 mobile); mobile accordion header 52 vs 60.8px, default open Tamil Nadu vs D'LIFE Kerala; mosaic tiles 6px oversized desktop and 350-wide/6px-gap mobile vs D'LIFE 382-wide/3px-gap; extra form (912/1514px) + FAQ (762/815px) interrupt D'LIFE's directory→mosaic flow |
| `/locations` | **Good index, redundant blocks** | Hero 502.5/678.8 vs `/contact` 526.5/678.8; BranchDirectory shares contact rail/accordion gaps; Nagercoil showroom is repeated in directory card + ExperienceCentre card + "Explore each location" link row; PlanningCta copy/illustration gaps |
| `/locations/nagercoil` | **Closest city parity; broken package grid** | **P0: package band renders 2 cards + 1 wrapped at 1440** (`grid-template-columns: 650px 650px`); reviews right column is 3 static 206px cards vs D'LIFE 2-up vertical 156px cards; process strip static 4-purple vs animated progress; room mosaic non-kitchen titles 68 vs 80px and hover differs; editorial row 2 415 vs 502px and extra row-1 CTA; PlanningCta 469/602 vs 374/478px; FAQ 7 vs 10, heading x60 vs x102.5, mobile answers left vs justified |
| `/locations/kanyakumari` | **Same city template; truthful service-area variant** | Same P0/P1 shared issues; service-area 3-col row is a good Template B adaptation but columns 434/392.7/413.3 and map 411×268 vs D'LIFE equal 429 / 429×270; no direct D'LIFE page; FAQ 7 |
| `/locations/nagercoil/services/kitchen-wardrobes` | **Rich, no direct D'LIFE equivalent** | Same P0 package grid regression (section 1218 vs expected 3-up); shared process/FAQ/planning issues; mobile hero 678.8 vs city 728; no experience-centre map card/room mosaic; internal-linking section is a strength |
| `/showrooms/nagercoil` | **Old showroom gaps fixed; minor template drift** | Gallery imbalance fixed (2-up), 3-col info row + map + FAQ + nearby + planning present. Info grid 434/392.7/413.3 vs equal 429; map inner 411×268 / 348×198 due 1px border vs 429×270 / 350×200; mobile section heading fw700 vs fw500; FAQ alignment; nearby heading styling |

**P0 / P1 / P2 counts:** **P0 × 1** · **P1 × 8** · **P2 × 10** (details in §8).

### 1.1 What is already verified working (pass)

- No horizontal overflow at 1440 or 390 on any of the six pages (`scrollWidth === innerWidth`).
- Content width: 1320px desktop (x=60) and 350px mobile (x=20) throughout.
- Section headings: `DlHeading` 34/38 fw400 desktop / 22/28 fw500 mobile, centred/left variants, sentence case; intro H1/H2 variants match D'LIFE 34/38 fw400 centered / bold 22/28 mobile where D'LIFE is bold.
- Long-form copy: 16/26 `#4c4c4c` justified desktop; 15/22 mobile; section H2/heading color black.
- Contact branch panel: `#f8f8f8`, padding 35/80, 3 columns of 426.7px with 20px gaps, cards white `36px 32px 25px`, `h4` 24/28.8 fw500 `#292929` mb18, body 16/26, map link 17/500 purple with 22px pin.
- Contact mosaic CTA button: **274.3×45** desktop / **246.4×38** mobile, radius 8/5, font 13/12; hover sweep verified (`::before` #996c9a, scaleX 0→1, 0.6s) after concurrent fix.
- All primary buttons now use `.dl-btn-main.btn-sweep` (hover verified on every page at both widths) and sizes 45px/radius 8 (≥468) and 38px/radius 5 (<468) match D'LIFE `.btn/.MainBtn`.
- Numbered FAQ internals: item border `#d6d6d6`, 12px gaps, summary 19/22 fw400 pad `19px 70px 19px 25px`, 19/500 purple number with 22px padding, right +/-; answer 16/26 justify pad 25/10/20 desktop; mobile summary 16/22 pad `15px 40px 15px 10px`, answer 14/20 pad `0 25 20`; first item open, one open at a time; click and Enter key verified.
- Showroom gallery: 2 images in equal 2-up columns (657×492.8 desktop; 350×262.5 stacked mobile) — old orphan-column defect fixed.
- All Google Map iframes load (301→Google `/maps/embed` 200, child frame renders map tiles/text) and "Open in Google Maps"/"Location Map" links target `_blank` with `rel=noopener noreferrer`. Blank map blocks visible in full-page screenshots are a Playwright iframe-position capture artifact; scrolled screenshots (`gw-map-*.png`) show the maps painted.
- Video plays: `/media/reel-inside-gracewood.mp4` returns 206, `readyState=4`, 1280×720 source, poster loaded, controls on.
- Every internal link on all six pages resolves (all 200; checked 101 lines of links).

---

## 2. Methodology, runtime caveats & concurrent-edit note

### 2.1 D'LIFE live runtime (dead JS confirmed again)

On `/contacts/`, `/location/bangalore/` and `/location/nagercoil/` at both 1440 and 390:

- Headless Chromium reports `window.jQuery === undefined`, `window.Splide === undefined`, `window.bootstrap === undefined`.
- The front end emits `type="nitropack/inlinescript"` scripts that do not execute. Splide/Owl containers are hidden (`visibility:hidden` / `display:none`) and Bootstrap accordions/FAQ/modal toggles do nothing; Nitro lazy images retain `data:image/svg+xml` placeholders.
- To measure the intended live DOM/CSS targets, this audit injected the same libraries D'LIFE ships/uses (jQuery 3.7.1, Owl Carousel 2.3.4, Splide 4.1.4, Bootstrap 5.3.3), ran D'LIFE's own inline configs/CSS on the live DOM, copied `nitro-lazy-src/srcset` to real sources, added AOS animate classes, and waited for images. `D'LIFE .testiListing` had a `<div>` list; only for geometry measurement it was converted to `<ul>` so Splide could mount. All D'LIFE numbers below are from that initialized/forced state, not the blank dead-JS fallback.
- D'LIFE contact `/contacts/` banner is a baked image (no caption DOM); contact `#InnerBanner` is 527.3px desktop / 678.8px mobile. Location pages have DOM captions (strong fw500 + 2px border, span fw300, 52/56 desktop, 26/32 mobile).

### 2.2 Gracewood measurement method

- Fresh page load, Viewport 1440×900 and 390×844, slow scroll through all sections to trigger Next images and maps, then measurements via `getBoundingClientRect`, `getComputedStyle`, interactions via Playwright click/hover/keyboard.
- Full-page and fold screenshots saved for every page/size; targeted crops (`gw-nagercoil-packages-1440-broken.png`, `gw-nagercoil-reviews-1440-crop.png`, `gw-nagercoil-mosaic-1440-crop.png`, `gw-nagercoil-experience-1440-crop.png`).
- `gw-pages-metrics.json`, `gw-contact-metrics.json`, `dl-city-metrics.json`, `dl-contacts-metrics.json`, interaction logs in `gw-*-metrics.json` under `logs`.

### 2.3 Concurrent edits observed during audit (do not chase stale gaps)

Other agents modified these files while this audit ran:

- **10:22–10:23:** added `.btn-sweep` to all location CTAs (hover sweep gap is now fixed); replaced `lg:` with arbitrary `min-[992px]:` variants across `src/components/locations/*`, pages; changed contact `PageHero` to `ratio="contact"`; changed `MosaicGallery` max-width to `1177px`.
- **10:26–10:27:** same 992px conversion on `VideoReviews`, `EditorialRows`, `showrooms`, service page; PageHero gradient weakened to `from-black/30 via-transparent`.
- **10:37:** removed `pb-0.5` from the contact banner title span; adjusted PageHero image `sizes`; small page cleanup.

**Net effect on findings:** hover-sweep, contact hero height (526.5 vs 527.3) and `RoomMosaic` kitchen title at 1440 (now 80px) were fixed before snapshot and are NOT reported as gaps. The **P0 package grid regression is a direct side effect of the 10:22 `min-[992px]` conversion** and persists live at snapshot time (10:40). `RoomMosaic` non-kitchen titles moved 44→68px but still miss D'LIFE 80px. Contact mosaic max-width moved 1171→1177, slightly increasing the existing width mismatch. Re-verify before/after any further concurrent edit.

---

## 3. Shared component audit (measured live)

### 3.1 `BranchDirectory` (`src/components/locations/BranchDirectory.tsx`)

| Check | D'LIFE live | Gracewood live snapshot | Verdict |
|---|---|---|---|
| Intro → directory gap | p ends 769.3 → tabs 851.3 = **82px** desktop; mobile p ends 1080.8 → accordion 1122.8 = **42px** | intro section pb46/30 → tabs 814.5 = **46px** desktop; mobile 30px | **P1**: 36px / 12px too tight |
| Desktop rail geometry | track x60 w1320 h**68**, list px40, 5 visible slides of **244px** + 5px gaps, 6th clipped at right; overflow arrows 12×35 at x60/1368 (opacity .3/1) | track h**64**; 2 state tabs **340×64** each (flex-1, max-w340, gap0), centred text, active underline **340px**; no arrows with 2 states; overflow arrows would be 36px white circles/shadow | **P1**: 4px shorter; tabs +96px wide each, centred vs left; underline +96px; missing thin-arrow treatment |
| Tab typography | 24px/**, font-weight 700**, uppercase, `line-height: normal` (≈28px), padding 20px 0, text-align **left**, active `#814882`, inactive `rgba(76,76,76,.5)` hover `.8` | 24px/24px fw700 uppercase, padding 20px 0, `text-center`; active/inactive/hover colours match | **P1**: centre vs left, line-height normal → none |
| Panel + cards desktop | `#f8f8f8`, pt35 pb80; grid x60 w1320, 3×**426.7** gap20; cards white pad `36px 32px 25px`; first-card h298.8, others 272.8; h4 24/28.8 fw500 `#292929` mb18; p 16/26; Call 16; Location Map 22px pin + 17/500 | Same panel/grid/card widths and gaps, same pad/h4/p; cards have extra eyebrow 11/15, hours 15/24, map link 17/500 + "Explore →" 15/500; min-h299; TN cards h365.8; opens on Tamil Nadu (3 cards), Kerala → Thiruvananthapuram h311 | Dimensions/panel **pass**; extra content **P2** (denser cards than D'LIFE) |
| Mobile accordion | header **60.8px** (20/28.8 fw500, pad `16px 20px`, radius5); open bg `#9a6c9a` white + bottom radius 0, closed `#f2f2f2` black; item gap **8px**; default open **Kerala (2nd)**; body `#f8f8f8` pad `18px 15px 25px`; card pad `26px 25px 24px` h257.5; h4 20/20.5 mb20; p 16/22; map 16/500 pin20 | header **52px** (20/**20** fw500, pad16, radius5); same active/closed colours; item gap **12px**; default open **Tamil Nadu (1st)**; body/card/h4/p/map match | **P1/P2**: 8.8px shorter headers, tighter line-height, 4px larger gap, default-open state differs; core styling matches |
| Click / keyboard | (dead JS live; forced-state target shows 9 states) | Click Tamil Nadu→Kerala switched `aria-selected`, underline, panel id `branch-panel-Kerala`, 1 card h311; hover Tamil Nadu → `rgba(76,76,76,.8)`; mobile click Kerala opens panel h322 & collapses Tamil Nadu; click again closes all; ArrowLeft/Right handler present in code | **Pass** (live click/hover; no JS errors) |

**File:** `src/components/locations/BranchDirectory.tsx`: card body 42–117, tabs 200–244, panel/cards 251–278, mobile accordion 281–323.

### 3.2 `MosaicGallery` (`src/components/locations/MosaicGallery.tsx`) — `/contact` bottom

| Check | D'LIFE live | Gracewood live snapshot | Verdict |
|---|---|---|---|
| Heading | 34/38 fw400 center `#000`; mb **35px** desktop / **15px** mobile; mobile 22/28 fw500, height 56 | 34/38 fw400 center, mb **38** / **24**; mobile 22/28 fw500 | **P2** (3/9px extra) |
| Desktop grid / tiles | visible content **1165px** centered at x137.5 (grid box 1171 with 3px tile padding); tiles **790.3×491**, **392.1×207** ×2, **368.7×704**; 6px visual gutters; outer grid y2027.6, tiles inset 3px | grid **1177×710** at x131.5 (max-w1177), no inset; tiles **796×495.2**, **395×208.8** ×2, **375×710**; 6px gaps; tiles 5.7–6.3px wider / 4.2–6px taller | **P2**: 12px wider overall, no 3px padding |
| Mobile grid / tiles | outer grid **385×310** at x2.5 (near full-bleed); tiles **258.8×214**, **127.9×90** ×2, **120.2×307**; gaps **3px** (1.5px padding); heading y4200, grid y4269.5 | grid **350×310** x20; tiles **239×213.8**, **116.5×90.2** ×2, **105×310**; gaps **6px** | **P2**: 32px narrower, 6px gaps |
| CTA | 274.3×45 desktop / 246.4×38 mobile, margin-top 48/22, radius 8/5, 13/12 fw500, purple; hover `.hoveranim::before` #996c9a sweep .6s; opens `#Planning` modal | 274.3×45 / 246.4×38 exact, margin-top 48/22; hover sweep now verified (#996c9a, scaleX1); links `/estimate` | **Geometry/hover pass**; action/modal choice **P2** |
| Tile hover / link | image `scale(1.1)` .5s, Fancybox gallery lightbox | `scale(1.05)` .7s + dark overlay 10%; links `/gallery` | **P2** |
| Clickability | same gallery images 4 tiles | links all `/gallery` | intentional difference; all 200 |

**File:** `src/components/locations/MosaicGallery.tsx:34-65`.

### 3.3 `NumberedFaq` (`src/components/locations/NumberedFaq.tsx`)

| Check | D'LIFE live | Gracewood live snapshot | Verdict |
|---|---|---|---|
| Desktop heading alignment | h2 x**102.5** w**1235** (same column as items), 34/38 700 left | h2 x**60** w**1320**, items x102.5 w1235 | **P2** (clear 42.5px misalignment on every FAQ: contact, city, Kanyakumari, service, showroom) |
| Mobile heading | 22/28 700 centered at x20 | 22/28 700 centered x20 | Pass |
| Item / summary / answer | border 1px #d6d6d6 square mb12; summary 19/22 fw400 pad 19 70 19 25; purple num 19/500 w38/pr22; +/- right25; answer 16/26 justify pad 10 25 20; mobile 16/22 pad 15 40 15 10; answer 14/20 pad 0 25 20 **justify**; first open, one at a time | Box/summary/num/answer metrics match exactly; marker fw300 22px; desktop answer 16/26 justify; mobile answer 14/20 **text-left**; first open and one-at-a-time verified; details `mb-3 last:mb-0` | Styles **match** except mobile answer alignment **P2**; mobile answer line-height 20 matches |
| Content depth on city pages | Nagercoil **10**, Bangalore **9** FAQs | Nagercoil **7**, Kanyakumari **7**, service **7** (6 generated + 1 DB location FAQ) | **P2 content** (3/2 short; generated in `content.ts:124-163`) |
| Interaction | D'LIFE dead live; forced Bootstrap toggles first-open and one-at-a-time | click #2 closed #1, opened #2 (desktop h144, mobile h194); Enter key on focused summary worked | **Pass** |

**File:** `src/components/locations/NumberedFaq.tsx:29-66` (wrap h2 + items in `max-w-[1235px] mx-auto`, or move max-width to root; add mobile `text-justify`).

### 3.4 `PackageBand` (`src/components/locations/PackageBand.tsx`) — P0

**P0 live regression (snapshot 10:40):** the grid at ≥992 resolves to **2 columns**, not 3:

- live computed at 1440: `grid-template-columns: 650px 650px`; cards at x=170 (`y=1019`), x=840 (`y=1019`), x=170 (`y=1434`) — **2 + 1 wrapped**.
- Cause: `className="... md:grid-cols-2 min-[992px]:grid-cols-3 min-[992px]:gap-[20px]"` (`PackageBand.tsx:36`). Tailwind v4 orders the arbitrary `min-[992px]` variant before the named `md:` breakpoint in the generated CSS, so `md:grid-cols-2` wins at 1440. Same cascade pattern is latent in `ExperienceCentreCards.tsx:53` (only one showroom currently, so not visible yet).
- Section height: Nagercoil/Kanyakumari **1230px** (was 812 before the 10:22 edit), service **1218px** (was 800); D'LIFE PackageOff **696px** desktop (Template B 684). Grid h810 vs D'LIFE 390.
- Fix: use ordered arbitrary values consistently (`min-[768px]:grid-cols-2 min-[992px]:grid-cols-3`) or revert column switch to a named/valid cascade; test 992/1024/1440. Apply identically in `ExperienceCentreCards.tsx:53`.

Other PackageBand differences (after P0 fix):

| Check | D'LIFE live | Gracewood live snapshot | Verdict |
|---|---|---|---|
| Desktop section / heading | white (city) / #f8f8f8 (Template B service), pt68 pb72 (50/78 B); h2 34/38 fw400 center; **no subline**; 3 cards 430.6×390 x61/503.6/946.2 gap12 | pt68 pb72; h2 34/38 center (copy “Buy Direct – Save on Interior Packages”); adds 672×52 subline mb40 (-mt12) + 12/18 disclaimer mt16; cards 431×395 | **P1**: +~119px extra vertical rhythm; copy/subline decision |
| Desktop card internals | image 430.6×280; plate 265×110 (`18 13 10`, white/65); Sub 26/400; Main 35/900; CBox pad 25 15 35; Offer 15; MRP 22 strike; price 25/600 purple; desc 14 | image 431×280; plate 265×**124.8** (card 1, “EVERYTHING YOU NEED” 2 lines) /110 / **159.8** (card 3, “THE COMPLETE HOME / SIGNATURE LUXE” wraps 2 lines); prices match 15/22/25/600; desc 14 | **P1/P2**: longer copy expands title plates beyond 110px; shorten eyebrow/title or reduce plate type |
| Desktop CTA | `Avail 30% Discount on Retail Price` **239.9×45**, mt45, opens `#Discount` modal | `Explore All Packages & Offers` **214.9×45**, mt45, href `/offers` | **P1/P2** label/action decision |
| Mobile section / heading | pad 40/55; h2 **20/28** fw500; no sub; cards 350×351 stacked with 22px gaps; image **350×258**; plate **192×83**; Sub 17, Main 23/900; AP 17, price 21; desc 12; CTA 215×38 | pad 40/55; h2 **22/28** fw500; subline 350×44 mb28; cards 350×**329.4** (25px gaps → 353.4 step); image **350×227.4**; plate **265×84**; Sub 17, Main 23/900; AP/price 19/22, desc 14; CTA 191.6×38; disclaimer; section **1387** vs D'LIFE **1339** | **P1**: image −30.6h, plate +73w, price/desc +2px, heading +2px, extra subline/disclaimer |

**File:** `src/components/locations/PackageBand.tsx:27-88`.

### 3.5 `RoomMosaic` (`src/components/locations/RoomMosaic.tsx`)

| Check | D'LIFE live | Gracewood live snapshot | Verdict |
|---|---|---|---|
| Desktop section / heading | `#f8f8f8` pad65/55; white cutout heading 28/400 uppercase, line-height **normal (33px)**, full-width hairline, wrap mb70; section h**966** | same bg/pad; heading 28/400 uppercase `#000`, **line-height 42px** (h42), hairline inside 1320 container, wrap mb70; section h**975** | **P2**: +9px heading height; hairline not full-bleed |
| Desktop mosaic / titles | 70/30, gap6, tiles 922.2×320, 458.1×320 ×2, 391.8×646; **all titles 80px/900** | tiles 923.8×320, 458.9×320 ×2, 390.2×646; **KITCHEN 80** (fixed during audit), **BEDROOM / LIVING / DINING 68px** | **P1**: non-kitchen tiles 12px under target (all should be 80/900 at 1440) |
| Tile hover | `.Box:hover`: white bg, image opacity **0.2** + **scale 1.1** (.5s), title turns **#814882** | image `scale` **1.05** (.7s), dark overlay black/25→35, title stays white, no bg/opacity change | **P1/P2** hover interaction mismatch |
| Mobile mosaic | grid 353×554 x18.5 (margin −1.5); tiles 350×195, **173.5×155** ×2, **350×195**; all titles **32/900**; heading 390-wide cutout h84 mb25; CTA mt30 | grid 350×**556** x20; tiles 350×195, **173.5×158** ×2, **350×197**; titles KITCHEN/DINING **38**, BEDROOM/LIVING 32; heading 350 wide h86.6 mb32 | **P2**: middle row +3h, dining +2h, KITCHEN/DINING +6px font, heading gap +7 |
| CTA | 214.8×45, mt52; mobile 191×38, mt30; hover sweep | 214.8×45 / **191.5×38**, mt52 /30, sweep fixed | Pass |
| Tile link | location page tiles link to product pages (kitchen etc) | `/products/kitchen`, `/bedroom`, `/living-room`, `/dining-room` — all 200 | Pass |

**File:** `src/components/locations/RoomMosaic.tsx:22-38` (title size ladder), `:68-98`; `typography.tsx:38-46` (`leading-normal` → 42px; use `leading-[normal]`/33px at desktop).

### 3.6 `ExperienceCentreCards` (`src/components/locations/ExperienceCentreCards.tsx`)

| Check | D'LIFE live | Gracewood live snapshot | Verdict |
|---|---|---|---|
| Nagercoil desktop section / card | pad **72/98**, h2 34/38 center mb42; section h**774**; single card 431×**524**, pad `34 36 34 34`, shadow `0 2 6 rgba(0,0,0,.16)`, name 18/24 fw500 uppercase purple center mb18, address/Call 17/26 center; map **360.6×220**, no border, flush bottom; no CTA/links | pad **64/54**, h2 matches mb42; section h**1013.4**; card 431×**571.4**, pad `34 36` (top/bottom 34), shadow same; name wraps 2 lines (48px), address 17/26 mb14, Call 17/26, extra hours 15/24, extra Location Map link 16/25.6; map wrapper 359×220 with 1px border → iframe **357×218**; below card adds CTA 165.6×45 (Book a Free Site Visit), showroom/detail links, and `afterExperience` “Services in … / Also serving …” block | **P1**: card +47px, map −2.6w/−2h with border, section +239px; extras are defensible but should be deliberate/non-duplicative |
| Nagercoil mobile | pad 42/55, h657; card 350×**480**, pad `28 24 26 26`; map 300×180; h2 22/28 mb24 | pad 42/36, h970.4; card 350×**500.6**, pad `28 24 26` (L/R 24), map wrapper 302×180 border → iframe **300×178**; extra CTA + 2 links + after block | **P1/P2** same drivers; map 2px shorter due border |
| Kanyakumari service-area row (Template B style) | No direct D'LIFE service-area page; Template B `.locMapBx` row: 3 equal cols **429×270 map**, title 29px + hairline above, coverage p 17/26 justify, “SHOWROOM ADDRESS:” 20/24 purple + address 17/26 + Call | “We Come To You In Kanyakumari” h2 + 3 cols: **434×310.6 / 392.7×310.6 / 413.3×310.6** (1.05fr/.95fr/1fr), map wrapper 413×270 border → iframe **411×268**; coverage 17/26, label 20/24 purple, address 17/26, Call, link to showroom; mobile stacked, map 348×198; sec 637.6 / 1134.2 | Good adaptation; **P2** column/map widths vs equal 429/429×270; mobile map −2px border |
| Multi-showroom desktop | D'LIFE Bangalore 3 cards 430.6×524; Owl 3-up with 18×64 arrows at x15/1407 | `grid gap22 md:grid-cols-2 min-[992px]:grid-cols-3` has the same P0 cascade conflict (latent; Nagercoil only 1 showroom); no carousel/arrows when >1 | **P0-fix shared with PackageBand**; **P2** carousel affordance |

**File:** `src/components/locations/ExperienceCentreCards.tsx:39-122` (card), `:125-219` (service-area row + after).

### 3.7 `ProcessStrip` (`src/components/locations/ProcessStrip.tsx`)

| Check | D'LIFE live | Gracewood live snapshot | Verdict |
|---|---|---|---|
| States / animation | `#ProjCompletion` initial Step 0 active; inline script adds `.active` to successive steps every **3s**; active circle fills `#814882`, others white with `1px #707070` border; active connector line sweeps purple width 0→100% over 3s and arrowhead turns purple; resets cycle at end | **static**: first 4 circles permanently `#814882` white icon, last white outlined `#707070` purple icon; all 4 connectors permanently purple; no active state, timer, reset or hover change (verified hover last still white) | **P1**: animated progress timeline flattened to static “4 done” |
| Desktop geometry | 5 steps 263.2×169; circles 100; icons 50; step 1 connector x199.2 w188.2 h28, arrowhead 25.5×25.5 at right, line ends x387.4 (18px gap to next circle); heading→steps 46px; steps→paragraph **62px** | steps 264×169; circles 100; icons **40**; connector span 164px starts at circle edge x242 and touches next circle edge x406, arrowhead **9px**; heading mb38; steps→paragraph **26px** | **P1**: +22px gap missing, connectors/arrow geometry, icons smaller |
| Labels | All 5 two-line via `<br>`: “Talk to our Interior Designer / & Get an Estimate”, “Detailed Drawing / and Approval”, “Production at Own / Factories”, “Material Delivery / & Execution”, “On Time Project / Hand Over”; 15/22 fw300 | single-line strings, natural wrapping; 15/22 fw300; label height varies by wrap | **P2**: explicit 2-line labels at desktop |
| Mobile | section h648 (Nagercoil; copy longer); steps wrap 350×153, li 116×153; circles 84, icons 36; labels **12/18** fw300; connectors/arrow visible 28×28, arrow 14×14; heading 22/28 700 center; steps→paragraph 40px | section h497 (shorter copy); ol 350×167, li 116×159; circles 84, icons **32**; labels **13/20** fw300; **connectors absent** (`hidden min-[992px]:block`); heading 22/28 fw500 (D'LIFE ProjCompletion H3 is fw700 mobile); steps→paragraph 26px | **P1**: mobile connectors missing, label 13/20 vs 12/18, paragraph gap 26 vs 40; h3 weight differs |

**File:** `src/components/locations/ProcessStrip.tsx:33-88` (lines 57–60 connectors, 61–72 circles/icons/labels, 81 paragraph).

### 3.8 `VideoReviews` (`src/components/locations/VideoReviews.tsx`)

| Check | D'LIFE live | Gracewood live snapshot | Verdict |
|---|---|---|---|
| Desktop section / split | pad **88/68**, section **920**; 2 equal cols 668px, x52/720; inner 652px; left video **652×369**; H3 34/38 fw400; View More 18px at mt30; right heading then `testiListing` fixed **652×375** vertical Splide showing **2 cards per view**, gap ~36, no pagination visible | pad **82/68**, section **1158**; cols 651px x60/729 gap18; video 651×**366.2** (16:9) + caption 14/20 + View More mt26; right column **static stack of 3 cards**, column h763.6 | **P1**: +238px section; static stack vs 2-card vertical carousel; −6px top padding |
| Review card desktop | **652×156**, pad `18 26 26`, border 1px `#707070`, no shadow, bg white; avatar **110×110**, quote badge **28×28** purple inset right 15px on avatar bottom; name 18/24 500 purple; review 16/26 `#505050` justify single-line ellipsis; source/more 16 `#afafaf` | **651×206**, pad `18 26 22`, border 1px `#707070`; avatar **92×92**, badge **24×24** purple but **detached below avatar**: avatar bottom y4700.9, badge y4750.9 (=50px below), mobile avatar bottom 5472.6, badge 5547.4 (=74.8px below); extra 12px meta line `2BHK Apartment · Nagercoil`; review 16/26 justify **3-line clamp** (78px); name/meta/more styles; source row present; more link always purple `#814882` vs D'LIFE `#afafaf` hover purple | **P1**: card +50h, avatar −18, badge detached, meta extra row, 3-line clamp; 3 stacked cards not carousel |
| Reviews mobile | `.testiListing` 350×329, `padding: 0 5px`; horizontal 1-up Splide, cards **340×329**, pad `25 30 35`, border 0, shadow `0 2 6 rgba(0,0,0,.16)`; avatar **112×112**, name 18/24 centered below, review 15/22 `#505050` **center**, source/more; pagination hidden; video **350×265**; View More centered x154; H3 22/28 fw500; award H3 22/28 fw500 mb**22**, award p 15/22 **justify** | horizontal snap scroller, cards **301×216.8** (86%, pitch 317), pad `20 18 24`, border 1px, no shadow; avatar **74**, horizontal name 16/22 beside avatar + 12px meta; review 15/**24** **left** (3-line); badge 24 detached; video **350×196.9**; View More left x20; right View More right-aligned x270; award H3 mb**16**, award p 15/22 **left** | **P1**: mobile review cards entirely different geometry/stacking; video −68h; View More alignment; award justify/mb |
| Copy / truthful claims | “16000+ Happy Customers”, “Video Testimonials”, “Award-winning Interior Design Company in Nagercoil”; reviewer photos shown | “What Nagercoil Families Say”, “Nagercoil Projects on Video”, “A Factory-Direct Interior Design Company in Nagercoil”; avatars are initials SM/PK/AR (no `photo`); video caption extra | Truthful copy **keep**; seed real photos **P2**; extra caption **P2** |
| Video / links | YouTube iframe 652×369 (mobile 350×265) | MP4 `<video>` 651×366.2 / 350×196.9, poster `/media/reel-inside-gracewood.jpg`, controls; readyState4; `/videos`; all reviews link `/testimonials/[slug]` all 200 | **Pass** function; size P1 |

**File:** `src/components/locations/VideoReviews.tsx:40-48` (section), `:49-99` (video), `:101-177` (cards), `:180-191` (award); add `self-start` to avatar wrapper, D'LIFE card sizing/carousel, `lg:size-[110px]`, badge 28 inset, mobile 340×329 layout, video height 265 mobile, award mb22/justify.

### 3.9 `EditorialRows` (`src/components/locations/EditorialRows.tsx`)

| Check | D'LIFE Nagercoil live | Gracewood live snapshot | Verdict |
|---|---|---|---|
| Desktop section / rows | `#f8f8f8`, no padding; rows **501.8** + **501.8** (Nagercoil; Bangalore row2 415.2), section **1004**; image 660×501.8 (row1 right), 660×501.8 (row2 left); text width 600 x60/780; H3 33/33.6 fw400 `#212529` mb15; p 16/26 justify; row 1 **no CTA**, row 2 CTA **159.8×45** centered in col? x780 left-aligned | section **917**; row1 502 img 660×502 right; row2 **415** img 660×415 left; H3/p/padding match; row1 **extra CTA** 159.8×45 “Talk to Our Designer”; row2 CTA 155.6×45 “Get a Free Estimate” (`content.ts` adds both); row2 −87px vs Nagercoil | **P1**: Nagercoil row2 image height 415 vs 502; extra row1 CTA (D'LIFE row1 has none). (Bangalore D'LIFE row2 happens to be 415, but Nagercoil is 502 — prefer natural/auto image ratio.) |
| Mobile | Nagercoil rows 768 + 670 = **1438**; image 350×**169**; text below: padding 25 top/32 bottom, H3 22/24 fw500 mb10, p 15/22 **justify**, row1 no CTA, row2 CTA **140.8×38** centered x124.6 | rows 563 + 563 = **1126** (much shorter copy); image 350×**190**; H3 22/24/p 15/22 **left**; **both rows** have CTA 140.8×38 left x20 | **P1/P2**: mobile images +21px (front-loaded), row1 extra CTA, mobile paragraphs left vs justify; section shorter mainly shorter copy (198px vs D'LIFE 484/352) |

**File:** `src/components/locations/EditorialRows.tsx:27-59`; `src/components/locations/content.ts:77-90` (both rows include CTA; remove row-1 CTA label/href to match D'LIFE).

### 3.10 `PlanningCta` (`src/components/locations/PlanningCta.tsx`)

| Check | D'LIFE live | Gracewood live snapshot | Verdict |
|---|---|---|---|
| Box desktop | **1320×373.6**, bg `rgba(129,72,130,.1)`, radius 10, pad `150px 0 120px`; only H2 + button; H2 30/33.6 fw500 mb25 center; button 163.3×45 radius 8 13/500; section pb98 → **472** | **1320×468.6** (+95), same bg/radius/pad; H2 30/33.6 mb**16**; **extra paragraph** 560×78 16/26 + mb26; button 163.3×45; section **566.6** | **P1**: extra copy drives box +95; D'LIFE has only heading+button; decide remove/relocate copy or use D'LIFE heading-only box |
| Box mobile | 350×**477.6**, pad `165 35 195`; H2 26/28.8 fw500 mb**22**, height 57.6; button 143.9×38; section 506 | 350×**601.6** (+124); H2 mb**14**; extra p 280×**110** (5 lines) mb22; button 143.9×38; section 630 | **P1** same copy driver |
| Illustrations | lamp PNG 90×148.3 at x165 top (box top), mobile 76×125.3 at x**90**; armchair desktop 300×228.6 at x**1048**, y boxTop+72.5 (bottom gap 72.5); mobile 198×294 at x142 y boxTop+158.6 (bottom gap 25) | original line-art SVGs: lamp 90×148 at x165 top (desktop x matches), mobile 76×125 at x**46**; armchair desktop 300×**190** at x**1026**, bottom gap **6**; mobile **170×107.7** at x**192**, bottom gap **18** | **P1/P2**: desktop/mob art sizes/positions differ substantially (mobile chair 170×108 vs 198×294) |
| CTA action | `Get a Quick Estimate` opens `#Estimate` modal | 163.3×45 / 143.9×38, href `/estimate`, sweep works; all pages show identical component | **P2** action decision; geometry matches |

**File:** `src/components/locations/PlanningCta.tsx:45-82`.

### 3.11 `PageHero` and CTA hover

- Contact hero now **526.5** desktop vs D'LIFE 527.3 (−0.8), **678.8** mobile vs 678.8 exact; caption 52/56 fw500 strong + fw300 span, 2px underline; mobile 26/32; matches. (`PageHero.tsx:20-28, 133-165`; `contact/page.tsx:70-79`).
- City hero **502.5** desktop vs D'LIFE 502.5 exact; mobile **728** vs 728 exact; caption 52/56 desktop / 26/32 mobile; strong 500+underline, span 300; match (`locations/[city]/page.tsx:176-184` uses `ratio="city"`).
- Service and showroom use default ratio → desktop 502.5, mobile **678.8**; city pages use `ratio="city"` → 728 mobile. If strict D'LIFE city-template banner parity, service/showroom should pass `ratio="city"` (P2 consistency).
- D'LIFE `/contacts/` banner text is baked image; no caption DOM. Gracewood's semantic H1 is an improvement, not a gap.
- CTA hover sweep is now present and verified on all location CTAs (`::before` content, bg `rgb(153,108,154)`, matrix(1)); do not re-report earlier missing-sweep finding.

---

## 4. Page-by-page comparison

### 4.1 `/contact` vs D'LIFE `/contacts/`

**D'LIFE live initialized structure:** `#InnerBanner` 527.3/678.8 → `#contactSec` pad 62/115 (`DescSec` heading 34/38 center mb38 + intro 16/26 justify h104; gap to directory 82/42px) → desktop state-tab Splide / mobile accordion → mosaic CTA → footer. **No form, no FAQ on D'LIFE contacts.** Doc height 3968 desktop / 6390 mobile (initialized; extra JS only).

**Gracewood structure (`src/app/(frontend)/contact/page.tsx`):** hero 526.5/678.8 → intro section (pt62 pb46, heading 34/38 center mb38, intro 16/26 justify h104, 4 lines; mobile pt35 pb30, heading 22/28 fw700, 15/22 justify) → BranchDirectory (545 desktop / 1041 mobile) → enquiry section (LeadForm + direct card + visit card) **912 desktop / 1514 mobile** → FAQ 6 items **762 / 815** → MosaicGallery **984 / 540** → footer. Doc **4724 desktop / 5611 mobile**.

| Section | D'LIFE 1440 | GW 1440 | D'LIFE 390 | GW 390 | Status |
|---|---:|---:|---:|---:|---|
| Banner | 527.3 | 526.5 | 678.8 | 678.8 | Pass |
| Intro block (to next) | 324px total (incl 82 gap) | 288px incl 46 gap | 409 incl 42 gap | 454 incl 30 gap (longer copy) | **P1** gap tight |
| BranchDirectory | 1041.4 | 544.8 (3 TN cards; 1 row) | ~3032 (Kerala 9 cards open) | 1040.8 (TN 3 cards open) | rails/headers **P1**; panel/cards match |
| Lead form + direct cards | none | 911.8 | none | 1514.4 | intentional extra (P2 order) |
| FAQ | none | 762 | none | 815 | intentional extra; alignment P2 |
| Mosaic CTA | 870 | 984 | 438 | 540 | geometry/hover P2; CTA matches |
| Doc height | 3968 | 4724 | 6390 | 5611 | extra blocks |

Details: intro copy density matches D'LIFE (4 lines, 104px). Contact directory tab rail/intro gap/mobile accordion issues are in §3.1. Contact FAQ heading x60 vs details x102.5 (§3.3); form columns `[1.05fr_0.95fr]` gap40, direct/visit cards render intact at 1440/390 (form box 862×317 desktop, 308×436 mobile); no clipping/overflow. Mosaic tile geometry and link/action differences in §3.2. Extra form/FAQ interrupt D'LIFE's directory→mosaic sequence, but directory still precedes them and mosaic remains last before footer; keep conversion form but consider hierarchy/order (P2).

### 4.2 `/locations` vs D'LIFE location-directory role (no direct D'LIFE URL)

**Gracewood structure (`src/app/(frontend)/locations/page.tsx`):** hero 502.5/678.8 → intro “Our Locations & Experience Centre” (pt62 pb42, h280 desktop / 443 mobile) → BranchDirectory (same 545 / 1041, 3 cards on TN) → ExperienceCentreCards single Nagercoil showroom (431×571.4 card, section 977.4/898.4) + “Explore each location” links (Nagercoil, Kanyakumari, Tirunelveli, Thiruvananthapuram) → PlanningCta 566.6/629.6 → footer. Doc 3578/4260.

- **Pass:** duplicates removed hidden-link hack is gone; all four city links visible; same directory data as contact; card maps load; all links 200.
- **Issues:** (1) Contact intro effective gap 82 vs `/locations` intro pb42 → tabs start 782.5 (no gap beyond pb42; contact pb46); hero 502.5 vs contact 526.5 → `/locations` is 24px shorter and inconsistent with `/contact` directory page. (2) **Redundancy:** Nagercoil showroom appears in the active directory card, then again as the centred ExperienceCentre card immediately below, then again in “Explore each location: Nagercoil”; the panel cards + experience section + link row present the same showroom 3 times. (3) inherited BranchDirectory, ExperienceCentreCards, PlanningCta gaps above. (4) No MosaicGallery on `/locations` (contact has one; D'LIFE has no index page, so acceptable).
- **File:** `src/app/(frontend)/locations/page.tsx:67-118`.

### 4.3 `/locations/nagercoil` vs D'LIFE `/location/nagercoil/` (Template A)

**Freshest live section matrix (with P0 package regression present):**

| Section | D'LIFE 1440 | GW 1440 | Δ | D'LIFE 390 | GW 390 | Δ / cause |
|---|---:|---:|---:|---:|---:|---|
| Banner | 502.5 | 502.5 | 0 | 728 | 728 | 0 — strong/span 52/56, 26/32 match; copy differs (brand) |
| Intro | 303.5* | 292 | −11.5 | 446 | 500 | +54 longer copy; H1 34/38 400 /22/28 700; p 16/26, 15/22 justify match |
| PackageOff | 696 | **1230** | **+534** | 1339 | 1387 | **P0** 2-col grid at 1440; mobile subline/disclaimer + image −30.6h |
| Room mosaic (WatVDo) | 966 | 975 | +9 | 818 | 833 | heading line-height 42 vs 33; title sizes/hover |
| Experience centre (LocationMaps) | 774 | 1013.4 | +239 | 657 | 970.4 | extra card content/links/CTA/after block; padding 64/54 vs 72/98 |
| Process strip (ProjCompletion) | 445 | 427 | −18 | 648 | 497 | static vs animated; internal gaps/icons/labels; shorter copy mobile |
| Video / reviews (TestimonialLoc) | 920 | 1157.6 | +238 | 1366 | 1204.9 | static 3 stacked 206px cards vs 2-up 156px carousel; mobile cards 301×217 vs 340×329, video 197 vs 265 |
| Editorial rows (FlxSection) | 1004 | 917 | −87 | 1438 | 1126 | row2 415 vs 502; extra row1 CTA; image 190 vs169; copy shorter mobile |
| FAQ | 1053 | 793 | −260 | 1144 | 883 | 7 vs 10 items; heading misaligned; mobile left vs justify |
| Enquiry form | — | 693 | extra | — | 772 | intentional extra (no D'LIFE equivalent) |
| Planning CTA | 472 | 566.6 | +94.6 | 506 | 629.6 | extra copy +95/+124; illustrations |
| Doc height | 8161 | 9274 | +1113 | 10812 | 10100 | content differences + P0 |

\*D'LIFE HeadingSection wrapper box 274px plus 30px paragraph margin/next flow = 303.5 to PackageOff start at 806.

**Content / copy:** Intro prose is strong and locally accurate; D'LIFE 110–140 words vs GW 132 words (5 lines desktop, h? matches density). Section order matches D'LIFE exactly through FAQ/Planning with Gracewood's extra enquiry form inserted before PlanningCta; service and nearby links are added below the experience card. City FAQ now 7 service-specific/generative entries (6 generated in `content.ts:124-163` + 1 DB shared) — close to D'LIFE 10; add 2–3 more city-specific Qs if exact depth wanted. Package CTA wording/action differs (`Explore All Packages & Offers` → `/offers` vs D'LIFE `Avail 30% Discount on Retail Price` → `#Discount` modal). All section headings (except room-mosaic cutout) match D'LIFE typography 34/38 fw400 center / 22/28 fw500 (intro bold 700, ProjCompletion h3 700 mobile, FAQ 700, Planning 26/28.8 500 etc; see §3 for the few differences). Images: `<picture>` equivalents all render, video MP4 plays, map iframe loads, all links 200.

### 4.4 `/locations/kanyakumari` (no direct D'LIFE URL — service-area variant)

Same template as Nagercoil with these page-specific measurements:

- Banner 502.5/728; intro section 292/500; **PackageOff 1230 desktop (P0 two-col wrap; same cards x170/840/170) / 1409.1 mobile** (subline 2 lines vs 1 on Nagercoil, +22px).
- RoomMosaic 975/832.6 (same title/hover issues); **ExperienceCentreCards service-area variant: 637.6 desktop / 1134.2 mobile**, heading “We Come To You In Kanyakumari”, 3-col row 434/392.7/413.3 at desktop, map iframe 411×268 inside 413×270 wrapper; mobile stacks coverage → address/Call → map (350 wrapper / 348×198 iframe). Column 2 uses “SHOWROOM ADDRESS:” with the Nagercoil factory address and “Visit our Nagercoil experience centre →” link, truthful for a service area; Template B also uses coverage copy, purple address label, 17/26 address, Call; our col widths differ from equal 429/map 429×270 (P2).
- Process 427/497; VideoReviews 1157.6/1204.9 (same issues; heading/quote/award copy city-templated: “A Trusted Factory-Direct Interior Team for Kanyakumari Homes”; reviewer cards 651×206 / 301×216.8); EditorialRows 917/1126 (row2 415; extra row1 CTA; mobile images 190); FAQ 7 items 793/883 (heading x60, answers left mobile); Enquiry 693/772 extra; Planning 566.6/629.6; doc 8898/10285. All links 200; no horizontal overflow.
- No showroom card in Kanyakumari (correct: service area); service links to `/locations/kanyakumari/services/*` all 200.

### 4.5 `/locations/nagercoil/services/kitchen-wardrobes` (no direct D'LIFE URL — service × city)

**Measured structure (fresh):**

| Section | Desktop | Mobile | Notes |
|---|---:|---:|---|
| Hero | 502.5 | 678.8 | title “Kitchen & Wardrobes / in Nagercoil” 52/56 & 26/32, strong+span style matches banner language; default ratio versus city `ratio="city"` 728 mobile (P2) |
| Centered intro | 292 | 456 | H2/H1-copy 34/38 (bold) & 22/28 bold center; p 16/26 /15/22 justify; matches shared system |
| Split image+copy | 642 | 1008 | `#f8f8f8` pt58/68 pb, pt36/40; image 630×472.5 (4:3) desktop, 350×262.5 mobile; H3 33/33.6 400 desktop / 22/24 500 mobile; p 16/26 justify desktop / **15/22 left mobile**; “What’s included” h4 18/22 (16/22 mobile), 5-item purple-dot list 16/26; CTA “Get a Free Quote” 139.1×45 desktop / 121.6×38 mobile, links `#city-service-enquiry`, hover sweep works |
| Process strip | 405 | 477 | 5 service-specific steps (Consultation & Site Measurement, 3D Design & Approval, Factory Production, Delivery & Installation, Handover & Service); shared ProcessStrip gaps; labels shorter so ol 147/139 |
| PackageBand (tone sand) | **1218** | 1387.1 | **P0 two-col wrap** (cards x170 y2047, x840, x170 y2462; grid cols 650×650); D'LIFE Template B package band expected 684 desktop 3-up #f8f8f8 pt50/78; same extra subline/disclaimer/mobile card gaps |
| FAQ | 793 | 879 | 7 items; same NumberedFaq alignment/mobile justify bug; h2 34/38 700 left /22/28 center; click toggles correctly |
| Enquiry form | 693 | 750 | extra conversion block, intact columns; form 862×317 desktop /308×436 mobile; heading 34/38 center /22/28 500 |
| Internal linking | 323.4 | 616.2 | two 630px cols desktop / stacked mobile; headings 24/28.8 500 (22/24 mobile); other services (5) + other cities (3) + back links; all 200 — keep as Gracewood strength |
| Planning CTA | 566.6 | 629.6 | same copy/height/art gaps |
| Doc height | 6142 | 7451 | no overflow |

No ExperienceCentre map card, room mosaic, video/review or editorial rows on this service page (D'LIFE has no service×city equivalent; city-page conventions would favor adding the experience-centre map row and room mosaic for parity — P2 content/enhancement).

### 4.6 `/showrooms/nagercoil` (no direct D'LIFE URL — Template B/conventions)

**Measured structure (fresh):**

| Section | Desktop | Mobile | Notes |
|---|---:|---:|---|
| Hero | 502.5 | 678.8 | “Gracewood Factory / & Experience Centre” 52/56 +26/32; default ratio (679 mobile vs city 728) P2 consistency |
| Intro + gallery | 827 | 1087 | pt76 pb26 /42/18; H2 “Visit Our Factory & Experience Centre In Nagercoil” 34/38 400 /22/28 700; intro 16/26 /15/22 justify; gallery 2 images 657×492.8 each at x60/723 (4:3), mobile 350×262.5 stacked (x20 y1216.8, 1485.3) — **old 1-of-3 orphan column fixed** |
| 3-col info row | 532 | 1063 | pt20 pb58 /12/34; cols x60 434 (`WHAT YOU’LL FIND`, 20/24 purple uppercase, coverage p 17/26 justify, areas line 15/24, “Explore interiors in Nagercoil →”), x534 392.7 (`SHOWROOM ADDRESS:`, 20/24, address 17/26 left, Call 17, hours/email 15/24 icon rows), x967 413.3 (map wrapper 413×270 border 1px, iframe **411×268**, “Open in Google Maps” 179×25.6). Below: three actions — Get Directions 148.4×45, Call 193.7×45 (white/purple outline + sweep), Book a visit on WhatsApp 209×24. Mobile: cols stack 350 wide, heads 14/18, body 15/26, map wrapper 350×200 border → iframe **348×198**, actions wrap 132/173.9×38 + 197.6×22.4 |
| Why visit editorial | 602 | 838 | `#f8f8f8` pt64/66 pb; image 630×472.5 /350×262.5; H2 33/33.6 400 /22/26 500; p 16/26 justify desktop /15/22 **left** mobile; 3 bullets; button “Explore Our Interiors” 161.4×45 /142.2×38, sweep works |
| Visit form | 508 | 766.5 | “Book a Guided Walkthrough” `DlHeading align=left bold` 34/38 400 desktop / **22/28 700** mobile (D'LIFE section H2 mobile 500 — P2); copy 16/26; compact LeadForm right 672×238 desktop /308×342.5 mobile |
| Showroom FAQ | 603 | 623 | 5 items, first open, one-at-a-time, click toggled #2 close #1; same heading alignment x60 vs items x102.5; mobile answer left; section border-top #ededed |
| Nearby Service Areas | 291 | 499 | heading 26/30 500 left /22/24 500 left; intro 16/26; 3 cards 430.7×80 desktop (3 cols) /350×80 stacked; all links 200; heading does not follow D'LIFE section heading system (22/28 500 center /34/38 400 center) — P2 |
| Planning CTA | 566.6 | 630 | same copy/height/art gaps |
| Doc height | 5138 | 6754 | no overflow |

Old S1–S5 gaps from the v1 audit (orphan gallery columns, missing map/address row, no narrative, abrupt ending) are fixed; remaining issues are P2 template fine-tuning plus shared component fixes (FAQ, Planning CTA, buttons already fixed).

---

## 5. Interaction, hover, keyboard & media verification log

| Probe | Result |
|---|---|
| Contact desktop tab click (Tamil Nadu → Kerala) | Pass: `aria-selected` swaps, active `#814882` underline moves, panel id `branch-panel-Kerala`, 1 card “Thiruvananthapuram” h311 |
| Contact tab hover (inactive Tamil Nadu while Kerala active) | Pass: colour `rgba(76,76,76,.8)` |
| Contact mobile accordion | Pass: initial Tamil Nadu open (`aria-expanded=true`), panel h925; click Kerala → TN false/Kerala true with `#9a6c9a` white header, panel h322, card pad `26px 25px 24px`, h4 20px; click Kerala again closes panel. Default-open differs from D'LIFE Kerala |
| Contact FAQ click (desktop & mobile) | Pass: #2 opens, #1 closes; one open at a time; mobile #2 h194 |
| City FAQ click / keyboard (Nagercoil, Kanyakumari, service, showroom) | Pass: click #2 closes #1 and opens #2 (each page tested); Enter key on focused summary of Nagercoil #2 opens it and closes #1; native `<details name>` works |
| Branch map link hover | Pass: colour `#6b3a6c`, href official `https://maps.app.goo.gl/WqeHAJjTARabCwjEA`, target `_blank` |
| Contact mosaic CTA hover | Pass (after concurrent fix): `::before` content `""`, bg `rgb(153,108,154)`, transform matrix(1); `#996c9a` sweep. Click target `/estimate`; D'LIFE opens `#Planning` modal |
| Primary CTA hover across all pages | Pass (after concurrent fix): each page's first `.dl-btn-main` shows sweep `::before` bg `rgb(153,108,154)` & scaleX1; sizes/radii match |
| City RoomMosaic tile hover | GW: `scale 1.05`, overlay `rgba(0,0,0,.35)`, title white, no white-bg/opacity change; D'LIFE hover: white bg, img opacity .2, scale 1.1, title `#814882` — mismatch P1/P2 |
| ProcessStrip hover/state | GW: 4 purple circles + outlined last stay static on hover; D'LIFE cycles `.active` every 3s and fills connectors/arrowheads — mismatch P1 |
| Contact mosaic tile hover | GW scale 1.0387 after 500ms (transition ongoing to 1.05) + overlay; D'LIFE scale 1.1 plain; P2 |
| Google Maps loading (locations, city, Kanyakumari, service-less, showroom) | Pass: iframes 301→`google.com/maps/embed` 200; child frame shows map text; no request failures. Full-page screenshot blank boxes are capture artifacts; `gw-map-*.png` show painted maps |
| Video playback (Nagercoil) | Pass: poster `/media/reel-inside-gracewood.jpg` 200, mp4 206, readyState 4, 1280×720, duration 23.1s, controls on |
| Internal link crawl across all six pages | Pass: every `/` href returns 200 (101 link items; unique checks for offers, services, products, testimonials, city pages, `/estimate`, `/contact#enquiry`, `/offers`) |
| D'LIFE live native interactions | Dead JS in headless: accordions/tabs/FAQ/modal/ Splide do not run until dependencies injected; forced-state measurements above used injected libs + D'LIFE CSS/initializers |

---

## 6. Prioritized fix list (P0 → P1 → P2)

### P0 — fix immediately

**P0-1 · PackageBand desktop breaks 3-up into 2+1 at ≥992 (also latent in ExperienceCentreCards)**
- **Live at snapshot:** `/locations/nagercoil`, `/locations/kanyakumari`, `/locations/nagercoil/services/kitchen-wardrobes` show cards at x=170/840 (`y=1019`) and x=170 (`y=1434`) with `grid-template-columns: 650px 650px`; PackageBand section 1230/1218px vs ~696/684 target (was ~812/800 before the 10:22 edit).
- **Cause/fix:** `src/components/locations/PackageBand.tsx:36` mixes named `md:grid-cols-2` with `min-[992px]:grid-cols-3`; Tailwind emits the arbitrary variant before `md`, so `md` wins. Use an ordered arbitrary pair (`min-[768px]:grid-cols-2 min-[992px]:grid-cols-3`) or a non-conflicting named breakpoint. Apply the identical fix to `src/components/locations/ExperienceCentreCards.tsx:53` (multi-showroom grid). Add a viewport assertion at 1440 (and 992/1024) that 3 package cards share one row (top y equal).

### P1 — visible high-impact parity gaps

**P1-1 · `VideoReviews` reviews column, cards, carousel & mobile layout** — `src/components/locations/VideoReviews.tsx:40-191` (city pages ×2; Kanyakumari too)
- Desktop: D'LIFE 2-card vertical carousel viewport 652×375, card 652×156 pad `18 26 26`, avatar 110, badge 28 inset 15; GW 3 static cards 651×206 pad `18 26 22`, avatar 92, badge 24 detached **50px below** avatar (fix wrapper `self-start` + badge inset), extra meta row/3-line clamp; add 2-up vertical carousel (or at minimum 375px viewport + 156px cards) or document intentional static list.
- Mobile: D'LIFE 1-up horizontal 340×329 cards inside 350 track (`padding 0 5px`), pad `25 30 35`, shadow, avatar 112 centered above name/review 15/22 centered; GW 301×216.8 (86%) horizontal cards, pad `20 18 24`, 1px border no shadow, avatar 74 inline, 15/24 left, no centered stacked layout; video block 350×197 vs D'LIFE 350×265; View More left under video/right under list vs centered x154 both; award p left vs justify, H3 mb16 vs22. Fix geometry/mobile layout/typography; seed customer photos (currently initials SM/PK/AR).
- Section height 1158 vs 920 desktop (+238).

**P1-2 · `ProcessStrip` static 4-purple timeline vs D'LIFE animated progress; connectors/labels/gaps** — `src/components/locations/ProcessStrip.tsx:33-88` (city ×2, service ×2 templates, 3 pages audited)
- Desktop: implement initial active step + 3s sequential `.active` fill (circle `#814882`, previous stay filled, connector line 0→100% over 3s, arrowhead recolors, reset cycle); inactive circles white + 1px `#707070`; heading→steps 46px (currently 38), steps→paragraph 62px (currently 26); connector should span ~188px ending 18px before next circle with 25.5px arrowhead and 50px icons (currently 164px touching next circle, 9px arrowhead, 40px icons); use explicit 2-line labels via `<br>` desktop.
- Mobile: render connectors/arrows (D'LIFE 28×28 / 14px arrow), labels 12/18 (currently 13/20), icons 36 (currently 32), paragraph gap 40 (currently 26), section H3 fw700 mobile (current 500 because DlHeading default; D'LIFE ProjCompletion H3 is bold 700 at ≤991).

**P1-3 · `PackageBand` card/mobile/copy fidelity (after P0 grid fix)** — `src/components/locations/PackageBand.tsx:27-88`
- Desktop: shorten card eyebrow/title copy so white title plate stays 110px (currently 124.8px card 1, 159.8px card 3 due 2-line wraps); gap 12px / cards 430.6×390 if exact; remove or de-emphasize subline (52px) + disclaimer (18px) that add ~119px height D'LIFE doesn't have; align CTA copy/action (`Avail 30% Discount on Retail Price` → modal) or keep graceful `/offers` as documented deviation.
- Mobile: h2 20/28 fw500 (current 22/28), image 350×258 (current 350×227.4; remove aspect 431/280 at mobile or use height 258), title plate 192×83 (current 265×84), prices 17/21 & desc 12 (current 19/22 & 14); card height 351 (current 329.4); align CTA width 215×38 if copy matched. Section 1387 vs 1339 mobile after fixes.

**P1-4 · `RoomMosaic` desktop tile titles, mobile tile heights/labels, hover state, cutout line-height** — `src/components/locations/RoomMosaic.tsx:22-38, 68-98`; `typography.tsx:38-46`
- Desktop titles: make all four 80px/900 at 1440 (currently KITCHEN 80, BEDROOM/LIVING/DINING 68). Fix variant order so `min-[1400px]`/desktop 80/68 values apply consistently (target 80 for all).
- Mobile: KITCHEN/DINING 38→32px 900; middle row h158→155, dining h197→195, grid outer width 350→353/full-bleed margins if strict (D'LIFE 353 grid with 1.5px negative margin); heading wrap mb32→~25 and height 86.6→84.
- Hover: switch tile hover to D'LIFE effect (wrapper white bg, img opacity .2 + scale 1.1 over .5s, title `#814882`) instead of darkening overlay/scale 1.05.
- Cutout heading desktop line-height 42→normal (~33px) shrinks section 975→966 and removes +9px.
- 1440 desktop tile dimensions otherwise ≤1.7px of target; CTA exact.

**P1-5 · `EditorialRows` row 2 height, extra row 1 CTA, mobile images/justify** — `src/components/locations/EditorialRows.tsx:27-59`; `src/components/locations/content.ts:77-90`
- Remove row-1 CTA data (D'LIFE row 1 has no CTA; row 2 has “Talk to Our Designer” only).
- Desktop Nagercoil row 2 should be 501.8px image/row (D'LIFE natural image height) rather than fixed 415; use image natural aspect or per-city ratio (Bangalore D'LIFE row2 415).
- Mobile images 190→169px (use aspect ~350/169), and long copy `text-justify` at mobile (D'LIFE 15/22 justify; current left).
- Keep `#f8f8f8`, 660× widths, 33/33.6 H3, 16/26 p, padding, CTA geometry (155.6–159.8×45 / 136.8–140.8×38 match).

**P1-6 · Contact directory: intro→tabs spacing, tab rail geometry, mobile accordion metrics/default** — `src/components/locations/BranchDirectory.tsx:200-323`; `src/app/(frontend)/contact/page.tsx:80-93`
- Increase contact intro bottom to create 82px desktop /42px mobile gap before rail (current 46/30).
- Desktop tabs: height 68 (`line-height: normal`, padding 20px 0), width ~244px each, left-aligned text, 5px gap, active underline width 244; do not flex-1 to 340/centre. With 2 states, keep left-aligned 244px tabs starting at x100 (or intentionally scale, but record); future overflow arrows thin 12×35 (SVG chevrons, no white circle shadow, disabled opacity .3).
- Mobile accordion: header h60.8 (line-height 28.8, padding `16px 20px`), item gap 8px (current 52px / 20px / 12px); decide default-open state (D'LIFE opens 2nd state Kerala; GW opens Tamil Nadu — keep main-region default only if deliberate, otherwise map to 2nd group). Panel/card styling and interactions already match.

**P1-7 · `PlanningCta` added copy, box height, illustrations** — `src/components/locations/PlanningCta.tsx:45-82` (all city/service/showroom/`/locations` pages; not `/contact`)
- D'LIFE box 373.6 desktop /477.6 mobile contains only heading+button. Remove/move the added copy paragraph (or make it a single line and adjust box padding) so box returns to ~374/478 (currently 468.6/601.6, section +95/+124); H2 mb25 desktop /22 mobile (current 16/14). Keep CTA 163.3×45 /143.9×38 exact; decide modal vs `/estimate`.
- Match illustration placement/form: desktop armchair ~300×229 at x1048, y boxTop+72, lamp 90×148 at x165; mobile lamp 76×125 at x90, armchair 198×294 at x142 (~y+159) instead of current tiny 170×107.7 at x192 / desktop 300×190 at bottom6. Either ship D'LIFE-equivalent lamp/sofa art or scale/position SVGs to those boxes.

**P1-8 · `ExperienceCentreCards` card/map/section fidelity + service-area columns** — `src/components/locations/ExperienceCentreCards.tsx:39-219`
- Nagercoil desktop: card should be 431×524 with map 360.6×220 no border (current 431×571.4, iframe 357×218 with 1px border); trim hours/Location Map link or accept card growth but then reduce redundant `afterExperience` links/footer and align section padding to 72/98; current section 1013.4 vs 774 (+239). Mobile card 350×480 vs 500.6, map 300×178 inside border vs 300×180; section 970 vs 657.
- Kanyakumari service-area row: use equal 3 cols 429×270 / map 429×270 (Template B); current 434/392.7/413.3 map 411×268; mobile map 350×200 no border (current 348×198 inside border). Keep truthful “SHOWROOM ADDRESS:” / Nagercoil link adaptation.

### P2 — polish, consistency & decisions

**P2-1 · FAQ heading alignment, mobile justify, city FAQ depth** — `src/components/locations/NumberedFaq.tsx:29-66`, `src/components/locations/content.ts:124-163`
- Put H2 inside `mx-auto w-full max-w-[1235px]` (with items) so desktop x=102.5 w=1235 instead of x60 w1320 (all FAQ pages). Change mobile answer wrapper `text-left` → `text-justify` at <992 (D'LIFE live 14/20 justify; keep 14/20). Add 2–3 city-specific FAQs (`cityFaqs`) to reach D'LIFE 9–10 (currently 7 Nagercoil/Kanyakumari; service 7 distinct queries).
- Contact has extra 6-FAQ section not on D'LIFE `/contacts/`; keep if product wants but align styling/order and consider relocating below mosaic.

**P2-2 · Contact `MosaicGallery` tile padding/width, mobile width/gaps, heading/CTA details** — `src/components/locations/MosaicGallery.tsx:34-65`
- Desktop: target visible grid 1165px (tiles 790.3×491, 392.1×207, 368.7×704 with 3px tile padding inside 1171 grid w/6px visual gaps); currently grid 1177×710 with tiles 796×495.2, 395×208.8, 375×710. Set wrapper max-w-[1165px] with 3px inner padding or equivalent.
- Mobile: target near full-bleed 382px box /385px grid x2.5 with 3px gaps and 1.5px padding (tiles 258.8×214, 127.9×90, 120.2×307); currently 350px grid x20, 6px gaps, tiles 239/116.5/105. Heading mb 35/15 vs 38/24. Tile hover 1.1 vs 1.05+overlay. Decide Fancybox lightbox vs `/gallery` links and `#Planning` modal vs `/estimate` (current all links 200 and sweep fixed).

**P2-3 · Contact extra form & FAQ placement / `/locations` hero consistency** — `src/app/(frontend)/contact/page.tsx:95-220`, `src/app/(frontend)/locations/page.tsx:67-75`
- D'LIFE `/contacts/` has only banner→intro→directory→mosaic; GW inserts LeadForm+direct cards (912/1514px) and FAQ (762/815px) before mosaic. Keep form as conversion strength, but consider directory-first hierarchy/mosaic before ancillary blocks or trim FAQ/form weight.
- `/locations` hero is 502.5 desktop /678.8 mobile vs `/contact` 526.5/678.8 (contact uses `ratio="contact"`); use `ratio="contact"` on `/locations` for directory consistency.

**P2-4 · `/locations` redundant showroom presentation** — `src/app/(frontend)/locations/page.tsx:91-115`, `ExperienceCentreCards.tsx:108-122`
- Directory card already shows the Nagercoil factory/showroom; ExperienceCentreCards repeats it as a full card and “Explore each location” repeats all four links again. Consider showing the large experience-centre feature only for service-area info, or collapse the three surfaces into directory + short intro links. All cards/links otherwise 200.

**P2-5 · `/showrooms/nagercoil` Template B details** — `src/app/(frontend)/showrooms/[slug]/page.tsx:113-400`
- Info row equal 3 columns (current 1.05/.95/1fr → 434/392.7/413.3; target ~429 each), map 429×270 / 350×200 (current iframe 411×268 / 348×198 due 1px border/padding); address column alignment (current left; Template B body often justified — minor). Visit H2 mobile `fw700` via `DlHeading bold` (section H2 target fw500; keep bold only for page intro). Nearby heading 26/30 & 22/24 left does not match D'LIFE section heading system (22/28 500 / 34/38 400 centered); restyle or keep as Gracewood-only section. Why-visit/mobile copy left→justify for long-form consistency. FAQ alignment/text handled by P2-1. Gallery 2-up, map load, FAQ 5, nearby links, form, planning verified good.

**P2-6 · Service page consistency** — `src/app/(frontend)/locations/[city]/services/[service]/page.tsx:114-286`
- Hero mobile 678.8 vs city/D'LIFE 728 (pass `ratio="city"` if locations-family banner parity wanted); split copy mobile left→justify; add ExperienceCentre map/coverage row and RoomMosaic (reuse components) if service pages should mirror city template; internal-linking section is a strength (keep). Shared P0/P1 fixes apply automatically.

**P2-7 · Video/review polish & media** — `src/components/locations/VideoReviews.tsx:89-190`; seed/DB
- Seed real photos for the 3 reviewers (currently initials SM/PK/AR; D'LIFE shows customer photos); `more...` color currently purple `#814882` vs D'LIFE `#afafaf` hover purple; extra video caption line (34px) not in D'LIFE; heading copy differs (truthful — keep, document); award mobile H3 mb22 / p justify (P1-1 group). Source row exists correctly.

**P2-8 · Banner/caption fine-tuning** — `src/components/layout/PageHero.tsx`; city/service/showroom pages
- Nagercoil/Kanyakumari mobile titles wrap 3 lines (97px, start y303–308) vs D'LIFE 2 lines (64px, y336–400); block bottom anchored same (~400), so visual difference is extra line height/height; shorten first line or lower font only on narrow if strict. Service/showroom mobile banner 678.8 vs city 728. Desktop location hero 502.5 exact; contact 526.5 vs527.3; strong underline/weights match. D'LIFE city banner has clean photo; GW keeps subtle `from-black/30` gradient (current after 10:27 edit) — optional removal for exact brightness.

**P2-9 · Breakpoint hygiene / regression guard** — all `src/components/locations/*`, pages
- The 10:22 sweep replaced `lg:` with arbitrary `min-[992px]:` across components; arbitrary variants sort differently from named `md:` and caused P0-1. Prefer consistent arbitrary `min-[768px]/min-[992px]/min-[1200px]` within mixed grids, or named breakpoints; add a Playwright layout test at 390, 768, 992, 1024, 1440 for 3-up package grid, 2-col editorial/process/media splits, tabs breakpoint.

**P2-10 · Remaining content/deviation decisions**
- D'LIFE city FAQ 9–10 vs GW 7; D'LIFE package CTA “Avail 30% Discount on Retail Price” modal vs GW “Explore All Packages & Offers” link; D'LIFE city forms are modals (Planning/Estimate/Discount) vs GW inline LeadForm and `/estimate` links; D'LIFE contacts has no FAQ/form vs GW extras. All are currently functional, 200 links, honest Gracewood claims — mark intentional or align in a content pass.

---

## 7. Acceptance checklist (v2)

- [ ] **P0:** 3 package cards sit in one row at ≥992 on Nagercoil, Kanyakumari, and kitchen-wardrobes (grid cols ~426.7×3; section ≈812/800 desktop), and ExperienceCentreCards multi-showroom grid uses the non-conflicting breakpoint.
- [ ] `VideoReviews`: desktop right column is a 652×375 2-up vertical carousel (cards 652×156, avatar 110, badge 28 inset on avatar, 18/26/26 padding, no 50px-detached badge); mobile cards 340×329 1-up with 25/30/35 padding, shadow, 112 avatar, centered text, video 350×265, View More centered; award mb22/justify mobile; real reviewer photos seeded.
- [ ] `ProcessStrip`: animated step progression (3s, circle fill, line sweep, arrow recolor/reset), 25px arrows/188px connector with 18px end gap, 50px icons, 62/40 paragraph gap, 15/22 two-line labels desktop, mobile connectors visible with 12/18 labels & 36px icons, ProjCompletion h3 bold mobile.
- [ ] `RoomMosaic`: all four desktop titles 80/900; mobile titles 32/900, middle 155/dining 195, heading line-height 33 and mb~25 mobile; hover white/opacity .2/scale 1.1/purple title.
- [ ] `EditorialRows`: row1 no CTA, row2 image 501.8 Nagercoil, mobile images 169, mobile copy justified; section ≈1004 desktop /1438 per D'LIFE copy density.
- [ ] `PlanningCta`: box ≈1320×374 desktop /350×478 mobile (no 3-line/5-line added copy or compensated padding), H2 mb25/22, armchair/lamp geometry matching D'LIFE (300×229 at +72 desktop /198×294 mobile; lamp x90 mobile), CTA 163×45/144×38.
- [ ] `BranchDirectory`: contact intro→tabs 82px desktop /42px mobile; desktop tabs 244px left-aligned 24px/700/h68 with 244px underline; mobile headers 60.8px h/28.8 line-height/pad 16 20, gap8; default-open decision recorded; click/hover/keyboard remain working.
- [ ] `PackageBand`: card title plates 110px (no 2-line wrap overflow), mobile image 350×258 / plate 192×83 / prices 17-21-12 / card 351; section rhythm matches D'LIFE once P0 fixed; CTA/copy decision recorded.
- [ ] `ExperienceCentreCards`: card 431×524 (or documented trim of extras), map 360×220/300×180 no border; Kanyakumari row equal 429 cols & map 429×270/350×200; section paddings 72/98.
- [ ] `NumberedFaq`: H2 aligned x102.5 w1235 with items; mobile answers justified 14/20; city FAQ count 9–10; first-open/one-open/click/Enter preserved.
- [ ] Contact mosaic: visible desktop grid 1165px (3px padding / 6px visual gutters), mobile 382px near full-bleed 3px gaps; heading mb35/15; tile hover 1.1; CTA link/modal decision; all 200.
- [ ] `/locations`: no 3× repeated showroom; hero/ratio consistent with contact; `/showrooms/nagercoil` info row equal 3 cols with map 429×270/350×200 and section heading weight/style harmonized.
- [ ] All banners: contact 526.5/678.8, city 502.5/728, service/showroom ratio decision; all links 200, maps painted in scrolled view, video readyState 4.

---

## 8. Evidence index (`/tmp/audit2/contact/`)

**D'LIFE contacts (initialized state)**
- `dl-contacts-1440-init.png`, `dl-contacts-1440-tabs.png`, `dl-contacts-1440-tab-tn.png`, `dl-contacts-1440-mosaic.png`, `dl-contacts-1440-full-init.png`
- `dl-contacts-390-init-view.png`, `dl-contacts-390-acc-click.png`, `dl-contacts-390-full-init.png`
- `dl-contacts-metrics.json`, `dl-contact-detail.txt`, `dl-contacts-summary.json`

**Gracewood `/contact`**
- `gw-contact-1440-fold.png`, `gw-contact-1440-full.png`, `gw-contact-1440-tab-kerala.png`, `gw-contact-1440-faq2.png`
- `gw-contact-390-fold.png`, `gw-contact-390-full.png`, `gw-contact-390-acc-initial.png`, `gw-contact-390-acc-kerala.png`, `gw-contact-390-faq2.png`
- `gw-contact-metrics.json`

**D'LIFE city pages (initialized state)**
- `dl-bangalore-1440-init-full.png`, `dl-bangalore-390-init-full.png`, `dl-nagercoil-1440-init-full.png`, `dl-nagercoil-390-init-full.png`
- `dl-*-1440-init-fold.png`, `dl-*-390-init-fold.png`, `dl-nagercoil-1440-faq2.png`, `dl-nagercoil-390-faq2.png`
- `dl-process-1440.png`, `dl-process-390.png`, `dl-testi-init-1440.png`, `dl-testi-init-390.png`
- `dl-city-metrics.json`, `dl-city-summary.txt`, `dl-city-detail.txt`, `dl-banner-probe` outputs

**Gracewood pages**
- `gw-contact-*`, `gw-locations-{1440,390}-{full,fold}.png`
- `gw-loc-nagercoil-{1440,390}-{full,fold}.png`, `gw-loc-kanyakumari-{1440,390}-{full,fold}.png`
- `gw-loc-service-kw-{1440,390}-{full,fold}.png`, `gw-showroom-nagercoil-{1440,390}-{full,fold}.png`
- Crops: `gw-nagercoil-packages-1440-broken.png` (P0 visual proof), `gw-nagercoil-reviews-1440-crop.png`, `gw-nagercoil-mosaic-1440-crop.png`, `gw-nagercoil-experience-1440-crop.png`
- `gw-pages-metrics.json`, `gw-contact-audit.cjs`, `gw-pages-audit.cjs`, `gw-contact-audit` logs, `gw-links-check.txt`
- Maps: `gw-map-{locations,nagercoil,kanyakumari,showroom}-1440.png`; map probe output in conversation artifacts; `gw-video-check.cjs`
- Interactions: `gw-interactions.cjs`; `gw-contact-metrics.json` logs; `gw-pages-metrics.json` logs

**D'LIFE probes / scripts**
- `probe.cjs`, `probe-scripts.cjs`, `dl-scripts.txt`, `dl-contact-struct.json`, `dl-contact-tree.txt`, `dl-city-probe.json`, `dl-city-script.txt`, `dl-city-init-test` / `dl-testi-init.cjs`, `dl-process-probe.cjs`, `dl-city-detail.cjs`, `recap-dl.cjs`, `dl-contact-detail.cjs`

**Measurement JSONs**
- `dl-contacts-metrics.json`, `dl-city-metrics.json`, `gw-contact-metrics.json`, `gw-pages-metrics.json`
