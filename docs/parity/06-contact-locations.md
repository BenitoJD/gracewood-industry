# 06 · Contact & Locations - UI/UX Parity Audit

**Scope:** D'LIFE Interiors `/contacts/` + `/location/*` (two templates) + header "Call Now" phone dropdown / branch modal / fixed rails vs Gracewood Industry `/contact`, `/locations`, `/locations/[city]`, `/locations/[city]/services/[service]`, `/showrooms/[slug]`.

**Audit date:** 19 Dec 2026 · **Viewports:** 1440×900 and 390×844 · **Mode:** analysis only (no source modified).

---

## 1. Executive summary

1. **D'LIFE's contact page is a branch directory, not a form page.** `/contacts/` = banner → centered intro → 9-state Splide tab carousel of 31 branch cards (desktop) / per-state accordion (mobile) → "Let's Work on Your Dream Home Interiors" image mosaic CTA. Gracewood's `/contact` is hero → heading-hairline → 3-step `LeadForm` + direct-contact card + 4 location tiles → FAQ. Our form-first page is a conversion strength, but we are missing D'LIFE's directory pattern entirely (state tabs, branch address/phone/map rows, mosaic gallery).
2. **Branch/showroom data is fragmented across surfaces.** D'LIFE exposes branches in four consistent places: header **Call Now** dropdown (13 region phones, 2-col rows), **Call Back** modal (`#cntactModal`, full state-wise phone directory), **`/contacts/`** state tabs + maps, and **footer** 2-col showroom directory. Gracewood's Call Now dropdown only renders `tickerLocations` (currently Nagercoil + Kanyakumari); FixedRail "Call Back" goes to `/offers#callback` (a form) rather than a phone directory; the 4 locations have no address/phone/map cards on the contact page.
3. **D'LIFE city pages are long, templated SEO landing pages with 9–12 city FAQs, package band, room mosaic, experience-centre map cards, process steps, video/review split and a lavender Planning CTA.** Gracewood city pages are cleaner and have real differentiators (own factory, service areas, inline form, project + services internal links), but the visual/content template diverges: left-aligned uppercase `SectionHeading` (36.8/44.16) vs D'LIFE's centered sentence-case 34/38; only **1** `locations` FAQ in our CMS vs D'LIFE's 9–12 per city; no room mosaic, no process steps, no video/review split, no map cards, no Planning CTA on city pages.
4. **Our global location components are close in raw styling** (Roboto, `#814882`, `#f8f8f8`, 45px purple buttons, 8px radius, package-card family resemblance) **but our type scale and spacing rhythm are systematically larger and left-aligned**: community `SectionHeading` is 36.8px/44.16 uppercase at left; D'LIFE location/contact H2s are 34/38 fw400 sentence case centered (mobile 22/28). Our standard section padding `py-12 md:py-16` = 64px desktop vs D'LIFE 68–76 top / 55–98 bottom.
5. **D'LIFE Template B (Mumbai/Pune)** is a fully distinct marketing template: 3-col experience-centre rows with maps, 4-step photo process, alternating 652×526 editorial rows with H2 32/33.6 + 18/28 copy, 1320×480 Splide video testimonial with thumbnail strip, and a circular "16000+ SATISFIED CUSTOMERS" avatar carousel. We have no component for any of these; relevant only if/when Gracewood opens a second showroom or wants richer city pages.
6. **Our showroom detail page (`/showrooms/nagercoil`) has a visible gallery imbalance** (gallery has 2 images; `gallery.slice(1, 4)` renders a single 4:3 thumbnail in a 3-col grid, leaving 2/3 empty) and no sections after the visit form. Its map iframe is `h-64` (256px) inside the card vs D'LIFE's 270px/220px map blocks; and the address card lacks D'LIFE's "SHOWROOM ADDRESS:" semantic label + coverage paragraph/3-col row.
7. **Accessibility/interaction gaps:** our header Call Now dropdown is hover/focus-within-only (`aria-haspopup` but no `aria-expanded`/click toggle), while D'LIFE's is a Bootstrap dropdown on click; our FAQ accordion uses chevrons in a rounded joined container while D'LIFE uses numbered square bordered items with minus/plus indicators and first item open; our hero title lacks the distinctive D'LIFE two-tone (bold + light) caption except on home.
8. **Methodology note for future audits:** D'LIFE runs NitroPack delayed JS. Splide/Owl carousels, state tabs and mobile accordions stay `display:none` until the first user interaction. The pre-existing `/tmp/pages/dlife-contacts-1440.png` and `dlife-location-1440.png` were captured without that interaction and show blank carousel bands. All measurements below come from interactive Playwright sessions (`/tmp/pages/dlife-*-live.png`).

---

## 2. Evidence & screenshots

| Asset | Path |
|---|---|
| D'LIFE contacts (live JS, 1440) | `/tmp/pages/dlife-contacts-1440-live.png` |
| D'LIFE contacts Tamil Nadu tab view | `/tmp/pages/dlife-contacts-tamilnadu-view.png` |
| D'LIFE contacts mobile (live JS, 390) | `/tmp/pages/dlife-contacts-390-live.png` |
| D'LIFE Call Now dropdown | `/tmp/pages/dlife-callnow-dropdown-1440.png` |
| D'LIFE Call Back branch modal | `/tmp/pages/dlife-callmodal-1440.png`, `dlife-callmodal-390.png` |
| D'LIFE Bangalore template A (live) | `/tmp/pages/dlife-bangalore-1440-live.png`, `dlife-bangalore-390-live.png` |
| D'LIFE Nagercoil template A (live) | `/tmp/pages/dlife-nagercoil-1440-live.png`, `dlife-nagercoil-390-live.png` |
| D'LIFE Mumbai template B (live) | `/tmp/pages/dlife-mumbai-1440-live.png`, `dlife-mumbai-390-live.png` |
| D'LIFE Pune template B (live) | `/tmp/pages/dlife-pune-1440-live.png`, `dlife-pune-390-live.png` |
| Gracewood desktop | `/tmp/pages/ours-contacts-1440.png`, `ours-locations-1440.png`, `ours-location-1440.png`, `ours-location-service-1440.png`, `ours-showroom-1440.png` |
| Gracewood mobile | `/tmp/pages/ours-contacts-390.png`, `ours-locations-390.png`, `ours-location-390.png`, `ours-location-service-390.png`, `ours-showroom-390.png` |
| Raw data captured | `/tmp/dlife/loc-styles.json`, `contact-styles.json`, `mobile-styles.txt`, `final-styles.json`, `extra-styles.txt`, `modal.txt` |

**Template mapping**

| D'LIFE | WP template / body class | Gracewood counterpart |
|---|---|---|
| `/contacts/` | `template-contacts`, `.contactPage` | `/contact` (`src/app/(frontend)/contact/page.tsx`) |
| `/location/bangalore/`, `/location/nagercoil/`, `/location/coimbatore/` | `single-locations`, `.locationPage.location-banglore` (**Template A**) | `/locations/[city]` (`.../locations/[city]/page.tsx`) |
| `/mumbai/`, `/pune/` (`/mumbai/navi-mumbai/` reverts to Template A) | `template-interior-designers-in-kochi`, `.locationPage.Location-Kochi.location-banglore` (**Template B**) | `/locations/[city]` (same file) - no Template B equivalent |
| no direct equivalent | - | `/locations` index, `/locations/[city]/services/[service]`, `/showrooms/[slug]` |

---

## 3. D'LIFE design tokens for this scope (measured)

| Token | Desktop ≥1200/1440 | Mobile 390 |
|---|---|---|
| Font | Roboto (300/400/500/700/900 loaded) | Roboto |
| Brand purple | `#814882`; active tab/heading accent `#814882`; mobile accordion active header `#9a6c9a` | same |
| CTA yellow | `#fcc524` (not used on these page bodies; ours uses brass for hero CTA) | same |
| Body copy | `16px / 26px`, `#4c4c4c` (location long-form); `15px / 22px` mobile | `15px / 22px` for intros/FAQ answers |
| Ink | `#000` headings; `#292929` branch card h4; `#212529` editorial row h3; `#505050` review snippet | `#000` |
| Section H2 (sentence case) | `34px / 38px`, fw 400, `#000`, centered | `22px / 28px`, fw 500 or 700 (H1/FAQ headings fw700, most others fw500/400) |
| FAQ heading | `34px / 38px`, fw 700, left | `22px / 28px`, fw 700, centered |
| Planning CTA heading | `30px / 33.6px`, fw 500, centered | `26px / 28.8px`, fw 500 |
| Small body | `17px / 26px` (map card address, template B columns) | `16px / 22px` branch card copy |
| Content container | 1440 viewport: `padding: 0 60px`, content **1320px** | container `padding: 0 20px`, content **350px** |
| Primary button (`.btn.ComnBtn`, `.MainBtn`, purple `a.btn`) | `13px`, fw 500, `padding: 9px 20px`, height **45px**, radius **8px**, bg `#814882`, white; border 1px same; hover sweep | `12px`, fw 500, `padding: 9px 15px`, height **38px**, radius **5px** |
| Planning/plain CTA button | fills vary by label (163px / 240px / 274px / 215px wide) | same 38px high, radius 5px |
| Card radius | 0px (square) on packages, branch cards, FAQ items, images | 0px |
| Section backgrounds | `#fff`, `#f8f8f8`, or `#f8f8f8` with `rgba(129,72,130,.1)` Planning box | same |
| Hairlines | `#e2e2e2` (tabs), `#d6d6d6` (FAQ item borders), `#bdbdbd`-ish (template B branch title rule) | same |
| Page rhythm (desktop) | Intro top 76 / 66; Packages 68+72 (A) or 50+78 (B); Room mosaic 65+55; Maps 72+98 (A) or 54+75 (B); Process 62+50; Reviews 88+68; FAQ 75+60; Planning bottom 98 | Top 42/50; bottom 55/42/50; FAQ 35+50; Planning bottom 28 |
| Hero (`.InnerBanner`) | `503px` tall on location pages, **`527px`** on contacts; full-bleed photo; white caption at x=60 bottom (~y=321); title `52px/56px`, `strong` fw 500 + `span` fw 300 block; mobile banner **728px**, caption `26px/32px` fw 500/300 at x=20 y≈336 | same pattern |

> Our `globals.css` already mirrors the core palette (`evergreen #814882`, `sand #f8f8f8`, `body #4c4c4c`, `radius-control .5rem`, Roboto). The main token drift is **type scale** (our `text-display-md` clamps to 36.8/44.16 vs 34/38), **uppercase section headings**, **mobile content gutter** (15px vs 20px), and **default H2 line-height**.

---

## 4. D'LIFE `/contacts/` - section-by-section

Order: `#InnerBanner` → `#contactSec` (DescSec + desktop/mobile state tabs + branch slides + `seeyousoonSec`) → `footer`. No form, no FAQ on this page.

### 4.1 `#InnerBanner` - reception photo banner
- Height **527px** desktop (locations use 503px); full-bleed `<img>` inside `.imgBx` at 1440×527.
- Caption positioned bottom-left, container padding `0 60px`; two lines:
  - `LEADING INTERIOR` - `52px`, fw 700/strong, uppercase, white.
  - `Design Company in India` - `52px`, fw 300, white.
- Mobile: photo aspect-cropped to ~679px tall, logo card top-left 152px wide; caption `22–26px`; no breadcrumb, no description, no CTA buttons.

### 4.2 `#contactSec` + `.DescSec` - centered heading & intro
- `#contactSec` padding: **62px 0 115px** desktop (mobile 35px 0 45px).
- `.HeadingSec.cntr` max-width 1320px, centered, `margin-bottom: 82px` desktop (mobile 42px).
- `h1`: **34px/38px**, fw 400, `#000`, center, `margin-bottom: 38px` (mobile: 22px/28px, fw 700, margin-bottom 25px).
- Intro copy: one paragraph, **16px/26px**, `#4c4c4c`, `text-align: justify`; 1320px wide desktop (mobile 15px/22px, 350px, justify). Copy is a long showroom-presence paragraph ("…expanded our showrooms to all over India… scroll down to find out more locations we serve…").

### 4.3 State tabs + branch cards - desktop (`.locationSec.d-none.d-lg-block`)
- Container margin-top **75px** (mobile 25px).
- **Tab rail (Splide)**:
  - 9 state tabs: `Karnataka`, `Kerala`, `Tamil Nadu`, `Telangana`, `Maharashtra`, `Gujarat`, `Haryana`, `Uttar Pradesh`, `Other Offices`.
  - Track inside 1320px content with `padding: 0 40px` (list); each slide ~20% width / min ~140px; rail height **68px**.
  - Buttons: **24px at 1440** (21→30px responsive), fw 700, uppercase, `padding: 20px 0`, color `rgba(76,76,76,.5)`; active = `#814882` + 1px purple underline (`::before` bottom, full width); inactive hover darkens.
  - Prev/next chevron arrows outside the tab row (Splide default ~24px chevrons at x≈45/1395), tabs scroll horizontally when they overflow.
  - Full-bleed hairlines top & bottom of the tab row and each branch slide: `1px solid #e2e2e2` drawn via pseudo-elements extending `1000%` wide (x = -100%, width 1000%).
