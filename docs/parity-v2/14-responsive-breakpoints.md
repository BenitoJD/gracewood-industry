# 14 · Responsive & breakpoint visual consistency — D'LIFE Interiors vs Gracewood Industry (v2)

**Snapshot:** 2026-12-19 09:05 IST · **Mode:** analysis only (no source files modified by this audit)
**Audit target:** `http://localhost:3000` (next dev) vs live `https://dlifeinteriors.com`
**Widths:** 360, 390, 430, 576, 768, 992, 1024, 1200, 1280, 1366, 1440, 1600, 1920 px
**Artifacts:** `/tmp/audit2/` — Playwright screenshots (`our-*`, `ref-*`, `full-*`, `defect-*`) and raw metrics (`ours-measure.json` = 468 runs / 36 routes × 13 widths; `dlife-measure.json` = 338 runs / 26 templates × 13 widths; `probe-final.out`, `probe-2.out`, `defect-contact-1200-mosaic.jpg`).

> **Snapshot caveat.** The worktree was edited concurrently while this audit ran. Page/hero/chrome metrics were captured 08:12–08:30 IST. `Footer.tsx`/`FooterAccordion.tsx` changed at 08:36–08:42 and were re-probed at 08:50; `HeaderClient.tsx` changed at 09:00 (desktop utility dropdown) and `globals.css` was touched at 09:01; `CompletionSteps.tsx` got new icons at 08:57 (its responsive classes are unchanged); offers components changed at 09:02. Findings below were re-checked against the current files where they could have been affected. A sibling Markdown artifact temporarily introduced an unresolved Tailwind background candidate at 09:00 and broke dev CSS; the final `full-*` captures at 09:00 that are tiny error frames were discarded. No audit screenshot or metric quoted below comes from those frames. **Do not put literal Tailwind URL utility tokens in Markdown docs** — Tailwind scans `docs/` too.

---

## 0. Executive summary

1. **Gracewood does not run one responsive ladder; it runs four at once.** D'LIFE's ladder is `468 / 576 / 768 / 992 / 1200 / 1441`. Gracewood mixes that custom ladder with Tailwind defaults (`sm` 640, `lg` 1024, `xl` 1280, `2xl` 1536) plus ad-hoc `1029`, `1340`, `1390`, `1600`, `1681`, `1760`. Result: 32–64 px "split-brain" windows where half the page is desktop and half is mobile, plus large reflow jumps at 1024 and 1280.
2. **The PageHero system is the single largest responsive defect.** It uses fixed heights `540 / 620 / 503 px`; D'LIFE's inner banner is an image-ratio banner (`428×745` under 468 → `1920×670` from 468) and therefore **grows continuously** from 576 to 1920. Our default banner is **+419 px** taller than D'LIFE at 576, **+235 px** at 768, **+157 px** at 992, **+146 px** at 1024, **+84 px** at 1200, and **−167 px** at 1920. It affects ~17 templates (gallery, projects, videos, blog, post-parent, FAQ, careers, testimonials, contact, locations, showroom, privacy, sitemap, estimate, search, style-quiz, about).
3. **The home hero is broken between 468 and 1023 px.** `HeroSlider` stays a fixed `h-[728px]` until `lg` (1024). D'LIFE drops to the 2560×1249 ratio at **468**: 281 px @576, 375 px @768, 484 px @992 (ours 728 px: **+447 / +353 / +244 px**). Below 468 it is also fixed instead of scaling: 360 ours 728 vs 672; 430 ours 728 vs 803. At 1024+ the 2.05:1 ratio is exact (499.6 / 585.5 / 624.5 / 666.5 / 702.6 / 780.6 / 936.8).
4. **Heading weight and scale are wrong for every page using `.dl-line-heading` at 576–991 px.** D'LIFE `.HeadingSec h1` stays **700 weight, centered** through 991 (`22/28` → `28/34` @576 → `34/38` @992 regular → `40/45` @1441). Our `.dl-line-heading` switches to **400 weight at 576** (`globals.css:625–636`). Visible on offers, products hub/room/type, gallery, projects, videos, sitemap. D'LIFE at 768 is bold; ours is thin (compare `ref-offers-768.jpg` vs `our-offers-768.jpg`).
5. **Product H1s miss the 576 step and the model misses 1441.** `products`, `products/[room]`, `products/[room]/[type]`, `products/[room]/[type]/[model]` jump `22 → 34 px` at 992 instead of `22 → 28 (576) → 34 (992) → 40 (1441)`; the model page also stays 34 px at 1600/1920. D'LIFE 576/768 = 28 px bold.
6. **Only two banner systems are exact:** `ProductBanner` hub/category (`428/745` → `1920/670` at 468) and `OffersBanner`, plus the `1366/621` subcategory ratio, match D'LIFE's measured heights at all 13 widths. `ProductBanner` captions still miss the 468 (`20/26`) and 768 (`29/36`) typography steps; `PageHero` and `HeroSlider` do not match.
7. **Real horizontal overflow exists on `/contact` at 1200 px** (37 px clipped; `bodySW 1237`), caused by `MosaicGallery` fixed children `796 + 6 + 375 = 1177 px` inside a 1080 px content box. From 1237–1296 px the mosaic overflows its container (up to 97 px) and at 1366/1440 it still exceeds the 1171 px parent by 6 px. Everything else in the 468-run sweep had `document.scrollWidth <= viewport`; the `about@576` `bodySW 579` is only a clipped negative-margin scroller (docSW 576) and not scrollable.
8. **Fixed/mobile chrome collides with content.** At 360–430 the right fixed rail sits **84 px higher** than D'LIFE and is 10 px wider (49 vs 39 px), covering body copy on white-header pages and footer phone numbers. At 1024–1440 the desktop rail is 37 px higher than D'LIFE and its `Free Estimate` button covers the product intro paragraph, third home package card, contact intro copy, project sidebar scope card, estimate summary disclaimer, and footer Quick Links at 1024. D'LIFE's rail is also overlay-based, but our offset/size makes the collisions earlier and more frequent.
9. **Hydration layout shift on mobile:** `GalleryGrid` server-renders **16 tiles** (`useState(true)` desktop default) then collapses to **6** after hydration. Measured at 390×844: 16 tiles / section 6905 px at DOMContentLoaded and through +600 ms, then 6 tiles / section 4220 px at hydration (~2.1 s in dev) — a **2685 px** collapse. `TestimonialCarousel` similarly defaults to 6-up on first render.
10. **Tap targets:** 10×10 px carousel dots, 18 px-high `Read more..`, 26 px social circles, 30×30 rail icons and 13px/18px-high footer links. After desktop footer expansion every page has 32–35 visible controls under 24 px high. D'LIFE's reference has the same small dots/links, so this is an accessibility-hardening delta rather than pure parity.

### Priority counts

| Severity | Count | Headline |
|---|---:|---|
| **P0** | 5 | PageHero fixed-height system; home hero 468–1023; heading weight/scale ladder; Header breakpoint & `--header-h`; container 1640 cap at 1920 |
| **P1** | 11 | contact 1200 overflow; logo/nav 1200–1279; rail geometry/icons/collisions; gallery 1200–1279 columns; blog 1024–1199 cramped tiles & 992 switch; projects 769/992/1441/1551 ladder; PageHero/ProductBanner caption type; fixed-rail mobile overlap; footer address break-all; hydration CLS; referrals/bottom-nav collision |
| **P2** | 8 | Home micro-ladders (video/steps/testimonials/blogs); BreadcrumbBar; gallery/page spacing; FAQ/offers/shared `sm:` 640; tap targets; sticky sidebar height; `xl`→1200 sidebar polish; stale-utility cleanup |

---

## 1. Method, evidence & reference caveats

