# Parity Audit 05 - Gallery, Projects & Videos

**Reference:** D'LIFE Interiors (`https://dlifeinteriors.com`)
**Target:** Gracewood Industry Next.js app (`http://localhost:3000`, repo `/Users/benito/Desktop/Gracewoodindustry`)
**Scope:** D'LIFE `/gallery/`, `/gallery-images/`, `/home-interior-videos/`, `/completed-projects/`, `/celebrity-gallery/` vs. Gracewood `/gallery`, `/projects`, `/projects/[slug]`, `/videos`
**Mode:** Analysis only (no source files modified)
**Evidence:** Live DOM + computed styles measured with Playwright at 1440×900 and 390×844; D'LIFE CSS extracted from `/tmp/dlife-all.css`; screenshots in `/tmp/pages/` plus forced-reveal captures `/tmp/pages/dlife-gallery-1440-forced.png` and `/tmp/pages/dlife-completed-projects-1440-forced.png`.

---

## 1. Executive summary

D'LIFE splits visual content across **four purpose-built pages** that are linked from one hub:

| D'LIFE URL | Role | Template class |
|---|---|---|
| `/gallery/` | Hub: 3 large editorial cards (Video / Interior / Project-wise) + "Interior Gallery" photo grid + Load More | `.galleryPage` |
| `/gallery-images/` | Same as `/gallery/` but only the "Interior Gallery" photo grid | `.galleryPage` |
| `/home-interior-videos/` | Flat 3-column 16:9 YouTube thumbnail wall + two CTA buttons | `.galleryPage` |
| `/completed-projects/` | 36 full-bleed project bands: left testimonial-photo card + right auto-playing 2-up carousel | `.completedProjectsPage` |
| `/celebrity-gallery/` | 8 named client groups, each a LINEZ heading + 3-column 6-photo mosaic | `.CelebritygalleryPage` |

Gracewood's implementation is structurally different:
- `/gallery` is **only** a filterable photo grid (no hub tiles, no videos/projects entry points).
- `/projects` is a 3-column card grid (D'LIFE uses full-bleed alternating stripes + 2-up auto carousels).
- `/videos` is a single 980px-wide feature card + 6-up portrait reels strip (D'LIFE uses a 3×3 wall of clean 16:9 thumbnails).
- `/projects/[slug]` is Gracewood-only (good SEO addition) and has no lightbox on room photos, no walkthrough video rendering, and a weaker before/after control.

Biggest parity wins (in order):
1. **Rebuild `/gallery` as a D'LIFE-style hub** with the 3 editorial tiles (Video Gallery → `/videos`, Interior Gallery → anchor scroll, Project-wise Gallery → `/projects`), then the `linez` "Interior Gallery" heading and the D'LIFE grid (4 cols / 270px tiles / 16 initial desktop, 6 mobile / 3px gutters / white zoom icon).
2. **Rebuild `/projects` listing** using the D'LIFE `.completedProjectsPage` construction (centered heading + justified intro + centered purple button; full-bleed alternating `#f8f8f8` rows; left 320×330 portrait card with purple name/white city; right auto-playing 2-up Splide-equivalent carousel with right dark rail + white arrow; 4 initial rows desktop, +2 per Load More).
3. **Rebuild `/videos` grid** as a 3-column wall of 16:9 thumbnails (1 col <468, 2 col 468–767, 3 col ≥768; 6/8px gutters; no card shadows/descriptions) with a centered `.btnGrp` row (outlined YouTube button + primary purple "Start Planning Your Home Interiors" button).
4. **Upgrade `/projects/[slug]`** with D'LIFE-grade media interactions: shared Fancybox-like lightbox for room photos, drag-anywhere before/after slider, optional walkthrough video embed (field already exists as `project.videoUrl`), restyled related projects.

---

## 2. D'LIFE shared design system (as used on these pages)

### 2.1 Layout shell
- **Container** (at 1440): max-width **1320px**, `padding-inline: 60px` at ≥768 (20px below); content x = **60px**. At ≥1441 `padding-inline: 100px`.
- **Breakpoints used:** 468, 576, 768, 992, 1200, 1441, 1681.
- **Font:** Roboto (300/400/500/700/900). Body 16px, line-height 1.6 default; `.infoBx p` uses **16px / 26px** `#4c4c4c`.
- **Palette actually used on these pages:**
  - Primary purple `#814882`; hover sweep purple `#996c9a`
  - Light purple pill `#f5eaf5` (Load More background)
  - Accent magenta `#b351b5` (project person name)
  - Body text `#4c4c4c`; muted `#818285`; hairline `#ddd`; stripe row `#f8f8f8`; dark overlay `rgba(0,0,0,.7)`; lightbox backdrop `rgba(30,30,30,.9)`
- **Primary button (`.MainBtn` / `.btn`):**
  - <468: 38px high, padding `9px 15px`, radius `5px`, font 12px/500
  - ≥468: 45px high, padding `9px 10px`, radius `8px`, font 13px/500
  - ≥992: padding `9px 20px`
  - ≥1681: 50px high, font 18px
  - Border 1px `#814882`, bg `#814882`, white text. Hover: `.hoveranim::before` sweeps `#996c9a` from left over **0.6s ease** (`scaleX(0) → 1`, origin right → left).
- **Banner (`#InnerBanner`):**
  - Desktop height = natural image height at 100% width: 1920×670 → **503px at 1440**.
  - Mobile uses a separate portrait `<picture>` source (428×745 → ~679px at 390).
  - `.caption` absolute inset-0, flex, align-items flex-end, `transform: translateY(-70px)` at 992–1440 (`-125px` ≥1441, `-40px` ≥768, `-25px` ≥576, `-5%` ≥468, `-45%` <468).
  - `.title`: **52px/56px, weight 500** at 1200–1440 (46/52 at 992; 60/75 ≥1441; 29/36 at 768; 26/32 mobile; 20/26 at 468), white, `text-shadow: 0 1px 3px rgba(0,0,0,.5)`.
  - First line wrapped in `<strong>` → **`border-bottom: 2px solid #fff; font-weight: 500`**; second line wrapped in `<span>` → **`font-weight: 300`**.
  - No breadcrumbs, no eyebrow, no description in these page banners. Text sits at x=60 (container).
- **LINEZ heading (`.HeadingSec.cntr.linez`):**
  - 1px `#ddd` line full-width behind the heading at 50% height; hidden <992.
  - Heading: inline-block / fit-content, white bg (`#fff`) sits over the line, padding `0 12px` (<992) / `0 18px` (≥992) / `0 22px` (≥1441); "Interior Gallery" variant uses `0 32px` (≥992) / `0 64px` (≥1441).
  - Sizes: 22/28 at <576 (weight **700**, centered) → 28/34 ≥576 → **34/38 weight 400** ≥992 → 40/45 ≥1441.
- **Small Load More button (`.loadBtn`):**
  - Desktop (≥1200): **165×43px**, font 18px/400, bg `#f5eaf5`, color `#814882`, **border-radius 0**, right aligned (`margin-left:auto`), `margin-top:20px`, `span { padding-right: 25px }`, chevron SVG 16×9 fill `#814882`.
  - ≥1441: 185×45, font 20px. 992–1199: 144×42, 16px. Mobile: min-width 142px, height 39px, radius 3px, font 15px.
  - Hover: sweep to `#996c9a`, text + chevron white (same `.hoveranim`).
- **Lightbox (Fancybox v3):** links are plain `<a data-fancybox="group" href="full-image-or-youtube-embed">`; options in markup/scripts: `buttons: ["close"]`, `loop: false`, `protect: true`, `infobar: false`, backdrop `#1e1e1e` at 0.9 opacity, toolbar/nav appear on hover/desktop. CSS makes image/video slides full-viewport on mobile (`object-fit: cover`). Videos open as YouTube iframe embeds inside Fancybox.
- **Fixed rail:** `.fixedRit` right edge (white blurred glass + call/WhatsApp/mail icon column; purple `Free Estimate` tab at ≥992; vertical purple tab on mobile). Not repeated here - shared header/footer audit covers it.

> **Live-site bug observed (do not replicate):** In headless/current runtime `window.jQuery` is `undefined` on D'LIFE pages, so the inline scripts (`$("#galleryList .item").slice(0,16).show()`, `$("#projectList .items")...`, Splide mount) never execute. As a result `/gallery/` currently renders the heading + Load More with **zero visible tiles**, and `/completed-projects/` renders 4 empty stripe bands with **no carousels**. The intended design below is reconstructed from D'LIFE's CSS + inline scripts (verified by force-revealing the items). Gracewood must keep content server-rendered/visible and hydrate interactions without a jQuery dependency.

---

## 3. D'LIFE page-by-page specification

### 3.1 `/gallery/` (Gallery hub)

DOM: `#pageWrapper.galleryPage > #InnerBanner + #GallerySec + footer`.

**1) `#InnerBanner` (503px at 1440)**
- Image: `gallery-banner.jpg` 1920×670 (mobile `gallery-mobile-banner-1.jpg` 428×745).
- Caption:
  - Line 1 (strong, 2px white underline): **"Your Home. Our Designs"**
  - Line 2 (span, weight 300): **"Expertly Crafted Interiors by Professionals"**

**2) `#GallerySec`**
- Padding: `35px 0 35px` <576 → `45px 0 55px` ≥576 → `55px 0 75px` ≥768 → **`65px 0 85px` ≥992** → `75px 0 95px` ≥1441.
- **`.ProjectSec`** (margin-bottom 45px <576 → 60 ≥576 → 75 ≥992 → **90 ≥1200** → 110 ≥1441):
  - `.HeadingSec.cntr.linez > h1`: **"ACTUAL PROJECT PHOTOGRAPHS"**, 34/38 weight 400 centered at ≥992, linez rule `#ddd`, h1 bg white, padding 0 18px, margin-bottom 45px (≥992); no lead paragraph (`.infoBox { display:none }` on this page).
  - `.row` (margin -8px, children padding 8px at ≥992 → 16px gutters). Bootstrap `col-xl-4 col-md-6`: 3 columns ≥1200, 2 columns 768–1199, 1 column <768. Card measured **429×808px** at 1440.
  - **`.projectBx` card** (`<a>`):
    - White, `box-shadow: 0 3px 25px rgba(0,0,0,.1)`; flex column, height 100%.
    - `.imgBx`: full width, **429×427px** (source image 786×758, ~1.037:1), overflow hidden; `img` cover with `transition: .6s all`; card hover → `img { transform: scale(1.08) }`.
    - Video card only: `.playBtn` absolutely centered **82×82px** ≥992 (**100×100px** ≥1441; 72px ≥576; 56px <576), white play asset.
    - `.cntSec`: padding `35px 30px 42px` (≥992; mobile `30px 30px 40px`).
    - `h5`: centered, **32px/38px weight 400** at 1200–1440 (29/34 ≥992, 35/42 ≥1441), black, margin-bottom 22px; second line `<span>` **weight 900**; `<br>` hidden ≤992.
    - `.infoBx p`: **16px/26px**, `#4c4c4c`, **text-align: justify**, margin-bottom 22px (25 ≥576).
    - `.MainBtn` "View": centered, height 38px, padding 9px 20px, radius 8px, font **17px weight 400**, purple `#814882`, white; sweep hover. Measured **79×38px**.
  - **Card 1 - Video Gallery**
    - Image: woman portrait in interior with centered white play circle (`Video-Gallery.jpg`).
    - Heading: `VIDEO` / `GALLERY` (second line weight 900).
    - Copy: "If you are looking for clearly laid out answers and realistic inspirations to your questions over interior design, the design process, and how much our clients love our works, take the time to understand why we are the best for your dream home."
    - Link: `/home-interior-videos/`.
  - **Card 2 - Interior Gallery**
    - Image: dining room photo; no play icon.
    - Heading: `INTERIOR` / `GALLERY`.
    - Copy: "We have worked on a wide range of residential projects including apartments, luxury villas, family homes, and holiday homes. Having worked on residential projects for over 22 years we know what adds value and what you are looking for."
    - Link: `#galleryList` (smooth scroll down to the Interior Gallery grid on the same page).
  - **Card 3 - Project-wise Gallery**
    - Image: living room photo; no play icon.
    - Heading: `PROJECT-WISE` / `GALLERY`.
    - Copy: "We have designed interiors for modern families to luxury residential projects across India. From initial consultation to a completely finished home, we provide our clients with the best possible interior designs and ideas that are comfortable, affordable, and livable."
    - Link: `/completed-projects/`.