- **Branch slide panel (Splide carousel)**:
  - Body background `#f8f8f8`, full-bleed; padding **35px 0 80px** (≥1200), 45/80 at 1441, 60/90 at 1551.
  - Inner grid: 3 columns at ≥1200 (`width: 33.333%`, 10px gutters at ≥1200; 50% at 768–1199; 100% below 768).
  - Default active tab = **Karnataka** (5 cards: Bengaluru HSR, Yelahanka, Whitefield, Mysuru, Mangaluru).
  - Card `.adrsBx`: white `#fff`, square corners, no border, `padding: 36px 32px 25px` desktop (mobile 26px 25px 24px).
    - `h4` name: **24px / 28.8px**, fw 500, `#292929`, left, `margin-bottom: 18px` (mobile 20px / 20.5px).
    - Address paragraph: **16px / 26px**, `#4c4c4c`; followed inline by `Call: +91 …` (same 16px, plain `#4c4c4c` link); line breaks via `<br>`.
    - Divider rule above the map footer (bottom `border-top` on `.locMap`, 1px light gray).
    - Map footer link: purple pin SVG **22×22** + "Location Map" label, **17px fw 500** in brand purple, links to Google Maps in a new tab.
  - Branch counts per state: Karnataka 5, Kerala 9 (Vyttila, Edappally, Kottayam, Trivandrum ×2, Calicut, Thrissur, Kollam, Kannur), Tamil Nadu 6 (Anna Nagar Chennai, ECR Chennai, Coimbatore, Madurai, Nagercoil, Tirunelveli), Telangana 2 (Banjara Hills, Kompally), Maharashtra 4 (Hinjawadi, Kharadi, Navi Mumbai, Mumbai Andheri East), Gujarat 1 (Ahmedabad), Haryana 1 (Gurgaon), Uttar Pradesh 1 (Noida), Other Offices (Head Office, Vyttila…). **31+ branch cards total.**

### 4.4 State accordion - mobile (`.locationSec.d-block.d-lg-none`)
- Tab rail hidden; replaced by Bootstrap accordion `#accordionLocs`, 9 state items, margin-top 25px.
- Header button: **20px**, fw 500, `#000`, bg `#f2f2f2`, radius 5px, height ~54px, chevron icon at right (CSS points up; rotates on collapse); active/expanded header: bg **`#9a6c9a`**, white text, bottom radii 0. Default expanded state on load: **Kerala** (second tab) with 9 cards; Karnataka collapsed.
- Expanded body: bg **`#f8f8f8`**, padding **18px 15px 25px**; cards stacked (single column, 12px vertical gaps via negative margin grid), each card white `padding: 26px 25px 24px`; h4 **20px/20.5px** fw 500; address/call **16px/22px**; Location Map link 16px fw 500 purple with pin.
- Other state headers collapse to grey bars stacked with small gaps; one open at a time (`data-bs-parent`).
- On mobile D'LIFE also shows: bottom fixed nav (72px: COMPANY / OFFERS / raised center logo / GALLERY / MENU), right vertical "Free Estimate" tab (39×129, `#814882`, writing-mode vertical, radius 8) above a 39×104 glass pill with call + WhatsApp circle buttons.

### 4.5 `.seeyousoonSec` - "Let's Work on Your Dream Home Interiors" gallery CTA
- Margin-top **65px** desktop (mobile 45px); inside `#contactSec` before its 115px bottom padding.
- `h2`: **34px/38px**, fw 400, center, `#000` (mobile 22px/28px, fw 500, max-width 350, wraps 2 lines).
- `.spacingInner` → `.dlifeBx` → `.GridFlxs`:
  - Image mosaic **1171px wide centered** (x=135 on 1440), height **710px**, 6px gutters (each cell `padding: 3px`).
  - Left column **796px**: top wide image **790×491** (office reception), then two half tiles **392×207** each (workstations, training room).
  - Right column **375px**: tall portrait **369×704** (plant corridor).
  - Images are `<a data-fancybox="group">` lightboxes (click opens gallery overlay); `object-fit: cover`.
  - Mobile: same 6-frame collage scaled to 350px wide, ~310px tall (2-col tight mosaic).
- CTA button centered: "Start Planning Your Home Interiors Now" - **274×45**, `13px` fw 500, bg `#814882`, radius 8px, `padding: 9px 20px`, `margin-top: 48px`; on mobile **246×38**, 12px, radius 5px, margin-top 22px. Opens the `#Planning` modal (`Start Planning Your Home Interiors Now`) on D'LIFE.

### 4.6 Footer showroom directory (shared with location pages)
- Footer bg **`#ececec`**; 3-column layout inside content: "COMPANY DIRECT SHOWROOMS (*WE DON'T HAVE ANY FRANCHISE IN INDIA)" (two dense sub-columns of state/city/phone rows, 14px labels, 15+ showroom groups), "USEFUL LINKS" (location landing links), "QUICK LINKS"; bottom strip `#333`-ish dark gray with logo, copyright, and 6 coloured round social icons (Facebook, Pinterest, YouTube, LinkedIn, Instagram, WhatsApp).
- Mobile: footer collapses into accordions ("COMPANY DIRECT SHOWROOMS" expanded by default; "USEFUL LINKS", "QUICK LINKS" collapsed) with `enquiry@dlifeinteriors.com` + franchise disclaimer above the accordions, copyright & socials below.

---

## 5. D'LIFE header "Call Now" dropdown, branch modal & fixed rails

### 5.1 Header utility bar + Call Now dropdown
- Header `#HeaderMain` = **101px** tall, transparent over hero; purple logo block **160×101** at x=40 (desktop); mobile logo white card ~152×84.
- Top utility strip `.TopMenu`: **41px** row above nav; left = single ticker line of 13 regions separated by `" - "` in **14px/26px** uppercase white: `BENGALURU - KERALA - CHENNAI - COIMBATORE - MANGALURU - HYDERABAD - PUNE - NAVI MUMBAI - MUMBAI - UAE - AHMEDABAD - GURGAON - NOIDA`.
- Right = **CALL NOW** `.CallNow.dropdown`: 25×25 purple circle with phone glyph + 14px uppercase white label ("CALL NOW", tracking wide).
- Dropdown panel (measured open state): white `#fff`, width **195px**, radius **6px**, padding **12px 15px**, position absolute right-aligned under the trigger, z-index 1000; 13 rows:
  - Each row is `display:flex; align-items:center; font-size:10px; line-height normal`; region `span` fixed **min-width 80px**, padding-right 5px, uppercase; phone `<a>` right side (`+91 97447 56666`).
  - No dividers; hover link color? plain `#212529` on white (Bootstrap dropdown item reset to 0 padding). On the 1440 screenshot the panel spans x≈1205–1400, y≈35–264 (13 rows × ~17px).
- Nav row beneath: 60px, 15px uppercase links; hamburger opens `#HeaderMenu` modal (left slide-in menu, not part of this scope but reused on mobile).
- On mobile the 41px utility bar is hidden; calling is handled by the fixed rail (Call Back modal) and mobile menu.

### 5.2 `#cntactModal` - "Call Back" branch phone modal
- Triggered by the fixed right-rail **Call Back** item (`a.Call href="#" data-bs-toggle="modal" data-bs-target="#cntactModal"`), available on desktop and mobile.
- Backdrop: `rgba(0,0,0,.7)`.
- Dialog desktop: width **500px**, vertically centered; panel bg **`rgba(255,255,255,.82)`** (frosted translucent white), radius **5px**, overflow hidden; body padding **30px 25px**; a **5px purple `#814882` strip** pinned at the bottom of an absolutely-positioned close button? - measured: `.modal-body::before` bottom 0, full width, 5px `#814882`; close button `.btn-close` absolute top-right **26×32**, purple bg, white X.
- Content: vertical list of states, each:
  - `.subHead`: **18px**, fw 400, `#000`, uppercase, margin ~6px top.
  - `<ul class="OthrLocations">`: rows `display:flex`; **14px**, fw 300, `#4c4c4c`; city `span` flex-left with padding-right 15px; phone `span` right-aligned. Rows ~16px high, scrollable list.
  - States present: KARNATAKA (Bengaluru, Mangaluru, Mysore), TAMIL NADU (Chennai, Coimbatore, Nagercoil, Madurai), MAHARASHTRA (Pune, Navi Mumbai, Mumbai), HYDERABAD (Banjara Hills), KERALA (Vyttila, Kakkanad, Edappally, Kottayam, Trivandrum, Calicut, Thrissur, Kollam, Kannur …). Panel height 671px of a 844px viewport (scrolls inside).
- Mobile: modal width **75% of viewport** (281px at 390), body padding **20px**, same list, 651px tall.

### 5.3 Fixed right rail (`.fixedRit`) & mobile bottom nav
- Desktop `.fixedRit`: `position: fixed; right: 0; top: 55%; transform: translateY(-50%); border-radius: 8px; z-index: 99`.
  - Glass column (`::before` background `hsla(0,0%,100%,.15)`, `backdrop-filter: blur(30px)`) with `ul` **57px wide**, padding **10px 6px**, three stacked items (icon 30–35px + tiny label): **Call Back**, **Whatsapp**, **Send Mail**. When scrolled `0.5s` transitions to tinted `rgba(154,109,155,.8)` (`.show` / `body.fixedRitClr`).
  - Separate purple "Free Estimate" tab anchored to viewport right, **165×46**, radius 8px, bg `#814882`, 15px fw 700 white, positioned just below/left of the glass column (measured x=1275..1440, y=590; `padding:14px 20px`), opens `#freeestimate` modal.
- Mobile ≤992px: `.fixedRit` anchors lower (`bottom: 190px`; `bottom: 265px` at ≤467px); Free Estimate becomes a **39px wide × 129px tall vertical tab** (`writing-mode: vertical-lr; rotate(180deg)`, 13px fw 600 white, radius 8px, padding 18px 12px) stacked above a **39×104** glass pill containing Call (opens `#cntactModal`) and WhatsApp icons (30px circles).
- Mobile `.fixedBottom` fixed bottom nav: **72px** tall, white, 5 columns - COMPANY, OFFERS, raised circular center logo overlapping above the bar, GALLERY, MENU; 10–11px uppercase labels.

---

## 6. D'LIFE Location Template A - Bengaluru / Nagercoil / Coimbatore (`.locationPage.location-banglore`)

**Section order (11 blocks):**
`#InnerBanner` → `HeadingSection` → `#PackageOff` → `#WatVDo` → `#LocationMaps` → `#ProjCompletion` → `#TestimonialLoc` → `#FlxSection` → `#Faq` → `#PlanningSec` → footer. (Nagercoil swaps copy headings, 10 FAQs, single experience-centre card; Bengaluru 3 branch cards, 9 FAQs.)

### 6.1 `#InnerBanner` - 503px photo banner
- Full-bleed `<img>` 1440×503; caption block at x=60 bottom, two lines: `<strong>` 52px/56px fw 500 + `<span>` 52px/56px fw 300 (e.g. `D'LIFE Interiors` / `Interior Designers in Bangalore`; Nagercoil: `Contemporary Style` / `Interiors in Nagercoil`).
- Mobile: banner **728px** tall, caption at x=20 y≈336, **26px/32px** fw 500/300, max-width 235px (2 lines), white; logo card top-left; no overlay button/breadcrumb.

### 6.2 `.HeadingSection` - centered H1 + long SEO intro
- Padding-top **76px** (mobile 42px); container `0 60px`.
- `h1`: **34px/38px**, fw 400, `#000`, center, `margin-bottom: 30px` (br hidden on desktop); mobile **22px/28px**, fw 700, center, margin-bottom 18px.
- `.infoBx p`: **16px / 26px**, `#4c4c4c`, **text-align: justify**, margin-bottom 30px; mobile **15px / 22px**. One long paragraph (~110–140 words) with city keywords.
- Height: 248px Bangalore / 274px Nagercoil (mobile 446px).

### 6.3 `#PackageOff` - "Buy Direct" packages band
- Section padding **68px 0 72px** (mobile 40px 0 55px); white background on Template A.
- `h2`: **34px / 38px**, fw 400, center, `#000`, margin-bottom **38px** (mobile 20px/28px fw 500, margin-bottom 24px); copies: Bangalore "Buy Direct - Get 30% Discount on Packages"; Nagercoil "Buy Direct - 30% Discount On Packages".
- **3 package cards** (Owl carousel desktop 3×431px; mobile single-column stacked 350px cards, not a horizontal rail - cards sit vertically full-width):
  - Card `.PackgBox`: width 431, height **390**, white bg, square; hover image zoom.
  - `.ImgBox`: **431×280** (`object-fit: cover`); centered title overlay `.TitleBox`: **265×110**, `rgba(255,255,255,.65)`, `padding: 18px 13px 10px`, absolute at bottom-center; inner `.Sub` **26px** fw 400 ("EVERYTHING" / "ELEGANZA") + `.Main` **35px** fw 900 ("ESSENTIAL" / "ELEGANZA" / "ELEGANZA PLUS"); uppercase, black. Mobile: ImgBox 350×258, TitleBox ~192×83, Sub 17px, Main 23px/900.
  - `.CBox`: padding **25px 15px 35px** desktop (mobile 22 15 28), centered.
    - Price row: `label` "Offer" **15px** `#4c4c4c` (margin-right 15px); `.APrice` struck-through MRP **22px** `#4c4c4c` with line-through (margin-right 17px); `.CPrice` **25px** fw 600 `#814882` (e.g. ₹6.37 Lac*).
    - `.Txt` descriptor **14px** black: "Essential woodwork for a 2BHK" etc.
  - Cards use values from the 3 packages across all cities (Essential ₹8.85→6.37 Lac; Eleganza ₹15.84→11.41 Lac; Eleganza Plus ₹24.03→16.82 Lac).