- **Playwright sweep (ours):** 36 routes × 13 widths = **468** pages in Chromium (Playwright 1.63), `domcontentloaded`, 180 ms settle, instant scroll to bottom for lazy/reveal, back to top, collect metrics. Logged `pageerror`s: **0**; broken images: **0**.
- **Playwright sweep (D'LIFE):** 26 templates × 13 widths = **338** pages, `load`, 450 ms settle, inject `[data-aos]` visible style; all responses HTTP 200, `docOverflow` 0 at every width.
- **Additional probes:** 360–1920 header/footer/rail geometry; scroll states; drawer/utility menu; contact mosaic; gallery hydration timing; sticky pages at 1440.
- **Artifacts (all under `/tmp/audit2/`):**
  - `ours-measure.json`, `dlife-measure.json` (per-page, per-width raw metrics)
  - `ref-*.jpg` (54 D'LIFE viewport references: home 360–1920, offers/products/gallery/contact/about 390–1440, model 390–1024)
  - `our-{template}-{width}.jpg` (322 screenshots; all 13 widths for home, 9 widths for 31 other templates; 6 timeouts were retried: contact 360/390/576, referrals 1200/1440/1920)
  - `full-home-390/576/768/1440.jpg`, `full-gallery-1200/1440.jpg`, `full-contact-390/576/1440.jpg`, `full-offers-390/768.jpg`, `full-about-390/1440.jpg`
  - `defect-*` (contact-mosaic-1200, footer-closed-360/390/576/1024, footer-768, scrollhome-1440, sticky-blog/post/project/estimate-1440, menu-390)

### D'LIFE's own responsive caveats (do not copy the breakage)

- D'LIFE writes several breakpoints as inclusive `max-width: 992px` / `max-width: 576px` / `max-width: 468px` while also using `min-width: 992px`. At **exactly 992 px** both sets apply and later mobile rules win. Measured at 992: header collapses to a **52 px** compact strip with no ticker/hamburger (`ref-home-992.jpg`), products hub mosaic disappears below the intro (`ref-products-992.jpg`), product-room page height balloons to 12,190 px, blog index drops its desktop grid. **The intended ladder is still 468/576/768/992/1200/1441**; implement it with clean `min-width` steps and use `max-width: 991px` (not 992) for "below" rules.
- At **1024–1280 px** D'LIFE's long city ticker wraps to two lines and pushes the header to **118–125 px** (measured 118 @1024, 125 @1200/1280; back to 101 @1366, 102 @1600, 109 @1920). Our truncated single-line ticker/101 px header is an intentional improvement — keep it.
- D'LIFE's `Owl Carousel` sections (`PackageOff` packages at some widths, `customerSec`, process carousel, blogs slider) are not initialised in headless Nitro, so **D'LIFE total page heights for carousel sections are unreliable**; use its CSS rules and 1024+ rendered grids (which are present for gallery/blog/products/testimonials/FAQ) plus reference screenshots. Structural/CSS facts below are from the bundled stylesheet and measured static boxes.
- D'LIFE `#InnerBanner` uses `<picture>` with source media `(min-width: 468px)`; the ratio switch happens at **468**, not 576. `576` is the caption/typography step. This was confirmed live at 468/500/575 (gallery 163.3/174.5/200.6 px).

---

## 2. D'LIFE responsive ladder decoded (targets)

### 2.1 Banner ratios & measured heights

| Template | <468 mobile ratio | ≥468 desktop ratio | 360 | 390 | 430 | 576 | 768 | 992* | 1024 | 1200 | 1440 | 1920 |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Home `#MainSlider` | 750×1400 | 2560×1249 | 672.0 | 728.0 | 802.7 | 281.0 | 374.7 | 484.0 | 499.6 | 585.5 | 702.6 | 936.8 |
| Default inner (gallery, projects, blog, FAQ, testimonials, privacy, sitemap, design-build, offers, products hub/room) | 428×745 | 1920×670 | 626.6 | 678.8 | 748.5 | 201.0 | 268.0 | 346.2 | 357.3 | 418.8 | 502.5 | 670.0 |
| Videos | 1006×1400 | 1920×670 | 501.0 | 542.7 | 598.4 | 201.0 | 268.0 | 346.2 | 357.3 | 418.8 | 502.5 | 670.0 |
| Contact | 428×745 | 960×351 | 626.6 | 678.8 | 748.5 | 210.9 | 281.2 | 363.2 | 374.9 | 439.4 | 527.3 | 703.0 |
| About | 428×746 | 1280×477 | 626.0 | 678.2 | 747.7 | 214.8 | 286.4 | 369.9 | 381.8 | 447.5 | 537.0 | 716.0 |
| Location / city | 750×1400 | 1920×670 | 672.0 | 728.0 | 802.7 | 201.0 | 268.0 | 346.2 | 357.3 | 418.8 | 502.5 | 670.0 |
| Product subcategory (`L-shape kitchen`, etc.) | 1366×621 at **all** widths | — | 163.7 | 177.3 | 195.5 | 261.8 | 349.1 | 451.0 | 465.5 | 545.5 | 654.6 | 872.8 |
| Careers / Jobs | 1920×800 at **all** widths | — | 150.0 | 162.5 | 179.2 | 240.0 | 320.0 | 413.3 | 426.7 | 500.0 | 600.0 | 800.0 |
| Product model / post / testimonial detail / thank-you | **no banner** | — | — | — | — | — | — | — | — | — | — | — |
| Referrals / platinum landing | full viewport (`svh`) | — | — | — | — | — | — | — | — | — | — | — |

\* D'LIFE's exact-992 glitch aside; clean 992 height follows the same ratio (346.2 default, 484 home, 413.3 jobs).

### 2.2 Caption / heading typography ladder

| Element | Base | 468 | 576 | 768 | 992 | 1200 | 1441 |
|---|---|---|---|---|---|---|---|
| Banner caption (hero, inner, product) | 26/32 (home caption 29/36) | **20/26** | 20/26 | **29/36** | **46/52** | **52/56** | 60/75 |
| `.HeadingSec h1` / section H1 | 22/28 **700** | — | 28/34 **700** | 28/34 **700** | 34/38 **400** | 34/38 400 | 40/45 400 |
| Body paragraph | 15/22 | — | 16/26 justified | 16/26 | 16/26 | 16/26 | 17/26 |
| Home customer heading | 22 | 25 | 28 | 32 | **36** | **40** | 40 |
| Home process heading | 22 | 28 | 30 | 30 | 30 | 40 | 40 |

**Critical:** D'LIFE caption type **shrinks at 468** (26→20), stays 20 at 576, then 29 at 768. Our PageHero and HeroSlider keep 26/34 through those ranges; ProductBanner keeps 26 until 992. See §3.3.

### 2.3 Container & chrome

- `.container`: `width:100%; max-width:none; padding-inline:20px` (`60px` ≥768, `100px` ≥1441). Content width: 320 @360, 350 @390, 390 @430, 536 @576, 648 @768, 872 @992, 904 @1024, 1080 @1200, 1320 @1440, 1400 @1600, **1720 @1920**.
- Header: 84 px tall, white 152×84 logo block <576; 95 px tall, white 175×95 ≥576; desktop ≥992 (clean): purple 130×101 logo at 992–1199, **160 px wide at 1200**, **200 px at 1441**; nav font 13 @992 / 15 @1200 / 17 @1340 / 18 @1441 / 19 @1681 / 20 @1760; container padding-left 22/32/42/40/70.
- Footer (verified live structure): exclusive accordion <576; static headings/expanded panels ≥576; ≥576 showrooms full row + Useful/Quick 50/50; ≥768 showrooms 9 cols + Quick 3, Useful full row below; ≥992 **6 / 3 / 3**; paddings at 992/1200/1441. *Gracewood's current Footer now implements this exact ladder.*
- Rails: 3 icons + vertical Free Estimate tab at 468–991 (Call Back hidden ≥992); phone mode <468 has Call Back + WhatsApp only + vertical tab; desktop ≥992 (clean) vertical glass WhatsApp + Send Mail + separate horizontal Free Estimate button 165×46.
- Home-only ladders:
  - Packages: 1 col full-width <769; 2 cols 769–991; 3 cols ≥992.
  - What-We-Do mosaic: 70/30 split **only ≥1200**; below 1200 both blocks are full-width stacked. Left tiles 195/320/380 @base/768/1681; right dining 195/275/**646**/766 @base/768/**1200**/1681. Tile titles 28/32@390/46@468/52@576/64@768/**80@992**/97@1700.
  - Video band: 285 → 350 @575 → 450 @768 → **550 @992** → **650 @1200** → 750 @1390.
  - Customer circles: 132 → 145 @768 → 174 @992. Headline 22/25/28/32/36/40 at base/468/575/768/992/1200.
  - Blog headline: 24/28/32/36/40 at base/468/575/992/1200; blog listing card grids: 2 cols at 992–1199, 3 cols ≥1200; interior blog rows 2 cols ≥1200.
  - Blogs home row: 5 cards at 1200+ (reference 1440); heading 40 at 1200.
  - Gallery: hub cards 2 cols at 768–1199 → **3 cols ≥1200**; interior gallery thumbs 1/2@576/3@768/**4@1200**; play buttons 56/72@576/82@992/100@1441; hub title 24/26@576/29@992/32@1200/35@1441.
  - Projects rows: split layout from **769** (image 250 px), image 290×305 @992, 320×330 @1200, 350×360 @1441, 390×390 @1551.

---

## 3. Measured parity today

### 3.1 Banner height matrix (ours vs D'LIFE, px)

| Template | 360 | 390 | 430 | 576 | 768 | 992 | 1024 | 1200 | 1440 | 1920 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **Home — D'LIFE** | 672 | 728 | 803 | 281 | 375 | 484 | 500 | 586 | 703 | 937 |
| **Home — ours** | 728 | 728 | 728 | **728** | **728** | **728** | 500 | 586 | 703 | 937 |
| Δ | +56 | 0 | −75 | **+447** | **+353** | **+244** | 0 | 0 | 0 | 0 |
| **Default inner — D'LIFE** | 627 | 679 | 749 | 201 | 268 | 346 | 357 | 419 | 503 | 670 |
| **PageHero default — ours** | **540** | **540** | **540** | **620** | **503** | **503** | **503** | **503** | 503 | **503** |
| Δ | −87 | −139 | −209 | **+419** | **+235** | **+157** | **+146** | **+84** | 0 | **−167** |
| **Blog / FAQ — ours** (override) | 679 | 679 | 679 | 620 | 503 | 503 | 503 | 503 | 503 | 503 |
| **Videos — ours** | 540 | 540 | 540 | 620 | 503 | 503 | 503 | 503 | 503 | 503 |
| Δ vs D'LIFE video | +39 | −3 | −58 | +419 | +235 | +157 | +146 | +84 | 0 | −167 |
| **Contact — ours vs D'LIFE** | 540/627 | 540/679 | 540/749 | 620/211 | 503/281 | 503/363 | 503/375 | 503/439 | 503/527 | 503/703 |
| **About — ours vs D'LIFE** | 540/626 | 540/678 | 540/748 | 620/215 | 503/286 | 503/370 | 503/382 | 503/448 | 503/537 | 503/716 |
| **Location-city — ours vs D'LIFE** | 540/672 | 540/728 | 540/803 | 620/201 | 503/268 | 503/346 | 503/357 | 503/419 | 503/503 | 503/670 |
| **Careers plain — ours** | 163 | 163 | 163 | 163 | **600** | 600 | 600 | 600 | 600 | 600 |
| Careers — D'LIFE | 150 | 163 | 179 | 240 | 320 | 413 | 427 | 500 | 600 | 800 |
| Δ | +13 | 0 | −16 | **−77** | **+280** | **+187** | **+173** | **+100** | 0 | **−200** |
| **Offers / Products hub / Room — ours** | 627 | 679 | 749 | 201 | 268 | 346 | 357 | 419 | 503 | 670 |
| Δ vs D'LIFE | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| **Product-type subcategory — ours** | 164 | 177 | 196 | 262 | 349 | 451 | 466 | 546 | 655 | 873 |
| Δ vs D'LIFE | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

Take-aways: **ProductBanner (hub/category/subcategory) and OffersBanner are exact at every width.** All PageHero variants and the plain careers variant are wrong at 7–8 of 10 sampled widths. The banner jumps the wrong way at 468→768 (620 at 576, 503 at 768 while D'LIFE grows 201→268→346).

### 3.2 Container, chrome & 1920 regression

| Width | D'LIFE content x..right (width) | Ours content (real, from `.container-page` + gutter) | Status |
|---|---|---|---:|
| 360 | 20..340 (320) | 20..340 (320) | ✓ |
| 390 | 20..370 (350) | 20..370 (350) | ✓ |
| 576 | 20..556 (536) | 20..556 (536) | ✓ |
| 768 | 60..708 (648) | 60..708 (648) | ✓ |
| 1024 | 60..964 (904) | 60..964 (904) | ✓ |
| 1440 | 60..1380 (1320) | 60..1380 (1320) | ✓ |
| 1600 | 100..1500 (1400) | 100..1500 (1400) | ✓ |
| **1920** | **100..1820 (1720)** | **240..1680 (1440)** | **−280 px each side** |

Our `.container-page` adds `max-width:1440px` (≥768) and `max-width:1640px` (≥1441) at `globals.css:199–215`; D'LIFE `.container` has **no max-width**, only gutters. At 1920 our footer children span x240–1680 (measured `contentX=140, contentW=1640`, children `showrooms x240 w720; useful x960 w360; quick x1320 w360`) while D'LIFE spans x100–1820 (`showrooms x100 w860; useful x960 w430; quick x1390 w430`). Evidence: `our-offers-1920.jpg`, `our-sitemap-1920.jpg`, `our-gallery-1920.jpg` vs `ref-home-1920.jpg`.

Header measurements:

| Width | Ours header | Ours logo cell / state | D'LIFE clean target | Delta |
|---|---|---|---|---|
| 360 | **84** actual, `--header-h:68` | 152×84 white, mobile strip | 84, 152×84 | `--header-h` 16 px short on 5 non-hero pages |
| 390/430 | 84, var 84 | 152×84 white | 84 | ✓ |
| 576 | 95, var 95 | 175×95 white, hamburger 60×95 | 95 | ✓ |
| 768 | 95 | 175×95 white | 95 | ✓ |
| **992** | **95 mobile** (purple strip + hamburger, no primary nav) | 175×95 white | **101 desktop** (130×101 purple, 13px nav); exact-992 ref glitch is 52 px | **32 px late** |
| 1024–1199 | 101 desktop; nav 12 px | 130×101 purple | 101, 130×101, nav 13 px | nav 1 px small; mostly ✓ |
| **1200–1279** | 101; logo **130×101** | purple; nav 15 | 101; logo **160×101** | **logo 30 px narrow until 1280** |
| 1280–1440 | 101, logo 160×101, nav 17 @1340 | ✓ sizing; ref header 125 @1280 due ticker wrap (do not copy) | 101 clean | ✓ clean intent |
| 1441–1600 | 101, logo 200×101 | ✓ | 102 (200×102) | −1 |
| 1920 | 101, 200×101 | ✓ | 109 (200×109, 20 px nav) | −8 minor |

Our `--header-h` is **68 px below 380 px** (`globals.css:51`) while the logo cell is already 84 px; on white-header pages (`/offers/[slug]`, `/products/.../[model]`, `/blog/[slug]`, `/testimonials/[slug]`, `/thank-you`) `main` starts at y=68 under an 84 px header at 360 px — top **16 px** of the first block is painted behind the white header (measured `mainPT 68, headerH 84, firstSecY 68`; visible top crop on `product-model-360.jpg`). `--header-h` reaches 101 only at `@media 1024`, matching the late header switch.

### 3.3 Typography & H1 matrix (ours vs D'LIFE)

H1 sizes in px by width (D'LIFE target in parentheses):

| Template group | 360 | 390 | 430 | 576 | 768 | 992 | 1024 | 1200 | 1440 | 1600 | 1920 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| PageHero title ours | 26 | 26 | 26 | **26** | 29 | 46 | 46 | 52 | 52 | 60 | 60 |
| D'LIFE caption target | 26 (home 29) | 26 | 26 | **20** | 29 | 46 | 46 | 52 | 52 | 60 | 60 |
| HeroSlider home ours | 34 | 34 | 34 | 34 | **44** | **44** | 52 | 52 | **60** | 60 | 60 |
| D'LIFE home caption | 29 | 29 | 29 | **20** | **29** | **46** | 46 | 52 | **52** | 60 | 60 |
| ProductBanner ours | 26 | 26 | 26 | **26** | **26** | 46 | 46 | 52 | 52 | 60 | 60 |
| Products hub / room / type H1 ours | 22 | 22 | 22 | **22** | **22** | 34 | 34 | 34 | 34 | 40 (room/hub) | 40 |
| D'LIFE product H1 | 22 | 22 | 22 | **28** | **28** | 34 | 34 | 34 | 34 | 40 | 40 |
| Product-model H1 ours | 22 | 22 | 22 | **22** | **22** | 34 | 34 | 34 | 34 | **34** | **34** |
| D'LIFE model H1 | 22 | 22 | 22 | **28** | **28** | 34 | 34 | 34 | 34 | **40** | **40** |
| Offers H1 ours (`.dl-line-heading`) | 22/700 | 22/700 | 22/700 | **28/400** | **28/400** | **34/400** | 34/400 | 34/400 | 34/400 | 40/400 | 40/400 |
| D'LIFE `.HeadingSec h1` | 22/700 | 22/700 | 22/700 | **28/700** | **28/700** | 34/700† | 34/400 | 34/400 | 34/400 | 40/400 | 40/400 |

† D'LIFE exact-992 `max-width:992` rule forces 700; clean intent is 400 from 992+ (or adjust to 993 if pixel-matching ref at 992 is required). **All `.dl-line-heading` pages** (offers, gallery, projects, videos, sitemap) show 400 weight at 576/768/992 currently (`our-offers-768.jpg`, `our-gallery-768.jpg`); only hand-written H1s such as About and Products stay bold at 576–768, producing **cross-page weight inconsistency at the same width**.

Category-specific typography gaps:

- **ProductBanner caption** (`ProductBanner.tsx:71`): missing `min-[468px]:text-[20px] min-[468px]:leading-[26px]` and `min-[768px]:text-[29px] min-[768px]:leading-[36px]` before the 992/1200/1441 steps. Observed 26 px at 576 (target 20) and 26 at 768 (target 29). Strong/light underline line-height follows.
- **PageHero title** (`PageHero.tsx:126`): missing `min-[468px]:text-[20px] min-[468px]:leading-[26px]`. Observed 26 px at 576 vs 20.
- **HeroSlider H1** (`HeroSlider.tsx:85`): `34 → sm(640) 44 → lg(1024) 52 → xl(1280) 60`. Wrong at <468 (+5), 468–639 (+14), 640–767 (+24), 768–1023 (+15), 1024–1199 (+6), 1280–1440 (+8). Only 1200–1279 (52) and 1441+ (60) match.
- **Home package overlay** (`page.tsx:315–319`): uses `min-[576]` then `lg` (1024) for 30 px, `xl` (1280) for 35 px. D'LIFE `.PackgBox .TitleBox .Main`: 23 → 26 @576 → **30 @992** → **35 @1200**. Price old-rate uses 1024/1280 where D'LIFE uses 992/1200 (`page.tsx:327–340`; D'LIFE AP rice 17→20@576→23@992→26@1200 with a 22 px override 1200–1441; CPrice 21→24@576→27@992→25@1200→31@1441).
- **Blog/FAQ H1 overrides** (`blog/page.tsx:53`, `faq/page.tsx:40`): `h-[679px] md:h-[503px]` only actually applies below 468 because PageHero's `min-[468px]:h-[620px]` is emitted later in the stylesheet and overrides the custom class at 468–767. This is why these two pages are 679 at 360/390/430 and 620 at 576, while every other PageHero page is 540/620.

### 3.4 Breakpoint split-brain & measured reflow jumps (ours)

| Route | Ours measured total height / reflow | Cause | D'LIFE clean target |
|---|---|---|---|
| `/` | 992→1024: **8844 → 7882 (−962)**; home hero 728→500; offers section 923→565; mosaic 1187→906 | hero `lg`; packages `lg`; mosaic `lg`; video `min-[1024]`; sections `lg` | hero 468; packages 992; mosaic 1200; video 992/1200; factory 992/1200; blogs 992/1200 |
| `/offers` | 992 desktop 3-card grid under 95 px mobile header (`our-offers-992.jpg`); 1024 header flips; 1200→1280 −269 | header `lg`; body min-[992]; FAQ/Buy Direct grids `lg`; badges `sm` 640 | header 992; body 992; typography 1200; badges 576 |
| `/gallery` | 1200→1280: **5246 → 3835 (−1411)**; at 1200 hub is 2-up, interior 3-up; D'LIFE at 1200 is 3-up/4-up | hub `xl:grid-cols-3` (1280); interior `xl:w-1/4` (1280); hub spacing 2xl 1536; card typography `lg/xl` | hub 3-up 1200, interior 4-up 1200, typography 992/1200/1441 |
| `/blog` | 992→1024: **3125 → 3528 (+403)** and layout flips; at 1024–1199 pinned tiles are **3-up in ~500 px** (`our-blog-1024.jpg`: titles + dates + "Read more" overlap/crowd in 160 px cards); D'LIFE uses **2-up** until 1200 | two-column arbitrary grid at `lg`, `hidden lg:sticky`, `hidden lg:block`; BlogList fixed 3 cols | desktop/sidebar from 992; tiles 2 cols 992–1199 → 3 cols 1200+ |
| `/projects` | 992→1024: **4349 → 3072 (−1277)** because list switches from mobile stacked to desktop split at 1024; D'LIFE splits at 769 and grows images at 992/1200/1441/1551 | `ProjectShowcase` all `lg`/`xl` | 769 split; sizes 992/1200/1441/1551 |
| `/contact` | 1200: **bodySW 1237 (37 px clipped)**; sections change at 1024 `lg`; 1024 total 4608 → 1200 4907 (+299) | `MosaicGallery` fixed 796/375 px; section grids `lg` | fluid 796fr/375fr columns; grids 992 |
| `/locations/nagercoil` | 992→1024: **8372 → 9150 (+778)**; body `lg`; mosaic/FAQ/rows flip at 1024 (`our-location-city-992.jpg` vs `1024.jpg`) | 16 `lg:` in page + 37 in `ExperienceCentreCards` + 33 in `VideoReviews` + 20 in `EditorialRows` | all 992 |
| `/showrooms/nagercoil` | 992→1024 −156; 63 `lg:` utilities; card rows `sm:` 640 | `lg`/`sm` in page | 992 / 576 |
| `/careers` | 768: banner **163 → 600 (+437)**; 992→1024 +330 | `PageHero variant="plain"` fixed heights; career detail `lg` sticky | banner 12/5 fluid; detail 992 |
| `/estimate` | 992→1024: **4147 → 3479 (−668)** | `Estimator` grid `lg:grid-cols` + `lg:sticky`; page grids `lg` | 992 |
| `/offers/[slug]` | body reflows at 1024; `sm:` gallery 640 | `lg`/`sm` grids; `global lg` CtaBand | 992 / 576 |
| `/testimonials` | 1440→1600 +261; 992→1024 +266 | PageHero/card breakpoints; `sm:` 640 row | 992 / 576 |
| `/products/[room]/[type]/[model]` | 992→1024 +284 | header/rail latency plus 360 white-header overlap; model body already min-[992] | header 992 |

At **992 px** specifically: product hub/room/type, offers package list, offers price/feature strips, product/service/factory/about/design sections use `min-[992px]` (desktop states), while **Header (95 px mobile strip), FixedRail (mobile), blog, gallery hub/interior controls, projects, contact, locations and all `lg:` grids are still mobile/old**. This produces the mixed screens in `our-offers-992.jpg`, `our-gallery-992.jpg`, `our-products-992.jpg`, `our-location-city-992.jpg`.

### 3.5 Current footer verification (post-edit)

At 08:50 IST the current Footer ladder matches D'LIFE structurally:

| Width | Current measured columns | D'LIFE | Status |
|---|---|---|---|
| 390 | showrooms 350 (2 inner cols) open; Useful/Quick collapsed 350×56 | same | ✓ structure; content clipped by rail (see §4) |
| 576 | showrooms 536 full row; Useful 268 + Quick 268 | same | ✓ |
| 768 | showrooms 486 (9 cols) + Quick 162 (3 cols); Useful 648 full row below | same | ✓ |
| 992 | 436 / 218 / 218 (6/3/3) | same proportions | ✓ |
| 1440 | 660 / 330 / 330 | same | ✓ |
| 1920 | 720 / 360 / 360 at x240, 960, 1320 (content 1440) | 860 / 430 / 430 at x100, 960, 1390 (content 1720) | **✗ container cap only** |

Remaining footer issues are address fragmentation (`break-all` + fixed phone width at 576–1199) and rail overlay on the right column at 390/1024 — see P1/P2.

---

## 4. Template-by-template audit

Legend: ✅ aligned · ⚠ parity/consistency defect · ❌ major breakdown.

| # | Template (ours → D'LIFE) | Banner | Key responsive findings |
|---|---|---|---|
| 1 | Home `/` → `/` | ❌ | Hero fixed 728 <1024 (+447@576, +353@768, +244@992; −75@430); H1 ladder wrong; mosaic 70/30 at 1024 (should 1200); packages 3-up at 1024 (should 992); video band 550/650 delayed to 1024/1280; process steps 5-up at 1024 vs 992 and 100/15 circles at 1024–1199 vs 150/19 CSS; customer heading 32→40 at 1024 vs 36@992/40@1200, circles 174 at 1024 vs 992; blog cards 5-up + heading at 1280 vs 1200; editorial mobile order missing <468; hydration CLS in testimonials; rail overlaps 3rd home package at 1440 when scrolled |
| 2 | Offers `/offers` → `/offers/` | ✅ | Banner exact. `.dl-line-heading` thin at 576–991 (D'LIFE bold); at 992 3 desktop cards under mobile header (`our-offers-992.jpg`); FAQ/Buy Direct grids `lg` (1024) instead of 992; badge grid `sm:` 640; price/typography ladders mostly 992/1200 ✓; rail overlaps 3rd card at 1024/1440 (`our-offers-1024.jpg`) |
| 3 | Offer detail `/offers/signature` | n/a | No banner (D'LIFE uses anchor sections on `/offers/`). At 360 non-hero main starts at 68 under 84 header (16 px crop); internal grids `lg:`/`sm:`; H1 23 → 26@576 → 30@992 → 35@1200 (matches D'LIFE showcase plate 30@992/35@1200); no sticky; rail can overlap intro/CTA at 1024–1440 |
| 4 | Products hub `/products` → `/custom-made/` | ✅ | ProductBanner exact heights; caption 26 instead of 20@468–767 / 29@768–991; H1 22 at 576/768 vs 28, thin 400 until 992; hub intro heading/reveal min-[992] good; mosaic desktop at 992; rail overlaps intro copy at 1024/1440 (`our-products-1024.jpg`, `our-products-1440.jpg`) |
| 5 | Product room `/products/kitchen` → `/custom-made/products/kitchen/` | ✅ | Banner exact (626.6…670); caption typography wrong; H1 missing 28@576; BreadcrumbBar hidden until 640 (`sm:`) instead of 576, and 16 px starts at 1024 (`lg`) vs 992; product type rows use min-[992] ✓; at 992 header/rail still mobile while content is desktop |
| 6 | Product type `/products/kitchen/l-shape-kitchen` | ✅ | 1366/621 ratio exact at all 13 widths (163.7→872.8); H1 22 at 576/768 vs 28, 34@992 ✓, 40@1441 ✓; caption typography wrong; TypeShowcase switches at 992 ✓; rail overlaps right-hand content at 1024–1440 |
| 7 | Product model `/products/kitchen/l-shape-kitchen/ivory-arch` | n/a | White-header/no-banner template. `--header-h` 68 at 360 → top 16 px hidden under header on SSR white pages; H1 22 at 576/768 vs 28 and stays 34 at 1600/1920 vs 40; image height ladder 200/320@576/420@768/510@992/590@1200/680@1441/745@1551 (matches model reference ladder); mobile rail (311–360 px) covers right end of description lines at 360–390 (`our-product-model-360.jpg`) |
| 8 | Gallery `/gallery` → `/gallery/` | ❌ | PageHero 503 at 768–1920 (target 268→502→670); at 576 620 vs 201; H1 thin at 576–991; hub **2-up at 1200** instead of 3 (`full-gallery-1200.jpg`); interior **3-up at 1200** instead of 4; hub 3 / interior 4 appear only 1280 (`xl`); `sm/lg/2xl` spacing; play button 72@640/82@1024/100@1536 vs 72@576/82@992/100@1441; hydration 16→6 tile CLS at 390 (2685 px) |
| 9 | Projects `/projects` → `/completed-projects/` | ❌ | Banner + H1 weight bugs; listing rows switch at 1024 (`ProjectShowcase` `lg`/`xl`) instead of 769/992/1200/1441/1551; page 992→1024 −1277 height; no 1441/1551 image sizes (`project-detail` aside `lg` 1024; project page top padding `lg` 1024) |
| 10 | Project detail `/projects/chettikulam-courtyard-home` | ❌ | Default PageHero wrong heights (540/620/503); title 26 at 576 vs 20; grid `lg:grid-cols-[1fr_320px]` + sticky aside at 1024 vs 992; rail overlaps Scope of work card at 1440 (`defect-sticky-project-1440.jpg`); related cards `lg:grid-cols-3` |
| 11 | Videos `/videos` → `/home-interior-videos/` | ❌ | Videos mobile banner should be 501/543/598 (1006×1400) but ours 540 fixed; ≥468 desktop 201…670 vs ours 620/503 fixed. Landscape wall 1/2@468/3@768 matches D'LIFE; CTA row stacks until 1024 vs D'LIFE full-width until 992; portrait reels grid switches `sm` 640 / `lg` 1024 / `xl` 1280; H1 thin 576–991 |
| 12 | Blog `/blog/` → `/blog/` | ❌ | Banner ours 679/679/679/620/503 vs D'LIFE 626.6/678.8/748.5/201/268/346 from 360 to 992 (and 502.5@1440/670@1920); desktop layout starts 1024 vs 992; pinned tiles are 3-up at 1024–1199 (should 2-up; cramped `our-blog-1024.jpg`); rows 2-up at 1200 ✓; sidebar `xl` polish at 1280 vs 1200; sidebar 2120 px tall can never pin at top 101; sticky scroll slides under 60 px header |
| 13 | Post `/blog/home-interior-cost-nagercoil-2026` | ⚠ | No banner ✓ white header ✓; at 360 main 68 vs header 84 (top 16 px behind header, visually masked by pt-25); sidebar/2-col layout & related grid switch at 1024 vs 992; 992→1024 +788 height; `sm:` related 2-col vs 576; rail overlaps right column body copy at 360/390 (`our-post-360.jpg`); no prose table overflow found (prose table not present in sample) |
| 14 | FAQ `/faq` → `/faq/` | ❌ | Banner overrides 679/620/503 vs D'LIFE 627/679/749/201/268/346; title 26/29/46 etc vs 26/20/29/46; H1 thin 576–991 on LineHeading; section `sm:` 640 padding vs 576; accordion rows fine at all widths |
| 15 | Careers `/careers` → `/careers/` | ❌ | Plain PageHero fixed 163 then jumps to 600 at 768; D'LIFE 12/5 continuous 150→800; H1 28@576–991 is bold (good) but 34@992 stays bold because hand-written (D'LIFE clean 400@992); listing 2 cols at 768 ✓; only 2 job rows (height ~1.6k vs D'LIFE 6.8–12.7k content gap, not a breakpoint bug) |
| 16 | Career detail `/careers/interior-design-consultant` | ❌ | Uses default PageHero (540/620/503) though D'LIFE keeps `/jobs/` listing; grid `lg:grid-cols-[1fr_450px]` and sticky form `lg:sticky lg:top-[117px]` at 1024 vs 992; form checkbox 16 px; no mobile overflow |
| 17 | Testimonials `/testimonials/` → `/testimonials/` | ❌ | PageHero 540/620/503; title 26 at 576; H1 row `sm:flex-row` 640; 6-up/4-up logic JS uses correct 575/992/1200, but SSR `perView=6` creates mobile pre-hydration 6-up grid → collapses to 2-up (CLS); VideoTestimonials/section grids test; 1440→1600 height +261 |
| 18 | Testimonial detail `/testimonials/priya-karthik` | ⚠ | White-header no-banner ✓; at 360 main 68 vs header 84 (16 px); card grid `sm:grid-cols-[320px_1fr]` becomes side-by-side at 640 (D'LIFE testimonial detail card is desktop-split at 768+; if strict, align split to `min-[768px]`); related `lg:grid-cols-3` 1024 vs 992; no overflow |
| 19 | Referrals `/referrals/` → `/platinum-membership/` | ⚠ | Full-viewport hero (844/900/1000/1080) and H1 ladder 49/55@768/72@992/92@1200/117@1551 match D'LIFE. **Collision at 360/390:** hero bottom CTA row sits at y≈700–780 and the raised centre logo of `MobileBottomNav` (top at viewport−106 px) covers "or WhatsApp us →" (`our-referrals-360.jpg`, `our-referrals-390.jpg`); D'LIFE's platinum landing measured without this chrome. Otherwise grids use 992/1200/1551 correctly |
| 20 | Contact `/contact/` → `/contacts/` | ❌ | PageHero 540/620/503 vs D'LIFE mobile 627–749 / desktop 211…703; title 26@576 vs 20; 18 `lg:` utilities (intro, enquiry grids, mosaic spacing); **MosaicGallery overflow at 1200 (37 px clipped)**; `MosaicGallery` height 310→710 switches at 1200 correct; CtaBand grid `lg` 1024; rail overlaps intro paragraph at 1440×1000 (`our-contact-1440.jpg`) |
| 21 | Locations hub `/locations` | ❌ | PageHero wrong; 5 `lg:`; cards; shared |
| 22 | Location city `/locations/nagercoil` → `/location/nagercoil/` | ❌ | Banner should be 672/728/803 mobile and 201…670 desktop (15/28 → 1920/670); ours 540/620/503. 16 `lg:` in page + 20/37/33/17/16/7 across EditorialRows/ExperienceCentreCards/MosaicGallery/NumberedFaq/PackageBand/RoomMosaic/VideoReviews; 992→1024 reflow **+778 px**. City content double H1 behavior matches reference; accordion/FAQ rows fine; rail overlap at 576/768 |
| 23 | Location service `/locations/nagercoil/services/kitchen-wardrobes` | ❌ | Default PageHero wrong; 38 `lg:` in page; card grid `sm:` 640 vs 576; no other overflow |
| 24 | Showroom `/showrooms/nagercoil` | ❌ | Default PageHero wrong; 63 `lg:` in page; rows switch at 1024; `sm:grid-cols-2` 640 for cards vs 576; H1 title 26@576 vs 20; no overflow |
| 25 | About `/about` → `/company/` | ❌ | ImageOnly PageHero fixed 540/620/503 vs D'LIFE 626/678/748/215/286/370/382/448/537/716; 576/1920 worst. Content H1 28/700 @576–991 correct; 300 @992 matches D'LIFE clean 300 (reference exact-992 is 700 glitch). CompanyStepSlider uses min-[992]/1200/1441 mostly aligned; 1440→1600 height +471 vs D'LIFE +350 |
| 26 | Design & Build `/design-and-build/` → `/design-and-build/` | ❌ | PageHero wrong (titleTag div so hero title is div); body uses min-[992]/1200/1441 mostly aligned; content H1 stays 34 px at 1600/1920 where D'LIFE rises to 40 @1441 (add `min-[1441px]:text-[40px] min-[1441px]:leading-[45px]`); 992→1024 +331 reflow from shared `lg` pieces |
| 27 | Services hub `/services` | ❌ | PageHero wrong; body ladders mostly min-[992]/1200/1441 aligned; no `lg:` leftovers in page; major issue is shared chrome + banner |
| 28 | Service detail `/services/cnc-cutting` | ❌ | PageHero wrong; mixed min-[992]/1200 plus `sm` at 640; CtaBand `lg` 1024; 992→1024 +371 and 1440→1600 +522 (scale jumps) |
| 29 | Factory `/factory` | ❌ | PageHero wrong; body uses min-[992]/1200/1441 aligned; 992→1024 +350 from shared `lg` sections/CtaBand; 1440→1600 jumps scale |
| 30 | Estimate `/estimate` | ❌ | PageHero 540/620/503 + rich hero copy/description/chips; D'LIFE `/one-minute-estimate/` has **no banner** and separate landing header; 9 `lg:` (Estimator grid line 175, sticky aside 396, page grids 130/146); 992→1024 −668 reflow; rail overlaps sticky disclaimer at 1440 |
| 31 | Style Quiz `/style-quiz` | ❌ | PageHero 540/620/503 carries breadcrumbs + eyebrow + title + description + chips (fits now; would overflow at D'LIFE default 201 px @576 — keep a rich hero variant if product requires, but do not reuse D'LIFE's banner ladder for it); quiz `md` 768 grid fine |
| 32 | Privacy `/privacy-policy` → `/privacy-policy/` | ❌ | ImageOnly PageHero fixed; D'LIFE has 627…670 ratio banner; legal prose ladder 15/22→16/26@576, paddings 576/992/1441 match D'LIFE; container 1920; 360 header var |
| 33 | Terms `/terms` | ❌ | Same Legal/CmsPage shared; PageHero fixed even though legal content has sr-only H1 |
| 34 | Sitemap `/sitemap/` → `/sitemap/` | ❌ | PageHero fixed; H1 `.dl-line-heading` thin at 576–991 (D'LIFE bold); site links columns 1 / 2@992 / 3@1200 ✓; text 18→19@576→20@1441; container 1440 cap at 1920 (`our-sitemap-1920.jpg`) |
| 35 | Thank-you `/thank-you/` → `/thank-you/` | ⚠ | No banner ✓; white header at 360 main 68 vs header 84; card 520 px scales well (paddings 576/992/1441); content shorter than D'LIFE (1850 vs 2006 total at 1440) but no responsive break |
| 36 | Search `/search?q=kitchen` | ❌ | Shared PageHero wrong; result grid `sm:grid-cols-2 lg:grid-cols-4` (640/1024) → D'LIFE-style 576/992; form `sm:flex-row` at 640; consent checkbox 16 px |

---

## 5. Cross-cutting defects & evidence

### 5.1 Horizontal overflow

- **Only real overflow: `/contact` at 1200 px** (`our-measure.json`, `defect-contact-1200-mosaic.jpg`):
  - `.container-page` content box at 1200 = 1080 px (x60..1140).
  - Mosaic row (`src/components/locations/MosaicGallery.tsx:40–50`) `max-w-[1171px] w-full` = 1080; children: left `min-[1200px]:w-[796px] min-[1200px]:flex-none` + 6 px gap + right `min-[1200px]:w-[375px] shrink-0` = **1177 px**.
  - Left child x60..856; right child x862..**1237**; `body.scrollWidth = 1237`; html `overflow-x: clip` hides **37 px** of the right tile and prevents scrolling.
  - At 1240–1296 px it still overflows the container (up to 97 px in the right gutter). At ≥1366 parent is 1171 px but children stay 1177 (6 px past parent).
- **All other 468 runs:** `document.scrollWidth === viewport`; hidden inputs at `left:-9999px` are intentional honeypots (ignored). `about@576` reports `bodySW 579` vs docSW 576 due a negative-margin `snap-rail` child — clipped by html, not scrollable and no visible overflow; no action required (or normalise the rail negative margin if you want a clean `body.scrollWidth`).
- **Text clipping:** automated scan found **0 unexpected clippings** in current layouts; 18 hits were intentional `line-clamp-2` testimonial quotes and `truncate` project card meta (`3BHK Independent Home · Tirunelveli`, etc.). **However**, while implementing P0-1/P0-2, D'LIFE's fluid heights will clip/overflow current in-banner copy: PageHero holds breadcrumbs + optional eyebrow + title + optional 1–3 line description + child chips/buttons (e.g. `estimate/page.tsx:81–98`, `style-quiz/page.tsx:33–48`). At 576 D'LIFE default banner is only **201 px** (inside a 95 px header); current content stacks ~300–430 px. Move copy/CTAs below the banner (D'LIFE does this) before adopting the aspect-ratio heights.

### 5.2 Fixed rail collisions, anchors & geometry

Measured at scroll top (`probe-rail-both.mjs`, `probe-final.mjs`):

| Width | Ours | D'LIFE | Problem |
|---|---|---|---|
| 390×900 | tab 49×117 at x341 y415–532; glass 40×96 y539–635 (2 icons, 30×30) | tab 39×129 at x351 y495–624; icons Call Back + WhatsApp 30×30 at y647–719 | ours **84 px higher**, tab **10 px wider**; covers 29 px of the 350 px content column (D'LIFE 19 px of 350). On white-header detail pages it visibly hides body copy (`our-product-model-360.jpg`, `our-post-360.jpg`) and right-column footer phones (`defect-footer-closed-390.jpg`) |
| 576×900 | tab 49×117 y490–607; glass 40×96 y614–710 (2 icons Phone + WhatsApp) | tab 54×142 y481–623; **3 icons** Call Back/WhatsApp/Send Mail 34×34 y629–771 | missing Send Mail inside 468–991; group ends 61 px higher; tab 5 px narrower and text stays 13 px vs D'LIFE 15–16 px |
| 992×900 | mobile rail still (tab + Phone/WA) | glitch mode at exact 992; clean intent ≥992 switches to 2 desktop icons + vertical-tab transition; ≥1024 desktop | 992–1023 split with desktop content |
| 1024×900 | glass 57×144 y391–535; button 165×46 y553–599 at x859..1024 | glass 57×154 y428–562; button 165×46 y590..636 at x859..1024 | ours **37 px higher**; both overlay right content (`our-offers-1024.jpg`, `our-products-1024.jpg`) |
| 1440×900 | button 165×46 x1275 y553–599 | button x1275 y590–636 | ours **37 px higher**; overlaps contact/product/home/project/estimate content & footer Quick Links at 1024 |

Collision screenshots: `defect-footer-closed-1024.jpg` (Free Estimate + glass cover Quick Links and footer's phone column), `defect-footer-closed-390.jpg` (purple tab covers footer phone numbers), `our-products-1024.jpg` / `our-products-1440.jpg` (button over intro copy), `our-contact-1440.jpg` (button over first paragraph line), `defect-scrollhome-1440.jpg` (button over 3rd package card), `defect-sticky-project-1440.jpg` (button over Scope of work card), `defect-sticky-estimate-1440.jpg` (button over summary disclaimer). D'LIFE also uses a fixed overlay rail, so some collision is reference behaviour; the 84 px vertical offset on phones and the 49 px tab widen it beyond reference.

### 5.3 Hydration / CLS

- **GalleryGrid** (`src/components/gallery/GalleryGrid.tsx:27,46–55`): `useState(true)` + `visible=16`; SSR HTML always emits the first 16 tiles. Probe at 390×844 (mobile):
  - DOMContentLoaded t≈5.8 s: `li=16, docH=8216, sectionH=6905`
  - t≈6.8 s: still 16
  - t≈8.0 s (after hydration effect): `li=6, docH=5531, sectionH=4220` → **−2685 px CLS**.
  - On slow phones the first viewport shows large desktop tiles only then collapses; on fast production the shift is still guaranteed between server HTML and effect.
  - Fix: server-render the first 16 with indices 6–15 hidden below 992 via CSS (`hidden min-[992px]:block` or hide via parent selector), or initialise `visible` from a shared responsive store with a deterministic SSR layout; never shrink the server DOM after hydration.
- **TestimonialCarousel** (`TestimonialCarousel.tsx:42`): `useState(6)` → `perViewFor` in effect. On mobile/tablet first render uses `maxIndex=0` static grid of all 6 (2/3/4/5 columns per CSS) then switches to carousel showing 2/3/4/6 items → height collapse. Use CSS-driven track (`flex-basis` / scroll-snap) or `useSyncExternalStore` with matching server snapshot so first client render equals SSR.
- **LoadMorePosts** handles SSR with `isDesktop=null` + first 6 visible works (no shrink); okay.

### 5.4 Mobile ordering difference (home)

D'LIFE at 390 (measured section order): `MainSlider → ProfessionalSec → PackageOff → FlxSection [editorial row 1, 499 px] → WatVDo (mosaic, 702) → ProjCompletion → FlxSection [editorial row 2, 380] → customerSec → videoSec → factorySec → blogs`. D'LIFE only moves **editorial row 1** before the mosaic and only **below 468 px** (`#FlxSection.FlxSectionMob { display:none } @min468`; desktop order restored ≥468).

Ours at 390: `MainSlider → stats → Packages → What We Do (715) → Process (282) → Editorial (both rows, 1330) → Testimonials → Video → Factory → Blogs`. So at phones the first editorial story appears ~700 px lower and both rows are grouped after process; on desktop (1440) order matches D'LIFE. Fix: split editorial row 1 into a mobile-only duplicate placed before `#what-we-do` with `min-[468px]:hidden` and hide the duplicate row from main editorial below 468, or CSS order if the blocks share a flex/grid parent. Reference `full-home-390.jpg` vs D'LIFE mobile sections.

Other ordering: no mobile order reversal in offers/products/gallery; product hub mobile 2-col mosaic works; footer accordions open showrooms first and exclusive (matches D'LIFE).

### 5.5 Tap targets (mobile & desktop)

- **10×10 px carousel dots:** HeroSlider (`HeroSlider.tsx:104–117`, 3 dots at ≥576), TestimonialCarousel dots (`mt-[30px]` row), page of dots at 1440 home = 9 controls <24 px; add a padded 24×24 hit box (`p-[7px]` or `size-6` wrapper with inner 10 px dot).
- **`Read more..`** inline button: home editorial 80×18 px, factory 63×20.8 px → `min-h-11 inline-flex items-center` or `py-2 -my-2`.
- **Rail icons:** 30×30 mobile / 34×34 tablet / 45×56 desktop; phone/WhatsApp link tap areas 30 px <44; use 44×44 hit wrappers around visual circles.
- **Footer links:** all 30+ links 13/14/15/16 px text with line-height 16–24 px, no vertical padding beyond 5–12 px spacing → 35 visible controls <24 px on every desktop page; add `py-1.5`/`min-h-6 inline-flex items-center` and larger spacing (`listItemSpacingCls` currently 5/8/10/12 px).
- **Social circles:** 26×26 at <992, 30×30 @992, 34×34 @1200, 38×38 @1441; add 44px hit region (`p-2 -m-2`).
- **Showroom link / phone rows:** 20 px high; checkbox 16×16 inside label (label clickable); rail/footer sublinks 29 px in drawer (`py-[5px]` sublinks; top-level 49 px). Drawer close button 50×50 ✓.
- D'LIFE reference has the same 10 px dots and dense footer links, so treat as accessibility hardening (WCAG 2.5.8 target 24×24; 2.5.5 44×44).

### 5.6 Sticky / fixed checks

- Scrolled header: 70 px @390, 80 px @768 (purple strip + white logo card), 60 px @1024/1440 (white nav only). Works, no overlap with content top after transition. D'LIFE at <468 hides the sticky logo card (`display:none` in `.sticky #HeaderMain .LogoSec`); ours keeps a 140×70 white card at <468 when scrolled; at 390 header 70 px vs our logo card 70 fits.
- Drawer: 390 px drawer width 330, close 50×50 at x280, body locked; content height 844 fits. Desktop ≥1024 hamburger opens a **utility dropdown** (new 08:08+ behaviour) not the drawer; drawer stays hidden ✓. `defect-menu-390.jpg` shows drawer clean.
- Blog/Post sidebar at 1440 is 2120 px tall and sticky `top-[101px]`; at scroll 600 its top is −47 px, so the Search panel is already gone under the sticky header and only lower blocks show (`defect-sticky-blog-1440.jpg`); this is ordinary "tall sticky" behaviour, not a bug, but a D'LIFE-like shorter sidebar or independent section stickiness would behave better.
- Project aside (`top-28` = 112 px) sits below 60 px scrolled header ✓; rail collides with its right edge as above.
- Estimate sticky summary at 1440 is 645 px tall, top 112 intended; at scroll 600 its top is −33 px (pushed by container bottom) and its right bottom is covered by rail; no horizontal collision with header.

---

## 6. Prioritized fix list (concrete, with target classes)

### P0 — release-blocking responsive parity

**P0-1 · Make PageHero ratio-driven at 468 and split caption from copy**
- Files: `src/components/layout/PageHero.tsx:53–72, 77–139`; call sites for about/contact/city/videos/privacy; `src/app/(frontend)/blog/page.tsx:53`, `blog/category/[slug]/page.tsx`, `blog/page/[page]/page.tsx`, `faq/page.tsx:40`.
- Replace fixed height block:
  - `default` (and applies to privacy, sitemap, gallery, projects, blog, FAQ, testimonials, design-build): `aspect-[428/745] min-[468px]:aspect-[1920/670]`
  - `about`: `aspect-[428/746] min-[468px]:aspect-[1280/477]`
  - `contact`: `aspect-[428/745] min-[468px]:aspect-[960/351]`
  - `videos`: `aspect-[1006/1400] min-[468px]:aspect-[1920/670]`
  - `location city`: `aspect-[750/1400] min-[468px]:aspect-[1920/670]`
  - `plain` (careers/jobs): `aspect-[12/5]` (remove `h-[163px] md:h-[600px]`)
  - Suggested API: `<PageHero ratio="default|about|contact|videos|city|plain">` or `bannerClass`; remove `className="h-[679px] md:h-[503px]"` from blog/FAQ callers.
- Title line 126: add `min-[468px]:text-[20px] min-[468px]:leading-[26px]` before 768 (keep 768/992/1200/1441 steps). `dl-banner-title em` already matches.
- Caption positioning: stop reserving `pt-[calc(var(--header-h)+28px)]` / `md:pt-[calc(var(--header-h)+34px)]` inside the photo. D'LIFE places the caption absolutely near the bottom (`translateY(-45%)`, `-5%` @468, `-25px` @576, `-40px` @768, `-70px` @992, `-125px` @1441). Use a bottom-anchored flex wrapper with those offsets; keep `max-md:pr-[64px]` only for caption copy to avoid the rail.
- Move breadcrumbs, eyebrow, description and child chips/buttons out of the photo for the default templates (most already have an intro section below). If Gracewood-only pages (`estimate`, `style-quiz`) need rich heroes, give them an explicit `rich` variant with its own fluid height (e.g. `min-h-[clamp(430px,42vw,620px)]`) rather than inheriting D'LIFE's aspect.

**P0-2 · Fix home HeroSlider ratio, typography & caption offset**
- File: `src/components/home/HeroSlider.tsx:54, 82–97, 104–119`.
- Section: remove `h-[728px]` + `lg:aspect...`; use `relative isolate w-full overflow-hidden bg-[#2b172c] text-white aspect-[15/28] min-[468px]:aspect-[2560/1249]` (or `aspect-[750/1400]`). Hero image `sizes="100vw"` unchanged; keep `hero-under-header`.
- Content wrapper: `items-end` bottom-anchored; desired visual content bottom offsets from D'LIFE: `<468 bottom-[45%]`, `min-[468px]:bottom-[5%]`, `min-[576px]:bottom-[55px]`, `min-[768px]:bottom-[55px]` (D'LIFE keeps -55 until 992), `min-[992px]:bottom-[75px]`, `min-[1200px]:bottom-[125px]`, `min-[1441px]:bottom-[165px]`. Replace `pt-[205px] sm:pt-[220px] lg:items-end lg:pb-[135px]`.
- H1 (line 85): `text-[29px] leading-[36px] min-[468px]:text-[20px] min-[468px]:leading-[26px] min-[768px]:text-[29px] min-[768px]:leading-[36px] min-[992px]:text-[46px] min-[992px]:leading-[52px] min-[1200px]:text-[52px] min-[1200px]:leading-[56px] min-[1441px]:text-[60px] min-[1441px]:leading-[75px]`. Drop `sm/lg/xl` steps.
- Badge: scale down for 468–991 (reference home 576/768 badges are much smaller than current 21 px; target roughly 14–16 px text with 3–4 px block padding, restoring 21/24 px at ≥992/1200). Hide/keep dots per D'LIFE: dots hidden ≤576 (currently `min-[576px]:flex` shows at 576; if matching clean ladder use `min-[577px]:flex` or accept 576 difference).
- Optional P2: add `mobileImage` field to `HeroSlide` / HomePage hero block so 2:1 art is not centre-cropped into 0.536 portrait (74% of width lost); D'LIFE serves a dedicated 750×1400 mobile source.

**P0-3 · Repair heading weight & scale ladder**
- `src/app/(frontend)/globals.css:625–636` (`.dl-line-heading`): keep `font-weight:700` at the 576 breakpoint (only set size 28/34); move `font-weight:400` into the `min-width:992px` block (line 642–654). At 1441 stays 400/40/45. This restores bold headings at 468–991 for offers, products, gallery, projects, videos, sitemap, FAQ content headings.
- `src/app/(frontend)/products/page.tsx:74` and `products/[room]/page.tsx:79`: add `min-[576px]:text-[28px] min-[576px]:leading-[34px]` (and keep `min-[576px]:mb-[25px]`/`mb-`).
- `products/[room]/[type]/page.tsx:97`: add `min-[576px]:text-[28px] min-[576px]:leading-[34px]`.
- `products/[room]/[type]/[model]/page.tsx:95`: add `min-[576px]:text-[28px] min-[576px]:leading-[34px]` **and** `min-[1441px]:text-[40px] min-[1441px]:leading-[45px]`.
- `src/components/products/ProductBanner.tsx:71`: add `min-[468px]:text-[20px] min-[468px]:leading-[26px] min-[768px]:text-[29px] min-[768px]:leading-[36px]` before 992.
- `src/app/(frontend)/page.tsx`: package overlay title line 319 `lg:text-[30px] xl:text-[35px]` → `min-[992px]:text-[30px] min-[1200px]:text-[35px]`; line 315 eyebrow `lg:text-[23px] xl:text-[26px]` → `min-[992px]:text-[23px] min-[1200px]:text-[26px]`; price text block lines 327–340 → `min-[992px]` for 23/27/15 and `min-[1200px]` for 26/25/22/17/21 (mirroring D'LIFE CSS: AP 23@992, 26@1200, 22@1200–1441; CPrice 27@992→25@1200→31@1441; units 15@992→17@1200→19/21@1441). Label line 345 `min-[1024px]:text-[14px]` → `min-[992px]`.

**P0-4 · One clean header breakpoint ladder + correct `--header-h`**
- `src/components/layout/HeaderClient.tsx:238, 252–259, 262–267, 277–292, 336` and utility drawer lines 453–465:
  - Replace `lg:` with `min-[992px]:` for: desktop nav (`lg:flex` → `min-[992px]:flex`), header container padding (`lg:px-10` → `min-[992px]:px-10`), desktop logo switch (hidden/mobile to inline-flex desktop, `min-[992px]:w-[130px]`), mobile strip/hamburger wrappers (hide at `min-[992px]`), ticker strip (`min-[992px]:flex`), scrolled background (`max-[991px]:bg-[#814882] min-[992px]:bg-white`), nav (`min-[992px]:flex`).
  - Change the **1200 logo width** `xl:w-[160px]` → `min-[1200px]:w-[160px]`; scrolled mark `xl:size-[56px]` → `min-[1200px]:size-[56px]`. Target widths: 130 @992, 160 @1200, 200 @1441.
  - Set nav base 13 px at 992 (`text-[13px]`) then 15 px @1200; keep 17 px @1340, 18 @1441, 19 @1681, 20 @1760. Keep ticker `truncate` / single line (do not copy D'LIFE 118–125 px wrap at 1024–1280).
  - Keep drawer for mobile (<992); desktop hamburger utility dropdown is fine.
- `src/app/(frontend)/globals.css:49–77`: set `:root { --header-h: 84px }` as base (delete the 68 px value and 380 px media), keep `95px` at `min-width:576px`, change header 101 px media from `1024px` to **`992px`**. This fixes the 360 px white-header top crop (`firstSecY 68` → 84) and the 992 mobile/desktop mismatch.

**P0-5 · Remove the 1640 px container cap**
- `src/app/(frontend)/globals.css:198–215`: delete both `@media { .container-page { max-width: ... } }` blocks (or set `max-width: none`); keep only `width:100%; padding-inline: var(--page-gutter)` with gutters 20 / 60 (≥768) / 100 (≥1441). Result: content at 1920 = 1720 px from x100 to x1820 matching D'LIFE header/footer/home grids; footer children at 1920 then become 860/430/430. Check `.container-page` callers that relied on the cap for wide text lines (unlikely; D'LIFE uses full width).
- Also audit inner custom max-widths (`max-w-[1440px]` etc.) once container widens at 1920; gallery/referrals/home already designed against 1720 reference.

### P1 — high-impact visible/layout defects

**P1-1 · Fix `/contact` MosaicGallery overflow at 1200–1296 px**
- `src/components/locations/MosaicGallery.tsx:40–50`: replace fixed children `796 + 375` with proportional grid: outer `grid grid-cols-[minmax(0,796fr)_minmax(0,375fr)] gap-[6px]` (or flex with `basis-[67.7%]` / `basis-[31.9%]` and `min-w-0`), keep `h-[310px] min-[1200px]:h-[710px]`, `max-w-[1171px]`. It will total exactly 1171 px at 1366+ and shrink cleanly inside the 1080 px content box at 1200. Section `lg:` padding/heading → `min-[992px]:`; CTA margin `lg:mt-[48px]` → `min-[992px]:mt-[48px]`.

**P1-2 · FixedRail geometry, icons and viewport anchoring**
- `src/components/layout/FixedRail.tsx:45–100`:
  - Desktop wrapper (line 45): switch at `min-[992px]:flex` and `min-[992px]:hidden` for mobile; structure like D'LIFE: outer `fixed right-0 top-[55%] -translate-y-1/2` containing glass card `w-[57px] min-[1441px]:w-[66px] px-[6px] py-[10px] min-[1441px]:px-2.5 min-[1441px]:py-4` and button positioned 28 px below the card (`mt-[28px]`) rather than centring both cards together — this moves our glass/button down ~37 px to D'LIFE's measured 1440 position (glass y428..562, button y590..636 at 900 tall).
  - Mobile wrapper (line 75): anchor **visual bottom** at D'LIFE gaps: `bottom-[181px] min-[468px]:bottom-[129px] min-[577px]:bottom-[109px] min-[992px]:hidden` (remove `bottom-[190px] max-[467px]:bottom-[265px]`).
  - Mobile buttons: show three links `Call Back` (tel), `WhatsApp`, `Send Mail` at `min-[468px]`–`max-[991px]`; below 468 show Call Back + WhatsApp (keep). Icons `size-[30px] min-[468px]:size-[34px]`; glass `px-[5px] min-[468px]:px-[10px]` to reach 54 px width.
  - Tab: `px-3 py-[18px] text-[13px] min-[468px]:px-[14px] min-[468px]:py-4 min-[468px]:text-[15px]` tracking 1px; below 468 target width 39 px (`px-2.5`), ≥468 target 54 px (padding 16–18 px). This removes the 10 px phone overhang and 80 px upward shift.
  - Add `pr-12`/right safe padding on white-header detail content columns where the rail overlays copy (post body, product model description, offer detail, footer right column), or add a transparent right-edge safe gutter on those pages.
  - Keep desktop button size 165×46.

**P1-3 · Gallery page + GalleryGrid 1200 ladder and hydration**
- `src/app/(frontend)/gallery/page.tsx:118–147`: swap `sm:`→`min-[576px]:`, `lg:`→`min-[992px]:`, `xl:`→`min-[1200px]:`, `2xl:`→`min-[1441px]:` for section padding, hub margin, play button sizes, content padding, hub title; hub grid `md:grid-cols-2 xl:grid-cols-3` → `md:grid-cols-2 min-[1200px]:grid-cols-3`; image `sizes` breakpoint 1280→1200; title lines `sm:text-[26px] lg:text-[29px] xl:text-[32px]` → `min-[576px]:text-[26px] min-[992px]:text-[29px] min-[1200px]:text-[32px] min-[1441px]:text-[35px]`.
- `src/components/gallery/GalleryGrid.tsx:129,134,141,159,166`: li `min-[576px]:w-1/2 md:w-1/3 min-[1200px]:w-1/4`; tile `aspect-[4/3] min-[1200px]:aspect-auto min-[1200px]:h-[270px]`; sizes hint `(min-width:1200px) 25vw`; Load More row `min-[992px]:justify-end`; chevron `min-[1200px]:size-4`.
- Hydration: render all first 16 `li` in SSR with indices ≥6 having `hidden min-[992px]:block` when client state is unknown / initial; initialise `visible` to 16 and filter with CSS on mobile, or compute a deterministic server snapshot; do not collapse 16→6 after effect.

**P1-4 · Blog index/post/category: 992 desktop, 2→3 tile columns, sidebar ladder**
- `src/app/(frontend)/blog/page.tsx:56–66`, `blog/category/[slug]/page.tsx:53–67`, `blog/page/[page]/page.tsx:49–63`, `blog/[slug]/page.tsx:83–85, 201`: replace all `lg:` with `min-[992px]:` (grid, sidebar visibility, sticky, background, padding, max-width wrapper); remove fixed `h-[679px] md:h-[503px]` on index/category/paginated PageHero.
- `src/components/blog/BlogList.tsx:66,72,88,103`: `hidden min-[992px]:block` / `min-[992px]:hidden`; tiles wrappers `grid-cols-2 min-[1200px]:grid-cols-3` (instead of fixed `grid-cols-3`) for both tiles1 and tiles2 — kills the 160 px-wide overlapping tile cards at 1024–1199 (`our-blog-1024.jpg`).
- `src/components/blog/BlogRow.tsx`: right-align with D'LIFE 1441 step: `min-[1441px]:w-[130px]` image, text `min-[1441px]:pl-[22px] min-[1441px]:pr-[22px]`, title sizes at 1200/1441 per CSS.
- `src/components/blog/BlogSidebar.tsx:28–123`: replace `xl:` with `min-[1200px]:` (padding/font size 16/date mb).
- `src/components/blog/LoadMorePosts.tsx:49`: `hidden min-[992px]:block`.
- Related grid `blog/[slug]:192`: `sm:grid-cols-2` → `min-[576px]:grid-cols-2`.

**P1-5 · Projects ladder (769/992/1200/1441/1551)**
- `src/components/projects/ProjectShowcase.tsx:90–160`: outer row/card/carousel/mobile blocks switch at `min-[769px]` (not `lg` 1024); image/label card widths `w-full min-[769px]:w-[250px] min-[992px]:w-[290px] min-[1200px]:w-[320px] min-[1441px]:w-[350px] min-[1551px]:w-[390px]`; heights `h-[255px] min-[769px]:h-[305px] min-[1200px]:h-[330px] min-[1441px]:h-[360px] min-[1551px]:h-[390px]`; desktop carousel height/right rail match the same 305/330/360/390 steps (`pr-[126px] min-[1200px]:pr-[166px]`; tail widths per D'LIFE CSS); section padding `min-[992px]:py-[46px] min-[992px]:pb-[50px]`; label title `min-[992px]:text-[22px] min-[1441px]:text-[24px]` (D'LIFE `.lftSec .name` 20→22@992→24@1441).
- `projects/page.tsx:87`: `min-[992px]:pt-[70px]`; `projects/[slug]/page.tsx:103,187,248`: `min-[992px]:grid-cols-[minmax(0,1fr)_320px]`, `min-[992px]:sticky min-[992px]:top-28`, related `min-[992px]:grid-cols-3`.

**P1-6 · Remove remaining `lg:`/`xl:`/`2xl:` from template bodies (992/1200/1441)**
- Contact: `contact/page.tsx` all 18 `lg:` → `min-[992px]:` (and `MosaicGallery` above).
- Locations: `locations/[city]/page.tsx` (16), `locations/[city]/services/[service]/page.tsx` (38), `locations/page.tsx` (5) and components `EditorialRows.tsx` (20), `ExperienceCentreCards.tsx` (37), `MosaicGallery.tsx`, `NumberedFaq.tsx` (17), `PackageBand.tsx` (18), `PlanningCta.tsx` (16), `ProcessStrip.tsx` (16), `RoomMosaic.tsx` (7), `VideoReviews.tsx` (33) → `min-[992px]:`; grids `sm:grid-cols-2` inside service/FAQ → `min-[576px]:grid-cols-2`.
- Showroom: `showrooms/[slug]/page.tsx` 63 `lg:` → `min-[992px]:`; card FAQ/ grids `sm:grid-cols-2` → `min-[576px]:grid-cols-2`; body two-column arbitrary grid at line 180 → min-[992].
- Offers: remaining `lg:` grids in `offers/page.tsx` (Compare/FAQ/Buy Direct) and `offers/[slug]/page.tsx` → `min-[992px]:`; `sm:grid-cols-3`/`sm:grid-cols-2` offer cards → `min-[576px]:`; per-component `PackageShowcase` / `InclusionsDisclosure` / `PriceTag` already use the correct 992/1200/1441 ladder.
- Shared: `CtaBand.tsx:27` two-column `lg:grid-cols-[1fr_460px]` → `min-[992px]:grid-cols-[1fr_460px]`; `CmsPage.tsx:74,78` `lg:` → `min-[992px]:`; `Accordion.tsx` `sm:`→`min-[576px]:`, `lg:`→`min-[992px]:`; `estimator/Estimator.tsx:175,396` + `estimate/page.tsx:130,146` → `min-[992px]:`; `testimonials/[slug]/page.tsx:163` → `min-[992px]:grid-cols-3`; `testimonials/[slug]` card `sm:` 640 → `min-[576px]:`; `testimonials/page.tsx:121` `sm:flex-row` → `min-[576px]:flex-row`; `search/page.tsx` result grid `sm:grid-cols-2 lg:grid-cols-4` → `min-[576px]:grid-cols-2 min-[992px]:grid-cols-4` and form `sm:flex-row` → `min-[576px]:flex-row`.
- Any remaining `2xl:` (gallery/videos/search/etc.) → `min-[1441px]:`; `xl:` sidebar/typography → `min-[1200px]:`.

**P1-7 · Home section micro-ladders**
- `src/app/(frontend)/page.tsx:291, 299, 312, 319, 325–345`: packages 3 cols at `min-[992px]:grid-cols-3` (not `lg`), inner padding `min-[992px]:p-0`; title/eyebrow/price/text as P0-3.
- Mosaic lines 190, 217, 371: title `min-[768px]:64 min-[992px]:80` (not 1024); split `min-[1200px]:grid-cols-[calc(70%_-_3px)_calc(30%_-_3px)]`; dining height `min-[1200px]:h-[646px]` (not 1024); left/middle/right tile gaps use 3 px at ≥576 (already min-[576]); consider 195 px left/middle boxes at 576–767 vs current 220/180 split to match D'LIFE CSS.
- Video band: `page.tsx:545` and `HomeVideoBand.tsx:16–25`: change `min-[1024px]:h-[550px]` → `min-[992px]:h-[550px]`, `min-[1280px]:h-[650px]` → `min-[1200px]:h-[650px]` (play circle/triangle/label same breakpoints; keep 1390/1681).
- CompletionSteps: `CompletionSteps.tsx:134–139, 172`: desktop switch `hidden lg:block` → `hidden min-[992px]:block` and mobile carousel wrapper `lg:hidden` → `min-[992px]:hidden`; circle ladder `size-[84px] min-[468px]:size-[94px] min-[992px]:size-[150px] min-[1200px]:size-[100px] min-[1441px]:size-[165px]` (per D'LIFE CSS; check visual at 992–1199 before committing), icon widths 50 @992/1200 and 75 @1441; label sizes 12 base →14@428→19@768→15@1200→21@1441 (currently 15 px starts at 1024, needs 1200; add 19 px @768). The desktop D'LIFE reference at 1440 stays 100 px/15 px so 1440/1920 unchanged.
- Customer section lines 508–578: heading `lg:text-[40px]` → add `min-[992px]:text-[36px] min-[1200px]:text-[40px]`; section padding `lg:` → `min-[992px]:`; `TestimonialCarousel` circles/badge/name/quote `lg:` → `min-[992px]:`; JS `perViewFor` thresholds already 575/992/1200; consider 1200→5, 1551→6 if matching D'LIFE JS config, or keep 6 at 1200 for the reference screenshot.
- Factory section lines 578–645: grid `lg:grid-cols-[541fr_721fr] lg:gap-x-[58px]` → `min-[992px]:...`; CTA `lg:mt-[55px]` → `min-[992px]:mt-[55px]`; image gaps `lg:gap-[20px]` → `min-[992px]:gap-[20px]`.
- Blogs line 648–705: section padding `lg:`→`min-[992px]:`; heading `lg:text-[36px] xl:text-[40px] xl:whitespace-nowrap` → `min-[992px]:text-[36px] min-[1200px]:text-[40px] min-[1200px]:whitespace-nowrap`; grid `fiveUp ? 'min-[992px]:grid-cols-3 min-[1200px]:grid-cols-5 min-[1200px]:gap-x-[25px]'` (check D'LIFE 5-up at 1200 against reference; at 1440 it must be 5).
- Editorial mobile order (`page.tsx:409–478`): for <468 place first editorial row (image + text, no CTA) before `#what-we-do` and hide that duplicate inside the main editorial section; keep D'LIFE order at ≥468. D'LIFE CSS trigger is `max-width:468px`.

**P1-8 · Footer address cramping at 576–1199**
- `src/components/layout/Footer.tsx:124–163` (current file): `break-all` on the area span plus fixed phone width `w-[110px]/[120px]/[135px]` leaves only ~40–65 px for addresses → "Rajjaka / mangal / am Roa / d, Chett / ikulam" at 992/1024 (`defect-footer-closed-1024.jpg`, `defect-footer-768.jpg`, `defect-footer-closed-576.jpg`).
- Target: remove `break-all` (use `break-words`), let showrooms use full width/single column for address+phone at 576–1199, or stack phone below address at those widths. E.g. column `min-[576px]:col-span-12 min-[768px]:col-span-9 min-[992px]:col-span-6` with each showroom row using `flex-col min-[1200px]:flex-row` or grid `grid-cols-[minmax(0,1fr)_auto]`; replace the fixed-width percentage calc on the address span plus fixed phone width with `min-w-0 flex-1` address and `shrink-0 whitespace-nowrap` phone. Also ensure right column isn't hidden behind the fixed rail at 390/1024 (safe padding / rail fix P1-2).
- Keep the newly implemented column ladder (576/768/992/6-3-3) and listItemSpacing; it already matches D'LIFE.

**P1-9 · Referrals mobile collision with raised bottom-nav logo**
- `src/components/referrals/ReferralLanding.tsx:39–89` + `MobileBottomNav.tsx`: at <468 the hero is `min-h-svh` and bottom CTA row (`Make a Referral` + `or WhatsApp us →`) sits in the last ~100 px; the raised centre logo occupies y = viewport − 106 to −34 px (x centre 165–231 at 390) and covers the WhatsApp link at 360/390 (`our-referrals-360.jpg`, `our-referrals-390.jpg`).
- Target: for `<468` add bottom clearance inside hero equal to the fixed bar height (72 px) + raised logo overhang (34 px) + safe-area inset + 24 px (i.e. roughly 130–150 px; static fallback `pb-[150px] min-[468px]:pb-[100px]`) and reduce `pt-16` if needed, or hide `MobileBottomNav` on `/referrals` landing (D'LIFE platinum landing has no site fixed bottom nav/rail/header chrome in measurement). Keep H1 ladder 49/55/72/92/117 which already matches.

**P1-10 · Header 360 white-header crop** (covered in P0-4, tracked separately for verification)
- Fix base `--header-h` to 84; verify five white-header routes at 360 (`/offers/signature`, `/products/kitchen/l-shape-kitchen/ivory-arch`, `/blog/<post>`, `/testimonials/<slug>`, `/thank-you`) have `firstSecY >= header.bottom`.

**P1-11 · Product/Offer cards rail-safe gutters**
- Add right padding of the page gutter + 110 px (CSS `padding-right` computed from `--page-gutter` plus 110px, or only on the intro section) at 1024–1919 where the 165 px button overlays text columns (products hub intro, contact intro, project aside cards, estimate summary, footer Quick Links at 1024). Do not change D'LIFE-matching width of the button; protect copy locally or anchor rail at D'LIFE's lower position (P1-2) and add a safe right gutter where collisions still occur.

### P2 — polish & consistency

**P2-1 · BreadcrumbBar ladder** — `src/components/layout/Breadcrumbs.tsx:53–56`: `hidden sm:block` → `hidden min-[576px]:block`; `xl:py-5` → `min-[1200px]:py-5`; typography `lg:text-[16px]` → `min-[992px]:text-[16px]` (D'LIFE 14/15@768/16@992/17@1441). Currently hidden through 639 px and 16 px starts at 1024.

**P2-2 · Remaining `sm:` (640) grids → 576** — FAQ `sm:` section padding; offers page `sm:grid-cols-3`/`sm:grid-cols-2`; offers detail `sm:grid-cols-2`; blog related `sm:grid-cols-2`; career detail `sm:text-[16px]`; product detail `sm:` CTA wrap; videos CTA `sm:flex-row`/`sm:pt-[95px]`; testimonials row `sm:flex-row`; search form/results `sm:`; services/sitemap already mostly correct. Central rule: only use `sm:` where 640 is intended; otherwise `min-[576px]:`.

**P2-3 · Page spacing ladders** — `gallery/page.tsx` Section `sm/lg/2xl` → 576/992/1441; `videos/page.tsx:122–125`, `faq/page.tsx:43`, `blog/page.tsx:56` `sm:`/`lg:` → 576/992; `testimonials/[slug]:163`; `career/[slug]:89` `sm:`→576, `lg:`→992; use D'LIFE section padding values (e.g. gallery 35→45@576→55@768→65@992→75@1441; FAQ 46→50@576→75@992).

**P2-4 · 1920 header nav height** — optional: add `min-[1920px]`/`min-[1760px]` vertical padding 22 px & 20 px nav to reach D'LIFE 109 px header at 1920 (`our header 101` vs ref 109). At 1440/1600: 101/102 ✓.

**P2-5 · Scrolled mobile header <468** — D'LIFE hides `.LogoSec` when sticky below 468 (`display:none`), keeping a thin purple bar; ours keeps the 140×70 white logo card in the fixed header (`HeaderClient.tsx:258`). Match if strict parity wanted; verify hamburger visibility (`hidden min-[469px]:flex` in scrolled branch currently hides hamburger <469 but shows logo card — check at 360 scroll: fixed header 70 px with no hamburger and bottom nav has Menu; D'LIFE same menu access via bottom nav; logo card difference only).

**P2-6 · Tap targets** — dots: wrap 10 px dot in 24–44 px button hit area (or `size-6` with inner span); `ReadMoreText` button (`ReadMoreText.tsx` used by home/factory) add `min-h-11 inline-flex items-center`; footer `listLinkCls` add `py-1.5`/`min-h-6 inline-flex items-center`; social icons wrap with 44 px hit area; rail mobile icon anchors 44×44; gallery filter chips 36 px → 40–44 px; breadcrumb links padding.

**P2-7 · Sticky sidebar height & padding** — `BlogSidebar` is 2120 px tall at 1440; `top-[101px]` sticky never pins once scrolled because element is taller than the viewport. Either shorten sidebar (collapse Popular/Recent lists) or make only Search/Categories sticky; when it scrolls under the 60 px scrolled header, its top 41 px are covered. Similarly `CmsPage` aside `lg:top-28`/Estimator aside `top-28` should use `min-[992px]:top-[76px]` (60 px sticky header + 16 gap) if you want pinned blocks aligned under the compact scrolled header; current 101/112 leaves a larger gap.

**P2-8 · Cleanup & verification** — remove unused ad-hoc breakpoint classes (`min-[1029px]`, `min-[1390px]` only where D'LIFE video uses it, `1600` etc. verify each), avoid `2xl:` (1536) and `xl:` (1280) in newly touched responsive classes, add Playwright assertions: at 992 all desktop nav + 3-col product grids + 3-col offers; at 1280 gallery 3/4 cols, home blogs 5; at 468 home/PageHero banners switch ratio; at 360 non-hero `firstSection.y >= 84`; at 1200 `body.scrollWidth <= 1200` for `/contact`; no nav switch between 992 and 1024; CTA/a11y tap size checks.

---

## 7. Cross-page consistency scorecard (same breakpoint)

| Check | 360 | 390 | 430 | 576 | 768 | 992 | 1024 | 1200 | 1280 | 1440 | 1600 | 1920 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Container gutters/content width | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | **❌ −280** |
| Banner ratios: ProductBanner/Offers | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Banner ratios: PageHero templates | **❌** | **❌** | **❌** | **❌** | **❌** | **❌** | **❌** | **❌** | **❌** | ✓ | **❌** | **❌** |
| Banner ratios: home hero | **❌ +56** | ✓ | **❌ −75** | **❌ +447** | **❌ +353** | **❌ +244** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Banner ratios: careers | +13 | ✓ | −16 | −77 | **+280** | **+187** | **+173** | **+100** | +67 | ✓ | −67 | −200 |
| H1 weight consistency across pages (`.dl-line-heading` vs hand H1) | ✓ bold | ✓ | ✓ | **❌ thin vs bold** | **❌ thin vs bold** | mixed | ✓ regular | ✓ | ✓ | ✓ | ✓ | ✓ |
| Product H1 size vs D'LIFE | ✓ | ✓ | ✓ | **❌ 22 vs 28** | **❌ 22 vs 28** | ✓* | ✓ | ✓ | ✓ | ✓ | model ❌ 34 vs 40 | model ❌ 34 vs 40 |
| Header desktop vs content desktop | mobile | mobile | mobile | mobile | mobile | **❌ split** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Footer columns vs D'LIFE | ✓* | ✓* | ✓* | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | **❌ content 1440 vs 1720** |
| Horizontal overflow | 0 | 0 | 0 | 0 | 0 | 0 | 0 | **37 px (contact)** | 0 | 0 | 0 | 0 |
| Rail vs content collision | **❌** | **❌** | **❌** | **❌** | ⚠ | n/a | **❌** | **❌** | **❌** | **❌** | ⚠ | ⚠ |

\* D'LIFE exact-992 glitch excluded; footer structure current verified at 08:50; footer content cramped at 576–1199.

---

## 8. Verification checklist after fixes

- [ ] At 360/390/430/576/768/992/1024/1200/1440/1920, measure first `<section>` height: home 672/728/803/281/375/484/500/586/703/937; default PageHero 627/679/749/201/268/346/357/419/503/670; careers 150/163/179/240/320/413/427/500/600/800; product-type 164/177/196/262/349/451/466/546/655/873.
- [ ] 468 px boundary: home and all PageHero/ProductBanner/OffersBanner switch ratio at 468; captions drop to 20/26, not 26/32.
- [ ] At 576/768/992 headings for offers/products/gallery/projects/videos/sitemap are **700 weight** (28/34 at 576/768; 34/38 ≥992 with clean 400 regular from 992); product H1s read 28 at 576/768 and 40 at 1441+; model H1 reads 40 at 1600/1920.
- [ ] At **992 px** nav/ticker/hamburger/desktop rail/footer 6-3-3 are all desktop; no 32 px window of 95 px purple mobile header under desktop page grids.
- [ ] At **1200 px** logo block is 160 px wide, gallery hub is 3 cols, interior gallery 4 cols, home blogs heading 40 px and 5-up, video band 650, completion steps 100/15, blog rows 2-col/tiles 3-col; at **1280** nothing new switches that should have happened at 1200.
- [ ] `/contact` at 1200: `document.body.scrollWidth === 1200`; mosaic right edge <= content right (1140) and right tile fully visible in `full-contact-1200.jpg`.
- [ ] Footer at 576/768/992/1024: addresses wrap only between words (no mid-word fragmentation); right column phone links not covered by rail at 390/1024.
- [ ] Fixed rail: at 390×900 tab bottom gap 181 px, glass bottom gap 181 px; 468–991 shows three 34 px icons; desktop 1440 glass spans ~428–562, button ~590–636; none of `our-products-1440.jpg`, `our-contact-1440.jpg`, `defect-sticky-project-1440.jpg`, `defect-sticky-estimate-1440.jpg`, `defect-footer-closed-1024.jpg` collisions remain.
- [ ] White-header routes at 360: `main` starts ≥84 px; 16 px top crop gone on `/products/.../ivory-arch`, `/offers/signature`.
- [ ] Home mobile order at 390: first editorial row appears before What We Do; normal order from 468.
- [ ] Gallery 390 after hydration: tile count lags DOMContentLoaded as 6 with no height collapse (CLS ≈ 0); testimonials mobile first render matches final carousel height.
- [ ] Referrals 360/390: "or WhatsApp us →" fully visible above the raised centre logo/bottom nav.
- [ ] Container 1920: content spans x100–1820 on home/footer/offers/gallery/sitemap; no page caps at 1440.
- [ ] Tap targets: all interactive controls ≥24×24 (dots/labels/footer), rail & primary icons ≥44 hit area.

---

## 9. Evidence index (selected)

| Purpose | Files under `/tmp/audit2/` |
|---|---|
| D'LIFE hero height proof | `ref-home-360/390/430/576/768/992/1024/1200/1280/1440/1920.jpg` |
| Ours home hero height/typography | `our-home-360…1920.jpg`, `full-home-390/576/768/1440.jpg` |
| Ours PageHero excess height vs ref | `our-gallery-768/992/1024/1200/1440/1920.jpg` vs `ref-gallery-*`; `our-offers-768/992/1024.jpg` vs `ref-offers-*`; `our-contact-768/1200/1440.jpg` vs `ref-contact-*`; `our-about-576/1024/1440.jpg` vs `ref-about-*` |
| Heading weight (400 vs 700) | `our-offers-768.jpg`, `our-gallery-768.jpg`, `our-products-768.jpg` vs `ref-offers-768.jpg`, `ref-gallery-768.jpg` |
| 992 split-brain | `our-offers-992.jpg`, `our-gallery-992.jpg`, `our-products-992.jpg`, `our-location-city-992.jpg` vs `ref-products-992.jpg`, `ref-home-992.jpg` |
| Contact 1200 overflow | `defect-contact-1200-mosaic.jpg`, `full-gallery-1200.jpg`, `ours-measure.json` (`contact@1200 bodySW 1237`) |
| Gallery 1200 columns | `full-gallery-1200.jpg` vs `ref-gallery-1200.jpg` (hub 3-up / interior 4-up in ref) |
| Blog 1024 cramped tiles | `our-blog-1024.jpg`, `defect-sticky-blog-1440.jpg` |
| Rail / footer collisions | `defect-scrollhome-1440.jpg`, `defect-sticky-project-1440.jpg`, `defect-sticky-estimate-1440.jpg`, `defect-footer-closed-390/576/1024.jpg`, `defect-footer-768.jpg`, `our-product-model-360.jpg`, `our-referrals-360.jpg` |
| Drawer 390 | `defect-menu-390.jpg` (330 px drawer, 50×50 close, all top items visible; body locked) |
| 1920 container cap | `our-offers-1920.jpg`, `our-sitemap-1920.jpg`, `our-gallery-1920.jpg` vs `ref-home-1920.jpg` |
| Raw metrics | `ours-measure.json`, `dlife-measure.json`, `probe-final.out`, `probe-2.out`, `probe-rail-both.mjs` output |

*End of report · analysis only · no application source changed by this audit.*