- **`.interiorGalSec`**:
  - `.HeadingSec.cntr.linez > h2`: **"Interior <span>Gallery</span>"**, 34/38 weight 400, span weight 700, white bg, padding `0 32px` ≥992, margin-bottom 0.
  - `.galleryListing#galleryList`: `padding-top: 20px → 28 → 36 → 45px` (≥992); margin -3px; flex wrap.
  - `.item`: **`padding: 3px`** (6px effective gutter); width **25% ≥1200**, 33.33% ≥768, 50% ≥576, 100% <576; `display:none` pre-JS; script shows **16 items on ≥992** (4×4) and **6 items on <992** (2×3); Load More reveals **4 (≥992) / 3 (<992)** more per click with `fadeIn("slow")`; button fades out when exhausted.
  - `.galleryBx` (anchor, data-fancybox="group"): relative flex, **height 270px**, width 100%; img cover; hover:
    - `::before` overlay `rgba(0,0,0,.5)` opacity 0→1, `.6s`;
    - `::after` centered **45×45px white zoom-in icon** (no circle border) opacity 0→1, `.6s`;
    - `img` `scale(1.06)`, `.6s`.
    - 266 photos in source (no filters, no captions).
  - `.loadBtn#loadMore`: right aligned at ≥992 (`margin: 20px 0 0 auto`), 165×43px, `#f5eaf5`/`#814882`, radius 0, 18px, "Load More" text + 16×9 chevron.

**3) Footer** - shared showroom/link columns; no CTA band between content and footer.

---

### 3.2 `/gallery-images/`
Identical `#InnerBanner` ("Your Home. Our Designs / Expertly Crafted Interiors by Professionals") and identical `.interiorGalSec` block (same 4-col / 270px grid, 16+4 Load More desktop, 6+3 mobile, Fancybox group of 266 images). The only difference from `/gallery/` is that `.ProjectSec` (hub cards) is absent.

---

### 3.3 `/home-interior-videos/`

**1) `#InnerBanner`** - 503px image only (`DINING_WEB…` desktop / separate mobile image). **No caption text inside banner.**

**2) `#video-gallery`**
- Padding: `25px 0 50px` <576 → `35px 0 75px` ≥576 → **`55px 0 90px` ≥992** → `75px 0 115px` ≥1441.
- `.titleSec`: margin-bottom `35 → 42 → 52 →**60px**` (≥1200).
  - `.HeadingSec.linez.cntr > h1`: **"VIDEO GALLERY"**, 34/38 weight 400, white bg, padding 0 18px, `#ddd` hairline behind (hidden <992). Empty `.infoBx` paragraph (hidden ≥992).