- CTA below carousel: "Avail 30% Discount on Retail Price" - **240×45**, purple `#814882`, radius 8px, 13px fw 500, `margin-top: 45px` centered (mobile 215×38 radius 5px, margin-top 25px); opens `#Discount` modal.

### 6.4 `#WatVDo` - "100% Customized Interiors By Professionals" room mosaic
- Section bg **`#f8f8f8`**, padding **65px 0 55px** (mobile 45px top/bottom 818px tall).
- `.MainHead.center`: margin-bottom **70px**; `.Head` inline-block white `#fff` cutout, **28px**, fw 400, uppercase, black, `padding: 0 40px`, centered, with a full-width hairline behind (white block masks the rule under the text). Mobile: **26px/28px**, padding 0 20px, wraps 3 lines, no visible rule? (still white cutout).
- Mosaic grid inside 1320 (`.GridFlx` with −3px margins, 6px gutters):
  - Left `.GridItm.lSide` **928px (70.3%)**: top tile KITCHEN **922×320**; bottom row two tiles **458×320** each (BEDROOM, LIVING).
  - Right `.GridItm.RSide` **398px (30.2%)**: single tall DINING tile **392×646**.
  - Each `.Box` `<a>` links to product page; background `<picture>`/`<img>` cover; centered overlay `.Title` **80px**, fw 900, white, uppercase, subtle dark overlay/scale on hover (in 1440 screenshot KITCHEN/BEDROOM/LIVING/DINING labels are white 80px heavy).
- CTA centered: "Talk to Our Design Consultant" **215×45**, purple, radius 8px, 13px fw 500, margin-top **52px** (mobile 191×38 radius 5px, margin-top 30px); opens `#free_consultation` modal.
- **Mobile mosaic**: grid width 353px (content 350 with 2px gutters): KITCHEN 350×195 full width, BEDROOM 173×? + LIVING 173×? side-by-side (2-up), DINING 350×197 full width below; title font scales down (~36–40px, 900); total 554px tall.

### 6.5 `#LocationMaps` - "Visit One Of Our Experience Centers in …"
- Section padding **72px 0 98px** (mobile 42px 0 55px); white bg.
- `h2`: **34px/38px** fw 400 center, margin-bottom **42px** (mobile 22px/28px fw 500, margin-bottom 24px). Copies: Bangalore "Visit One Of Our Experience Centers in Bangalore" (3 cards), Nagercoil "Visit Our Experience Centre In Nagercoil" (1 card, centered at 431px width).
- Branch cards: Owl carousel 3-up (431px per card) with prev/next thin chevrons **18×64** at x=15 and x=1407, vertically centered on the card row (y≈2825).
  - `.locsBx`: white card, no border, box-shadow **`0 2px 6px 0 rgba(0,0,0,.16)`**, padding **34px 36px 34px 34px**, height **524px** (mobile 350×480, padding 28px 24px 26px 26px, full-width stacked cards 15–22px apart).
  - `.name h5`: centered, **18px/24px**, fw 500, `#814882`, uppercase, margin-bottom 18px (e.g. WHITEFIELD / HSR-LAYOUT / YELAHANKA; Nagercoil card title `D'LIFE HOME INTERIORS`).
  - `.infoBx`: margin-bottom 34px; address `<p>` **17px/26px** `#4c4c4c`, center (mb 30px), then Call line `<p>` "Call: 949 760 2222" centered, same 17/26.
  - `.map`: width 100%, height **220px** desktop (180px mobile, 200px ≥576, 240px ≥1441) with Google Maps `<iframe>` filling it; sits below the text inside the card.
- Nagercoil single card centered with arrows still visible; height 524 desktop.

### 6.6 `#ProjCompletion` - "Design, Production & Execution By Just One Company"
- No section padding; two containers: heading container + steps/paragraph container.
- `h3`: **34px/38px** fw 400 center (mobile 22px/28px fw 700, wraps).
- **5-step icon timeline** (Owl carousel; desktop all 5 fit in 1320: each `.Step` **263px** wide, 169px tall):
  - `.Round`: **100×100** circle, bg `#814882` for the first 4 / white with gray 1px border for the final step; thin gray border `1px solid #707070`, inside an icon image ~52px (line white icons: people/consult, drawing/approval, factory/CNC, delivery truck, handover hand).
  - `.Txt`: **15px/22px**, fw 300, `#000`, centered, 2 lines: "Talk to our Interior Designer & Get an Estimate" / "Detailed Drawing and Approval" / "Production at Own Factories" / "Material Delivery & Execution" / "On Time Project Hand Over".
  - `.Progrs`: absolute connector - `.line` 1px high × 188px in `#814882` + `.Arrow` 25×25 px chevron arrowhead, sitting between circles and extending into next step (overall left-to-right arrow flow).
- `.infoBx p`: **16px/26px**, `#4c4c4c`, **justify**, margin-top ~26px; 3–5 lines describing branch coverage/localities.
- Mobile: timeline is a horizontal swipe carousel (`Step` 116px wide, icon circle 84×84, text 15px centered; partially clipped off-screen right, inviting swipe). Section height ~? (proj completion block mobile 56+153).

### 6.7 `#TestimonialLoc` - video testimonial + customer reviews + award copy
- Section padding **88px 0 68px** (mobile 45px 0 36px).
- Top `.testiSec` → `.row` two equal 668px columns (`col-xl-6`, 16px gutters):
  - **Left `.testiLft`**: heading `h3` **34px/38px** fw 400 center, margin-bottom 30px ("Bangalore Loves D'LIFE" / "Video Testimonials" / copy varies); YouTube `<iframe>` **652×369** (16:9, autoplay=1 on click) at y≈3792; "View More" text link **18px** purple with chevron, margin-top 30px, left aligned under video (links to `/home-interior-videos/`).
  - **Right `.testiRit`**: heading `h3` **34px/38px** center "16000+ Happy Customers" (mobile 22/28 fw 500); Splide vertical/horizontal carousel of testimonial cards **652px wide × ~156px** each, gap ~20px:
    - `border: 1px solid #707070`, padding **18px 26px 26px**, white bg, flex row.
    - Avatar: round **110×110** white bubble with 6px padding and `box-shadow: 0 3px 20px rgba(0,0,0,.1)`, plus small purple quote badge overlapping bottom-right.
    - Right column: name `h3` **18px/24px** fw 500 `#814882`, 5 gold stars right-aligned; truncated review line **16px/26px** `#505050`, left/justify; footer row: "Source: Google" **16px** `#afafaf` + "more..." link right.
    - "View More" text link under the slider at right (mobile: cards 340px wide, padding 25px 30px 35px, horizontal swipe; text stacks? stays row).
- **Award block** `.HeadingSectio` (full width, margin-top 62px desktop): `h3` **34px/38px** fw 400 center, margin-bottom **40px** ("Award Winning Interior Design Company in Bangalore" / "Award-winning Interior Design Company in Nagercoil") + full-width SEO paragraph **16px/26px** `#4c4c4c`, left-aligned (note: unlike other intro paragraphs this block is left-aligned, x=60..1380, 6 lines desktop); mobile centered h3 22/28 fw 500 mb22, paragraph 15/22.
- Section total: 946px desktop.

### 6.8 `#FlxSection` - 2 alternating editorial rows
- Section bg **`#f8f8f8`**, no vertical padding; two `.Sec` rows inside `container 0 60px`; each `.Flx` is flex 50/50 with images **660px** wide.
- **Row 1** (`flex-direction: row-reverse` → text left, image right):
  - Text `.RitSec`: width 660, padding **25px 60px 25px 0**, vertically centered; `h3` **33px/33.6px** fw 400 `#212529`, margin-bottom 15px ("Our Approach To Interior Design" / "Complete Interior Design Solutions by Just One Company"); paragraph **16px/26px** `#4c4c4c`, **justify** (~7–10 lines); optional purple button below.
  - Image: **660×502** (`object-fit: cover`), e.g. dining interior (Bangalore) / dressing room (Nagercoil).
- **Row 2** (normal order → image left, text right):
  - Image **660×415** (Bangalore team photo / Nagercoil living room), text `.RitSec` right; `h3` 33px/33.6px fw 400 mb15 ("Contemporise Your Home Interiors With Us" / "Courteous and Reliable"); paragraph 16/26 justify; purple button **160×45** `border-radius 8px`, 13px fw 500, margin-top 30px ("Talk to Our Designer" / "Talk to Our Designer"); opens `#Talk` modal.
- Mobile: section bg `#f8f8f8`; each `.Sec` becomes single column: image **350×169** on top (top: 6036), then text block below with padding **25px 0 32px**, `h3` **22px/24px** fw 500 mb10, paragraph **15px/22px** justify; button full copy below; two rows stack (total 1438px mobile).

### 6.9 `#Faq` - numbered square FAQ accordion
- Padding **75px 0 60px** (mobile 35px 0 50px); inner content width **1235px** (x=103..1338, centered in 1320 container).
- `h2` "FAQ": **34px/38px**, fw **700**, left, `#000` (mobile 22px/28px fw 700, centered).
- `.CommonAcco` → `#accordionFaq`: 9 questions (Bangalore) / 10 (Nagercoil); one open at a time (`data-bs-parent`); **first item open by default** (`collapse show`).
  - Item: `border: 1px solid #d6d6d6`, radius 0, bg `#fff`, `margin-bottom: 12px`.
  - Button: flex row align-center, **19px/22px**, fw 400, `#000`, left-aligned, `padding: 19px 70px 19px 25px` desktop; number `.num` **19px** fw 500 `#814882`, `padding-right: 22px` ("1."…); right icon `::after` is a minus/plus glyph at right (black, ~14px, open state "−", closed "+").
  - Open body: padding **10px 25px 20px**; `.infoBx p` **16px/26px** `#4c4c4c`, **justify**; answers can include inline purple links (Mumbai Q1).
  - Mobile: button **16px/22px** fw 400, `padding: 15px 40px 15px 10px`, item margin-bottom 12px; body padding **0 25px 20px**; answer 16px/22? (mobile `.infoBx p` 14px/20px on ≤576 per CSS override; in Nagercoil screenshot body 14/20); h2 centered.