- **Video grid `.galleryListing`** (inside `.container`):
  - `margin: -6px` (`-8px` ≥1200); flex wrap.
  - `.item`: padding **6px** (≥1200 **8px**); width **100% <468**, **50% ≥468**, **33.333% ≥768**. Measured at 1440: 3 columns, item **445×257px**, thumb **429×241px** (16:9 YouTube `maxresdefault`/`hqdefault`).
  - `.galleryBx`: plain `<a data-fancybox="group" href="https://www.youtube.com/embed/{id}">` with `.imgBx > img` cover, `transition: .6s all`. **No title, no description, no duration badge, no play icon, no card shadow, no hover scale** (only the `.6s` transition exists in CSS). 9 videos = perfect 3×3 grid at desktop.
  - Click opens **Fancybox iframe lightbox** with the YouTube embed (full-viewport on mobile, fit-content on desktop ≥576).
- **`.btnGrp`** below grid:
  - `padding-top: 35px` <576 → **95px ≥576**; `margin: -7px -9px`; flex wrap, centered; each child padded `7px 9px`; full-width stacked on ≤992.
  - **`.ytBtn`** (outlined): height 45px (≥468), padding `9px 20px` ≥992, radius 8px, **1px `#4c4c4c` border**, transparent bg, **13px/500 black text**, text "View More Videos on Our Youtube Channel" + YouTube icon **36px wide** (26px ≤576), `span padding-right: 18px`. Hover: sweep fills white (`::before` bg white), border → `#814882`, text → `#814882`. Links to YouTube channel.
  - **`.MainBtn`** (filled purple): height 45px, radius 8px, 13px/500, "Start Planning Your Home Interiors", measured **245×45px**; opens a Bootstrap modal (`#Planning`) containing a 5-field enquiry form (Name, Contact Number 1, Contact Number 2, Email, Project Location + Submit). (An HTML comment also shows a disabled second button.)

**3) Footer.**

---

### 3.4 `/completed-projects/`

**1) `#InnerBanner`** - 503px.
- Line 1 (strong, 2px underline): **"Timely Project Completion"**
- Line 2 (span, weight 300): **"Ensuring Satisfaction"**

**2) `#CompletedProjects`** - padding `35px 0 46px` mobile (desktop `~70px` top from layout; heading y=573 = 503 + 70).
- `.container > .HeadingSec.cntr.linez`:
  - `h1`: **"14000+ Completed Projects Across India"** - 34/38 weight 400 centered, black, margin-bottom 35px (desktop; 25px mobile / 30 ≥576 / 48 ≥992 / 65 ≥1441 wrapper).
  - `.infoBx p`: full-width 1320px, **16px/26px** `#4c4c4c`, **justified** ("Since 2004, we have been designing interiors…"; on mobile 15/22 and justified).
  - `.MainBtn`: centered, `margin-top: 32px`, **"Get a Free Design Consultation"**, measured **221×45px**, radius 8px, 13px/500, purple; hover sweep `#996c9a`.
- **`.interiorprojectSec#projectList`** - 36 direct child `.items` rows (JS shows **4 on ≥992**, **3 on <992**, Load More adds **2 desktop / 1 mobile**, `fadeIn("slow")`, button fades at end).
  - Row (`.items`): full viewport width, **alternating background `#f8f8f8` on odd rows** and white on even rows; padding **`46px 0 50px`** ≥992 (mobile bottom margin 32px between rows).
  - Inside `.container` (1320px): `.projectsSecs` flex wrap (hidden ≤768 - mobile uses `.slideSec` instead, see below). Row height **330px** at 1440.
  - **Left `.lftSec`** - width **250px** (<992) / **290px** (≥992) / **320px** (≥1200) / 350px (≥1441)/390px (≥1551); card `.galleryBx` same fixed height as row (**330px** at 1200–1440; 255/305/360/390 responsive). Image absolute cover + bottom gradient. `.cnt` flex column bottom-center, padding-bottom 15px:
    - `.name`: **22px** weight 500, color **`#b351b5`**, margin-bottom 6px (24px ≥1441, 20px mobile).
    - `.pos`: **16px** weight **300**, white (18px ≥1441, 14px mobile).
    - Not a link (static label card).
  - **Right `.ritSec`** - width `calc(100% - 320px)`, padding-left 18px at 1200.
    - Splide carousel `.projectSplide` (`#projectBxSlider`): `type:"loop"`, **`perPage:2`**, **`autoplay:true`, `interval:2000ms`**, `flickMaxPages:1`, `updateOnMove:true`, `pagination:false`, `throttle:1`.
    - `.splide__track` `padding-right: 170px !important` at 1200 (90/130/170/210/230 responsive); `::after` dark panel **`rgba(0,0,0,.7)` width 166px** pinned right (88/126/166/206/226 px) with a white prev hidden / **next arrow 24×78px** positioned `right: 45px` (20×70 at 992; 16×56 mobile).
    - `.splide__slide`: height 330px at 1200 (255/305/330/360/390); padding `0 4px` (horizontal 8px gap); images 16:9 `object-fit:cover` (no captions/overlays).
  - **Mobile (<768) `.slideSec`** (per row): `.mainSplide` full-width, slide **height 395px** (490px ≥576), image cover + bottom gradient 115px + centered `.cnt` (name `#b351b5` 20px / pos white), `margin-bottom:3px`; `.thumbnailSplide` synced nav: `perPage:5`, autoplay 2s, `cover:true`, `rewind:true`, thumbnail height **70px** (120px ≥576), `padding: 0 1.5px`; arrows hidden; pagination off.
- **Load More** (`a.loadBtn#loadMore` right aligned): desktop 165×43px, bg `#f5eaf5`, color `#814882`, radius 0, 18px + 16×9 chevron; **`margin-top: -35px !important`** at ≥992 (tucks up beside last row; mobile 117×32, 15px, radius 3px, `margin-top:-22px`). Hover sweep `#996c9a` → white text.
- Footer.

---

### 3.5 `/celebrity-gallery/`

**1) `#InnerBanner`** - 503px.
- Line 1 (strong): **"Interiors for Celebrity Homes"**
- Line 2 (span): **"Designed to Bring Happiness"**

**2) `#Celeb-gallery`**
- Padding: `35px 0 45px` <576 → **`110px 0 100px` ≥576**.
- `.listingsecAll > .listingSec` - **8 groups**, each separated by `margin-bottom: 45 → 65 → 85 (≥992) → 105px (≥1441)`. Each group has 1 heading + 6 photos (2 rows × 3) → 48 gallery items total.
  - `.titleSec > .HeadingSec.linez > h4`: left aligned, **27px/38px weight 700** at ≥992 (30px ≥1441; 22/24px mobile), white bg, `padding: 0 18px 0 0`, `margin-bottom: 40px`; 1px `#ddd` rule runs full width behind heading (hidden <992). Example: `Mr. Antony Perumbavoor , Film Producer`.
  - `.galleryListing`: flex wrap, `margin: -4px -4.5px` (≥768); `.item` **33.33% ≥576** (50% below), padding `4px 4.5px` (9px gutter). Measured item/tile **434×325px** at 1440.
  - `.galleryBx`: height **325px ≥1200** (140/165/195/230/275/325/365 responsive), img cover `transition .6s`, hover **`scale(1.08)`** (no overlay/zoom icon); click opens Fancybox image lightbox.
- Footer.

---

## 4. Gracewood - current implementation inventory (measured)

### 4.1 Shared helpers
- `PageHero` (`src/components/layout/PageHero.tsx`): height 503px desktop (matches D'LIFE), **600px mobile** (D'LIFE ~679px portrait banner). Shows breadcrumbs + uppercase eyebrow + h1 (52/57.2 desktop; 30/34.2 mobile, line 2 via `<em>` = weight 300) + description paragraph. Banner image is picked pseudo-randomly from gallery media pools per seed.
- `Container`: max-width 1380px incl. 30px gutters desktop → **1320px content at x=60** (matches D'LIFE at 1440). Mobile gutter 15px (D'LIFE 20px).
- `Section` default padding `py-12 md:py-20` (48/80px) vs D'LIFE `#GallerySec` 35/65/85.
- `globals.css` has D'LIFE-inspired tokens (`--color-evergreen: #814882`, `--color-sand: #f8f8f8`, radius-card 2px, radius-control 8px, `.btn-sweep`, `.dl-heading` linez-like heading with `.accent` purple, `.dl-banner-title em`, `.eyebrow`, `.link-underline`). No `.MainBtn` / `.loadBtn` / `.linez` heading variant with bold second word yet.
- `CtaBand` (purple `bg-evergreen #814882`, `py-14 md:py-20`, measured **561px** tall desktop / ~1060–1120px mobile) with callback form is appended to every page in scope. D'LIFE has **no equivalent band** on these pages (uses inline purple buttons + modal forms + fixed Free Estimate rail).