### 6.10 `#PlanningSec` - lavender "Start Planning" CTA banner
- Padding `0 0 98px` desktop (mobile `0 0 28px`); container `0 60px`.
- `.PlanningBox`: **1320×374**, bg **`rgba(129,72,130,.1)`** (reads as pale lavender `#f1eaf2`), **border-radius 10px**, `padding: 150px 0 120px`, `position: relative`, `overflow: hidden`.
  - `h2`: **30px / 33.6px**, fw 500, `#000`, center, margin-bottom 25px: "Start Planning Your Home Interiors Now".
  - Button "Get a Quick Estimate": **163×45**, purple, radius 8px, 13px fw 500, padding 9px 20px, centered; opens `#Estimate` modal ("Get a Quick Estimate" enquiry form modal in D'LIFE; ours should link to `/estimate` or open the inline form/LeadForm).
  - Decorative illustrations: left hanging wire lamp **90×148** at x=165 (top aligned to box top, y=6503); right armchair + side table + lamp **300×229** at x=1048, y=6576 (top offset ~73px inside box).
  - Mobile: box **350×478**, `padding: 165px 35px 195px`, radius 10px; h2 **26px/28.8px** fw 500 mb22; button 144×38 radius 5px; lamp 76×125, armchair 198×294 (mobile asset switches `.mob`).
- Followed by 98px bottom padding then footer.

### 6.11 City copy variations
| Block | Bangalore | Nagercoil |
|---|---|---|
| Banner | D'LIFE Interiors / Interior Designers in Bangalore | Contemporary Style / Interiors in Nagercoil |
| Intro H1 | Interior Designers in Bangalore | Interior Designers in Nagercoil |
| Package H2 | Buy Direct - Get 30% Discount on Packages | Buy Direct - 30% Discount On Packages |
| Experience centre | "Visit One Of Our Experience Centers in Bangalore" - 3 cards, Owl | "Visit Our Experience Centre In Nagercoil" - 1 centered card, arrows visible |
| ProjCompletion copy | branch locality coverage | experience-centre location narrative |
| Testimonials | "Bangalore Loves D'LIFE" + video iframe; "16000+ Happy Customers" | "Video Testimonials" + "16000+ Happy Customers" (4 visible review names incl. Honey Rose, Prannoy HS…) |
| Award H3 | Award Winning Interior Design Company in Bangalore | Award-winning Interior Design Company in Nagercoil |
| Flx rows | Approach / Contemporise | Complete Interior Design Solutions / Courteous and Reliable |
| FAQ count | 9 | 10 |

---

## 7. D'LIFE Location Template B - Mumbai / Pune (`.Location-Kochi.location-banglore`)

Additional body classes but distinct section order:
`#InnerBanner` → `HeadingSection` (no ID) → `#PackageOff` → `#LocationMaps` (`locMapListing` rows) → `#ExecutionSec` → `#HomeInteriorSec` (2 rows) → `#testimonialSlideSec` → `#HomeInteriorSec` (2 rows) → `#customerSec` → `#Faq` → `#PlanningSec` → footer. Sections marked `.nitro-offscreen` and AOS fade-up.

### 7.1 `#InnerBanner` - same 503px photo banner
- Two-line caption: `D'LIFE INTERIORS` (strong 52 fw 500) / `Home Interiors in Mumbai` (span 52 fw 300). Pune: `Home Interiors in Pune`. Mobile 26/32.

### 7.2 `.HeadingSection` - intro
- Padding **66px 0 50px** (mobile 50px 0 42px; total 340px desktop / 603 mobile).
- `h1`: 34/38 fw 400 center, margin-bottom 30px ("Best Home Interior Designers in Mumbai"); mobile 22/28 fw 700 center mb15.
- Paragraph: **16px/26px** `#4c4c4c`, **justify**, with bold inline keyword spans ("interior designers in Mumbai"); mobile 15/22 justify, 440px tall. Copy ~180 words.

### 7.3 `#PackageOff` - grey-band packages
- Background **`#f8f8f8`** (differs from Template A white); padding **50px 0 78px** (mobile 40px 0 55px).
- `h2` "Buy Direct - 30% Discount": 34/38 fw 400 center, margin-bottom 38px; mobile 20px/28px fw 500.
- Same `.PackageOffSlide` 3 cards 431×390 (image 280, TitleBox 265×110, prices 22/25, desc 14) and purple CTA **240×45** margin-top 45px "Avail 30% Discount on Retail Price"; mobile single-column 350px cards stacked, h2 20/28.
- Total 684px desktop / 1311px mobile.

### 7.4 `#LocationMaps` - experience-centre rows with maps
- Padding **54px 0 75px** (mobile 30px 0 40px); white bg.
- `h3`: 34/38 fw 400 center ("Visit Our Experience Centre in Mumbai" / "Visit Our Experience Centres in Pune"); mobile 22/28 fw 500 center.
- `.locMapListing` → each branch `.locMapBx` (Mumbai 1 = Andheri East; Pune 2 = Kharadi + Hinjawadi), total 342px per branch row.
  - `.titleSecs`: margin-bottom **30px**; `.title` **29px** fw 500 black (`Andheri East` / `Kharadi`, `Hinjawadi`), white bg, `padding-right: 44px`; a hairline rule extends from the title to the right edge of content (flexized: title white block masks a full-width 1px line). Mobile title **26px**, padding-right 26px, mb30.
  - `.row`: flex 3 equal `<div class="col-lg-4">` columns, `margin: -8px` (each padded 8px → 429px wide on 1320).
    - Col 1 `.lftSec`: paragraph **17px/26px** `#4c4c4c`, justify - local coverage areas + "Book a free consultation…" (mobile mb38).
    - Col 2 `.cntrSec`: `padding: 0 45px 0 35px` desktop (mobile 0, mb20):
      - `h5` "SHOWROOM ADDRESS:" **20px/24px** fw 500, uppercase, `#814882`, margin-bottom 15px (mobile 14px/18px fw 500 mb10).
      - Address `<p>` **17px/26px** `#4c4c4c`, justify, margin-bottom 33px (guarantees spacing to call).
      - Call `<p>` "Call: +91 90722 45555" 17/26 with `tel:` link in `#4c4c4c` (plain link style).
    - Col 3 `.map`: **429×270** Google Maps iframe (`border: 0; width/height 100%`), loading lazy; mobile **350×200**.
  - Mobile: single column within 350px; row margin −5px, each col padded 5px; all blocks stack in order (coverage → showroom address/call → map).

### 7.5 `#ExecutionSec` - 4-step photo process
- Background **`#f8f8f8`**, padding **62px 0 50px** (mobile 38px 0 35px; height 885 desktop / 2369 mobile).
- `h3`: 34/38 fw 400 center ("Smooth Design and Implementation" Mumbai / "Interior Design & Execution Process" Pune); mobile 22/28 fw 700 center.
- `.executionListing`: flex row, `margin: -10px`, 4 `.item` columns 25% (335px each, padded 10px), items equal height 606px.
- `.exeBx`:
  - `.imgBx`: **315×380** image (`object-fit: cover`), margin-bottom 25px (stage photos: consultation, floor plan/color swatches, keys/3D handover, carpenter).
  - `.cntBx h3`: **22px/28px** fw 500 black, flush-left flex; leading purple number `span` "01"–"04" **30px/28px** fw 700 `#814882`, `padding-right: 14px`; two-line title ("Consultation & Concept Development" etc.); margin-bottom 15px. Pune step titles differ ("Getting to Know Client Needs", "Concept Development", "Production", "Site executions").
  - Paragraph: **16px/22px** `#4c4c4c`, **justify**, 4–6 lines; mobile `h3` 22/28.
- CTA centered: "Talk to Our Interior Designer" **205×45**, purple, radius 8px, fw 500 13px, `margin-top: 58px` (mobile 38px high); opens `#Talk` modal.
- Mobile: `.executionListing` wraps to single column (`flex-wrap: wrap`), each item full-width 378px, image **350×350**, margin-bottom 25px; CTA below; section 2369px tall.

### 7.6 `#HomeInteriorSec` - alternating editorial rows (×2 per section, 4 total)
- Each `.item` row inside `.interiorListing`; container 1320, `.interorSec` flex 50/50 with **padding: 70px 0 74px** (each row ~618–670px tall). Row backgrounds alternate: item 1 `#fff`, item 2 `#f8f8f8`; second `#HomeInteriorSec` repeats pattern (`#fff`, `#f8f8f8`).
- Image `.imgBx`: **652×526** (`object-fit: cover`, 4:3-ish ratio 1.24); text column `.ritSec` width 668, `padding: 8px 85px 8px 8px` (desktop); row 1 text left/image right (`.lftSec` holds image, `.ritSec` text; row 2 reversed so image left, text right; row 3 text left/image right; row 4 image left/text right). Actual visual order (Mumbai):
  1. "Mumbai's Best After-Sales Service for Home Interiors" - text left, living room image right. CTA "Get a Free Estimate" (opens `#Estimat` modal).
  2. "Visit D'LIFE Experience Centre in Mumbai" - image left (yellow chairs living room), text right; CTA "Get a Free Estimate".
  3. "Your Go-to Interior Design Company in Mumbai" - text left, kitchen image right; CTA "Get a Free Estimate".
  4. "Best of Both: Maximalists and Minimalism" - image left, dining staircase image right; CTA "Get a Free Estimate".
  (Pune rows: "What Sets our Interior designers in Pune Apart" / "Bringing Excellence to Home Transformation since 2004" / "Experience World-Class After-Sales Service" / "Embark on Your Interior Design Journey Now with D'LIFE!" with respective CTAs.)
- Text:
  - `h2`: **32px / 33.6px**, fw 400, `#000`, left, `margin-bottom: 28px` (2 lines).
  - Paragraph: **18px / 28px**, `#4c4c4c`, **justify**, long-form; strong inline, underlined purple inline links (e.g. "bedrooms"); margin-bottom ~24px.
  - CTA `a.btn.hoveranim`: **~156–215×45**, purple, radius 8px, 13px fw 500 padding 9px 20px, sits at bottom of text column (margin-top auto / ~0 after paragraph).
- Mobile: `.lftSec` hidden; `.mobSec` duplicated image displayed full-width **350×305** above the text card; `.ritSec` 350px wide padding 5px; `h2` **22px/26px** fw 500 mb15; p **15px/25px** justify; section item 621px tall, `.interorSec` padding 38px 0 34px; CTA button 38px high; item backgrounds alternate white/#f8f8f8.

### 7.7 `#testimonialSlideSec` - video testimonial carousel
- Padding **70px 0** (mobile 35px 0); white bg; h3 **34px/38px** fw 400 center "Client Testimonial" (mobile 22/28 fw 700 center).
- `.slideSec` margin-top ~38px:
  - Main Splide: **1320×480** (mobile 350×175), 2.75:1 wide banner; each slide is a YouTube video link (`<a class="imgBox" data-fancybox>`) with a still thumbnail + overlaid headline ("STUNNING mumbai HOME"), small "+" circle and white translucent pill with client name ("Sangita Mishra"); prev/next large thin chevrons at x≈10 and x≈1410 vertically centered; slide width 100%.
  - Thumbnail strip `.thumbnails`: flex row 3 items each 445px wide × 200px high, `padding: 7px` (images 448×193, side by side 7px gaps, active state highlighted via full-brightness vs dim?); margin-top 8px (main margin-bottom 15). Clicking a thumbnail switches main slide.
  - Mobile: main slide 350×175, thumbnails 3-up in 353px strip (each ~117×~70, padding 3px), name pill smaller.
- Total section 897px desktop.

### 7.8 `#customerSec` - "16000+ SATISFIED CUSTOMERS" avatar carousel
- Padding **90px 0 100px** (mobile 45px 0). White bg.
- `.MainHead`: `margin-bottom: 35px`; `.Head` centered white cutout over full-width hairline: **40px**, fw 400, uppercase, black; first token `<span>` "16000+" **40px** in `#814882`; mobile **22px/28px** (span same size purple), wraps 2 lines.
- `.customerSlider` (Owl carousel, 5 visible at 1320; 248px per item; 6432px stage) with dots centered below (10px circles, purple active `#814882`, inactive light gray `#dbdbdb`, 50px spacing; dots margin-top 50px, mobile 350px slider swipes 1–2 cards).
  - Card `.customerBx` (link to testimonial detail):
    - Circular portrait **~165×165** with white ring/shadow (`.roundBx .imgBx img` round) + purple circular quote badge (`“`) overlapping bottom-right of circle.
    - `.name`: purple `#814882`, ~18px/500, centered, margin-top ~20px ("Mr. Kiran Nair & Family").
    - `.msg`: centered, ~14px, `#4c4c4c`, 2-line truncated with ellipsis ("Proper communication was maintained by DLIFE team…").
  - Mobile: 1 card visible per view scroll/swipe, heading wraps, section 438px tall.

### 7.9 FAQ & Planning sections
- `#Faq` identical component/style to Template A (Mumbai 12 questions, Pune 11; heading 34/38 fw700 left; numbered purple, bordered square items, first open; first item answer includes purple inline link).
- `#PlanningSec` identical PlanningBox spec (1320×374, `rgba(129,72,130,.1)`, radius 10, pad 150/120, h2 30/33.6 fw500, button 163×45, lamp 90×148 left + armchair 300×229 right, padding-bottom 98px; mobile 350×478, pad 165px 35px 195px, h2 26/28.8, button 144×38).

---

## 8. Gracewood current implementation vs D'LIFE - exact gaps

### 8.1 `/contact` vs D'LIFE `/contacts/`

**Our structure** (`src/app/(frontend)/contact/page.tsx`):
1. `PageHero` (hero-under-header, 503px): eyebrow "Contact us", breadcrumb, H1 `Let's talk about your home.` (52/57.2, fw 500, `<em>` light block), description + time promise.
2. Section `#enquiry` (`py-12 md:py-16` = 64px desktop, white): centered H2 "Contact Our Interior Design Team" **34px/46.75px** with hairline span behind (lines 61–66); 2-col grid `[1.1fr_0.9fr]` (line 67): `LeadForm` full variant (3-step, progress bar, property/BHK pills, submit "Get my free estimate") + right column "Reach us directly" card (Call, WhatsApp, Email, Factory & experience centre, Get directions, Hours) and beige "Visit us" card (factory name/address/hours).
3. Section tone sand (`py-16`): `SectionHeading` left, uppercase 36.8/44.16 "WE SERVE THESE LOCATIONS" + "All locations →"; 4-col grid of simple cards (city 18px display + 12px muted "Service area · state"/"Showroom & factory").
4. Section white (`py-16`): `grid [0.8fr_1.2fr]`: eyebrow "Before you ask" + H2 "Quick answers" 38.4px/42.24 + 6-FAQ `Accordion` (chevrons, rounded joined card, 15px questions).
5. Footer + CtaBand is **not** on contact (correct).

**Gaps vs D'LIFE `/contacts/`**

| # | Gap | D'LIFE target | Our current | Severity |
|---|---|---|---|---|
| C1 | No state tabs / branch directory | 9 state tabs (Splide) + 3-col white cards: name 24/28.8 fw500, address 16/26, inline `Call:` phone, divider, purple pin + "Location Map" 17/500; panel bg `#f8f8f8`, pad 35px 0 80px; mobile state accordion (#9a6c9a active header, `#f8f8f8` body, white cards) | 4 plain location tiles with no address/phone/map link (`contact/page.tsx` lines 145–157) | **P0** |
| C2 | Hero caption & height | 527px banner, two-line strong/light 52/56, no eyebrow/desc/breadcrumb | 503px, eyebrow + crumb + single H1 + formal description; `PageHero` `md:min-h-[503px]` | P1 |
| C3 | Intro heading style/copy | H1 34/38 fw400 center no rule, mb38 + justified intro p 16/26 mb82 | H2 34px but lh 46.75, hairline rule behind text, no intro paragraph | P1 |
| C4 | Mosaic gallery CTA missing | "Let's Work on Your Dream Home Interiors": H2 34/38; 1171×710 mosaic (796 left grid + 375 right portrait), 6px gutters, lightbox, purple button 274×45 | none | **P0** (brand trust + visual parity) |
| C5 | Call Back modal / phone directory | `#cntactModal` state-wise name+phone list; fixed rail Call Back opens it | Call Back links `/offers#callback`; only one phone shown in contact card | **P0** |
| C6 | Direct contact/visit cards vs branch card pattern | Branch cards are compact white cards on grey; map link icon row | Our cards are bordered rounded cards on white/beige, no map embed/preview, address text plain | P1 |
| C7 | FAQ styling / presence | Contact page has no FAQ; location pages have numbered square FAQ 19/22 | Contact has 6 FAQ in rounded chevron accordion, 15px | P2 (style harmonization) |
| C8 | Section rhythm | DescSec pad 62/115; heading-to-tabs 82; mosaic margin-top 65 | Sections each 64px pad + SectionHeadings 36.8/44.16 uppercase for "We serve these locations" (D'LIFE's index-style subheads are 34/38 centered/sentence) | P1 |
| C9 | Lead form | D'LIFE has no form on /contacts/ (forms in modals); our inline 3-step form is a strength to **keep** | Keep inline form, but its visual weight currently pushes directory/mosaic off the fold | Keep (optionally move below branch directory) |

### 8.2 `/locations` index vs D'LIFE's location directory role

Our `/locations` (`src/app/(frontend)/locations/page.tsx`) = PageHero 503 → "Our factory & experience centre" 2-col image + bordered info card (address/phone/email/hours, 3 buttons: Get directions, Book on WhatsApp, Showroom details) → Service areas grid of 3 `LocationCard`s + WhatsApp helper line → `CtaBand` (full purple with compact LeadForm) → hidden link hack (`<div className="hidden">`, line 130).

Gaps vs D'LIFE `/contacts/`: no state tabs, no branch cards with addresses/phones/map links, no maps, no mosaic; "Service areas" cards show no coverage info; hero height 503 vs contacts 527; heading left uppercase 36.8 vs 34/38. **P1:** reuse new shared `BranchDirectory`/`MosaicGallery` components on `/locations` or redirect its directory portion to `/contact`; remove hidden-link hack (move to metadata/nearby link in city cards).

### 8.3 `/locations/[city]` vs D'LIFE Template A / B

Our structure (`src/app/(frontend)/locations/[city]/page.tsx`, 10 sections, docH 6471 for Nagercoil):
1. `PageHero` 503: eyebrow (`Showroom & factory` / `Service area`), breadcrumb, H1 "Home Interior Designers in Nagercoil" (52/57.2 fw 500, single line), tagline description, 3 CTA buttons (brass `Get a free estimate`, outline phone, WhatsApp; 50px tall, stacked full-width mobile).
2. Intro + why (`white`, `py-16` 64px): 2-col `[1.1fr_0.9fr]`; left long intro + description + "AREAS WE COVER" pill chips (`bg-sand rounded-full` 14px); right bordered card "Why Nagercoil families choose Gracewood" (check icons green, H2 24/32 fw500 - first H2 in page DOM).
3. Showroom (`sand`, `py-16`): SectionHeading left uppercase "OUR NAGERCOIL SHOWROOM & FACTORY"; 1 bordered white card with name, address/phone/hours rows + 2 buttons (Get directions, Showroom details) - no map, no photo, no coverage copy.
4. Packages (`white`, `py-16`): SectionHeading left uppercase "PACKAGES, DELIVERED TO YOUR DOOR" + "Compare packages" outline button; `snap-rail` of 3 rich `PackageCard`s (image 536/358, corner OFFER/badge/Save% chips, white/70 title overlay eyebrow 15 + title 27, price row 13/18/22, tagline, inclusions, checklist, View details/Get quote buttons; height ~520 vs D'LIFE 390).
5. Services (`white`, `py-16`): SectionHeading left uppercase "WHAT WE DO FOR NAGERCOIL HOMES"; 3-col grid of 6 plain arrow links (title + 1-line tagline) - no photos/mosaic.
6. Projects (`sand`, `py-16`): SectionHeading + 3-col `ProjectCard` (1 card rendered for Nagercoil; grid leaves 2 cols empty).
7. Testimonials (`white`, `py-16`): SectionHeading "WHAT NAGERCOIL FAMILIES SAY"; 3-col `TestimonialCard` compact (stars, quote, compact name).
8. FAQ + LeadForm (`sand`, `py-20` 80px, id `city-enquiry`): 2-col `[1fr_460px]`; left eyebrow + H2 "Good to know before you start" 38.4/42.24 fw500 non-uppercase + `Accordion` with **only 1 FAQ** (`locations` category has 1 record); right full 3-step `LeadForm` title "Get a free estimate for your Nagercoil home".
9. Nearby (`white`, `py-16`): SectionHeading "WE ALSO SERVE THESE LOCATIONS"; 3-col `LocationCard` (3 cards).
10. `CtaBand` (purple `#814882` with radial gradients, `py-14 md:py-20` = 80px, docH 561): eyebrow "Planning interiors in Nagercoil?" + H2 uppercase 36.8/44.16 "LET'S TURN YOUR FLOOR PLAN INTO A HOME YOU LOVE." + 3 check points + phone/WhatsApp buttons + hours/address line; right compact `LeadForm` ("Request a callback").

**Gaps vs D'LIFE Template A / B**

| # | Gap | D'LIFE target | Our current | Severity |
|---|---|---|---|---|
| L1 | City FAQ depth | 9–12 city-specific FAQs per city | **1** FAQ (`locations` category) → FAQ section looks empty/misleading | **P0 (content)** |
| L2 | Section heading system on city pages | H2 34/38 fw400 sentence case centered on all city/contact sections; mobile 22/28 (fw 500/700) | `SectionHeading` = uppercase `text-display-md` 36.8/44.16 fw400 left; H2 inside cards 38.4/42.24 non-uppercase; mobile `text-display-md` ~24/1.2 (no 22/28 spec) | **P0 (design system)** |
| L3 | Hero title treatment | Two-line caption: strong 52/56 fw500 + span 52/56 fw300; no CTA buttons in hero; mobile 26/32 | Single-line H1 fw500 + eyebrow + crumb + desc + 3 stacked 50px buttons (hero grows 503→529 on service page; heavy mobile first screen) | P1 |
| L4 | Missing "Buy Direct – 30% Discount" packages band | White (A) or `#f8f8f8` (B) band, centered H2 34/38, 3 package cards 431×390 (ImgBox 431×280; TitleBox 265×110 bg white/65, Sub 26 + Main 35/900; CBox pad 25 15 35; Offer 15, MRP 22 strike, price 25/600 purple, desc 14) + purple button 240×45 margin-top 45 "Avail 30% Discount on Retail Price"; mobile stacked full-width 350px cards, H2 20/28 | "Packages, delivered to your door" left uppercase 36.8; richer 520px cards with corner badges, title 15/27, prices 13/18/22, checklists, two buttons; horizontal snap rail mobile (327px cards) | P1 |
| L5 | Missing room mosaic (`WatVDo`) | `#f8f8f8` pad 65/55; white-cutout uppercase heading 28px (26/28 mobile); mosaic 1320: left 928 (top 922×320 + two 458×320), right 392×646; 6px gutters; 80px/900 white labels KITCHEN/BEDROOM/LIVING/DINING; purple btn 215×45; mobile 2-up + full-width tiles | Services section is 6 text-only link cards | **P0** (biggest visual identity gap) |
| L6 | Missing experience-centre map cards / branch rows | Template A: centred white cards 431×524, shadow `0 2px 6px rgba(0,0,0,.16)`, pad 34 36 34 34, title 18/24 fw500 `#814882` uppercase, address 17/26 center, Call line, map iframe 220px. Template B: row title 29px fw500 with hairline, 3 cols: coverage p 17/26, `SHOWROOM ADDRESS:` h5 20/24 `#814882` + address + call, map 429×270 | Single bordered card w/ icon list + 2 buttons; no map/media/coverage paragraph | **P0** |
| L7 | Missing process steps block | `#ProjCompletion`: H3 34/38 center; 5 circles 100×100 `#814882` (last white outline), connectors 1px + 25px arrows, labels 15/22 fw300 center; justify paragraph; mobile swipe carousel 84px circles. Or Template B `#ExecutionSec`: grey band, 4 photo cards 315×380, h3 22/28 with purple 30px/700 "01–04", body 16/22 justify, CTA 205×45 | none on city page (only `ProcessSteps` used elsewhere, numbered 40px circles in gold style, not connected arrows) | **P0** (content/trust) |
| L8 | Missing video/review split + award copy | `#TestimonialLoc` pad 88/68: left "…Loves D'LIFE" h3 34/38 + YouTube 652×369 + View More 18px; right "16000+ Happy Customers" + border `#707070` review cards (avatar 110 circle + quote badge, name 18/24 `#814882`, gold stars, 16/26 `#505050` snippet, source + more); full-width award H3 34/38 + justified paragraph; mobile stacks | H2 "What … families say" + 3-col bordered testimonial cards; no video, no split, no long SEO copy | P1 |
| L9 | FAQ layout & style | Full-width ~1235px FAQ H2 34/38 fw700 left; numbered square items border `#d6d6d6` mb12, button 19/22 fw400 pad 19 70 19 25, `.num` purple 19/500 pad-right 22, first open, one-at-a-time, body pad 10 25 20 p 16/26 justify; mobile button 16/22 pad 15 40 15 10, h2 centered 22/28; then separate Planning CTA | FAQ left column beside LeadForm; `Accordion` = joined rounded card with chevrons, 15px questions, all closed initially; no numbers | P1 |
| L10 | Planning CTA band | `#PlanningSec` 1320×374 lavender `rgba(129,72,130,.1)` radius 10 pad 150 0 120, centered H2 30/33.6 fw500, purple btn 163×45, lamp 90×148 left + armchair 300×229 right, bottom pad 98; mobile 350×478 pad 165 35 195, h2 26/28.8, btn 144×38, lamp 76×125 / chair 198×294 | Full-width purple `CtaBand` with gradient/dots, uppercase white H2, checklist, phone/WA buttons + compact callback LeadForm | P1 |
| L11 | Alternating editorial rows (Template A `FlxSection` / B `HomeInteriorSec`) | A: `#f8f8f8` two 50/50 rows (image 660×502 / 660×415, text h3 33/33.6 fw400 + p 16/26 justify + button 160×45); mobile image 350×169 top, h3 22/24 fw500, p 15/22. B: 4 rows, image 652×526, h2 32/33.6, p 18/28 justify, alternating white/`#f8f8f8`, buttons 45px; mobile image top 350×305 + text card | None on city page (projects/services are card grids, not editorial rows) | P1 |
| L12 | Intro block structure | Centered HeadingSection: H1 34/38 + justified p 16/26 full 1320, pad-top 76 (B 66/50). Mobile h1 22/28 fw700 center, p 15/22 | 2-col left 18px intro + right why-card; no centered intro; H2 aside is 24px; no justified long copy | P1 |
| L13 | Experience-centre card CTA | Template A/B no form inside page body; every CTA opens modal forms (`#freeestimate`, `#Estimating`, etc.) | We have 3 inline `LeadForm`s across contact/location/service/showroom; good for conversion but heavier than D'LIFE | Keep, harmonize |
| L14 | Template B readiness | 3-col branch rows, 4-step photo execution, 4 alternating rows, 1320×480 video testimonial + 3 thumbs 445×200, "16000+ SATISFIED CUSTOMERS" 40px heading with purple count + avatar carousel 5 cards 248px, dots 10px | None of these components exist; city page has single template | P2 (when multi-showroom city) |

### 8.4 `/locations/[city]/services/[service]` (`cnc-cutting` in Nagercoil)

D'LIFE has **no city × service page**, so parity target = D'LIFE location-page conventions + our city page consistency.
- Our structure: PageHero (h 529 because 3 buttons wrap? 503+26) → Overview + capabilities (`white`, 2-col 1.05/0.95, H2 38.4/42.24 fw500, "What's included" 2-col checklist of 6 bordered cards) + aside (why card with area chips + beige showroom card) → Packages (`sand`, `py-16`, SectionHeading "PACKAGES FOR NAGERCOIL HOMES" uppercase 36.8; 3 rich PackageCards) → FAQ + LeadForm (`white`, `py-20`, 1 FAQ) → Internal linking (`sand`, `py-16`): two columns "Other services in Nagercoil" + "CNC Cutting in other cities" with bordered link tiles and arrow icons, plus text links.
- **Gaps (reuse same fixes):**
  - Hero H1 single-line 52/57.2 fw500 vs D'LIFE two-tone caption; hero height 529 vs 503; mobile button stack 3×50px.
  - Section headings 36.8/44.16 uppercase vs 34/38 centered sentence case; section padding 64 vs D'LIFE 68–76/60–98 rhythm.
  - Packages cards differ from D'LIFE compact cards and D'LIFE puts packages in a styled band with centered H2 34/38 + CTA 240×45.
  - No room/photo mosaic, no process steps (highly relevant for a factory CNC service - a photo-process section "Design → Nesting → CNC → Edge banding → Delivery" would map to D'LIFE `#ExecutionSec`/`#ProjCompletion`), no experience-centre map/coverage card, no Planning CTA.
  - FAQ only 1 shared location FAQ (not service-specific); style diverges from D'LIFE numbered square accordion; FAQ + form split vs D'LIFE full-width FAQ.
  - Extra `Internal linking` section is a strength (not in D'LIFE) - keep, restyle H2 24px → D'LIFE 24/28.8 fw500? D'LIFE related links typically not present; fine.
  - Data: services exist (6: quality-control, assembly, kitchen-wardrobes, furniture-manufacturing, panel-processing, cnc-cutting) and all 4 city × 6 service combos work from shared code - ensure new components are shared so all 24 pages stay consistent.

### 8.5 `/showrooms/[slug]` (`nagercoil`)

Our structure: PageHero (eyebrow "Showroom & factory", title "Gracewood Factory & Experience Centre", description = location tagline, crumbs, buttons Get directions (brass) + phone (outline)) → Section white 2-col `[1.05fr_0.95fr]`: left `SmartImage` cover 16/10 + gallery thumbs `grid-cols-3` from `gallery.slice(1,4)` (currently 1 thumbnail only - visually 1/3 filled, big white gap); right bordered card "Plan your visit" (address + landmark muted line, phone, email, hours, buttons "Book a visit on WhatsApp" green + "Open in Google Maps" outline, map iframe `h-64`=256px rounded-card border) → Section sand 2-col `[0.85fr_1.15fr]`: eyebrow "Book a visit" + H2 "Prefer a guided walkthrough? We'll keep time for you." 38.4/42.24 + copy; right compact `LeadForm` ("Request a visit slot") → footer (no CTA band after).

**Gaps vs D'LIFE experience-centre presentation (Template B rows / Template A map cards):**

| # | Gap | Target / fix |
|---|---|---|
| S1 | Gallery imbalance (1 thumbnail in 3-col grid) | Use actual gallery count: render `grid-cols-2` for 2–3 images or full mosaic with cover + all images; D'LIFE uses full-bleed mosaic (contacts 1171×710) / consistent 16:10 images. Keep aspect 4/3 thumbs, fill all columns (`showrooms/[slug]/page.tsx` lines 78–86). **P0 (visible bug)** |
| S2 | Map sizing/context | D'LIFE maps: 220px (Template A card), 270px (Template B row, 429×270, mobile 200px). Ours: `h-64` 256px inside card; looks like an unexplained box. Set `h-[220px] md:h-[270px]`, square corners, subtle border `border-[#e2e2e2]`; add proper section heading/address column styling. **P1** |
| S3 | Address presentation | D'LIFE inserts `SHOWROOM ADDRESS:` eyebrow **20px/24px fw500 uppercase `#814882` mb15** above 17/26 address, with "Call:" inline and 33px gap; Template A card centers name 18/24 uppercase `#814882`, address 17/26 centered, Call line, map. Ours uses icon rows inside a single bordered card. Restructure top into 3-col row (coverage intro | showroom address + call + hours | map) on desktop (`lg:grid-cols-3`), stacking on mobile - reuse for city pages. **P1** |
| S4 | Missing experience narrative / coverage | Add `location.intro`/`areasServed` coverage paragraph (17/26 justify) and link to `/locations/nagercoil`; use showroom gallery/mosaic + "why visit" bullets; D'LIFE Template B has H2 32/33.6 + 18/28 justify narrative + CTA. **P1** |
| S5 | Page ends abruptly | After visit form, page ends at footer. Add D'LIFE-style Planning CTA box (or CtaBand) + FAQ (3–5 showroom FAQs) + nearby locations row / packages link to keep parity and internal linking. **P1** |
| S6 | H2 type | "Prefer a guided walkthrough?" H2 38.4/42.24 fw500 non-uppercase vs D'LIFE 32/33.6 or 34/38 fw400; card title 24/32 vs D'LIFE 24/28.8 / 20/24. Align to 34/38 desktop, 22/28 mobile. **P2** |
| S7 | Form variant | Our compact LeadForm is good; D'LIFE uses modal forms. Keep compact form, ensure it aligns to planning section (or fold into Planning CTA card). **Keep** |

### 8.6 Header Call Now, FixedRail, mobile nav, footer

| Surface | D'LIFE | Gracewood current | Gap / fix priority |
|---|---|---|---|
| **Call Now dropdown** | 13 region rows; panel 195px wide, radius 6px, pad 12px 15px; row 10px with region min-width 80px + phone; click dropdown via Bootstrap; trigger 25px purple circle + 14px "CALL NOW" | Trigger matches (25px circle, 14px "Call Now", chevron). Panel `w-[260px] right-0 border shadow`; renders only `tickerLocations` (2: Nagercoil, Kanyakumari), rows `justify-between px-5 py-2.5 text-[13px]`, hover purple; hover/focus-within only, no click toggle/`aria-expanded` (`HeaderClient.tsx` lines ~228–268) | **P0:** render **all** locations (not `tickerLocations`) with `telHref(l.phone, phoneE164)`; restyle panel to `w-[195px] rounded-[6px] px-[15px] py-[12px]`, rows `py-[2px] text-[10px] leading-none`, city `min-w-[80px] pr-[5px] font-medium uppercase` + phone right; add button click state + `aria-expanded` + Escape/outside close. |
| **Call Back modal** | `#cntactModal`: 500px translucent white `rgba(255,255,255,.82)`, radius 5, pad 30 25, 5px purple bottom bar, purple close square 26×32, 18px state heads, 14px/300 name+phone rows, scrollable; mobile 75% width, pad 20 | FixedRail "Call Back" is `<Link href="/offers#callback">`; no branch phone modal anywhere | **P0:** new client component `BranchContactModal` (state-grouped by `location.state` or single "Showrooms / Service areas" groups) opened from FixedRail Call Back; include all `locations` + `showrooms` with `prettyPhone`; style as above. |
| **Fixed rail desktop** | `.fixedRit` right top 55%, glass 57px wide ul pad 10px 6px, 3 items Call Back / Whatsapp / Send Mail; separate Free Estimate 165×46 purple anchored right at y≈590; tinted `rgba(154,109,155,.8)` on scroll | One flex column `right-0 top-[55%] -translate-y-1/2 gap-3`: glass card with Call Back / Whatsapp / Send Mail (labels 10px) + Free Estimate button `h-[46px] min-w-[165px] rounded-l-[8px]` below glass; tint via `is-scrolled` | P2: visual positions close enough; change "Call Back" to open modal (P0), match label casing "Whatsapp" (already), optionally tint on scroll `rgba(154,109,155,.82)` (already). |
| **Fixed rail mobile** | vertical Free Estimate 39×129 (`13px fw600 white`, writing vertical, radius 8) above 39×104 glass pill with 30px Call + WhatsApp; anchored lower (`bottom:190px`; 265px ≤467px); call opens modal | `top-1/2` flex right-0; vertical tab `px-2.5 py-6 text-[13px] font-semibold` + glass pill with 38px phone + WhatsApp circles; phone is direct `tel:` | P2: anchor `bottom-[265px] max-[467px]:bottom-[265px] sm:bottom-[190px]` rather than top-1/2 (avoid covering content/heading on short screens); phone icon can stay direct tel or open modal. |
| **Mobile bottom nav** | 72px white, 5 cols, raised 72px circular logo, 10–11px uppercase | `MobileBottomNav.tsx`: 72px grid 5 cols, raised 72px white circle with logo, labels 11px uppercase - **parity already good** | none (spacer `h-[74px]` in layout prevents overlap - good) |
| **Footer branch info** | 2 dense state-grouped sub-columns with city/area + phone (45+ branches), showroom heading 23px light uppercase, disclaimer 12px light uppercase, phone right-aligned; mobile accordion | `Footer.tsx`: 6-col card with heading 23px light + disclaimer + 2-col grid of 4 entries (Nagercoil showroom with address + 3 service areas) each with same phone; mobile accordion for links; showroom resets to full address line | P2: group entries (`Showroom` + `Service areas`), avoid repeating identical phone on all 4 rows or show "Service area" for the 3; add `enquiry@` email line on mobile like D'LIFE; keep existing structure. |
| **Header nav locations dropdown** | state-grouped 2-col with all cities | `Locations` panel 600px, state groups (`groupedLocations`), 4 cities; fine for current data | none |

### 8.7 Cross-cutting tokens / typography / mobile

| Item | D'LIFE | Gracewood | Fix |
|---|---|---|---|
| Content width desktop | 1320 at 1440 (60 gutters) | `container-page` max-w 1380 incl. 30px padding ⇒ 1320 content at 1440 ✓ | keep |
| Content width mobile | 350 (20px gutters at 390) | 360 (15px gutters: `--page-gutter: clamp(0.9375rem, 3.2vw, 1.875rem)`) | P2: mobile gutter to 20px (`--page-gutter: clamp(1.25rem, 3.2vw, 1.875rem)` or media query so <468 uses 1.25rem; verify 1440 still 30px). |
| Body p | 16/26, `text-align: justify` for long SEO/FAQ intro copy; 15/22 mobile | 16/25.6 (`leading-relaxed`), left; 15px mobile | P1: use `text-[16px] leading-[26px] text-justify` on long location SEO paragraphs and FAQ answers; `text-[15px] leading-[22px]` mobile. |
| Section H2 (location/contact) | 34/38 fw400 sentence case centered (mobile 22/28) | `text-display-md` clamp(1.5rem,2.8vw,2.3rem)=36.8/44.16 fw400 uppercase left (`SectionHeading` in `ui/Section.tsx`) | **P0:** add `align="center"` + sentence-case variant (or new `DlHeading`: `text-[34px] leading-[38px] font-normal normal-case text-center max-md:text-[22px] max-md:leading-[28px]`) and use on contact/locations/city/service pages. Don't globally break other pages that intentionally use uppercase. |
| Card/modal H2/H3 | 24/28.8 (branch card, package?), 32/33.6 (editorial), 22/28 mobile | `text-2xl` = 24/32 fw500; H2 38.4/42.24; section H2 36.8 | P1/P2: add leading-[1.1]/`leading-[28.8px]` on card titles; editorial h2 `text-[32px] leading-[33.6px] font-normal`, mobile `text-[22px] leading-[26px] font-medium`. |
| Primary button | desktop h45 radius 8 px5 13px fw500; mobile h38 radius 5 12px px15; sweep hover (`hoveranim`) | `Button` md `min-h-11` (44px) px-5 text-14; sm 36px; primary has `btn-sweep`; radius .5rem | P2: align CTA sizes in new D'LIFE-style components (`h-[45px] px-5 text-[13px] rounded-[8px]`, mobile `h-[38px] rounded-[5px] text-[12px] px-[15px]`); existing Button can be used with `className` overrides. |
| Hero | 503px locations / 527 contacts; caption lines 52/56 strong500 + span300; mobile 26/32; contacts 527 | `PageHero` `md:min-h-[503px]`, text-[30px]/38/52 fw500, `em` block 300 supported; mobile min-h 600 | P1: add optional `bannerHeight="contact"` (527px) and allow two-tone `title` on contact/location/city/service; mobile title `text-[26px] leading-[32px]`; contact hero height 527. |
| Hero breadcrumbs | D'LIFE has none (clean photo caption) | ours always renders breadcrumbs + eyebrow + desc on PageHero | P2: keep breadcrumbs for SEO/UX but consider hiding eyebrow on city/showroom to reduce top stack; not a parity blocker. |
| Package CTA | modal discount `Avail 30%...` + estimate modal | links to `/offers`, `/estimate` | Functional difference acceptable; if adding discount band, link to `/offers#packages` or modal. |

---

## 9. Prioritized fix list (concrete, file-level)

### P0 - Parity-critical (visible structure / branch info / broken modules)

1. **Branch directory component (desktop tabs + cards, mobile accordion)** - new `src/components/locations/BranchDirectory.tsx` (client) + use in `src/app/(frontend)/contact/page.tsx` (replace/enhance "We serve these locations" block) and `src/app/(frontend)/locations/page.tsx`.
   - Group `locations` by `state` + `showrooms` (showroom city card gets address/phone/maps; service areas get city/coverage + phone).
   - Desktop (`lg:`): tab row `h-[68px]`, buttons `text-[24px] font-bold uppercase py-5 text-[#4c4c4c]/50 aria-selected:text-[#814882]`, active underline `h-px bg-[#814882] bottom-0 inset-x-0`; full-bleed hairline `before/after h-px bg-[#e2e2e2]`; tab state via `useState`; active tab = first state (Tamil Nadu).
   - Panel: `bg-[#f8f8f8] py-[35px] pb-[80px]` contained width 1320; grid `grid-cols-3 gap-[20px]` (cards padded 10px inside; 50% md, 100% base); card `bg-white p-[36px_32px_25px] min-h-[299px] flex flex-col`; name `text-[24px] leading-[28.8px] font-medium text-[#292929] mb-[18px]`; address `text-[16px] leading-[26px] text-[#4c4c4c]` with `Call: <a href=tel>`; footer `mt-auto border-t border-[#e2e2e2] pt-4 flex items-center gap-2 text-[17px] font-medium text-[#814882]` with MapPin 22px linking to `showroom.mapsUrl || site.mapsUrl` (or `https://www.google.com/maps?q=address` for service areas).
   - Mobile: accordion per state, header `text-[20px] font-medium bg-[#f2f2f2] rounded-[5px] px-4 py-4`, expanded `bg-[#9a6c9a] text-white rounded-b-none`; body `bg-[#f8f8f8] px-[15px] pt-[18px] pb-[25px]`; cards `p-[26px_25px_24px]` single column, h4 `text-[20px] leading-[20.5px]`, p `text-[16px] leading-[22px]`.
   - Could reuse in `/locations` + `/contact` so both have the directory; avoid duplicating data fetches.

2. **Mosaic gallery CTA ("Let's Work on Your Dream Home Interiors")** - new `src/components/sections/MosaicGallery.tsx` (server) rendered at bottom of `/contact` before footer (and optionally on `/locations`).
   - Copy: H2 `What We Do`-style heading `text-[34px] leading-[38px] font-normal text-center text-black` + mobile `text-[22px] leading-[28px] font-medium`; margin-top `mt-[65px]`.
   - Grid wrapper `mx-auto w-full max-w-[1171px] h-[710px] max-lg:h-[310px] flex gap-[6px] p-[3px]`; left `w-[796px] max-lg:flex-1` flex-col: top image `h-[491px] max-lg:h-[?]` + bottom row 2 images `h-[207px]`; right `w-[375px] max-lg:w-[?]` one tall image. Use gallery album images (interior/factory mix) via `SmartImage`/`next/image`, `object-cover`; links `href="/gallery"` (no need for Fancybox unless adding a lightbox - can use `<a>` wrapping full-size with `target` or existing gallery page).
   - CTA below: title "Start Planning Your Home Interiors Now", button `mx-auto mt-12 h-[45px] w-[274px] rounded-[8px] bg-[#814882] px-5 py-2 text-[13px] font-medium text-white` (mobile `mt-[22px] h-[38px] w-[246px] rounded-[5px] text-[12px]`), `href="/estimate"` or `#enquiry`.

3. **City pages: full-width FAQ restyle + real city FAQ content** - update `src/components/ui/Accordion.tsx` (add optional `variant="dl"` / `numbered`, `className` pass-through, `defaultFirst`), and `src/app/(frontend)/locations/[city]/page.tsx` + `.../services/[service]/page.tsx`.
   - Target style: container `mx-auto w-full max-w-[1235px]`; H2 `text-[34px] leading-[38px] font-bold text-left max-lg:text-center max-lg:text-[22px] max-lg:leading-[28px]`; item `border border-[#d6d6d6] bg-white mb-3 rounded-none`; summary `flex items-start gap-0 px-[70px] py-[19px] pl-[25px] text-[19px] leading-[22px] font-normal text-black max-lg:px-10 max-lg:py-[15px] max-lg:pl-[10px] max-lg:text-[16px]`; number span `w-[38px] pr-[22px] font-medium text-[#814882] text-[19px]`; icon simple minus/plus on right (replace chevron for this variant) `absolute right-[25px]`; answer `px-[25px] pt-[10px] pb-[20px] text-[16px] leading-[26px] text-[#4c4c4c] text-justify max-lg:px-[25px] max-lg:pt-0 max-lg:text-[14px] max-lg:leading-[20px]`; defaultFirst = true, single-open (native `<details name>` already enforces one-at-a-time).
   - Remove FAQ column from 2-col and make FAQ full width (in both city and city-service pages), moving `LeadForm` into a dedicated CTA section (see #8/#11) or below FAQ in a D'LIFE-style Planning band + form.
   - **Content:** seed at least 8–10 city-specific FAQs per location (`src/scripts/seed-data.ts` / CMS `faqs` collection, `category: 'locations'`, add `location` relation if possible or filter per city) - currently only 1 `locations` FAQ exists (verified via `/api/faqs`). Without this, city FAQ sections cannot match D'LIFE's 9–12 Q depth.

4. **Call Back branch modal + FixedRail wiring** - new `src/components/layout/BranchContactModal.tsx` (client) + edit `src/components/layout/FixedRail.tsx` and `Header`.
   - Props: locations (name/city/state/phone), phone fallback. Group by state; render as D'LIFE `#cntactModal`: backdrop `bg-black/70`, dialog `w-[500px] max-w-[calc(100vw-32px)] max-lg:w-[75%] rounded-[5px] bg-white/82 backdrop-blur` (use `bg-white/[0.82]`), body `relative p-[30px_25px] max-lg:p-5 max-h-[80vh] overflow-y-auto`, bottom purple bar `after:absolute after:inset-x-0 after:bottom-0 after:h-[5px] after:bg-[#814882]`, close button `absolute right-0 top-0 h-8 w-[26px] rounded-tr-[5px] bg-[#814882] text-white`; state head `text-[18px] text-black uppercase mb-1.5`; rows `flex text-[14px] font-light text-[#4c4c4c] py-0.5` with city `flex-1 pr-[15px]` and `<a href=tel>` phone.
   - In `FixedRail.tsx`: replace "Call Back" `<Link href="/offers#callback">` with button opening this modal (both desktop rail item and mobile rail call icon optionally). Wire state in a client wrapper or mount modal in `FixedRail` itself (it already receives `phone/email/whatsappHref`; pass locations or fetch from a serialized prop via layout/Header; simplest: render modal inside `HeaderClient` and dispatch a custom event `gw:open-branch-modal`, or make a small client component in layout that receives locations).
   - Also restyle Call Now dropdown rows/columns (P0 #5).

5. **Header Call Now dropdown parity + accessibility** - `src/components/layout/HeaderClient.tsx` (Call Now block, ~lines 228–268).
   - Use `locations` (all) instead of `tickerLocations` grouped or flat rows; each row: `<a href={telHref(l.phone, phoneE164)} className="flex items-center py-[2px] text-[10px] leading-none text-[#212529] hover:text-[#814882]"><span className="min-w-[80px] pr-[5px] font-medium uppercase">{l.city}</span><span>{prettyPhone(l.phone, phone)}</span></a>`.
   - Panel: `w-[195px] rounded-[6px] px-[15px] py-[12px] bg-white shadow-[0_10px_30px_rgba(0,0,0,0.14)]` (currently `w-[260px]`).
   - Add state `callOpen`, toggle on click, `aria-expanded`, close on Escape/outside; keep group-hover CSS optional.

6. **City pages: room category mosaic ("100% Customized Interiors By Professionals")** - new `src/components/sections/RoomMosaic.tsx`; insert into `locations/[city]/page.tsx` (and optionally city-service page) replacing/augmenting plain services grid.
   - Section `bg-[#f8f8f8] pt-[65px] pb-[55px] max-lg:pt-[45px] max-lg:pb-[45px]`; heading white cutout: wrapper `relative text-center mb-[70px]` with full-width hairline `before:absolute before:inset-x-0 before:top-1/2 before:h-px before:bg-[#e2e2e2]`, `.Head` `relative inline-block bg-white px-10 text-[28px] leading-normal font-normal uppercase text-black` (mobile `text-[26px] leading-[28px] px-5`).
   - Mosaic grid `grid grid-cols-1` implemented as: desktop `grid-cols-[928fr_398fr] grid-rows-[320fr_320fr] gap-[6px]` with Kitchen spanning left top full width? Actually left 70% + right 30%, left split into 2 rows (top Kitchen full left width, bottom Bedroom + Living 2 cols), right Dining full height. Tailwind: outer `grid grid-cols-[70.3%_30.2%] gap-[6px]`; left `grid grid-rows-[320px_320px] gap-[6px]`; top Kitchen full; bottom row `grid grid-cols-2 gap-[6px]`; right Dining full; fixed heights `h-[652px]` container. Mobile: `flex flex-col gap-[3px]`, Kitchen `h-[195px]`, row Bedroom/Living `grid grid-cols-2 gap-[3px] h-[?]`, Dining `h-[197px]`.
   - Each tile `relative overflow-hidden` with `SmartImage` (use room heroImages from `getRooms`), caption `absolute inset-0 grid place-items-center text-white text-[80px] font-black uppercase tracking-tight drop-shadow` (scale to `text-[36px]` mobile), gradient overlay `bg-black/20`; link to `/products/[room.slug]`.
   - CTA centered "Talk to Our Design Consultant" `mx-auto mt-[52px] flex h-[45px] w-[215px] items-center justify-center rounded-[8px] bg-[#814882] px-5 text-[13px] font-medium text-white` (mobile `mt-[30px] h-[38px] w-[191px] rounded-[5px] text-[12px]`), link `#city-enquiry`.

### P1 - High-impact layout/visual/content parity

7. **City page heading system + section rhythm** - add `variant="dl"`/`DlSectionHeading` in `src/components/ui/Section.tsx` and apply in `locations/[city]/page.tsx`, `locations/[city]/services/[service]/page.tsx`, `locations/page.tsx`, `contact/page.tsx`.
   - Target desktop `text-[34px] leading-[38px] font-normal normal-case text-black text-center` (mobile `text-[22px] leading-[28px] font-medium`, FAQ heading fw700); eyebrow keep as small purple uppercase 12px (nice Gracewood addition), but section title sentence case.
   - Section paddings on city/contact pages: intro `pt-[76px]` (B `pt-[66px] pb-[50px]`), packages `py-[68px]` or `pt-[50px] pb-[78px]`, mosaic `pt-[65px] pb-[55px]`, maps `pt-[72px] pb-[98px]`, process `pt-[62px] pb-[50px]`, reviews `py-[88px] pb-[68px]`, FAQ `pt-[75px] pb-[60px]`, Planning bottom `pb-[98px]`; mobile 42/45/38/35 etc. - simplest: switch our standard `py-12 md:py-16` (64) on these pages to `py-[48px] md:py-[72px]` and use explicit overrides where above.
   - Long-form paragraphs: `text-[16px] leading-[26px] text-justify text-[#4c4c4c] max-md:text-[15px] max-md:leading-[22px]`.

8. **Experience-centre map cards / 3-col rows** - new `src/components/locations/ExperienceCentreCards.tsx` (or enhance city page showroom section in `locations/[city]/page.tsx`).
   - Template A card style (for 1–3 branch cities): heading 34/38 centered (Nagercoil "Visit Our Experience Centre In Nagercoil"; Nagercoil single card centered max-w-[431px]); card `bg-white shadow-[0_2px_6px_rgba(0,0,0,0.16)] p-[34px_36px_34px_34px] min-h-[524px] max-lg:p-[28px_24px_26px_26px]`; title `text-center text-[18px] leading-[24px] font-medium uppercase text-[#814882] mb-[18px]`; address + Call `text-[17px] leading-[26px] text-center text-[#4c4c4c]`; `Call:` inline `tel:`; map block `h-[220px] max-lg:h-[180px] mt-auto` with Google Maps iframe (`https://www.google.com/maps?q=<address>&output=embed`), fallback link "View on Google Maps"; apply to city showroom section instead of current plain bordered card (keep directions/WhatsApp/detail buttons as small links below or move to showroom page).
   - Template B 3-col row style ready for future multi-branch: title `text-[29px] font-medium text-black pr-[44px] bg-white` over hairline; `grid grid-cols-3 gap-4` - col1 coverage paragraph, col2 `SHOWROOM ADDRESS:` `text-[20px] leading-[24px] font-medium uppercase text-[#814882] mb-[15px]` + address `text-[17px] leading-[26px] text-justify mb-[33px]` + Call, col3 map `h-[270px] max-lg:h-[200px]`.

9. **Process steps on city & city-service pages** - new `src/components/sections/DlProcessSteps.tsx` (or extend `ProcessSteps.tsx` + `CompletionSteps`), insert after experience cards on `locations/[city]/page.tsx` and on `[...services]/page.tsx`.
   - Template A 5-step circles: `h3` 34/38 fw400 center; `flex` 5 equal columns (desktop), each `relative text-center`; `.Round` `mx-auto size-[100px] rounded-full bg-[#814882] grid place-items-center text-white` (last step `bg-white border border-[#707070] text-[#814882]`) with line icons (can use lucide: `MessagesSquare`, `PencilRuler`, `Factory`, `Truck`, `Handshake` at 44px stroke 1.2); connector line `absolute top-1/2 left-[calc(50%+50px)] right-[calc(-50%+50px)] h-px bg-[#814882]` + arrow chevron at end (`›` border rotate); label `mt-[25px] text-[15px] leading-[22px] font-light text-black`; mobile horizontal scroll `flex overflow-x-auto snap-x` with each step `min-w-[116px]`, circle 84px.
   - Include justify 16/26 paragraph under; reuses `PROCESS_STEPS` copy (5 steps already exist in `ProcessSteps.tsx`!). For CNC service page, step titles can be tailored (Design → Nesting → CNC cutting → Edge banding/QC → Delivery & fitting).

10. **Video/review split + award block** - new `src/components/sections/VideoReviews.tsx`; use on `locations/[city]/page.tsx` (replace/augment Testimonials section) using `getTestimonials()` + videos.
    - Section `pt-[88px] pb-[68px] max-lg:pt-[45px] max-lg:pb-[36px]`; 2-col `grid lg:grid-cols-2 gap-4` max-w-[1336px].
    - Left: H3 "Nagercoil Loves Gracewood" (or city copy) `text-[34px] leading-[38px] text-center mb-[30px] max-lg:text-[22px] max-lg:leading-[28px] max-lg:font-medium`; 16:9 video embed `aspect-video w-full` (`iframe` if YouTube URL available in videos collection, else a video thumbnail card linking `/videos`); "View More" link `mt-[30px] text-[18px] text-[#814882] inline-flex items-center gap-1` with ChevronRight → `/videos` or `/testimonials`.
    - Right: H3 "16000+ Happy Customers" (use honest number - e.g., "Families across South Tamil Nadu" or actual count from CMS; don't fabricate 16000+) + horizontally scrollable/auto cards: `border border-[#707070] bg-white p-[18px_26px_26px] flex gap-5 max-lg:p-[25px_30px_35px]`; avatar `size-[110px] rounded-full bg-white p-1.5 shadow-[0_3px_20px_rgba(0,0,0,0.1)]` + purple quote dot; name `text-[18px] leading-[24px] font-medium text-[#814882]`; stars gold `#f5b301`; snippet `text-[16px] leading-[26px] text-[#505050] text-justify line-clamp-2`; source row `text-[16px] text-[#afafaf]` + "more..." link `/testimonials/[slug]`.
    - Award/SEO block: centered H3 34/38 + full-width justify paragraph 16/26 from location description; mobile H3 22/28 fw500 mb22, p 15/22.

11. **Planning CTA box on city/service/showroom pages** - new `src/components/sections/PlanningCta.tsx` (or variant in `CtaBand.tsx`) placed before footer; keep `CtaBand` for home/other pages.
    - Target: wrapper `pb-[98px] max-lg:pb-[28px]` + container; box `relative overflow-hidden rounded-[10px] bg-[rgba(129,72,130,0.1)] px-0 pt-[150px] pb-[120px] text-center max-lg:pt-[165px] max-lg:px-[35px] max-lg:pb-[195px]`; H2 `text-[30px] leading-[33.6px] font-medium mb-[25px] max-lg:text-[26px] max-lg:leading-[28.8px] max-lg:mb-[22px]` "Start Planning Your Home Interiors Now"; button `inline-flex h-[45px] w-[163px] items-center justify-center rounded-[8px] bg-[#814882] text-[13px] font-medium text-white max-lg:h-[38px] max-lg:w-[144px] max-lg:rounded-[5px] max-lg:text-[12px]` "Get a Quick Estimate" → `/estimate?city=<city>` (or open LeadForm); decorative images: can use existing gallery/SVG illustrations or simple lamp/armchair assets (left lamp `w-[90px] h-[148px] absolute left-[105px] top-0 max-lg:w-[76px] max-lg:h-[125px] max-lg:left-[70px]`, right chair `w-[300px] h-[229px] absolute right-[72px] bottom-[73px] max-lg:w-[198px] max-lg:h-[294px]`).
    - On city/service pages, keep existing inline `LeadForm` accessible below/next to Planning CTA or as second block - recommended order like D'LIFE: FAQ full width → Planning CTA → (LeadForm in purple CtaBand or inside planning box on desktop) - but don't lose conversion form.

12. **Alternating editorial rows (city pages)** - new `src/components/sections/EditorialRows.tsx`; use on city page for "Why Gracewood / Our approach / Factory / Craft" content.
    - Desktop: bg `#f8f8f8`; two rows `grid md:grid-cols-2 items-stretch`; text column `flex flex-col justify-center py-[25px] pr-[60px]`; H3 `text-[33px] leading-[33.6px] font-normal text-[#212529] mb-[15px]`; p `text-[16px] leading-[26px] text-justify text-[#4c4c4c]`; button 45px purple mt-[30px]; image `h-[502px]`/`h-[415px]` `object-cover`; row 1 text-left/image-right, row 2 image-left/text-right; mobile image `h-[169px]` top, text `py-[25px] pb-[32px]`, H3 `text-[22px] leading-[24px] font-medium mb-[10px]`, p `text-[15px] leading-[22px] text-justify`.
    - For richer Template B variant: 4 rows image 526px high / width 50%, H2 32/33.6, p 18/28 justify, alternating white/`#f8f8f8`, mobile image 350×305 top.

13. **City page intro + hero treatment** - `locations/[city]/page.tsx`:
    - Hero: pass two-tone title `<>Gracewood Industry <em>Interior Designers in {city}</em></>` (52/56 strong/light; PageHero already renders `em` block 300); reduce hero children on mobile to 1 primary CTA (`sm:` shows phone/WhatsApp inline; avoid 3 full-width stacked buttons) or move the 3 CTAs to intro section; PageHero mobile title `max-md:text-[26px] max-md:leading-[32px]`.
    - Replace/extend intro: centered H1-style H2 `text-[34px] leading-[38px] font-normal text-center mb-[30px]` + long justified paragraph 16/26 max-w-[1320px] (`location.intro` + `description`), then keep "Why choose" card + area chips as a 2-col row below (white bg, padding top 76 / bottom 30). Copy should have real SEO paragraph depth (D'LIFE 110–180 words; ours currently ~70–90).
    - Hero contact height 527 for contact (`PageHero` add `minH` prop / class `md:min-h-[527px]`).

14. **Packages band alignment** - `locations/[city]/page.tsx` + `services/[service]/page.tsx` + `src/components/cards/Cards.tsx` `PackageCard`.
    - Change section heading to D'LIFE band: white (service/A) or `bg-[#f8f8f8]` (city B optional), centered H2 34/38 "Buy Direct – 30% Discount on Packages" / "Packages for {city} Homes" + descriptive line; cards 3-col full width.
    - Add optional compact D'LIFE-style card mode: `ImgBox aspect` ~431×280 (ours 536/358 aspect gives ~258px at 431w; close), TitleBox `min-h-[110px] w-[265px] max-w-[70%] bg-white/65 px-[13px] pt-[18px] pb-[10px]`, Sub `text-[26px] font-normal`, Main `text-[35px] font-black leading-none`; price row Offer `text-[15px]`, MRP `text-[22px]`, price `text-[25px] font-semibold`; desc `text-[14px]`; remove/collapse highlights + two buttons for location pages via prop or render a simple `DlifePackageCard` variant, with centered CTA button "Avail 30% Discount on Retail Price" (`h-[45px] w-[240px] mx-auto mt-[45px] rounded-[8px] bg-[#814882] text-[13px] font-medium`) linking `/offers`.
    - Mobile: D'LIFE stacks cards full width (not a horizontal rail) - switch location pages to `flex flex-col gap-5 lg:grid lg:grid-cols-3` or keep snap rail? Recommend stacked full-width cards at `<lg` for parity (`w-[350px] mx-auto`), section CTA h38 radius 5.

15. **Showroom page fixes** - `src/app/(frontend)/showrooms/[slug]/page.tsx`:
    - Gallery: if `gallery.length === 2` render `grid-cols-2` (cover excluded), else render `grid-cols-3` filling slots; better use cover + all gallery images in contact-style mosaic (`h-[420px] grid` etc.) and never leave orphan columns (lines 78–86).
    - Top visit section: 3-col desktop row per Template B (`lg:grid-cols-[1.05fr_1.05fr_0.9fr]` or use `ExperienceCentreCards` with image + coverage + address card + map); add coverage paragraph `location.intro/areasServed` `text-[17px] leading-[26px] text-justify`, `SHOWROOM ADDRESS:` label `text-[20px] leading-[24px] font-medium uppercase text-[#814882] mb-[15px]`, address + Call inline 17/26, hours 15/24, map iframe `h-[220px] md:h-[270px]` rounded-none.
    - Add sections after visit form: FAQ (3–5 showroom FAQs from CMS/general) styled numbered, Planning CTA box, nearby locations links (reuse `LocationCard` or simple row), link back to `/locations/[city]` visible.
    - Keep compact `LeadForm` but align heading `text-[34px] leading-[38px] font-normal` and mobile `22/28`.
    - Pass real `defaultCity` + remember `phone` local; fine.

16. **Contact page intro + direct cards + FAQ spacing** - `src/app/(frontend)/contact/page.tsx`:
    - H2 "Contact The Best Home Interior Designers" → `text-[34px] leading-[38px] font-normal text-black text-center` (drop hairline span rule or keep subtle; D'LIFE no rule), add intro paragraph `text-[16px] leading-[26px] text-justify text-[#4c4c4c] mb-[82px]` with showroom-directory copy; spacing under heading 38px.
    - Add BranchDirectory (#1) between intro/form and mosaic; optionally place LeadForm below directory or keep form first but visually secondary (`order` on mobile: intro → directory → form? D'LIFE first screen shows intro then tabs; our form-first buries directory; recommend: intro → BranchDirectory → form+direct cards → mosaic).
    - Direct/Visit cards: align `h4`/H3 size to 20–24px, add "Location Map" pin link (purple 17/500) next to address, include inline `Call:` phone line, hours; visit card style white card or grey panel to match branch cards.
    - FAQ: if kept on contact, restyle via new Accordion numbered style; section H2 aligned 34/38.
    - Hero: 527px height option + two-tone title `Let's talk about <em>your home.</em>` already; note our H1 lh 57.2 vs 56 (fine); mobile 26/32.

17. **Fix `/locations` hidden link & redundant data** - `locations/page.tsx` line 130 remove `<div className="hidden">` (link it visibly in "We also serve" copy or metadata). Reuse BranchDirectory + MosaicGallery; add FAQ? optional.

### P2 - Polish / readiness

18. **Tokens & micro-typography** - `src/app/(frontend)/globals.css`:
    - `--page-gutter` mobile min 20px (`clamp(1.25rem, 3.2vw, 1.875rem)`; confirm desktop still 30px at 1440: 3.2vw = 46px capped 30px → 30px; outer container max-width 1380 keeps 60px offset at 1440; mobile content becomes 350px at 390).
    - Optional utility classes: `.dl-h2` (`font-size: clamp(1.375rem, 2.36vw, 2.125rem); line-height: 1.118; font-weight:400; text-transform:none;`), `.dl-btn` (`height:45px; padding:9px 20px; border-radius:8px; font-size:13px; font-weight:500;` mobile `height:38px; border-radius:5px; font-size:12px; padding:9px 15px`), `.dl-card-title` (`26px/28.8px fw500` / mobile 20/20.5).
    - Set card H2/H3 leading to 1.1 (`leading-[1.1]`) for D'LIFE card headings (24/28.8 vs our 24/32).
19. **Fixed rail mobile anchor** - `FixedRail.tsx`: move mobile rail from `top-1/2` to `bottom-[265px] sm:bottom-[190px]` to match D'LIFE `.fixedRit` (`bottom:190px`, ≤467px `265px`); keeps it clear of headings/CTAs.
20. **Footer grouping** - `Footer.tsx`: group "Showroom" vs "Service areas"; avoid 4 identical phones (show phone only for showroom or prefix with "Service area · phone"); add `enquiry` email line above accordions on mobile (D'LIFE shows `enquiry@dlifeinteriors.com` + franchise disclaimer); keep 45px+ light heading.
21. **Template B components backlog** - when Gracewood opens multi-showroom cities: build (a) `ExecutionSec` 4-step photo cards (grey bg, 315×380 images, 30px/700 purple numbers 01–04, h3 22/28, p 16/22 justify, CTA 205×45 margin-top 58), (b) `TestimonialSlideSec` (1320×480 Splide/Embla main + 445×200 3-thumb strip, name pill overlay), (c) `CustomerAvatarCarousel` (white-cutout 40px heading with purple number span, circular 165px avatars + purple quote badge, name purple, 2-line snippet, 10px dots spaced 50px, 5-up desktop/1-up mobile), (d) multi-branch `locMapBx` rows (already in #8).
22. **Accessibility notes** - Call Now dropdown click/Escape (P0 #5); mobile state accordion use `<button aria-expanded aria-controls>`; modal focus trap/Escape; FAQ uses native `<details>` (keyboard accessible) but add `aria-controls`/`id` if converting to buttons; keep our `:focus-visible` purple outline.
23. **Data/analytics extras** - pass `source`/`interestLabel` into modal forms if replacing inline; track `branch_modal_open`, `call_now_click`, `location_map_click` events.

---

## 10. Content/data requirements to execute P0/P1

1. **City FAQs:** create ≥8–10 FAQs per location (Nagercoil, Kanyakumari, Tirunelveli, Thiruvananthapuram) under `faqs` category `locations` or add `location` relationship; D'LIFE question themes: services offered in city, own designers vs freelancers, where located, how to start, 2BHK timeline, own manufacturing, average cost 3BHK, sample displays, why hire a designer, budget-specific work, virtual project, need to be present. Gracewood equivalents should mention own factory, MDF/plywood, CNC, site measurement, warranty, service areas.
2. **Branch/showroom fields:** `locations` already has `state`, `city`, `phone`, `whatsapp`, `intro`, `description`, `areasServed`, `whyChooseUs`, `nearbyLocations`; `showrooms` has `address`, `landmark`, `phones`, `email`, `hours`, `mapsUrl`, `gallery` (2 images), `location`, `whatsapp`. For the branch cards and modal we need a map URL for service areas (generate `https://www.google.com/maps/search/?api=1&query=<city>,<state>` or add `mapsUrl` field to locations), and consider per-showroom phone numbers only when real numbers exist (do not fabricate; reuse site phone and label "Service area").
3. **Mosaic images:** select 5 strong interior/factory photos from `gallery-albums` (cover hero + 4 others) for the 796/375 mosaic; D'LIFE uses office reception, workstation, training room, corridor, pantry.
4. **Planning boxes:** generate/export lamp + armchair illustration assets (transparent PNG/WebP, desktop + mobile variants) or use CSS-drawn decorative shapes as interim.
5. **Numeric claims:** D'LIFE uses "16000+ Happy Customers"; Gracewood should not copy that figure unless verified. Use a truthful social-proof heading (e.g., "What Nagercoil Families Say" or count from CMS `testimonials`/projects) while keeping the layout.

---

*End of report.*