### 4.2 `/gallery`
- Files: `src/app/(frontend)/gallery/page.tsx`, `src/components/gallery/GalleryGrid.tsx`.
- `PageHero`: eyebrow "GALLERY", title "Real homes. / *Real factory floors.*", 2-line description, breadcrumbs ("Home › Gallery").
- Section `py-12 md:py-20` → 503→1674px content area (`1171px` tall), then CtaBand 1674→2235, footer.
- `GalleryGrid`:
  - 12 images total (flattened from GalleryAlbums). No hub tiles, no "Interior Gallery" heading.
  - Filter rows: `ROOM`, `STYLE`, `CITY` links rendered as buttons (36px high, `rounded-[3px]`, px-4, 13px/500; active `#814882` white; idle white with `#e2e2e2` border, `#4c4c4c`); URL state via `replaceState`; count line "Showing 12 of 12 photos" (`13px`, `#818285`, mt-4). (D'LIFE has no filters/count.)
  - Grid: `mt-5 grid grid-cols-2 gap-[6px] md:grid-cols-4` → at 1440 4 cols, tile **326×271px** (`aspect-[6/5]`); at 390 2 cols, **177×148px**. Very close to D'LIFE's 321×270px / 3px-padded tiles, but ours switches to 4 cols at 768 vs D'LIFE at 1200, and uses 6/5 aspect rather than fixed 270px height.
  - Hover: `bg-black/50` fade 500ms + 52px **bordered circle** with 22px `ZoomIn` icon + `scale(1.06)` 600ms. D'LIFE: 50% overlay + **45px standalone white zoom icon** (no circle), scale 1.06.
  - Lightbox: custom accessible client modal (`z-[70]`, `bg-evergreen-deep/97`, backdrop blur; top bar counter + 44px close; 44px round prev/next; `object-contain` image; caption `font-display text-lg`; meta line; Esc/←/→ + scroll lock; wrap-around).
  - `Load More`: only if `visible < filtered`; `pageSize = 12`. Style matches D'LIFE closely: 43px high, min-w 165px, `#f5eaf5` / `#814882`, `rounded-[3px]`, sweep `#996c9a`, right-aligned desktop.

### 4.3 `/projects`
- Files: `src/app/(frontend)/projects/page.tsx`, `src/components/cards/Cards.tsx` (`ProjectCard`).
- `PageHero` 503px + eyebrow "COMPLETED PROJECTS" + "Homes we've delivered, / *in their own words.*" + description + crumbs.
- Section: 3 filter rows (Style/City/Size) as `<Link>` pills (`h-9 rounded-full border px-3.5 text-sm`; active evergreen bg, idle white) - **rounded-full** differs from D'LIFE's square 3px pills on gallery. Count "Showing 3 of 3 projects" (14px, mt-5).
- Grid: `mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3` → 3 cols, each card **424×497px** desktop (360×449 mobile).
- `ProjectCard`: white bordered card `rounded-card` (2px), hover `-translate-y-1 shadow-overlay`; image `aspect-[4/3]` scale 1.04; top-left badges (BHK + style); body `p-5`: map-pin city · sq ft, title `font-display text-xl`, challenge `line-clamp-2`, footer budget band + "View project ↗".
- No project carousel, no alternating stripes, no Load More, no 2-up auto-play, no left portrait card with name overlay. Only 3 projects exist in dataset.
- CtaBand 561px.
- Note: project list is filterable via query params (`?style=`, `?city=`, `?bhk=`) and server-filtered.

### 4.4 `/projects/[slug]`
- File: `src/app/(frontend)/projects/[slug]/page.tsx`, `src/components/projects/BeforeAfter.tsx`.
- Measured desktop height 5416px, mobile 7088px.
- `PageHero`: 520px tall (extra facts grid), eyebrow `{city} · {style} interiors · {bhk}`, h1 title, description (challenge), breadcrumbs, **facts grid** (`dl grid-cols-2 sm:grid-cols-4`, each fact card `rounded-card border-canvas/10 bg-canvas/[0.05] px-4 py-3`, label 11px brass-light uppercase, value 14px canvas).
- Section `py-10 md:py-16`: `container grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]`.
  - Main column:
    - Hero image `aspect-[16/10] rounded-panel` (priority).
    - Story: three blocks with `eyebrow` labels "The brief" / "Our approach" / "The result" (result = `rounded-card border-l-4 border-brass bg-sand/70 p-6`), text 17px relaxed.
    - Before/After: eyebrow + `h2` "See the transformation" (`text-2xl`) + `BeforeAfter`: bordered `rounded-card`; image `aspect-[4/3]`; clip-path before layer; top-left dark pill "Before", top-right brass pill "After"; center 40px white circular handle "↔" (non-interactive, pointer-events-none); footer bar with `<input type="range">` styled `accent-evergreen` (drag only via range track, not on image; no keyboard arrow support beyond native range).
    - Room by room: `grid gap-4 sm:grid-cols-2` of `<figure>` cards `overflow-hidden rounded-card border border-line bg-card`, image `aspect-[4/3]`, figcaption `px-4 py-3 text-sm` (room name evergreen bold + caption). **No click-to-zoom / lightbox / carousel**; images are static.
    - Testimonial: bordered card with stars, quote `font-display text-xl md:text-2xl`, author + "Verified client" chip.
  - Sidebar (`lg:sticky lg:top-28`): "Project snapshot" card (`p-6`, dl rows Client/Location/Configuration/Style/Started/Handover/Package, `ButtonLink` brass full-width "Get a similar estimate"); "Scope of work" checklist card; "Materials & finishes" chips card (`bg-sand rounded-full text-xs`).
  - Related: `Section tone="sand"` (`py-12 md:py-20`), `SectionHeading` eyebrow "More case studies", title "Explore other homes" + action link, 3-col `ProjectCard` grid (only 2 projects shown with 3 total).
  - CtaBand (606px desktop / 1120px mobile).
- Collection `Projects.ts` already has `videoUrl` (unused in detail template), `beforeImage`, `afterImage`, `gallery[] {image,caption,room}`, `productsUsed`, `packageUsed`.

### 4.5 `/videos`
- Files: `src/app/(frontend)/videos/page.tsx`, `src/components/videos/VideoGallery.tsx`.
- `PageHero`: 503px, eyebrow "VIDEO GALLERY", title "See the homes, the factory / *and the craft in motion.*", description, crumbs.
- Section `py-12 md:py-20` → content 503→2029px (`1526px` tall).
- `VideoGallery`:
  - Category filter pills rendered only if `cats.length > 1` (currently not shown; 1 category in data).
  - **Landscape videos**: grid `gap-6`; when only 1 landscape video → `mx-auto max-w-[980px]` → single giant **980×681px card** at 1440 (meta: category badge top-left purple, duration badge bottom-right, 64px white circle play button, gradient; body `px-5 pt-4 pb-5` centered: h3 22px, description 13.5px line-clamp-2, "Watch on Instagram" link). Currently only **1 landscape video**; D'LIFE wall needs ~9 landscape videos.
  - **Portrait reels strip**: margin-top `mt-12 md:mt-16`; header row `border-b #e2e2e2 pb-4 mb-7` with 32px purple Instagram circle + "REELS FROM THE FACTORY FLOOR" (22/26px uppercase) + "Follow on Instagram ↗"; grid `grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-x-4 gap-y-7`; cards `aspect-[9/16]` with shadow, gradient, duration badge, 48/56px purple/white play circle, title `13.5–14.5px` centered below. 6 reels shown at 1440.
  - Bottom row: left text + purple `btn-sweep` 44px button "Follow @gracewood_industry" (`rounded-[8px]`).
  - **Lightbox**: fixed `z-[80] bg-[#170d18]/95 p-4 md:p-8 backdrop-blur`, click-backdrop close, fixed top-right 44px close circle, content column `py-10`: MP4 `<video controls autoPlay playsInline>` (portrait `max-h-[80vh] w-auto rounded-[6px]`, landscape `max-h-[76vh] w-full max-w-5xl`), or YouTube `<iframe>` 16/9 `max-w-4xl`; title 20/24px white, description white/70, links row yellow `#fcc524` (Instagram) / underlined white (project/package). Esc + scroll lock. Good foundation to keep.
- CtaBand 561px.

---

## 5. Gap matrix

| Area | D'LIFE | Gracewood today | Gap severity |
|---|---|---|---|
| `/gallery` entry structure | Hero caption + 3 large editorial hub cards (Video / Interior / Project-wise) above the photo grid | No hub cards; only filters + 12-photo grid | **P0** |
| Gallery section heading | Centered `LINEZ` heading ("ACTUAL PROJECT PHOTOGRAPHS", "Interior **Gallery**") with `#ddd` rule, 34/38 w400 | No section heading | **P0** |
| Gallery grid counts | 16 initial (≥992) / 6 mobile; +4 / +3 per Load More; 4 cols at ≥1200, 3 ≥768, 2 ≥576, 1 <576 | 12 initial, `pageSize=12`; 4 cols at ≥768, 2 cols below; 12 images total | **P0 / content** |
| Gallery tiles | 270px fixed height, 3px padding gutters, 45px white zoom icon overlay, scale 1.06 | 6/5 aspect (~270px), 6px gap, 52px circle-bordered icon overlay, scale 1.06 | P1 (close) |
| Gallery lightbox | Fancybox: `#1e1e1e` 90% backdrop, close-only, loop false, full-screen mobile cover | Custom: `#2b172c`/97 backdrop, counter, wrap-around prev/next, object-contain, caption | Keep ours (better a11y); minor style tune P2 |
| Gallery filters | None | 3 filter rows + count line | P1 - keep as Gracewood enhancement but restyle/reposition below hub |
| `/projects` heading/intro | Centered h1 + justified 16/26 intro + centered 48px purple button | Hero only + filters + cards | **P0** |
| `/projects` listing layout | Full-bleed alternating `#f8f8f8` rows; left 320×330 portrait card (purple name, white city) + right auto-playing 2-up carousel (330px slides, 170px right dark rail + arrow) | 3-col bordered cards in a 1320px container | **P0** |
| `/projects` pagination | 4 initial desktop (+2), 3 mobile (+1) with Load More | Shows all 3; no Load More | P0 (needs content ≥5) |
| `/projects` mobile | Full-width main carousel (395px) + synced 5-up thumb strip (70px) | Single-column cards | P1 |
| `/videos` layout | 3×3 wall of flat 16:9 thumbnails (429×241, 8px gutters, no text/chrome) | One 980×681 hero card + reels strip | **P0** |
| `/videos` bottom CTA row | Centered `btnGrp` (pt 95px): outlined `.ytBtn` 45px + purple `.MainBtn` 45px (modal form) | Instagram follow row | **P0** |
| `/videos` lightbox | Fancybox YouTube iframe embed | Custom lightbox (video/iframe + title/description/links) | Keep ours; add YouTube icon button; P2 |
| `/videos` reels | Not on D'LIFE | Portrait reels strip (Gracewood-specific value) | Keep as secondary section below wall (P1) |
| Banners | 2-line title only: line 1 underlined 2px, line 2 weight 300; no crumbs/eyebrow/desc; 503px desktop; portrait mobile image | Crumbs + eyebrow + title + description; 503px desktop, 600px mobile | P1 |
| Project detail media | (No detail page) D'LIFE's best media patterns: full-screen Fancybox gallery, auto carousels, 2-up slides, lightbox videos | Static room grid (no lightbox), range-bar before/after, unused `videoUrl` | **P1** (Gracewood-only page should adopt D'LIFE media quality) |
| Page tails | No purple CTA band; buttons open modal or link; fixed rail for estimates | 561px purple CtaBand + callback form on all 4 pages | P1 decision |
| Typography | `.HeadingSec` h1/h2 22→28→34→40; 16/26 body; 700 centered on mobile | `.eyebrow` + medium weights; no section headings on gallery/projects/videos | P1 |

---

## 6. Prioritized fix list (concrete)

### P0-1 - Rebuild `/gallery` as D'LIFE hub
**Files:** `src/app/(frontend)/gallery/page.tsx`, `src/components/gallery/GalleryGrid.tsx`, `src/app/(frontend)/globals.css` (new `.dl-line-heading`, `.dl-btn-main`, `.dl-load-btn`, `.dl-hub-card` utilities), new `src/components/gallery/GalleryHubTiles.tsx` (optional presentational server component).

1. **Banner copy**: change `PageHero` call to D'LIFE's two-line format:
   - Title: line 1 `Real homes.` (optionally underline `border-b-2 border-white`), line 2 `Real factory floors.` (already weight 300 via `em`). Drop the `eyebrow` and keep description optional (D'LIFE has none in banner). Target title 52/56 weight 500 desktop, 30/34 mobile.
2. **Add hub `ProjectSec` block** before the photo grid, wrapped in `Section` with D'LIFE paddings:
   - Container: existing `Container`.
   - Linez heading: new `.dl-line-heading` component/CSS:
     ```css
     .dl-line-heading{position:relative;text-align:center;margin-bottom:22px}
     @media (min-width:992px){.dl-line-heading{margin-bottom:45px}}
     .dl-line-heading::before{content:"";position:absolute;left:0;right:0;top:50%;height:1px;background:#ddd;z-index:0}
     @media (max-width:991px){.dl-line-heading::before{display:none}}
     .dl-line-heading > span{position:relative;z-index:1;display:inline-block;background:#fff;color:#000;
       font-family:var(--font-display);font-weight:700;font-size:22px;line-height:28px;padding:0 12px}
     @media (min-width:576px){.dl-line-heading > span{font-weight:400;font-size:28px;line-height:34px}}
     @media (min-width:992px){.dl-line-heading > span{font-size:34px;line-height:38px;padding:0 18px}}
     @media (min-width:1441px){.dl-line-heading > span{font-size:40px;line-height:45px;padding:0 22px}}
     .dl-line-heading .dl-line-heading--wide{padding:0 32px} /* Interior Gallery */
     ```
   - Heading text: `ACTUAL PROJECT PHOTOGRAPHS`.
   - Grid: `mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3` (16px gutter equivalent; D'LIFE `row>* padding: 8px`).
   - Tile (`<a>`): `group flex h-full flex-col bg-white shadow-[0_3px_25px_rgba(0,0,0,0.1)]`.
     - Image wrapper: `relative aspect-[536/503] overflow-hidden` (≈1.037:1; 429×427 at 1440); `SmartImage` cover with `transition-transform duration-700 group-hover:scale-[1.08]`.
     - Video tile: centered play disc `absolute left-1/2 top-1/2 grid size-[82px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full ...` (100px at 2xl), hidden on the other two cards.
     - Body: `flex flex-1 flex-col px-[30px] pb-[42px] pt-[35px] text-center`.
     - Title: `text-[24px] leading-[29px] sm:text-[26px] sm:leading-[31px] lg:text-[29px] lg:leading-[34px] xl:text-[32px] xl:leading-[38px] font-normal text-black`; second line `<span className="font-black">GALLERY</span>`; `<br className="hidden lg:block"/>`.
     - Copy: `mb-[22px] text-base leading-[26px] text-[#4c4c4c] text-justify` (use Gracewood copy summarising each destination).
     - Button: `<span className="... h-[38px] rounded-[8px] bg-[#814882] px-5 text-[17px] font-normal text-white btn-sweep">View</span>` centered (`mx-auto mt-auto`).
   - Links: Video → `/videos`; Interior → `#interior-gallery` (anchor on the grid wrapper, add `scroll-mt-[120px]`); Project-wise → `/projects`.
3. **Add linez heading above grid**: "Interior **Gallery**" with `.dl-line-heading .dl-line-heading--wide`, `span` second word weight 700; grid wrapper gets `id="interior-gallery"`.
4. **GalleryGrid behavior and styling**:
   - Make initial visible count responsive: default `pageSize = 16`; compute initial `visible` as `window.matchMedia('(min-width: 992px)').matches ? 16 : 6` on mount (render first 16 SSR-safe, shrink to 6 via effect on mobile); increment by `matchMedia('(min-width: 992px)').matches ? 4 : 3`.
   - Column breakpoints: `grid grid-cols-1 gap-0 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4` with each `<li className="p-[3px]">` (replaces `gap-[6px]`); tile `aspect-[6/5] xl:h-[270px] xl:aspect-auto` (4×270px at 1440).
   - Hover: keep `bg-black/50` overlay + `scale-[1.06]`; replace 52px bordered circle with **45px white `ZoomIn` icon** (`size-[45px] stroke-[1.25] text-white`), fade 600ms.
   - Move/keep filters below the hub (above grid) and restyle to square 3px pills (already) - keep `aria-pressed`, count line, URL sync. `Load More` already matches; change `md:justify-end` to `justify-center lg:justify-end` and text size `text-[15px] lg:text-[16px] xl:text-[18px]` with `h-[39px] lg:h-[42px] xl:h-[43px] min-w-[142px] xl:min-w-[165px] rounded-[3px] lg:rounded-none`.
5. **Content**: add enough gallery photos (≥17) so 4×4 + Load More is demonstrable; otherwise initial 16 hides Load More with 12 assets.
6. Move `GalleryGrid` into `Section` padding matching D'LIFE: replace default `py-12 md:py-20` with `pt-[35px] pb-[35px] sm:pt-[45px] sm:pb-[55px] md:pt-[55px] md:pb-[75px] lg:pt-[65px] lg:pb-[85px] 2xl:pt-[75px] 2xl:pb-[95px]`.

### P0-2 - Rebuild `/projects` listing using D'LIFE completed-projects construction
**Files:** `src/app/(frontend)/projects/page.tsx`, new `src/components/projects/ProjectShowcase.tsx` (client carousel/load-more wrapper), `src/components/projects/ProjectShowcaseCard.tsx` or reuse `Cards.tsx`.

1. Hero: update copy to 2-line banner format; optionally keep eyebrow off. Title e.g. `Homes we've delivered,` (underline) / `in their own words.` (weight 300).
2. Add intro block at top of white section (before filters):
   - `linez` h1 centered 34/38 w400 ("Completed Projects Across Tamil Nadu & Kerala" or keep "14000+ Completed Projects" replaced with Gracewood's factual count, e.g. `{projects.length}+ Completed Projects` - avoid copying D'LIFE's claim).
   - Intro paragraph centered/justified `max-w-[1320px] text-base leading-[26px] text-[#4c4c4c]`.
   - `.MainBtn` "Get a Free Design Consultation" centered `mt-8 h-[45px] rounded-[8px] px-5 text-[13px] font-medium btn-sweep` linking to `/contact#enquiry` or opening the callback modal.
3. Replace 3-col card grid with **`.items` showcase rows**:
   - `ProjectShowcase` props: `projects`, `initialCount` (4 desktop / 3 mobile), `step` (2 desktop / 1 mobile); state visible; `Load More` button right aligned, styles:
     ```
     h-[39px] min-w-[142px] rounded-[3px] text-[15px] lg:h-[42px] lg:min-w-[144px] lg:rounded-none lg:text-[16px] xl:h-[43px] xl:min-w-[165px] xl:text-[18px]
     bg-[#f5eaf5] text-[#814882] font-normal btn-sweep [--sweep-color:#996c9a] hover:text-white
     ```
     with chevron `size-[13px] xl:size-4`, `lg:-mt-[35px]` if overlapping last row or `mt-5`.
   - Row wrapper: `w-full odd:bg-[#f8f8f8] py-[46px] lg:pb-[50px]` (odd stripe #f8f8f8; add `data-index` to alternate only across visible rows); inside `Container` flex.
   - Left label card: `<Link href={`/projects/${slug}`}>` `relative block w-full lg:w-[290px] xl:w-[320px] h-[255px] lg:h-[305px] xl:h-[330px] overflow-hidden shrink-0`; image cover absolute inset-0; bottom gradient `bg-gradient-to-t from-black/80 via-black/20 to-transparent`; centered bottom text `pb-[15px]`: name/project title `text-[22px] font-medium leading-tight text-[#b351b5] mb-1.5` (project title instead of client name for privacy; or client name when consent exists), location `text-base font-light text-white`. Use `project.title` (D'LIFE uses client name + city; Gracewood collection has `client` optional and `city`).
   - Right carousel (`ProjectShowcase` client): `flex-1 min-w-0 pl-[14px] lg:pl-[18px] xl:pl-[22px]`; viewport `overflow-hidden`; track `flex transition-transform duration-[600ms] ease-[cubic-bezier(.22,.61,.36,1)]`; slides `w-1/2 shrink-0 px-1` (`h-[255px] lg:h-[305px] xl:h-[330px]`), image cover, each slide links to `/projects/[slug]`; **autoplay 2000ms** (D'LIFE) via `setInterval`, loop to start, pause on hover/focus and `prefers-reduced-motion`; right-side dark rail `after:absolute after:right-0 after:top-0 after:h-full after:w-[88px] lg:after:w-[126px] xl:after:w-[166px] after:bg-black/70 after:content-['']` plus next button `absolute right-6 lg:right-9 xl:right-11 top-1/2 -translate-y-1/2 z-10 h-14 lg:h-[70px] xl:h-[78px] w-4 lg:w-5 xl:w-6 text-white` with `ChevronRight` / arrow SVG. Use padding-right on track viewport `pr-[90px] lg:pr-[130px] xl:pr-[170px]` so the rail overlays the gap.
   - Mobile `<lg`: swap to a single wide carousel slide per row (or horizontal snap rail `snap-x`) with `h-[395px]` main image, overlay title/city, and a 5-up synced thumbnail strip `h-[70px] gap-[3px]` below (optional P1; simplest robust: 1 main slide per project + thumbnail buttons to jump images using state per row, honoring D'LIFE `.slideSec`).
   - Row visibility/load-more: initial 4 desktop / 3 mobile, +2 / +1 per click; hide button when exhausted; needs ≥5 seeded projects to demonstrate.
4. Keep filter pills (Style / City / Size) above rows, restyled to D'LIFE square pills: `h-9 rounded-[3px] border px-4 text-[13px] font-medium`, active `border-[#814882] bg-[#814882] text-white`, idle `border-[#e2e2e2] bg-white text-[#4c4c4c] hover:border-[#814882]/40 hover:bg-[#f5eaf5] hover:text-[#814882]`. Keep count line and empty state. When filters are active, apply Load More to filtered results.
5. `ProjectCard` remains for related projects on `/projects/[slug]` (restyle lightly: 4/3 image already; square badges; hover image scale 1.06).

### P0-3 - Rebuild `/videos` as D'LIFE video wall + CTA row
**Files:** `src/app/(frontend)/videos/page.tsx`, `src/components/videos/VideoGallery.tsx` (split wall + lightbox).

1. Section wrapper paddings: `pt-[25px] pb-[50px] sm:pt-[35px] sm:pb-[75px] lg:pt-[55px] lg:pb-[90px] 2xl:pt-[75px] 2xl:pb-[115px]`.
2. Add `linez` heading "VIDEO GALLERY" centered (34/38 w400) with `mb-[35px] sm:mb-[42px] lg:mb-[52px] xl:mb-[60px]`. (Keep `PageHero` above with Gracewood's descriptive hero title.)
3. Replace landscape card grid with **flat 16:9 wall**:
   - Wrapper `flex flex-wrap -m-[6px] xl:-m-2`.
   - Each item: `w-full p-[6px] sm:w-1/2 md:w-1/3 xl:p-2` (matches D'LIFE 1 col <468 - if keeping 468 breakpoint use `min-[468px]:w-1/2`; Tailwind v4 supports `min-[468px]:`).
   - Tile button: `relative block aspect-video w-full overflow-hidden bg-[#2b172c]` with poster `<img>`/`SmartImage` `object-cover transition-transform duration-[600ms] group-hover:scale-[1.06]` (D'LIFE has no hover scale; a subtle 1.04–1.06 is recommended for affordance), optional small centered play circle on hover only, and `aria-label={title}`; no card shadow, no title/description below (title lives in `alt`/lightbox), no duration badge or keep tiny optional duration at bottom-right (D'LIFE has none - remove for parity).
   - Keep existing category filter pills above grid only if `cats.length > 1` (restyle square 3px).
   - Clicking a tile opens the existing lightbox (keep current VideoGallery lightbox markup/behavior, extracted as `VideoLightbox` or kept in same component); support `youtube` (iframe embed), `mp4`, and `instagram` links. Lightbox already has title/description/links - keep.
4. **`.btnGrp` CTA row** below wall:
   - `flex flex-wrap justify-center pt-[35px] sm:pt-[95px] -mx-[9px] -my-[7px]`; children `p-[7px_9px] w-full lg:w-auto`.
   - Outlined YouTube button: `inline-flex h-[38px] min-[468px]:h-[45px] items-center justify-center rounded-[5px] min-[468px]:rounded-[8px] border border-[#4c4c4c] bg-transparent px-[15px] min-[468px]:px-2.5 lg:px-5 text-[12px] min-[468px]:text-[13px] font-medium text-black btn-sweep [--sweep-color:#ffffff] hover:border-[#814882] hover:text-[#814882]`; label "View More Videos on Our YouTube Channel" + YouTube SVG/icon `w-[26px] sm:w-9`; add `site.youtube` or default channel URL from `getSiteSettings()`.
   - Primary button: "Start Planning Your Home Interiors" using `.MainBtn` style `h-[38px] min-[468px]:h-[45px] rounded-[5px] min-[468px]:rounded-[8px] px-[15px] lg:px-5 text-[12px] min-[468px]:text-[13px] font-medium bg-[#814882] text-white btn-sweep [--sweep-color:#996c9a]`; wire to callback modal/`/contact#enquiry` or reuse `CtaBand`'s LeadForm in a dialog.
5. **Keep portrait reels** as a secondary section below the wall (`Reels from the factory floor`): demote its heading to the same `linez` styling (or keep uppercase 26px with rule), keep 6-col xl grid and Instagram follow row; move the bottom follow block into a compact centered row so the page ends with the D'LIFE-style CTA row or reels block + CTA. Recommended order: wall → btnGrp → reels strip → footer.
6. Content dependency: seed/curate 8+ landscape videos (YouTube IDs or MP4 posters) to fill the 3×3 wall; with 1 video the wall collapses to a single 1/3-width tile (acceptable fallback) - flag in seed data.

### P1-1 - Shared D'LIFE utilities & heading component
**Files:** `src/app/(frontend)/globals.css`, `src/components/ui/Section.tsx`, `src/components/layout/PageHero.tsx`.
- Add CSS utilities `.dl-line-heading` (above), `.dl-btn-main` (`height:38px; padding:9px 15px; border-radius:5px; font-size:12px; font-weight:500; background:#814882; color:#fff; border:1px solid #814882; @media≥468 height:45px;padding:9px 10px;border-radius:8px;font-size:13px; @media≥992 padding:9px 20px`), `.dl-load-btn` (responsive 142×39 radius 3 → 144×42 radius 0 → 165×43 → 185×45, bg `#f5eaf5`, color `#814882`, font 15/16/18/20), `.dl-section-pad`.
- `SectionHeading`: add `variant="line"` using `.dl-line-heading` so every page can render D'LIFE style headings consistently; keep current default for other pages.
- `PageHero`: add optional props `underlineTitle?: boolean` (applies `border-b-2 border-white pb-0.5` to first line) and `minimal?: boolean` (hides breadcrumbs/eyebrow/description, matches D'LIFE inner banner construction); set mobile min-height to `min-h-[600px]` (current) or `min-h-[679px]` with `object-[center_40%]` when a portrait banner crop is available; ensure `PageHero` accepts a per-page banner image (already accepts `image`).

### P1-2 - Project detail page: adopt D'LIFE-grade media components
**Files:** `src/app/(frontend)/projects/[slug]/page.tsx`, `src/components/projects/BeforeAfter.tsx`, new `src/components/gallery/Lightbox.tsx` (shared with `GalleryGrid.tsx`) and/or `src/components/projects/ProjectGallery.tsx`.

1. **Extract shared `Lightbox`** from `GalleryGrid.tsx` (props: `images: {src, alt, caption?, meta?}[]`, `index`, `onClose`, `onIndexChange`, `loop = false`). Use in both `GalleryGrid` and new `ProjectGallery`. Style per D'LIFE/Fancybox + current accessibility:
   - Backdrop `bg-[#1e1e1e]/90 backdrop-blur-sm` (or keep deep purple `bg-evergreen-deep/95` as brand variant), z-70, `role="dialog" aria-modal`.
   - Close button fixed top-right 44px; counter top-left `1 / N`; prev/next 48px chevrons shown on hover/focus desktop and always on touch; `loop={false}` with disabled ends; Esc/←/→ keyboard; body scroll lock; focus trap/restore; optional swipe on touch.
2. **BeforeAfter rewrite** (`BeforeAfter.tsx`):
   - Move dragging onto the image: `onPointerDown`, `onPointerMove` with pointer capture; compute `pos` from `clientX` relative to container rect; keyboard support (`tabIndex={0}`, `role="slider"`, `aria-valuenow`, ArrowLeft/Right ±5, Home/End).
   - Remove separate footer range bar; make handle `↔` 44px white circle with shadow; labels top-left/top-right pills: Before `bg-black/70 text-white`, After `bg-[#fcc524] text-[#2b172c]` (brand accent) or keep current.
   - Aspect: use `aspect-[16/10]` to match the hero image (D'LIFE project imagery is 16:9 488×388/1920×1080); container `rounded-[2px] overflow-hidden` without outer border-card padding (D'LIFE imagery is flush/edge-to-edge).
3. **Room by room → interactive gallery**:
   - Create `ProjectGallery` client component rendering the room-by-room grid (keep ≤2 cols mobile, 2–3 cols desktop) with hover overlay (rgba(0,0,0,.5) + 45px white zoom icon, img scale 1.06 over .6s) and click opening shared `Lightbox` at index; captions shown in lightbox meta line (`room · caption`).
   - If only 1 image, still allow lightbox.
4. **Walkthrough video**: if `project.videoUrl` is set, render a 16:9 media block (YouTube embed iframe via `youtubeId`/`youtubeEmbed`, or `<video controls poster={hero}>` / poster button opening lightbox) in the main column, e.g. after hero image before story or after Room by room. This mirrors D'LIFE's lightbox video behavior and uses an existing CMS field.
5. **Related projects**: restyle as D'LIFE project rows if ≥2 or keep cards; if using cards, drop borders and use D'LIFE proportions/shadow `shadow-[0_3px_25px_rgba(0,0,0,0.1)]`, image aspect 4/3 with scale 1.08 hover. Ensure grid fills when 2 items (`md:grid-cols-2` not 3 with hole).
6. **Hero/facts**: reduce hero min-height to 503px desktop by moving facts strip out of `PageHero` children into a strip below the hero (or keep facts in hero only if a compact single-row bar); D'LIFE banner caption sits 70px above bottom at 992. Keep facts cards but use D'LIFE-like clean layout: optional `.items` style band with `#f8f8f8` stripe, four inline stats (label 11–12px uppercase `#818285`, value 18–20px weight 500) - keeps SEO/utility without inflating hero past 503px.
7. **Sidebar**: matches card aesthetic already; align headings to D'LIFE `font-weight 400` 22–24px; keep sticky `lg:top-[120px]`.

### P1-3 - Hero/banner parity
- Across `/gallery`, `/projects`, `/videos`: use `minimal` PageHero variant: drop breadcrumbs/eyebrow/description from overlay bars (D'LIFE puts none) or keep breadcrumbs visually hidden (`sr-only`) for SEO; title as two lines where copy fits: line 1 strong/underlined (`border-b-2 border-white`), line 2 weight 300. Target 52px/56px w500 at 1200–1440, 46/52 ≥992, 60/75 ≥1441, 29/36 ≥768, 26/32 mobile.
- Optional dedicated mobile banner crop: pass `image` from a portrait media where available (D'LIFE swaps to a separate mobile picture). Keep height ~503px desktop / ~679px mobile.

### P1-4 - CTA strategy decision (CtaBand vs D'LIFE modal/button pattern)
- D'LIFE has **no full-width purple band** on gallery/videos/completed-projects; conversion happens via:
  - Gallery hub tile "View" → videos page;
  - Videos `.btnGrp` purple button → Bootstrap modal with 5 fields;
  - Completed projects heading button → free design consultation;
  - Fixed "Free Estimate" rail → modal.
- Gracewood currently appends `CtaBand` (561px desktop, ~1100px mobile) to every page, which shifts page length vs D'LIFE (e.g. `/gallery` 2922px vs D'LIFE 2798px; `/projects` footer huge because of CtaBand).
- Recommendation: on these content pages, replace `CtaBand` with a shared `LeadModal` triggered from the D'LIFE-style purple `.MainBtn` buttons (videos `Start Planning Your Home Interiors`, completed projects `Get a Free Design Consultation`, gallery tile CTA) and keep `CtaBand` only on service/offer pages where a mid-page form is intentional. If the team prefers keeping `CtaBand`, at minimum match D'LIFE's section paddings/button row above it so the D'LIFE construction is present before the band.

### P2 - Polish & responsive rules
- **Gallery tile grid responsive** per D'LIFE: 1 col `<576`, 2 ≥576, 3 ≥768, 4 ≥1200; tiles `h-[270px]` ≥1200 (currently aspect 6/5 4 cols ≥768). Apply in `GalleryGrid`.
- **Heading sizes** via `.dl-line-heading`: 22/28 w700 → 28/34 → 34/38 w400 ≥992 → 40/45 ≥1441; hidden hairline `<992`.
- **Section gutters/mobile**: container `padding-inline: 20px` mobile (currently 15px via `--page-gutter` clamp min 0.9375rem - consider 20px min to match D'LIFE), 60px ≥768 (ours 30px at 1440 because max-w 1380 + 30px padding ≈ 60px from viewport edge - equivalent at 1440; at 768 ours is 24.6px vs D'LIFE 60px → widen to 60px ≥768).
- **Project detail mobile**: sidebar stacks after main content (matches); check hero facts grid 2 cols mobile (`grid-cols-2 sm:grid-cols-4`) consistent.
- **Videos mobile**: wall items full width <468, 2 cols ≥468, 3 cols ≥768; `.btnGrp` stacked full-width buttons on <992 with centered text.
- **Missing content to reach D'LIFE visual density**: ≥17 gallery images (for 4×4 + Load More), ≥9 landscape videos (for 3×3 wall), ≥5–6 projects (for 4 initial + Load More + carousel rows with multiple slides). Currently 12 photos, 1 landscape + 6 portrait reels, 3 projects. Flag for seed/content update (not a UI code bug).

---

## 7. Acceptance checklist (for implementation phase)

- [ ] `/gallery`: hub heading "ACTUAL PROJECT PHOTOGRAPHS" w/ linez rule; 3 shadow cards (images ~1.037:1, 35/30/42px body padding, 32/38px title with weight-900 second line, justified 16/26 copy, 38px "View" MainBtn, hover image scale 1.08); tiles link to `/videos`, `#interior-gallery`, `/projects`.
- [ ] `/gallery`: "Interior **Gallery**" linez heading; grid 4 cols×270px at 1440, 3px gutters; 16 initial desktop / 6 mobile; Load More +4 / +3 right aligned 165×43 `#f5eaf5`; hover overlay 50% + 45px white zoom icon + scale 1.06; lightbox with Esc/←/→, counter, close, captions.
- [ ] `/projects`: centered linez intro h1 + 16/26 copy + centered 45px purple button; alternating `#f8f8f8` full-bleed rows; left card 320×330 at 1440 with `#b351b5` name (22px) + white 16px/300 city; right 2-up auto-advancing carousel (2000ms, loop, pause hover/reduced-motion), 330px slides, 4px side gaps, 166px right dark rail with white arrow; 4 initial + 2 per Load More desktop (3+1 mobile); mobile full-width slide + 5-up thumbnail strip.
- [ ] `/videos`: linez "VIDEO GALLERY" heading; flat 3×3 16:9 thumbnails (429×241 at 1440, 8px gutters) without card chrome; click → video lightbox (YouTube iframe / MP4) with title/description/links; centered CTA row (`ytBtn` outlined 45px + `MainBtn` purple 45px, both radius 8, sweep hover); reels strip retained below.
- [ ] `/projects/[slug]`: shared Fancybox-style lightbox on Room-by-room images; before/after draggable directly on image + keyboard accessible; optional walkthrough video rendered from `project.videoUrl`; related projects with no empty grid holes; hero ≤503px desktop with facts moved to a compact strip.
- [ ] All pages: no content hidden behind JS (D'LIFE's jQuery regression not replicated); prefers-reduced-motion disables autoplay/sweeps; images lazy-loaded with width/height or aspect wrappers to avoid CLS.
