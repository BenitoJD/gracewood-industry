# 03 - Offers parity audit: D'LIFE `/offers/` vs Gracewood `/offers` + `/offers/[slug]`

- **Date:** 2026-12-19
- **Scope:** D'LIFE `https://dlifeinteriors.com/offers/` (anchors `#essential`, `#eleganza`, `#eleganza-plus`), plus discovered detail routes `/offers/essential/`, `/offers/eleganza/`, `/offers/eleganza-plus/`; Gracewood `http://localhost:3000/offers`, `/offers/signature`, `/offers/craft`, `/offers/signature-luxe`.
- **Viewports measured:** 1440×900 desktop, 390×844 mobile (Playwright live DOM + computed styles; CSS verified against `/tmp/dlife-all.css`).
- **Screenshots reviewed:** `/tmp/pages/dlife-offers-1440.png`, `/tmp/pages/ours-offers-1440.png`, `/tmp/pages/ours-offer-detail-1440.png`, `/tmp/pages/dlife-silver-envoy-1440.png` (referral programme; ignored for this scope), plus new captures at 390px (`/tmp/pages/dlife-offers-390.png`, `/tmp/pages/ours-offers-390.png`, `/tmp/pages/ours-offer-signature-390.png`, `/tmp/pages/ours-offer-craft-390.png`, `/tmp/pages/ours-offer-signature-luxe-390.png`) and `/tmp/pages/dlife-offer-essential-1440.png`.
- **Analysis only:** no source files were changed. The only file written is this report.

---

## 0. Executive summary

1. **D'LIFE actually has two patterns, not one.**
   - `/offers/` (the linked, primary page, 8041px tall at 1440) is a single long anchored page: image-only inner banner → line-flanked H1 → 3 clean anchor cards (`#essential`, `#eleganza`, `#eleganza-plus`) → 3 stacked full-width package showpieces (full-bleed image + bottom-centered translucent title/price plate + cream panel with room-by-room inclusions in 2 CSS columns + 3 outlined CTA buttons) → "Buy Direct from Company & Save 30%" paragraph + 4 circular trust badges → footer.
   - `/offers/essential/`, `/offers/eleganza/`, `/offers/eleganza-plus/` also return 200 (WordPress `single-offers` template). They are **not linked from `/offers/`** (top cards are anchors) and **not in the sitemap** (only `/offers/` is). Their structure is literally the **same package showpiece rendered standalone** under a solid-white header: no heading, no cards, no trust badges, no FAQ, no form → footer. This is the exact blueprint for Gracewood's `/offers/[slug]`.
2. **Our `/offers` listing is missing D'LIFE's core content.** It has a polished hero, 3 summary cards, compare table, 3 customisation cards, FAQ accordion and callback band (4438px tall), but **no on-page package showpieces, no room-by-room inclusions, no price plates and no per-package CTA row**. A visitor cannot see or compare inclusions without leaving the listing.
3. **Our `/offers/[slug]` detail page looks like a different product from our listing and from D'LIFE.** It is a 6882px generic landing page: left-aligned `PageHero` using a *seeded gallery image instead of `pkg.heroImage`*, a sticky room-chip bar (61px), description + 3-image gallery, a 360px sticky sidebar card, 7 bordered room cards with check/sparkle icons and repeated "Included" labels, lead form, FAQ and 2-up cards. D'LIFE's equivalent detail template is a single hero-plate + cream 2-column inclusions panel + 3 outline buttons (1701px content section, 2867px full page including footer).
4. **Five P0 moves get us ~90% of the feel:**
   - Build one shared `PackageShowcase` component (image + bottom-centered `bg-white/65` title/price plate + `#f8f0e7` cream panel + 2-column plain-text room lists + 3-button outlined CTA row with left-to-right purple sweep hover).
   - Make `/offers` the D'LIFE anchored long page: image-only banner (`aspect-[428/745] md:aspect-[1920/670]`), line-flanked H1, desktop-only 3-card anchor row, 3 `<PackageShowcase id={pkg.slug}>` sections, "Buy Direct" 4-circle badge block; move our extras (compare table, made-to-fit, FAQ, callback band) **below** the package sections and quiet their typography.
   - Make `/offers/[slug]` = white header (no `.hero-under-header`) + the **same** `PackageShowcase` standalone (single package, `mode="detail"`), then our Gracewood extras below (customisation note, clickable footnotes, `#enquiry` lead form, FAQ, other packages). Delete the chips bar and sidebar/hero duplication.
   - Add the D'LIFE pricing/mobile behaviours: split `Sign / Amnt / Unit` display, diagonal strike line on the old price (D'LIFE uses a 2px rotated pseudo-element, not `line-through`), price row shown in the image plate on desktop, moved into the cream panel on mobile; below `min-[992px]` the top card row disappears and inclusions collapse behind a 142×39 `#dfd4bd` "View details" / "Close details" button.
   - Fix the current mobile sticky-chip bug (`top-16` leaves a 64px blank band because the mobile header is translated `-100%` and hidden) - it disappears entirely once the chips bar is removed from the D'LIFE-parity design.
5. **Keep Gracewood's differentiators, but relocate and restyle them.** Estimator CTA, compare table, transparent add-on prices, FAQ, lead form and footnote terms are real advantages over D'LIFE (D'LIFE's page has no on-page FAQ, no GST/terms, no form, no comparison). They belong **after** the package sections in D'LIFE's plainer visual language, not instead of them.

**Page metrics at a glance**

| Page | 1440 height | 390 height | Content width @1440 | Notes |
|---|---:|---:|---:|---|
| D'LIFE `/offers/` | 8041px | 4995px (all 3 collapsed) | 1320px (x=60..1380) | Footer 1025px desktop / 1707px mobile |
| D'LIFE `/offers/essential/` | 2867px | ~1900–3300px (collapsed/expanded) | 1320px | Detail = one package section + footer |
| Gracewood `/offers` | 4438px | 6044px | 1320px (`container-page` 1380 max, 30px gutter) | No package sections |
| Gracewood `/offers/signature` | 6882px | 9013px | 1320px (main); 920px + 360px grid | Long-form sales page |

---

## 1. D'LIFE `/offers/` - complete structure (desktop 1440 & mobile 390)

### 1.1 Shell, header, fixed rails, global behaviour

| Item | Measured value |
|---|---|
| Font | `Roboto, sans-serif`, base 16px, body `#212529`, secondary `#4c4c4c` |
| Container | Content 1320px wide at 1440 (`x=60..1380`); 20px gutters on mobile (`x=20..370`) |
| Header on `/offers/` | `position: absolute; top: 0; height: 101px` (desktop) / `84px` (mobile). **Not sticky** - it scrolls away (`top: -1500` at scrollY 1500). Transparent over the banner. |
| `scroll-behavior` | `html { scroll-behavior: smooth }` |
| Fixed right rail `.fixedRit` | Desktop: `position: fixed; right: 0; top: 495px; width: 57px; z-index: 99` - glass column with round WhatsApp + Send Mail buttons and a detached purple `#814882` vertical "Free Estimate" tab. Mobile: only the purple "Free Estimate" tab, `39×104px` at `top: 475px`. |
| Fixed mobile bottom nav `.fixedBottom` | `390×72px`, fixed bottom, `z-index: 99` - `COMPANY / OFFERS / GALLERY / MENU` with center logo. (Gracewood already has `MobileBottomNav` + `FixedRail` equivalents.) |
| Body / page wrapper | `body` bg `#fff`; `#pageWrapper.offersPage` height 7016px (ends at footer). |
| Footer | Shared site footer; bg `#ececec`, desktop `h=1025`, footer bar `#4c4c4c` with purple logo, social icons. |

### 1.2 Section order on `/offers/`

| # | Section / selector | Desktop 1440 rect (y, h) | Mobile 390 rect (y, h) | Notes |
|---|---|---|---|---|
| 1 | `#InnerBanner` | y 0, h 503 | y 0, h 679 | Image-only hero banner |
| 2 | `#PackageOffers` | y 503, h 6513, `padding: 60px 0 85px` | y 679, h 2609, `padding: 35px 0 50px` | Wraps the entire offers content |
| 2a | `> .HeadingSec.cntr.linez` | y 563, h 38 | y 714, h 56 | Line-flanked H1, centered |
| 2b | `.infoBox` | hidden ≥992 | y 795, h 220 | Intro paragraph, mobile-only |
| 2c | `.packagesListingSec` | y 643, h 406 (`margin-top: 50px`) | `display: none` | 3-column anchor cards row |
| 2d | `.offerPackageSec` | y 1081, h 5333 (`margin-top: 40px`) | y 1050, h 1286 (`margin-top: 35px`) | 3 stacked package showpieces |
| 2e | `.companySpecSec` | y 6502, h 429 (`margin-top: 88px`) | y 2396, h 842 (`margin-top: 60px`) | "Buy Direct…" + 4 circles |
| 3 | Footer | y 7016, h 1025 | y 3288, h 1707 | Shared |

### 1.3 `#InnerBanner` - image-only hero

- **DOM:** `<section id="InnerBanner"><div class="imgBx"><picture><source media="(min-width: 468px)" …><img …></picture></div><div class="caption"><div class="container"><div class="title"><strong></strong><br><span></span></div></div></div></section>`
- **Caption is empty** on `/offers/` - no H1, no copy, no buttons over the image. The header sits transparent on top of it.
- **Desktop:** image `1920×670` → rendered `1440×503` (`object-fit: cover`). **Mobile:** mobile crop `428×745` → rendered `390×679`.
- **Exact responsive ratio:** desktop `aspect-ratio: 1920 / 670`; below 468px `428 / 745`.
- All text/heading of the page starts **below** the image.

### 1.4 Heading + intro (`.HeadingSec.cntr.linez` / `.infoBox`)

- **H1:** `Premium Package Offers for Interior Design in India` (+ empty `<span>`).
- **Desktop (≥992):** centered, `34px / 38px`, `font-weight: 400`, `#000`, `width: fit-content`, `margin: auto`, `padding: 0 32px`, `background: #fff`, `position: relative; z-index: 1` sitting on a full-width 1px `#ddd` line (`::before`, `top: 50%; left: 0; width: 100%; height: 1px`). This is the "linez" effect.
- **Mobile (<992):** hairline hidden, heading `22px / 28px`, `font-weight: 700`, `padding: 0 12px`, `margin-bottom: 25px`, wraps to 2 lines (h=56px).
- **Intro paragraph `.infoBox p`:** `16px / 26px`, `#4c4c4c`, `text-align: justify`, `margin-bottom: 30px`. **Hidden on desktop ≥992** (`display: none`); visible only below 992 (`15px / 22px` on mobile) between the H1 and the first package. On desktop this copy is deferred to the "Buy Direct" section.

### 1.5 Top package cards (`.packagesListingSec`)

**Desktop only (≥992); hidden entirely at ≤992.**

- **Row:** `.packagesListing` = `display: flex; flex-wrap: wrap; margin: -8px;` inside container. Each `.item` = `width: 33.3333%; padding: 8px` → at 1440 each item 445.33px, card 429.33px wide. `margin-top: 50px` above the row.
- **Card is one anchor** `<a href="#essential" class="PackgBox">` (likewise `#eleganza`, `#eleganza-plus`) - no buttons, no highlight bullets, no badges, no save pill.
- **Card dimensions at 1440:** `429 × 390px`; image box `429 × 280px` (ratio ≈ 1.53); `.CBox` `h=110px`.
- **Shadow:** not around the whole card - `.CBox::before` is an absolute `225px`-tall strip at card bottom with `box-shadow: 0 3px 25px rgba(0,0,0,.1)` behind the white panel. Card bg white, square corners.
- **Hover:** `.PackgBox:hover .ImgBox::after` = diagonal white shine sweep (`linear-gradient` band, `skewX(-25deg)`, rotated from `left:-100%`, `animation: shine .95s`, opacity `.7`) - implemented in our repo as `.pack-shine`. No image zoom on hover in D'LIFE.
- **Title plate `.TitleBox`:** absolute, bottom-anchored, centered, `width: fit-content; min-width: 265px; min-height: 110px; padding: 18px 13px 10px; background: hsla(0,0%,100%,.65); text-transform: uppercase; display: flex; align-items: center; justify-content: center;` At 992–1199 min-width 265px; 576–991 235×100; <576 192×80.
  - `.Sub` (e.g. "Everything", "Plus"): `26px`, normal weight, `#000` (scales 17 → 20 → 23 → 26 → 35px depending on breakpoint).
  - `.Main` (package name, e.g. "ESSENTIAL"): `35px`, `font-weight: 900`, `#b7000c` (D'LIFE's red - Gracewood should substitute our `evergreen #814882` to stay on-brand).
- **Price row (in `.CBox`, centered):** `display: flex; justify-content: center; align-items: center; margin-bottom: 5px;`
  - `.label` "OFFER": `15px` (at 1440; 14px mobile, 17px ≥576), `#4c4c4c`, uppercase, `margin-right: 15px`.
  - `.APrice` (old price): `22px` at 1440 (17/20/23/26 by breakpoint), `#4c4c4c`, normal; **strike is a pseudo-element**: `::after { left:0; top:50%; width:100%; height:2px; background:#d80f0f; transform: rotate(10deg) translateY(-50%) }` - a diagonal red slash, not a text-decoration line-through.
  - `.CPrice` (offer price): `25px` computed at 1440 (21/24/27/31 by breakpoint), `font-weight: 600`, `#814882`; unit `Lac*` is a smaller `.Unit` span (`21px` at 1440; `14/16/19/21px` by breakpoint, normal weight, `margin-left: 8px`).
  - `.APrice` and `.CPrice` gap: `margin-right: 17px`; `.Sign` (₹) uses "Source Sans Pro".
- **Tagline (`.Txt`):** `14px` at 1440 (12px mobile, 13px ≥576), `#000`, `uppercase`, centered, e.g. `ESSENTIAL WOODWORK FOR A 2BHK`.
- **CBox padding:** `25px 15px 35px` at ≥992; `22px 15px 28px` below.

### 1.6 Package showpieces (`.offerPackageSec` → `.offerListingSec`)

Three stacked articles: `<div class="item" id="essential">`, `#eleganza`, `#eleganza-plus` (Gracewood: `#craft`, `#signature`, `#signature-luxe`). Each is:
`<div class="PackgBox"><div class="ImgBox"> image(s) + <div class="TitleBox">…</div></div><div class="CBox [hide on mobile default]"> price/tagline (mobile only) + ViewMore button (mobile only) + .cntdiv > .cntSec (incl.) + .BtnGrp (3 buttons)</div></div>`

**Spacing between packages:** each `.item:not(:last-of-type)` `margin-bottom: 32px` at ≥992, `28px` below; section `margin-top: 40px` desktop (cars row above), `35px` mobile.

**Image / hero block (`.ImgBox`):**

| Breakpoint | Height | Notes |
|---|---|---|
| <576 | `260px` | width 350px at 390 viewport (20px gutters); mobile crop image (`mobImg`, ≤767) |
| ≥576 | `320px` | |
| ≥768 | `380px` | Desktop image (`deskImg`, ≥768) |
| ≥992 | `calc(100vh - 94px)` | **At 1440×900: 806px tall × 1320px wide.** Full-bleed *inside* the 1320px container (not edge-to-edge viewport). `object-fit: cover`. |

- `.ImgBox { position: relative; overflow: hidden }`, `text-align: center`.
- No overlay gradient. No border radius (square).

**Image title/price plate (`.TitleBox`) on showpieces:**

- Absolute bottom-center: `left: 0; right: 0; bottom: 0; margin: auto; width: fit-content; min-width: 600px` (≥992) / `min-width: 260px` (<992; measured 260×83 at 390, `top: 177px` inside 260px image).
- `background: rgba(255,255,255,0.65); padding: 18px 13px 10px; text-align: center; text-transform: uppercase;`
- Desktop contents: optional `.Sub` (`26px`, normal, black) → `.Main` package title (`35px`, 900, `#b7000c`, at 1440; 30px 992–1199, 26px 576–991, 23px <576) → `.Txt` tagline (`15px` at 1440, `14px` at 992, hidden <992) → `.PriceBox` (`.label` 17px, `.APrice` 26px with diagonal strike, `.CPrice` 31px/600 `#814882` + unit; 45px tall). Plate measured `600×183px` including the eyebrow (Sub); `600×153px` without Sub.
- **Mobile (<992):** `.Txt` and `.PriceBox` inside the plate are `display: none`. Plate shows only Sub (`17px`) + Main (`23px/900`), e.g. "EVERYTHING / ESSENTIAL", `260×83px`.

**Cream panel (`.CBox`):**

| Breakpoint | Padding | Text align | Background |
|---|---|---|---|
| <992 | `22px 12px 26px` | center | `#f4f2ee` when collapsed (`.hide`), `#f8f0e7` when expanded |
| ≥992 | `55px 32px 55px` | left | odd items (1st, 3rd): `#f8f0e7`; even item (2nd): `#f4f2ee` |
| ≥1200 | `75px 58px 75px` | left | same |
| ≥1441 | `95px 80px 90px` | left | same |

- `.CBox::before` shadow strip disabled on offers page (`.offersPage … CBox::before { display:none }`).
- Desktop hides the CBox's own `.PriceBox` and `.Txt` (those live in the image plate); mobile hides the plate's price/tagline and shows them here.
- **Inclusions `.cntSec`:**
  - `margin` of wrapper `.cntdiv`: desktop 0; mobile `45px 0 20px`.
  - **Desktop ≥992:** `column-count: 2` (CSS multi-column; default column-gap 16px inside 1204px content → each column 594px at 1440). DOM order fills column 1 then column 2 (Essential: col 1 = Foyer, Living, Dining, Master; col 2 = Guest, Modular Kitchen). Each room block `.item:not(:last-of-type) { margin-bottom: 35px }`.
  - **Room heading `h3`:** `22px`, `font-weight: 500`, `line-height: 33.6px` (1.5×), `margin-bottom: 8px`, `#000`, uppercase text (`FOYER`, `LIVING ROOM`, …). Mobile: `20px/24px`, weight 500, centered, `margin-bottom: 12px`. ≥1441: `24px`.
  - **List `ul li`:** default disc bullets desktop (left aligned); `17px`, weight 400, `#000`, `line-height: 20px` (1.18–1.5 normal since body 1.5), `li:not(:last-of-type) { margin-bottom: 8px }`. ≥1441: `18px`. Mobile: `16px`, centered, **no bullets** (`list-style: none`).
  - **Nested sub-list `.subCnt` (D'LIFE's kitchen "Accessories"):** `margin-top: 30px; padding-left: 15px`; `h5` = `18px`, normal weight, `line-height: 24px`, `margin-bottom: 10px`, `#000`; inner `li` = `15px` mobile / `16px` ≥992. This is the ready-made pattern for Gracewood's **optional add-ons** and warranty/brand notes.
- **CTA row (`.BtnGrp`):**
  - `display: flex; flex-wrap: wrap; justify-content: center; padding-top: 45px` (mobile) / `70px` (≥992) / `95px` (≥1200) / `125px` (≥1441); negative margins `-10px` on items (`padding: 10px` each; mobile `-6px` / `padding: 6px` and full-width items).
  - Three buttons, desktop min-widths: **306px**, **292px**, **320px**; `height: 58px` (55px mobile); `border: 1px solid #814882`; `background: #fff`; `color: #000`; `font-size: 16px`; `padding: 0 30px`; `width: fit-content`; square corners; no border-radius. Mobile: `width: 100%; height: 55px`.
  - Content: `<span>Label</span>` with `padding-right: 20px`, then a 22px purple icon (play icon 15px). No gap property - spacing is the span's right padding.
  - **Hover (`.hoveranim`):** `::before` absolute inset 0, `background: #814882` falling back to `#996c9a`, `transform: scaleX(0); transform-origin: right; transition: transform .6s ease;` on hover → `scaleX(1); transform-origin: left`. Label turns `#fff`, icon turns white (`filter: brightness(10)` / white). Same sweep as our `.btn-sweep`, but ours uses `rounded-control` + `font-medium` - D'LIFE offer buttons are square, regular weight, black-text/white-bg outlined.
  - D'LIFE labels/links: **Frequently Asked Questions** (qst icon, 22px) → `https://dlifeinteriors.com/faq/` · **View Package Video** (play icon, 15px, fancybox YouTube modal - videos `OBY3wXjc97E`, `qbGDyBQ2_Pw`, `e-tbqufn6-M`) · **Contact Us for More Details** (phone icon, 22px) → `https://dlifeinteriors.com/contacts/`.
- **Mobile collapse (`CBox.hide` + `.ViewMore`):**
  - Markup ships `.CBox.hide`; CSS confines collapse to `@media (max-width: 992px)`: `.CBox.hide .cntdiv { display: none }`. On desktop `.hide` has no effect, so inclusions + buttons are always visible and `.ViewMore` is `display: none` (≥992).
  - Mobile default card height `410px` = image 260 + CBox 150 (price row ~24px, tagline 14px, "View details" 142×39 with 20px top margin, padding 22+26).
  - `.ViewMore` button: `min-width: 142px; height: 39px; background: #dfd4bd; color: #000; border-radius: 5px; font-size: 15px; margin: 20px auto 0;` + 12px-wide chevron SVG (down). Also carries `.hoveranim` sweep. Label changes to **"Close details"** with an up chevron (`extend` class) when open.
  - jQuery handler: `$(".ViewMore").click(function(){ $(this).parent(".CBox").toggleClass("hide"); var a=$(this).toggleClass("extend"); …swap label+icon… })` - one independent toggle per package.
  - Expanded mobile height measured `1571px` (content 1161px added): CBox bg becomes `#f8f0e7`, price/tagline stay at top, Close button stays directly under them, then centered single-column inclusions, then 3 stacked full-width outline buttons (55px tall, 12px vertical rhythm, 100% minus 24px panel padding = 326px wide at 390).

### 1.7 "Buy Direct" trust block (`.companySpecSec`)

- **Wrapper:** `margin-top: 88px` (desktop) / `60px` (mobile); container 1320px, padding 0 60px (20px mobile).
- **Heading block `.HeadingSec.cntr`:** `margin-bottom: 50px` desktop / `40px` mobile; `text-align: center`.
  - Desktop H2 (`h2.deskText`): `Buy Direct from Company & Save 30%` - `34px / 38px`, `font-weight: 400`, `#4c4c4c`, `margin-bottom: 30px`; "Save 30%" span `font-weight: 500`.
  - Mobile H2 (`h2.mobTxt`, hidden ≥768): `Buy Direct - 30% Discount<br><span>On Offer Packages</span>` - `22px / 28px`, weight 700, black; margin-bottom 20px.
  - Paragraph `.infoBx p`: `16px / 26px` desktop (`15px / 22px` mobile), `#4c4c4c`, **`text-align: justify`**, width 1280px desktop (h=156px), 350px mobile (h=440px). Copy explains factory price, customisation, removing an item and picking a more suitable one, additions charged extra after measurement.
- **Badges `.companySpecListing`:** flex wrap, centered.
  - Desktop item width = 25% via content padding: item 195px = Round 155 + padding 0 20px. Round `155×155px` at 992–1440 (`125px` mobile, `140px` 468–575, `200px` ≥1441, `230px` ≥1551); `border-radius: 50%`; `border: 1px solid #e2e2e2`; `padding: 8px`; flex centered.
  - Default: `background: #fff`; `.Title` `20px`, weight 700, `#814882`, `margin-bottom: 3px`; `.Sub` `16px`, `#4c4c4c`. Hover: bg `#814882`, both white.
  - **First item `.active`:** bg `#814882`, white text (always solid).
  - Mobile: 2×2 grid inside `max-width: 300px` (≤390) / 330px (≤468); item width 50%, `padding: 9px 15px`; Round `125×125px`; `.Title` `17px`, `.Sub` `13px`; non-active rounds use `background-color: rgba(129,72,130,.2)` (soft lilac) with purple title/dark sub; active first stays solid purple.
  - Labels: `100% CUSTOMIZED` (active) · `PREMIUM QUALITY` · `ON-TIME DELIVERY` · `LIFE-TIME SERVICES`.

### 1.8 Interactions inventory (what exists and what doesn't)

| Interaction | D'LIFE `/offers/` | Implication for Gracewood |
|---|---|---|
| Anchor jump from top package cards | Yes: `<a href="#essential">`, smooth scroll (`scroll-behavior: smooth`), landing target top = 0 (header is not fixed, so no scroll-margin needed in D'LIFE). | Our scrolled header is fixed 60px tall on desktop (hidden on mobile), so our anchor targets need `scroll-mt-[60px] lg:scroll-mt-[60px]` (or dynamic) to avoid the header hiding the image top. |
| Sticky/anchor side nav, tabs, per-room accordions | **None.** No sticky chip bar, no tabs, no per-room accordion, no sticky price bar. | Do not add these; D'LIFE's calm scroll is the point. |
| Mobile expand/collapse | One `View details` toggle per package; label swaps to `Close details`; single-column centered inclusions + stacked full-width CTA buttons appear. | Reimplement with accessible state (`aria-expanded` / `aria-controls`) or CSS; keep exact 142×39 button and panel colour switch. |
| Button hover | `.hoveranim` sweep `#996c9a` from left, 0.6s ease; label + icon to white. | Reuse `.btn-sweep` semantics but square corners, regular weight, black label on white outlined button, purple icons. |
| Card hover | Diagonal white shine sweep on image (`.PackgBox:hover .ImgBox::after`), 0.95s; no zoom, no lift. | Our `pack-shine` is correct; remove zoom/translate extras on D'LIFE-parity cards. |
| Badge hover | Circles fill purple, text white (`.3s`). | Same. |
| Sticky header | None - header is absolute and scrolls off. Only `.fixedRit` stays fixed. | Our global header sticks after 400px scroll; keep global behaviour, account for offsets. |
| Reveal animations | `data-aos="fade-up"` on top cards, each package box, and badge items (AOS library). | Our `<Reveal>` component already mirrors AOS fade-up; wrap cards/sections gently, never hide content natively. |
| Video | Opens YouTube in a Fancybox lightbox from `View Package Video`. | Gracewood has `videoUrl` field (currently null for all 3 packages). Either seed video URLs or swap that slot for "Customise & See Live Estimate" → `/estimate?pkg=slug` (recommended). |
| FAQ | Button links out to global `/faq/` page; no accordion on `/offers/`. | Our on-page FAQ accordion can remain as a below-the-packages extra (our improvement), or link to `/faq`. |

### 1.9 D'LIFE's three packages (content reference)

| Anchor | Title / eyebrow | Tagline | Old → Offer | Save | Rooms / items | Video |
|---|---|---|---:|---:|---|---|
| `#essential` | ESSENTIAL (eyebrow "Everything") | Essential woodwork for a 2BHK | ₹8.85 → ₹6.37 Lac* | 28% | 6 rooms / 15 items | `youtu.be/OBY3wXjc97E` |
| `#eleganza` | ELEGANZA | Detailed woodwork for a 3BHK | ₹15.84 → ₹11.41 Lac* | 28% | 7 rooms / 21 items + 6 named accessories | `youtu.be/qbGDyBQ2_Pw` |
| `#eleganza-plus` | ELEGANZA PLUS (eyebrow "Plus"; in the last-of-type showpiece plate "PLUS" is rendered lighter `#d45b5b` beside ELEGANZA on desktop and hidden on mobile) | Woodwork & beautifications for a 3BHK | ₹24.03 → ₹16.82 Lac* | 30% | 7 rooms / 43 items + 6 named accessories | `youtu.be/e-tbqufn6-M` |

Room headings used: `FOYER`, `LIVING ROOM`, `DINING ROOM`, `MASTER BEDROOM`, `GUEST BEDROOM`, `MODULAR KITCHEN` (Essential); Eleganza adds `KIDS ROOM` and keeps `MODULAR KITCHEN`; Eleganza Plus uses `KIDS BEDROOM` and just `KITCHEN`. Every item is plain text, no quantities column, no prices, no checkmarks (quantities are embedded in the label, e.g. "Briano dining chair (3 Nos)").

**D'LIFE detail routes** (`/offers/essential/`, `/offers/eleganza/`, `/offers/eleganza-plus/`):

- All three return HTTP 200 and are the same WP `single-offers` template (`body` classes `whiteHeader`, `#pageWrapper.blogPage.DetailPage.offersPage`). Not linked from `/offers/` and absent from `page-sitemap.xml` (only `/offers/` is listed).
- **No H1-ish heading section, no cards row, no line heading, no intro paragraph, no badges, no FAQ, no form.** Page = white header → `#PackageOffers` → one `.offerPackageSec` with one `.item#<slug>` → `.PackgBox` → footer. (`#PackageOffers` keeps `padding: 60px 0 85px` desktop / `35px 0 50px` mobile.)
- **Header:** solid white via `.whiteHeader` (desktop 101px, mobile 84px), `#Header::before { display:none }` (no gradient overlay). In flow/absolute at top, not sticky; no transparent overlay.
- **Page spacing:** `pageWrapper.DetailPage` bg `#f8f8f8`, `margin-top: 141px` desktop (offset for the 101px header + 40px), `#PackageOffers` top padding 60 + `.offerPackageSec` margin-top 40 → first image starts at `y=241px` on 1440. Mobile: header 84px, no extra gap, `#PackageOffers` starts at y=84 with 35px top padding, `.offerPackageSec` at y=154 (20px gutters, item 350px wide).
- **Desktop 1440 measurements:** single image `1320×806` at x=60; `.TitleBox` 600px wide, bottom-centered (h=153 without Sub: Main 35px/900 `#b7000c`, Txt 15px, PriceBox label/APrice/CPrice); `.CBox` `1320×710`, bg `#f8f0e7`, padding 75×58; `.cntSec` 2 columns (`column-count: 2`), 6–7 room blocks; `.BtnGrp` padding-top 95px, 3 buttons 58px tall (FAQ 306px / video 292px / contact 320px); total section h=1701px; footer begins after; **full page 1440×2867px.**
- **Desktop markup note:** `.CBox` still carries class `hide` in the markup, but the collapse rules are inside `max-width: 992px`, so the panel is fully visible on desktop (verified computed: cntdiv `display: block`, column-count 2, ViewMore `display: none`).
- **Mobile 390:** header 84px, section y=84, `.offerPackageSec` y=154, item `350×410px` **collapsed** (`CBox.hide` → `#f4f2ee`, image 260px, plate 260×83, price row + 12px tagline + `View details` 142×39). At ≤992 CSS also lowers logo/hero; H1 absent. Tapping "View details" expands centered room list + 3 stacked outline buttons (55px, 100% width) exactly like the listing.
- **Takeaway:** D'LIFE's detail template is intentionally the *single showpiece section*. Gracewood should copy this for the top of `/offers/[slug]`, then append our value-add sections below (lead form/FAQ/extras) in the same calmer visual language.

---

## 2. Gracewood current implementation - what we have today

### 2.1 `/offers` listing (`src/app/(frontend)/offers/page.tsx`)

| # | Section | Source / styles | Measured @1440 | Measured @390 | Notes |
|---|---|---|---|---|---|
| 1 | `PageHero` | `components/layout/PageHero.tsx`; `hero-under-header`; eyebrow "Package offers"; H1 "Clear packages. / Honest prices." (52px desktop); paragraph; 2 CTAs | h=588 (0–588); H1 y=234, 52px/57.2px, weight 500; 2 buttons (brass + white outline) | h≈600+; H1 30px; CTAs stack full-width | Banner is 1400×900-ish gallery photo; hero carries the page's only H1 and CTAs; `.dl-banner-title em` forces second line white light (`.text-brass-light` overridden by CSS `#fff !important`). |
| 2 | Package cards | `Section tone="canvas"` `py-12 md:py-20`; centered H2 `text-[24px] md:text-[34px]` with hairline span; subtitle 15px; `.snap-rail` 3-col grid ≥1024; `PackageCard` (`components/cards/Cards.tsx`); disclaimer 12px | section y=588 h=940; heading y=668 34px/46.75px; sub 15px; cards 424px wide, image 424×283 (`aspect-[536/358]`), card ~589px tall; full cards with badges ("Offer", "MOST POPULAR"), "Save 28%" pill, eyebrow + title 27px/500, price row (Offer 13px + old 18px line-through + new 22px/600 purple), tagline 13.5px, meta line 12px, 3 highlight bullets with purple check, 2 buttons | hidden-below-lg: `.snap-rail` becomes horizontal snap rail; each card `flex: 0 0 min(84%, 340px)` (full card content, only ~1.05 cards visible); "Swipe to compare packages" hint | D'LIFE parity styling is partially present but content and interaction architecture differ (see §3). |
| 3 | Compare table `#compare` | `Section tone="sand"` `py-12 md:py-20`; `SectionHeading` uppercase `text-display-md` (36.8px), eyebrow "Side by side"; table `min-w-[720px]` in `overflow-x-auto rounded-card border`; rows Offer price, Rooms covered, Included items, Best for, Highlights | y=1528 h=783; table 1318×429; H2 36.8px uppercase | full-width section; table horizontally scrolls inside card; inner table squeezed into 350px viewport with columns cut off (Craft column visible, others require sideways swipe) | **Not in D'LIFE.** Keep as below-the-fold differentiator, but restyle headings (no uppercase 36px eyebrow-heavy style) and fix mobile readability. Also "Included items" counts optional items (14/26/46) while detail page counts included-only (e.g. Signature 23) - inconsistent. |
| 4 | Made to fit you | `Section tone="canvas"`; grid `lg:grid-cols-[0.9fr_1.1fr]`; eyebrow "Made to fit you"; H2 40px "A package is a starting point, not a cage"; paragraph; purple CTA "Customise in the estimator →"; 3 bordered cards (01 Remove, 02 Add, 03 Upgrade) p-5 | 2-col, 3 cards ~177px wide | stacked; CTA full-width; cards single column | **Not in D'LIFE** (closest = "Buy Direct" paragraph). Useful; relocate below parity blocks. |
| 5 | Pricing questions FAQ | `Section tone="sand"`; grid `0.8fr/1.2fr`; eyebrow; H2 3xl/2.4rem; paragraph; "Read all FAQs" link; `Accordion` (`components/ui/Accordion.tsx`, native `<details>`, `defaultFirst`) | FAQ card right ~740px wide | single col; accordion below intro | **Not on D'LIFE offers page** (D'LIFE button → `/faq/`). Keep below parity blocks. |
| 6 | `CtaBand` `#callback` | `components/sections/CtaBand.tsx`; purple bg with radial gradients + grain, `py-14 md:py-20`; eyebrow; uppercase `text-display-md`; 3 checks; phone + WhatsApp; right `LeadForm compact` white card | y=3190 h=561; H2 36.8px uppercase | stacked; long form card | Our strongest conversion block. Keep at page end (D'LIFE has no on-page form). Primary purple `#814882` + yellow submit matches palette. |
| 7 | Footer + FixedRail + MobileBottomNav | shared | Fixed rail visible right edge; purple "Free Estimate" tab over rail | bottom nav + rail over content (same as D'LIFE) | Already D'LIFE-inspired. |

**Listing diagnosis:** The page has good Gracewood content but D'LIFE's *core* is absent: no package showpieces, no inclusions, no price plates, no per-package CTA row and no "Buy Direct" trust circles. Instead the top cards carry all the info in a heavy card format, and the H1/copy sits in a hero that D'LIFE keeps purely photographic.

### 2.2 `/offers/[slug]` detail (`src/app/(frontend)/offers/[slug]/page.tsx`)

| # | Section | Key implementation | Measured / behaviour |
|---|---|---|---|
| 1 | `PageHero` | `eyebrow={`${pkg.eyebrow || 'Package'} · ${pkg.bhk}`}`, title `pkg.title`, description `pkg.tagline`; **no `image` prop passed** → `PageHero` picks a gallery image seeded by title, so the hero photo is not the package hero image (e.g. Signature card image ≠ detail hero image) | 1440: h=549; title 52px; price 48px yellow `#fcc524`, old price 18px `canvas/50 line-through`, brass Save badge, meta 12px; CTAs: brass "Customise & see live estimate" (`/estimate?pkg=…`) + outline "Get exact quote" (`#enquiry`) |
| 2 | Sticky room chip bar | `div.sticky top-16 z-30 … md:top-[6.75rem]`; "Jump to" + pill link per room | 61px tall. At scroll ≥400: header becomes `fixed` **60px** tall desktop; bar top = 108px → 48px dead gap. Mobile: header is `fixed` but translated `-100%` (hidden), bar top = 64px → **64px blank band at top of viewport with content scrolling underneath**. 7 chips overflow horizontally at 390. **Not in D'LIFE.** |
| 3 | Overview + gallery | Left column `lg:col-start-1`; description 18px; if `gallery.length>1`: one 16/10 image + two 16/10 images | 1440: description at y=674, gallery 920px wide (871px tall), 360px sidebar on right y=674 |
| 4 | Sticky aside card | `aside lg:sticky lg:top-36 col-start-2 row-span-2`; card border-line, shadow-soft; hero image 16/10; eyebrow/bhk, title 24px, price 36px purple + old 14px line-through, meta 12px, 3 green BadgeCheck bullets, 4 stacked CTAs (purple "Get this package: exact quote", outline "Customise & estimate", green WhatsApp h-11, phone link), optional video link | 1440: `x=1020 w=360`, `top-36` = 144px (60px header + 84px gap). At 390: this card is in normal flow *between* the gallery and the room list (after 3 stacked images), creating a very long pre-inclusions scroll. **Not in D'LIFE.** |
| 5 | Room cards | `rooms.map` → `<section id={anchor} class="scroll-mt-36 rounded-card border bg-card">`; header strip `bg-canvas/60` with room name 24px + "N included" 12px; rows `divide-y py-3.5`: green Check or purple Sparkles, item name 15px + qty muted, brand pill (`bg-sand uppercase 11px purple`) + warranty note, right column "Included" or "Add-on · +₹9,000" | 1440: each card 920px wide; Signature ~7 stacked bordered boxes with 26 rows → 1770px of repetitive rows; identical "Included" repeated 23 times. At 390: cards full width, text wraps, add-on price and label share a cramped row. |
| 6 | Make it yours | `customisationNote` in `rounded-card border-brass/40 bg-sand/70 p-6`; H2 20px | 920px wide |
| 7 | Terms & notes | footnotes box `rounded-card border bg-card p-6`; 12px uppercase muted label; 3 bullets with purple marks | 920px wide |
| 8 | Lead form `#enquiry` | `Section tone="sand" py-12 md:py-16 id="enquiry" class="scroll-mt-24"`; grid `0.85fr/1.15fr`; eyebrow "Get an exact quote"; H2 38.4px "Interested in {title}? Let's price your home."; 3 star bullets; `LeadForm` multi-step (source `package_enquiry`, packageInterest, snapshot, title "Get the {title} package", subtitle, submit "Get my exact quote") | 1440: y=4187 h=670; form card right (properties/home-size chips, step 1 of 3) |
| 9 | FAQ | `Section tone="canvas"`; bespoke `<details name="pkg-faq">` cards (not the shared `Accordion` component), 6 cost FAQs, "+" text icon, none open by default | Left heading + right stacked cards |
| 10 | Other packages | `Section tone="sand"`; eyebrow + H2 3xl "Compare with other options"; "Compare all →"; 2-col grid of full `PackageCard`s (featured/no `featured` prop → Signature card loses ring) | 1440: 2 cards 648px wide, huge (~720px tall); 390: stacked full cards |
| 11 | Footer + rails | shared | |

**Detail diagnosis:** D'LIFE's own detail template is a clean single package showpiece under a white header. Ours reinvents the offer as a long generic sales page with a different visual language from `/offers`: left-aligned promobanner hero (and wrong image source), sticky chips bar with anchor offsets that don't line up with our fixed header, sidebar conversion card, 7 bordered checklist cards, then repeated conversion sections (hero CTAs + sidebar CTAs + form). It is 6882px at 1440 vs D'LIFE's 2867px.

### 2.3 Gracewood package data available today

Queried from `/api/packages?depth=3`:

| Field | craft | signature | signature-luxe |
|---|---|---|---|
| Title / eyebrow | Craft / "Everything you need" | Signature / "Most popular" | Signature Luxe / "The complete home" |
| BHK / badge / people | 2BHK / - / "Ideal for a young family or first home" | 3BHK / "Most popular" / "Ideal for a family of 4–5" | 3BHK / - / "Ideal for families who want a move-in-ready home" |
| Tagline | Essential woodwork for a 2BHK | Detailed woodwork for a 3BHK | Woodwork & beautification for a 3BHK |
| Original / Offer / Save | ₹7,85,000 → ₹5,65,000 / **28%** | ₹15,80,000 → ₹11,40,000 / **28%** | ₹23,80,000 → ₹16,50,000 / **31%** |
| `formatLakh` output | ₹7.85 Lac → ₹5.65 Lac | ₹15.8 Lac → ₹11.4 Lac | ₹23.8 Lac → ₹16.5 Lac |
| Rooms | 5: Foyer, Living Room, Dining Room, Master Bedroom, Modular Kitchen | 7: Foyer, Living Room, Dining Room, Master Bedroom, Kids Room, Guest Bedroom, Modular Kitchen | 7: Foyer, Living Room, Dining Room, Master Bedroom, Kids Room, Guest Bedroom, Modular Kitchen |
| Items (total / included / optional) | 14 / 11 / 3 (optional: Pooja unit +₹22,000; Loft +₹15,000; Chimney & hob +₹38,000) | 26 / 23 / 3 (optional: Round mirror & wall ledge +₹9,000; Lined curtains +₹26,000; Accent wall panelling +₹34,000) | 46 / 46 / 0 |
| Brand / warranty metadata | Hettich 6 Nos (15-yr warranty*), Faber chimney & hob (manufacturer warranty) in Kitchen | same | same |
| Gallery | `heroImage` + `gallery` (1400×900 media each; Signature has 3 gallery images incl. hero) | same | same |
| `videoUrl` | `null` | `null` | `null` |
| `customisationNote` | yes | yes | yes |
| `footnotes` | 3 (`*`, `*`, `**`) | 3 | 4 |
| `highlights` | 4 | 4 | 4 |

Data wrinkles to resolve during the restructure:
- **Inclusion count mismatch:** listing compare table says "Included items: 14 / 26 / 46" (sums all items including optional add-ons), Signature card meta says "26+ inclusions", while detail page summary says "23 included items" (filters `inclusionType !== 'optional'`). Pick one definition ("23 included + 3 optional add-ons") and use it consistently.
- **No videos seeded** (`videoUrl` null) → D'LIFE's middle CTA "View Package Video" cannot be copied literally today.
- **Images:** all three package images are 1400×900 (used as card, hero and gallery). D'LIFE uses dedicated wide banner (1920×670 desktop / 428×745 mobile), package section images (`~1920×1340` desk crop, `535×355` mobile crop), and top-card thumbnails (`535×355`). `object-cover` will work, but priority loading and crops should be curated (P2).
- `formatLakh` strips trailing zeros (₹11.4 Lac; D'LIFE shows 2 decimals ₹11.41). Optional to format to 2 decimals in price plates for a more "tag-accurate" look.

---

## 3. Gap analysis - Gracewood vs D'LIFE

Severity: **P0** = blocks parity/feel; **P1** = clearly visible quality/consistency gap; **P2** = polish.

### 3.1 Architecture & section order

| Gap | D'LIFE | Gracewood today | Sev |
|---|---|---|---|
| Offers content lives on the listing | 3 full package showpieces stacked on `/offers/` with inclusions, price plates and CTAs; top cards anchor-scroll to them | `/offers` only has summary cards that navigate to detail pages; room inclusions exist only on detail pages | **P0** |
| Listing page ends without the "Buy Direct" trust block | `.companySpecSec` paragraph + 4 circles below packages, margin-top 88/60 | Missing (jumps from CtaBand to footer) | **P1** |
| Detail template does not match the anchored section or D'LIFE's own detail template | `/offers/essential/` = same single showpiece section standalone + white header + footer; no heading/cards/badges | `/offers/[slug]` = bespoke long sales page (hero + chips + gallery + sidebar + bordered room cards + form + FAQ + cards) visually unrelated to D'LIFE cadence | **P0** |
| Listing hero duplicates page headline | Banner is image-only; H1 is the line-flanked heading below | PageHero carries H1 "Clear packages. Honest prices.", copy and 2 CTAs; second heading below says almost the same | **P0** |
| Top cards vs page sections are redundant/overloaded | Top cards are compact anchor links (3 fields: title plate, price/tagline; 390px tall); no duplicate buttons/bullets | Top cards are 589px mini-landing-pages with badges, save pill, 3 bullets, meta, 2 buttons - all repeated again in detail | **P0** |
| Listing extras interrupt D'LIFE rhythm | Sequence after packages: trust block → footer | Sequence today: hero → cards → compare → made-to-fit → FAQ → callback band; core offers absent | **P1** (keep extras, move below package sections) |

### 3.2 Pricing presentation

| Gap | D'LIFE | Gracewood today | Sev |
|---|---|---|---|
| Discounted price is the visual hero of the package block | Centered plate price row on image (desktop): "OFFER" 17px grey → old price 26px grey with **2px rotated 10° diagonal strike line** → new price **31px / weight 600 / #814882** + smaller unit. On mobile: same row inside cream panel. | Price only appears in hero (detail: 48px yellow brass price, old price 18px `line-through`, small yellow Save badge) or in small cards (new 22px vs old 18px with `line-through`); package sections have no price plate at all | **P0** |
| Strike style | Rotated diagonal pseudo-element (`#d80f0f`), old price normal weight `#4c4c4c` | CSS `line-through`, grey or white/50 depending context | **P1** |
| Relative size hierarchy | New price ~1.19× old price and much heavier (600 vs 400) | Card: 22px vs 18px (ok), but card price row is small overall and sits below image; hero: new price huge yellow but old price tiny, plus Save badge + meta line = 4 competing elements | **P1** |
| Badges / save pill | None - clean price pair inside plate | "Offer" + "MOST POPULAR" + "Save 28%" pills on card image, brass Save badge + "Save 28%" pill duplicated in detail hero and sidebar | **P1** (reduce; optional single small Save pill inside price row or plate, not in four places) |
| Price unit formatting | Splits `₹` / amount / `Lac*` into spans; `Lac*` smaller & lighter | `formatLakh` returns `₹5.65 Lac` then appends `*`; okay but no split styling; shows `₹11.4 Lac` (1 decimal) | **P2** |
| Item count transparency | D'LIFE lists items without counts; no contradictions | "14 / 26 / 46 items" vs "26+ inclusions" vs "23 included items" contradiction | **P1** |

### 3.3 Room-by-room inclusions UI

| Gap | D'LIFE | Gracewood today | Sev |
|---|---|---|---|
| Container | One cream panel (`#f8f0e7` odd, `#f4f2ee` even desktop) under the image; no card borders | 7 separate white bordered cards stacked in a 920px column, each with grey header strip | **P0** |
| Column layout | `column-count: 2` CSS columns ≥992 (16px gap, balanced flow, DOM order down column 1 then column 2), padding 75×58 inside panel; single column centered on mobile | Single column list only (side column is occupied by priced aside card; rooms only 920px wide) | **P0** |
| Typography | `h3` 22px/500 (uppercase text, 8px mb; 20px centered mobile), `li` 17px/400 `#000` plain text lines with disc bullets desktop, 8px gap; no per-row icons or status labels | `h2` 24px room in header strip + "N included" counter; each row has Check/Sparkles icon, qty suffix, brand chips, right-aligned "Included" repeated 23× or "Add-on · +₹X" | **P0** |
| Optional add-ons | Nested `.subCnt`: 30px top margin, 15px left padding, `h5` 18px normal + 16px indented list ("Accessories") | Inline rows with sparkle icon + right-side "Add-on · +₹9,000" in same list as included items, visually noisy and cramped on mobile | **P1** - map optional items into a `.subCnt`-style "Optional add-ons" sub-list per room; keep prices (`+₹9,000`) as small purple inline text |
| Brand/warranty notes | Plain text in item label (e.g. "Hettich (German Made – 15 years warranty) Accessories – 6 Nos*") | Purple uppercase pill + grey note under item | **P2** - keep info as quiet inline muted text or footnote marker (`*`) to match D'LIFE plain-text feel |
| Section intro/description | No description inside packages; tagline only in plate (desktop) / panel (mobile) | Detail has 18px description paragraph + 3-image gallery before inclusions on desktop; on mobile description → 3 tall images → price card before any inclusions | **P1** - on detail, keep the package section first (image + panel); move description/gallery below extras (or into panel footer) |
| Mobile behaviour | Collapsed by default; single "View details" toggle; expanded lists centered, no bullets, `h3` 20px centered; panel bg switches `#f4f2ee` → `#f8f0e7` | No collapse; everything always expanded; first screen on detail = 600px hero + chips + 1 large image + part of 2nd image; price card only after all gallery images | **P0** |

### 3.4 CTAs & conversion elements

| Gap | D'LIFE | Gracewood today | Sev |
|---|---|---|---|
| Package-level CTA row | 3 equal outlined square buttons per package, centered below inclusions with large breathing room (padding-top 95px desktop / 45px mobile): FAQ · Video · Contact. 58px (55 mobile), 16px regular black, 1px `#814882`, white bg, purple icon after label, sweep fill `#996c9a` → white on hover | None on listing. Detail has: hero 2 buttons + sticky sidebar 4 stacked CTAs (solid purple, outline, green WhatsApp, phone) = 6 CTAs across two areas, varied colors/weights. On listing each card repeats "View details" + "Get quote" | **P0** |
| Mapping to Gracewood features | FAQ → `/faq/`; Video → YouTube lightbox; Contact → `/contacts/` | We have `/faq`, `/estimate?pkg=<slug>` (prefilled estimator - key differentiator), `/contact?package=<slug>#enquiry`, and `pkg.videoUrl` (currently null) | **P1** - recommended 3-button row: **Frequently Asked Questions** → `/faq`; **Customise & See Live Estimate** → `/estimate?pkg=<slug>` (or `View Package Video` when `pkg.videoUrl` exists); **Contact Us for More Details** → `/contact?package=<slug>#enquiry`. On detail page, use `Get Exact Quote` → `#enquiry` for the third button. |
| Button visuals | Square corners, regular weight, outlined, icons purple/white | `ButtonLink` uses `rounded-control` (8px), `font-medium`, solid purple/green/yellow variants | **P1** - add dedicated `.offer-btn` style rather than reusing `ButtonLink` defaults |
| CTA duplication | One clear CTA row per package | Listing hero (2) + cards (2 each) + CtaBand; detail hero (2) + aside (4) + form + FixedRail | **P1** - keep FixedRail + form + one CTA row; remove duplicate hero/sidebar CTAs from detail |
| Lead capture | No on-page form on `/offers/`; global contacts + fixed rail "Free Estimate" | `CtaBand` on listing, `LeadForm` on detail, fixed rail | **P1** - keep our forms but place after parity content; restyle headings to D'LIFE plain style (optional) |

### 3.5 Sticky, anchors & interaction

| Gap | D'LIFE | Gracewood today | Sev |
|---|---|---|---|
| Sticky header | Not sticky on offers (scrolls away); no anchor offset needed | Header becomes fixed after 400px: 60px tall desktop; mobile header translates `-100%` (hidden) | Keep global header; anchors need explicit scroll margin (`scroll-mt-[60px]` desktop, 0 mobile) |
| Sticky room chips | None | 61px sticky bar on detail; `top-16` (64px) mobile leaves 64px blank band because header is off-screen; `top-[6.75rem]` (108px) desktop leaves 48px gap below 60px fixed header; section `scroll-mt-36` (144px) lands content 84px below the bar | **P0** - remove bar in restructure (D'LIFE parity) |
| Sticky aside card | None | `lg:sticky lg:top-36` (144px) 360px card; pushes room list into 920px column and forces single-column inclusions | **P0** - remove from detail top; leads belong below |
| Sticky bottom price bar | None (mobile fixed bottom nav only) | None | - do not add |
| Top-card anchor navigation | Yes, smooth scroll to `#essential` etc.; target top = 0 | Cards navigate to `/offers/[slug]` | **P0** - make listing top cards anchor links (`#craft`, `#signature`, `#signature-luxe`) with smooth scroll; keep detail navigation via header dropdown, "Other packages", sitemap, JSON-LD |
| Hover physics | Image shine sweep only; button sweep 0.6s; badge fill; no card zoom/lift | Card has shine **plus** `scale-1.06` zoom + featured brass ring; buttons use `btn-sweep` with 8px radius; room cards static | **P1** - on D'LIFE-parity cards: drop zoom & featured ring; keep shine; add sweep to `.offer-btn`/`.offer-view-btn` |
| Mobile expand animation | Simple class toggle (instant display), no height animation | n/a | **P2** - CSS grid-rows animation optional; D'LIFE is instant |
| AOS reveal | `data-aos="fade-up"` on top cards, package boxes, badge items | `Reveal` used on listing cards only | **P2** - wrap `PackageShowcase` and badge items in `Reveal` (keep server-visible default so anchors/reduced-motion stay reliable) |

### 3.6 Typography, color, spacing system

| Gap | D'LIFE | Gracewood today | Sev |
|---|---|---|---|
| Section headings in offers content | Centered, weight 400, `34px/38px` (desktop) / weight 700 `22px/28px` (mobile); plain sentence case; no eyebrows | Mixed uppercase `text-display-md` (36.8px), 40px mixed-case, 38.4px, 34px hairline, plus purple eyebrow (`12px/600/0.16em`) on every section | **P1** - for D'LIFE-parity blocks use plain centered 34px/400 desktop, 22px/700 mobile headings; drop eyebrows inside the package/trust blocks; keep our eyebrow/uppercase style only in Gracewood extras if desired |
| Line-flanked heading | H1 34px/400 centered with 1px `#ddd` line behind (≥992); hidden line on mobile with 22px/700 | Heading `text-[34px]` centered with hairline span, but 24px mobile, and not the H1; line spans full container including outside text | **P1** - convert to H1, match padding 0 32px, 1px #ddd, 22px/700 mobile without line |
| Room & list text colour | `#000` on cream `#f8f0e7`/`#f4f2ee` | `#212529` headings, `#4c4c4c` body, purple/green accents | **P1** - new panel should use `#000` for h3/li |
| Spacing rhythm | Section padding 60/85 desktop, 35/50 mobile; card row margin-top 50; between packages 32px; CBox padding 75×58 (1200–1440) | Listing sections 80/80 each; cards section total 940px; detail sections 64px + 80px; room cards 20px gaps | **P1** - adopt 60/85 (desktop) and 35/50 (mobile) for the new offers wrapper; extras keep existing Section spacing |
| Colors | Purple `#814882`, text `#000`/`#4c4c4c`, cream `#f8f0e7`/`#f4f2ee`/`#f4f2ee` even, beige button `#dfd4bd`, line `#ddd`/`#e2e2e2`, red `#b7000c` title accent & `#d80f0f` strike (D'LIFE's own). Gracewood tokens already mirror D'LIFE palette (`evergreen #814882`, `brass #fcc524`, `sand`, etc.). | Gracewood uses `#814882` + `#fcc524` yellow CTAs, green WhatsApp, #198754 success checks. | **P1** - inside parity blocks use `#814882` for title/price/buttons instead of D'LIFE's red `#b7000c`; use `#d80f0f` for strike (or `#814882` if we want fully on-brand); no yellow inside the D'LIFE blocks. |
| Page background | Listing white; detail wrapper `#f8f8f8` | Listing sections alternate white / `#f8f8f8`; detail canvas white | **P2** - detail page wrapper `bg-[#f8f8f8]` with white/cream panels reads closer to D'LIFE's detail template |

### 3.7 Mobile behaviour (390px) specifics

| Gap | D'LIFE (390) | Gracewood today (390) | Sev |
|---|---|---|---|
| First screen | Banner 679px image-only (no caption) → H1 22px bold 2 lines → intro paragraph (15/22 justified) → first package section begins; no text over hero | PageHero ~600px+ with breadcrumbs, eyebrow, H1 30px, paragraph, 2 stacked CTAs → heading + subtitle → then horizontal card rail; "Free Estimate" tab + bottom nav overlay content (same as D'LIFE) | **P0** |
| Package row | Top cards hidden ≤992; each package directly rendered as 350px-wide block | Horizontal snap rail with 3 heavy 340px cards; "Swipe to compare" hint | **P0** |
| Package image & plate | 350×260 image; 260×83 plate bottom-centered with Sub 17px + Main 23px/900 only; no price in plate | n/a (no sections) | **P0** |
| Price on mobile | In cream panel: OFFER 14px, old price 17px diagonal-strike, new price 21px/600 purple, tagline 12px uppercase, centered | Cards inside rail show Offer + old/new + tagline + meta + highlights + 2 buttons (very tall cards) | **P0** |
| Inclusions | Collapsed; `View details` 142×39 `#dfd4bd` radius 5, centered, margin-top 20; expanded centered 16px text, h3 20px, single column, Close details button; panel bg `#f4f2ee` ↔ `#f8f0e7` | Detail: always expanded; hero + sticky chips (floating 64px below top) + 3 stacked images + price card before first room card; cards with icon rows and side labels that wrap | **P0** |
| CTA buttons | Stacked full width (326px), 55px tall, 12px gaps, outlined square | Mixed solid purple/green/yellow, 8px radius; hero buttons + card buttons + CtaBand | **P1** |
| Trust badges | 2×2 circles 125px, first solid purple, others `rgba(129,72,130,.2)`; heading 22px bold + 15/22 paragraph | none | **P1** |
| Bottom nav overlap | Fixed bottom bar overlays content at page end (same on ours) | Same (`MobileBottomNav`); ensure extra bottom padding isn't hiding CTA rows (D'LIFE doesn't add padding either) | **P2** |

### 3.8 Extras & content integrity

| Item | Status | Recommendation |
|---|---|---|
| Compare table | Not in D'LIFE; useful | Keep below D'LIFE blocks; restyle heading; fix item count wording; consider a mobile-friendly stacked comparison (3 small cards) or keep swipe with visible "swipe" affordance - D'LIFE's inclusion lists on-page already give room-by-room comparison so the table becomes secondary |
| Made-to-fit 01/02/03 cards | Not in D'LIFE; useful | Keep below compare/trust; consider merging into the "Buy Direct" paragraph area to avoid two overlapping customisation explanations |
| On-page FAQ | Not in D'LIFE `/offers/`; useful | Keep below; use shared `Accordion` on both listing and detail (detail currently hand-rolls `<details>` with "+" glyph); plain headings |
| CtaBand / LeadForm | Not in D'LIFE; useful | Keep at page end; on detail keep `#enquiry` form with package preset; ensure anchor target offset respects fixed header |
| FAQ button per package | D'LIFE links `/faq/` | Link `/faq`; consider `/faq#packages` if exists |
| Video button | D'LIFE has 3 YouTube videos | `videoUrl` null for all packages → swap middle button to "Customise & See Live Estimate" → `/estimate?pkg=<slug>`, and render "View Package Video" automatically if `videoUrl` is later populated |
| GST/terms/footnotes | D'LIFE uses `*` without explanation; no GST/validity on page | Keep our footnotes (a differentiator), but present them in D'LIFE-plain style below the panel (small 14–15px `#4c4c4c` lines with purple `*` marks) instead of a heavy bordered box |
| Hero/listing copy | D'LIFE listing uses H1 "Premium Package Offers for Interior Design in India" and trust heading "Buy Direct from Company & Save 30%" | Use Gracewood-specific H1: "Premium Package Offers for Interior Design in India" (or keep "Premium Package Offers for Interior Design" to match current brand copy) and "Buy Direct from Our Factory & Save up to 31%" (max actual saving) with 4 circles: 100% Customized · Factory-Direct Pricing · On-Time Delivery · Lifetime Service |
| Detail page brand hero image | D'LIFE detail uses the package's own image | Pass `pkg.heroImage` (or new wide hero media) into the package showcase instead of seeded gallery banner |

---

## 4. Prioritized concrete fix plan

### 4.0 Target architecture

```
/offers (D'LIFE listing pattern)
├── <OffersBanner>                    image-only hero, class "hero-under-header" (keeps HeaderClient transparent-over-banner logic)
├── <section id="offers">             padding 35px/50px → 60px/85px; H1 .offer-linez; mobile-only intro paragraph
│   ├── Desktop anchor cards row      hidden <992; <PackageCard variant="anchor" href={`#${pkg.slug}`} />; 3-col flex, padding 8, margin-top 50
│   ├── <PackageShowcase> ×3          id={pkg.slug} (#craft, #signature, #signature-luxe); index even/odd bg; Reveal fade-up
│   └── <BuyDirectSection>            "Buy Direct from Our Factory & Save up to 31%" + paragraph + 4 circle badges
├── Gracewood extras below parity core:
│   ├── Compare table #compare        (Section, restyled, optional)
│   ├── Made-to-fit / estimator strip (Section)
│   ├── FAQ accordion                 (Section, shared Accordion)
│   └── CtaBand #callback             (existing)
└── Footer / FixedRail / MobileBottomNav

/offers/[slug] (D'LIFE single-offers pattern + Gracewood extras)
├── (no PageHero, no .hero-under-header → global header renders white/solid on top; main already has padding-top: var(--header-h))
├── White space then single <PackageShowcase pkg={pkg} mode="detail" headingLevel="h1" primaryCta="quote" />:
│   image/plate + cream panel + 2-col inclusions + 3 outline CTAs (FAQ · Estimate · Get exact quote → #enquiry)
├── "Make it yours" customisation note        (quiet, centered/left in 1320 container)
├── Terms & notes footnotes                   (small plain text under panel, clickable marks optional)
├── Gallery (optional, if pkg.gallery > 1)    (only below the showcase, D'LIFE has no gallery; keep compact 3-up)
├── <section id="enquiry"> LeadForm           (existing, sand bg, scroll-mt for fixed header)
├── FAQ accordion                             (shared Accordion, 6 cost FAQs)
├── Other packages (2× detail PackageCard)    (existing section)
└── Footer / FixedRail / MobileBottomNav
```

Files to touch:
- `src/components/offers/PackageShowcase.tsx` (new; or `src/components/sections/PackageShowcase.tsx`) - server component for structure, composed with a tiny client child `src/components/offers/InclusionsDisclosure.tsx` (or `PackagePanel.tsx`) for the mobile expand/collapse state.
- `src/components/offers/PriceTag.tsx` (new, small) - D'LIFE-style split price row + diagonal strike.
- `src/components/offers/OfferCtaRow.tsx` (new) - 3 outlined sweep buttons (or inline in PackageShowcase).
- `src/components/offers/OffersBanner.tsx` (new) - image-only banner with `hero-under-header` + `aspect-[428/745] md:aspect-[1920/670]`.
- `src/components/offers/BuyDirectBadges.tsx` (new) - heading + justified paragraph + 4 circles (active first).
- `src/app/(frontend)/offers/page.tsx` - replace hero/heading/cards; insert 3 showpieces + Buy Direct; reorder extras below.
- `src/app/(frontend)/offers/[slug]/page.tsx` - replace hero/chips/gallery/aside/room-cards with single showpiece; append extras restyled; remove `.hero-under-header` usage; fix `main` spacing if needed.
- `src/components/cards/Cards.tsx` - `PackageCard`: add `variant?: 'default' | 'anchor' | 'compact'` and/or `minimal?: boolean`; listing uses anchor/minimal; other pages keep existing card (maybe align price strike + plate typography globally).
- `src/app/(frontend)/globals.css` - add `.offer-linez`, `.offer-plate`, `.offer-panel`, `.price-strike`, `.offer-btn`, `.offer-view-btn` utilities (or use Tailwind arbitrary variants; CSS keeps exact D'LIFE values readable).
- Optional: `src/collections/Packages.ts` description text (if adding partner/video notes) - no schema change required; all data already exists.

---

### 4.1 P0 - Build the D'LIFE package showpiece (shared by listing + detail)

Create `PackageShowcase` with this DOM/Tailwind recipe (measured from D'LIFE, mapped to Gracewood tokens):

```tsx
// src/components/offers/PackageShowcase.tsx (server component)
<section
  id={pkg.slug}
  className="scroll-mt-0 min-[1024px]:scroll-mt-[60px]" /* our sticky header is 60px tall on desktop after scroll, hidden on mobile */
>
  <article className="relative bg-white text-center text-black">
    {/* 1 - image + bottom-centered translucent plate */}
    <div className="relative h-[260px] overflow-hidden min-[576px]:h-[320px] min-[768px]:h-[380px] min-[992px]:h-[calc(100vh-94px)]">
      <SmartImage
        media={pkg.heroImage}
        label={pkg.title}
        seed={pkg.slug}
        sizes="100vw"
        className="object-cover"
        priority={priority}
      />
      {/* plate */}
      <div className="absolute inset-x-0 bottom-0 z-10 mx-auto w-[calc(100%-40px)] min-w-[260px] max-w-[600px] bg-white/65 px-[13px] pb-[10px] pt-[18px] uppercase min-[992px]:w-[600px] min-[992px]:min-w-[600px]">
        {pkg.eyebrow ? (
          <div className="text-[17px] leading-normal min-[576px]:text-[20px] min-[992px]:text-[23px] min-[1200px]:text-[26px]">
            {pkg.eyebrow}
          </div>
        ) : null}
        <h2 className="text-[23px] font-black leading-normal text-[#814882] min-[576px]:text-[26px] min-[992px]:text-[30px] min-[1200px]:text-[35px]">
          {pkg.title}
        </h2>
        {/* desktop-only tagline + price in plate */}
        <div className="hidden min-[992px]:block">
          <div className="pt-1 text-[14px] leading-normal min-[1200px]:text-[15px]">{pkg.tagline}</div>
          <PriceTag pkg={pkg} variant="plate" />
        </div>
      </div>
    </div>

    {/* 2 - cream panel (client child handles mobile disclosure) */}
    <InclusionsDisclosure pkg={pkg} index={index} mode={mode} />
  </article>
</section>
```

`InclusionsDisclosure` (client, small) renders the cream panel. Key classes/values:

```tsx
<div
  className={cn(
    'relative px-3 pb-[26px] pt-[22px] text-center',
    open ? 'bg-[#f8f0e7]' : 'bg-[#f4f2ee]',       // mobile: collapsed #f4f2ee → expanded #f8f0e7
    'min-[992px]:bg-[#f8f0e7] min-[992px]:px-8 min-[992px]:py-[55px] min-[992px]:text-left',
    'min-[1200px]:px-[58px] min-[1200px]:py-[75px]',
    'min-[1441px]:px-20 min-[1441px]:pb-[90px] min-[1441px]:pt-[95px]',
    index % 2 === 1 && 'min-[992px]:bg-[#f4f2ee]', // even package (2nd) uses #f4f2ee on desktop
  )}
>
  {/* mobile-only price + tagline */}
  <div className="min-[992px]:hidden">
    <PriceTag pkg={pkg} variant="panel" />
    <div className="text-[12px] uppercase leading-normal text-black min-[576px]:text-[13px]">{pkg.tagline}</div>
  </div>

  {/* mobile View details button - hidden ≥992 */}
  <button
    type="button"
    aria-expanded={open}
    aria-controls={`${pkg.slug}-inclusions`}
    onClick={() => setOpen((v) => !v)}
    className="offer-view-btn hoveranim mx-auto mt-5 flex h-[39px] min-w-[142px] items-center justify-center rounded-[5px] bg-[#dfd4bd] px-4 text-[15px] leading-none text-black min-[992px]:hidden"
  >
    <span className="relative z-[1] pr-3">{open ? 'Close details' : 'View details'}</span>
    <ChevronDown className={cn('relative z-[1] size-3.5 transition-transform', open && 'rotate-180')} aria-hidden="true" />
  </button>

  {/* inclusions + CTA row */}
  <div id={`${pkg.slug}-inclusions`} className={cn('mt-[45px] mb-5 min-[992px]:mt-0 min-[992px]:mb-0 min-[992px]:block', open ? 'block' : 'hidden')}>
    <div className="text-center min-[992px]:columns-2 min-[992px]:[column-gap:16px] min-[992px]:text-left">
      {includedRooms.map((room) => (
        <div key={room.name} className="mb-[35px] break-inside-avoid">
          <h3 className="mb-3 text-[20px] font-medium uppercase leading-[1.2] text-black min-[992px]:mb-2 min-[992px]:text-[22px] min-[1441px]:text-[24px]">
            {room.name}
          </h3>
          <ul className="m-0 list-none space-y-2 p-0 text-center text-[16px] leading-normal text-black min-[992px]:list-disc min-[992px]:pl-5 min-[992px]:text-start min-[992px]:text-[17px] min-[1441px]:text-[18px]">
            {room.items.map((item) => <li key={...}>{itemLabel(item)}</li>)}
            {optional.length ? (
              <li className="mt-[30px] ml-0 list-none pl-[15px]">
                <h5 className="mb-2.5 text-[18px] font-normal leading-6 text-black">Optional add-ons</h5>
                <ul className="list-none space-y-2 p-0 text-[15px] leading-5 text-black min-[992px]:text-[16px]">
                  {optional.map((it) => <li key={...}>{it.name}{it.addOnPrice ? <span className="ml-1.5 text-[#814882]">+{formatINR(it.addOnPrice)}</span> : null}</li>)}
                </ul>
              </li>
            ) : null}
          </ul>
        </div>
      ))}
    </div>
    <OfferCtaRow pkg={pkg} mode={mode} />
  </div>
</div>
```

**Exact targets & rules:**

- **PriceTag (`.price-row`):**
  - Label "Offer": `14px` mobile / `17px` ≥576, `#4c4c4c`, uppercase, `margin-right: 15px`.
  - Old price: `17px` mobile / `20px` ≥576 / `23px` ≥992 / `26px` ≥1200, `#4c4c4c`, normal weight; diagonal strike `::after` `height: 2px; width: 100%; background: #d80f0f; left: 0; top: 50%; transform: translateY(-50%) rotate(10deg);` (replace text `line-through`). Gap to new price `17px`.
  - New price: `21px` mobile / `24px` ≥576 / `27px` ≥992 / `31px` ≥1200, `font-weight: 600`, `#814882`; unit (`Lac*`) `14/16/19/21px`, normal weight, `margin-left: 8px` (split `formatLakh` or wrap unit manually; if keep `formatLakh`, render `₹5.65` big + `Lac*` small).
  - Row: `display: flex; align-items: center; justify-content: center; margin-bottom: 5px;` mobile centered; desktop inside plate.
- **Plate:** `background: rgba(255,255,255,.65)`, `padding: 18px 13px 10px`, uppercase, bottom 0 centered, max-width calc(100%-40px) mobile, 600px ≥992. Package title font-weight 900 `#814882` (substituting D'LIFE's `#b7000c` red for brand consistency; if strict D'LIFE visual match desired, use `#b7000c` only inside plates - decision recorded here as **use `#814882`**).
- **Panel colors:** base `#f8f0e7`; 2nd package even `#f4f2ee` desktop; mobile collapsed `#f4f2ee` → expanded `#f8f0e7`.
- **Panel padding:** `22px 12px 26px` → `55px 32px` ≥992 → `75px 58px` ≥1200 → `95px 80px 90px` ≥1441.
- **Inclusions:** 2 columns ≥992 (`column-count: 2`, 16px gap), centered single column mobile; h3 `20px` centered/mob → `22px` ≥992 → `24px` ≥1441, weight 500, mb 12/8/10; li `16px` → `17px` ≥992 → `18px` ≥1441, weight 400, `#000`, 8px gap, bullets only desktop; include-only items in main list; optional items nested under a `subCnt`-style "Optional add-ons" list (mt 30, pl 15, h5 18px/400, li 15–16px) with purple `+₹…` price inline.
- **CTA row (`.btn-grp`):** `display:flex; flex-wrap:wrap; justify-content:center; padding-top:45px; margin:-6px;` → `margin:-10px; padding-top:70px` ≥992 → `95px` ≥1200 → `125px` ≥1441; item `w-full p-1.5` mobile / `w-auto p-2.5` desktop; buttons `.offer-btn`:
  - `height: 55px` mobile / `58px` ≥992; mobile `width: 100%`; desktop `width: fit-content`; `min-width` 306 / 292 / 320px desktop; `padding: 0 30px`; `border: 1px solid #814882`; `background: #fff`; `color: #000`; `font-size: 16px`; `font-weight: 400`; square corners; `display:inline-flex; align-items:center; justify-content:center; position:relative; overflow:hidden;`
  - `<span>` `padding-right: 20px; position:relative; z-index:1;`
  - icon `position:relative; z-index:1; width:22px; height:22px; color:#814882;` (play icon 15px).
  - `::before { content:''; position:absolute; inset:0; background:#996c9a; transform:scaleX(0); transform-origin:right center; transition:transform .6s ease; }` hover/focus-visible → `scaleX(1); transform-origin:left center;`, color `#fff`, icon white.
- **Buttons mapping:**
  - `/offers` listing sections: (1) `Frequently Asked Questions` → `/faq` (HelpCircle icon); (2) if `pkg.videoUrl` → `View Package Video` (Play icon, external); else `Customise & See Live Estimate` → `/estimate?pkg=${pkg.slug}` (Sparkles icon); (3) `Contact Us for More Details` → `/contact?package=${pkg.slug}#enquiry` (Phone icon). Optional small tertiary link under CTA row: `View full {title} details →` → `/offers/${pkg.slug}` (14px `#814882` underline, centered, `mt-4`) so detail pages remain discoverable from the listing without adding a 4th button.
  - `/offers/[slug]` detail: (1) `Frequently Asked Questions` → `/faq`; (2) `Customise & See Live Estimate` → `/estimate?pkg=${pkg.slug}`; (3) `Contact Us for More Details` → `#enquiry` (scroll to form; if `pkg.videoUrl` exists could be a small text link under the panel instead).
- **Heading levels:** on `/offers` plates use `<h2>` (page H1 is line heading; packages are siblings; room h3s then nest under h2). On `/offers/[slug]` plate uses `<h1>` styled identically (page has no other H1) - room headings can remain `<h3>` visually, or `<h2>` for better hierarchy; note D'LIFE's detail page has no H1 at all, so using the plate as H1 is an accessibility improvement.

### 4.2 P0 - Rebuild `/offers/page.tsx` to D'LIFE section order

Target order + classes:

1. **Replace `PageHero` with `<OffersBanner>`** (image-only):
   ```tsx
   <section className="hero-under-header relative isolate overflow-hidden bg-[#2b172c]">
     <div className="relative aspect-[428/745] w-full md:aspect-[1920/670]">
       <SmartImage media={banner} alt="" label="Gracewood package offers" seed="offers-banner" sizes="100vw" priority className="object-cover" />
     </div>
   </section>
   ```
   - Keeps `.hero-under-header` so `HeaderClient` continues to render transparent header over it and turns fixed/white after 400px; `main` has `padding-top: var(--header-h)` and this class has `margin-top: calc(var(--header-h) * -1)`, same as `PageHero`.
   - Pick a wide interior/factory photo from gallery albums (or dedicated media) seeded deterministically; D'LIFE has no caption. If SEO requires a text H1 above the fold, the line-flanked H1 below is still above the fold at 1440 (banner 503px vs 900px viewport).
2. **Offers wrapper:** `<section id="offers" className="bg-white pb-[50px] pt-[35px] min-[576px]:pb-[70px] min-[576px]:pt-[45px] min-[992px]:pb-[85px] min-[992px]:pt-[60px] min-[1441px]:pb-[100px] min-[1441px]:pt-[75px]">`
3. **Line heading:**
   ```tsx
   <div className="relative text-center min-[992px]:before:absolute min-[992px]:before:left-0 min-[992px]:before:top-1/2 min-[992px]:before:h-px min-[992px]:before:w-full min-[992px]:before:bg-[#ddd] min-[992px]:before:content-['']">
     <h1 className="relative z-[1] mx-auto mb-[25px] w-fit bg-white px-3 text-[22px] font-bold leading-[28px] text-black min-[992px]:mb-0 min-[992px]:px-8 min-[992px]:text-[34px] min-[992px]:font-normal min-[992px]:leading-[38px] min-[1441px]:px-16">
       Premium Package Offers for Interior Design in India
     </h1>
   </div>
   ```
   (For >1441 D'LIFE uses 40px; optional `min-[1441px]:text-[40px]`.) Use our brand wording; "in India" optional.
4. **Mobile-only intro paragraph:** `<div className="mx-auto mt-4 max-w-[640px] px-4 text-justify text-[15px] leading-[22px] text-[#4c4c4c] min-[992px]:hidden">Our home interior packages start with the rooms and items most families need…</div>` (D'LIFE shows intro only below 992; our desktop intro lives in the Buy Direct block later).
5. **Top cards row (desktop only):**
   ```tsx
   <div className="mt-[50px] hidden min-[992px]:block">
     <div className="-m-2 flex flex-wrap">
       {packages.map((pkg, i) => (
         <div key={pkg.id} className="w-1/3 p-2">
           <Reveal delay={i * 0.08} className="h-full">
             <PackageCard pkg={pkg} variant="anchor" href={`#${pkg.slug}`} />
           </Reveal>
         </div>
       ))}
     </div>
   </div>
   ```
6. **Package sections:** `<div className="mt-9 min-[992px]:mt-10">` wrapping `<PackageShowcase key={pkg.id} pkg={pkg} index={i} priority={i === 0} />`; each wrapper `.item:not(:last-of-type) { margin-bottom: 28px }` mobile / `32px` desktop.
7. **Buy Direct block:** new `BuyDirectBadges` component (see 4.3).
8. **Extras (moved below, restyled):** keep `#compare` table, Made-to-fit, FAQ, and `<CtaBand>` after the offers section. Use plain sentence-case headings matching D'LIFE (34px/38 desktop weight 400 `#4c4c4c`/black, 22px/28 bold mobile) instead of `uppercase text-display-md` + eyebrow; or keep existing `SectionHeading` only if visually toned down. Do not remove these blocks - they're Gracewood advantages, just relocated. Keep JSON-LD `ItemList`/`FAQPage`/`BreadcrumbList` (ItemList URLs still point to `/offers/[slug]`; optionally append `#${slug}`? keep `/offers/${slug}` as canonical detail URLs).
9. **Metadata:** unchanged path `/offers`; title/description already good.

### 4.3 P0 - `PackageCard` variants (`src/components/cards/Cards.tsx`)

- Add props: `variant?: 'default' | 'anchor'` (default preserves home/location/detail usage), `href?: string`, `minimal?: boolean`.
- **Listing anchor card** (D'LIFE-style, desktop only in listing; on other pages keep default):
  - Whole card is one `<Link href={`#${pkg.slug}`}>` (or `href` prop) with no buttons/badges/highlights/meta. Keep card height ~390px at 1440 (429×280 image at 3-col within 1320; arises naturally from grid width).
  - Image: `aspect-[536/358]` wrapper, `object-cover`, `pack-shine` hover (no group-hover zoom on anchor variant; remove `group-hover:scale-[1.06]` in anchor variant; no gradient overlay, no "Offer"/"Save" corner pills, no featured ring).
  - Title plate: `absolute inset-x-0 bottom-0 mx-auto flex w-fit min-w-[265px] max-w-[84%] flex-col items-center justify-center bg-white/65 px-[13px] pb-[10px] pt-[18px] text-center uppercase text-black` with `min-h-[110px]`; eyebrow: `text-[26px] font-normal leading-normal`; title: `text-[35px] font-black leading-normal text-[#814882]` (D'LIFE red replaced by brand purple) - scale down via responsive if reused at narrower widths; hide eyebrow when missing.
  - CBox: `bg-white px-[15px] pb-[35px] pt-[25px] text-center`, bottom-only shadow via `before:` strip (`before:absolute before:inset-x-0 before:bottom-0 before:h-[225px] before:shadow-[0_3px_25px_rgba(0,0,0,0.1)] before:pointer-events-none`; card `bg-transparent` or `relative` with CBox above shadow) - or keep current card shadow `shadow-[0_3px_25px_rgba(0,0,0,0.1)]` for simplicity (acceptable visual approximation; D'LIFE's shadow only appears below CBox, which is visually near-identical on white).
  - Price row via shared `PriceTag` (sizes: label 15px, old 22px, new 25px at 1440 - use `variant="card"`), tagline `mt-0 text-[14px] uppercase text-black`.
  - Remove featured ring, meta line, highlight list, buttons on anchor variant. (Home/locations pages can keep the richer default card so existing CTAs aren't broken; optionally align their plate typography + price strike too for site-wide consistency.)
- Cards currently on other pages keep "View details"/"Get quote" behavior; detail page "Other packages" can either keep default cards or link to `/offers/${slug}` as today.

### 4.4 P0 - Rebuild `/offers/[slug]/page.tsx`

1. **Remove `PageHero`, sticky chips bar, `aside`, gallery-before-content and stacked room cards** from the top of the page. Do not render `.hero-under-header` on detail pages: `HeaderClient` checks `document.querySelector('main .hero-under-header')`; without it `hasHero=false`, so header renders solid/white on top (D'LIFE's `.whiteHeader`), and `main`'s `padding-top: var(--header-h)` supplies header clearance automatically.
2. **Detail wrapper:** `<div className="bg-[#f8f8f8]">` around page content; outer section padding to match D'LIFE detail (`pt-[35px] pb-[50px] min-[992px]:pt-[60px] min-[992px]:pb-[85px]`), package container width 1320 (`container-page` already yields 1320 at 1440).
3. **Single `<PackageShowcase pkg={pkg} index={0} mode="detail" headingLevel="h1" priority />`**:
   - Image uses `pkg.heroImage` (fixes wrong seeded banner); show the D'LIFE plate & panel; on desktop inclusions visible immediately; on mobile collapsed behind "View details" (CBox `.hide` semantics).
   - Detail CTA row: FAQ (`/faq`) · Customise & See Live Estimate (`/estimate?pkg=${pkg.slug}`) · Contact Us for More Details (`#enquiry`).
   - Optionally include a small eyebrow/breadcrumb above the image inside the 40px-ish top spacing? D'LIFE detail has none - keep the top clean; global header + breadcrumbs not required. For SEO, visible H1 is the plate title.
4. **Below the showpiece (Gracewood extras, restyled quiet):**
   - *Make it yours:* centered or two-column max-w-5xl strip, `bg-white` or same cream, no heavy bordered yellow box; H2 24–28px sentence case, body 16–17px `#4c4c4c`; include `pkg.customisationNote` and link `Customise in the estimator →` (`/estimate?pkg=slug`).
   - *Terms & notes:* plain text block under the panel (no card border), small 14–15px `#4c4c4c`, purple marks `*`; lists `pkg.footnotes`; add GST/exclusions clarity as today.
   - *Gallery (optional):* if `pkg.gallery.length > 1`, show compact 3-up grid inside 1320 container below the showcase (keeps our photos without pushing inclusions down); skip on mobile first screen.
   - *Description:* keep `pkg.description` as a short paragraph in the extras/gallery area rather than the first thing above the showcase, or incorporate into the "Make it yours" band; don't duplicate hero description.
   - *`#enquiry` Lead form:* keep section, `scroll-mt-16 min-[1024px]:scroll-mt-[76px]` (account for 60px sticky header), restyle H2 to sentence case ~34–38px (remove uppercase eyebrow if aligning to D'LIFE), keep `LeadForm` preset props unchanged.
   - *FAQ:* use shared `Accordion` (native `<details>`, `name="pkg-faq"`, `defaultFirst` optional) instead of bespoke `<details>` block; restyle heading to plain sentence case.
   - *Other packages:* keep 2-up `PackageCard` grid but use `variant="anchor"`? Better keep default detail cards linking to `/offers/${p.slug}` inside 1320 container; reduce card bulk if desired by using a compact variant (image + plate + price + tagline + single "View details" link) so these don't regress to 720px-tall cards.
5. **Keep** `offerSchema`, breadcrumb, FAQ schema, metadata; adjust `generateMetadata` unchanged. Note `generateStaticParams` + `dynamic = 'force-dynamic'` as existing.
6. **Resulting heights:** detail page should drop from 6882px to roughly ~3000–3800px desktop (showcase ~1500 + extras) far closer to D'LIFE's 2867px total; mobile first screen compact (header 84 + 35 gap + image 260 + panel 150 = ~529px before extras, matching D'LIFE's 530px section).

### 4.5 P0 - Mobile behaviour checklist

- Breakpoint is **992px** (`min-[992px]`), matching D'LIFE (Tailwind `lg` is 1024 - do not use `lg:` for the collapse/card-row visibility; use `min-[992px]:` or define a `--breakpoint-dl: 62rem` token).
- Hide top cards row below 992 (`hidden min-[992px]:block`); package sections become the listing content.
- Collapse inclusions by default below 992; "View details" button 142×39, bg `#dfd4bd`, radius 5px, font 15px, margin-top 20px, chevron down; label swaps to "Close details" + chevron up when open (persist per package, `aria-expanded` set).
- Panel background: collapsed `#f4f2ee` → expanded `#f8f0e7`; desktop odd `#f8f0e7` / even `#f4f2ee`.
- Mobile price/tagline row in panel centered (old 17px, new 21px/600, label 14px, tagline 12px uppercase); plate shows only eyebrow 17px + title 23px/900.\
- Expanded inclusions: single column centered, h3 20px/500, li 16px, no bullets; CTA row 3 full-width buttons 55px tall (`padding: 0 30px`), 12px gaps (item padding 6px).
- Ensure `body`/section bottom padding so last CTA row isn't hidden behind fixed mobile bottom nav when scrolled to bottom (add ~ `pb-24 md:pb-0` on final page wrapper if needed) - D'LIFE overlaps similarly but our report can improve.
- Fix/remove the old sticky chip bar bug described in §2.2 (removing the bar resolves it; if kept anywhere, use `top-0 lg:top-[60px]` and adjust `scroll-mt`).

### 4.6 P1 - Buy Direct trust block (`BuyDirectBadges`)

- Wrapper `<div className="mt-[60px] min-[576px]:mt-[72px] min-[992px]:mt-[88px] min-[1441px]:mt-[108px]">` with inner container (`container-page`, padding 0 60px desktop already; align max-w 1320).
- Centered heading block `mb-10 min-[768px]:mb-[50px] px-5 min-[1441px]:mb-[60px]`:
  - Desktop H2: `Buy Direct from Our Factory & <span className="font-medium">Save up to 31%</span>` - `text-[34px] leading-[38px] font-normal text-[#4c4c4c] mb-5 text-center min-[992px]:mb-[30px]` (hidden <768).
  - Mobile H2: `Buy Direct – Save up to 31%<br><span className="font-bold">On Offer Packages</span>` - `text-[22px] leading-[28px] font-bold text-black mb-5 text-center md:hidden`.
  - Paragraph: `text-justify text-[15px] leading-[22px] text-[#4c4c4c] min-[576px]:text-[16px] min-[576px]:leading-[26px]` max-w none (1280px) - Gracewood copy: factory-direct pricing, free site measurement, remove unwanted items for credit, add/upgrade after measurement; honest, no invented numbers; keep "up to 31%" (matches max saving from Signature Luxe ₹23.8→₹16.5L).
- Circles: `<div className="mx-auto flex max-w-[300px] flex-wrap justify-center min-[468px]:max-w-[330px] min-[576px]:max-w-none">`; item wrapper `w-1/2 p-[9px_15px] min-[576px]:w-1/3 min-[576px]:p-[14px_20px] min-[992px]:w-auto min-[992px]:p-[0_20px] min-[1441px]:p-[0_24px]`; round: `mx-auto flex aspect-square w-[125px] items-center justify-center rounded-full border border-[#e2e2e2] bg-[rgba(129,72,130,0.2)] p-2 text-center transition-colors duration-300 hover:bg-[#814882] min-[468px]:w-[140px] min-[576px]:w-[155px] min-[1441px]:w-[200px]`; active first item: `bg-[#814882]`; title `text-[17px] font-bold leading-tight text-[#814882] mb-[3px] group-hover:text-white min-[576px]:text-[20px] min-[1441px]:text-[26px]`; sub `text-[13px] text-[#4c4c4c] group-hover:text-white min-[992px]:text-[16px] min-[1441px]:text-[20px]`; active: white text.
- Labels: `100% CUSTOMIZED` (active) · `FACTORY-DIRECT PRICING` · `ON-TIME DELIVERY` · `LIFETIME SERVICE` (or keep D'LIFE's `PREMIUM QUALITY` / `LIFE-TIME SERVICES`; keep claims consistent with site-wide messaging).

### 4.7 P1 - Content/typography/data consistency

- Use 2 decimals for lakh prices in offers UI or keep existing `formatLakh` (₹11.4 vs D'LIFE ₹11.41) - if changing, do it locally in `PriceTag` (`value / 100000` → `toFixed(2)`) rather than breaking `formatLakh` consumers.
- Resolve inclusion counts: show "23 included + 3 optional add-ons" on detail/compare/cards; update compare-table row label from "Included items" to "Included items ( + optional add-ons)" or count included only; card meta line should match.
- Replace bespoke `<details>` FAQ in detail page with shared `Accordion`; both listing/detail use sentence-case heading style.
- Section headings in D'LIFE-parity blocks: 34px/38 weight 400 desktop, 22px/28 weight 700 mobile; body/list copy `#000`; remove purple eyebrows inside package/trust/banner area.
- Keep JSON-LD `FAQPage` (extras FAQ still on page), `ItemList`, `Offer`, `BreadcrumbList`.
- Check `PageHero` is no longer used on `/offers*` (its `em` white override bug disappears naturally). Other pages unaffected.

### 4.8 P2 - Polish & optional

- **Images:** seed dedicated offers banner (1920×670 desktop, 428×745 mobile) and package hero images (wide ~16:9 crop), or at minimum ensure `pkg.heroImage` is the only image used in the showcase and `priority` on first showcase; use `object-position` per package if faces/focal points sit awkwardly.
- **Reveal:** wrap each package showpiece in `<Reveal>` (fade-up, 0.7s, once) and badge items (stagger 0.08s); keep server-visible fallback (already in `Reveal`). Ensure anchor jumps skip already-visible elements without flash.
- **Smooth scroll + reduced motion:** `html { scroll-behavior: smooth }` exists; add `@media (prefers-reduced-motion: reduce)` only if not already handled (globals already forces auto).
- **Video support:** in `OfferCtaRow`, if `pkg.videoUrl` exists render "View Package Video" (Play icon) opening in new tab / accessible modal and make estimator CTA a tertiary link under the panel; seed video URLs later if available.
- **Detail page gallery:** optional compact 3-up grid below showcase only if `pkg.gallery.length > 1`; lazy load (not priority).
- **`anchor` slugs:** `pkg.slug` is used for anchors; ensure stable slugs or store dedicated anchor field if slugs can change (currently `craft`, `signature`, `signature-luxe` - fine).
- **Image count/alt text:** SmartImage handles fallback; alt text should be meaningful for package images (currently alt="" in PageHero only; showcase should pass package title).
- **Cleanup:** delete unused imports (`PageHero`, `Accordion` usage changes, `Sparkles`/`Star` etc.) in modified pages; run `tsc`/lint after implementation.

---

## 5. Mapping table: D'LIFE slot → Gracewood data / behaviour

| D'LIFE slot | Gracewood source | Notes |
|---|---|---|
| `#InnerBanner` image-only banner | gallery album image (wide) or new offers banner media | `OffersBanner` with `hero-under-header` |
| H1 "Premium Package Offers for Interior Design in India" | static H1 line-flanked; keep `Offer` heading copy | now page H1 (hero caption removed) |
| `.infoBox` mobile intro paragraph | static short paragraph (current hero description trimmed) | `min-[992px]:hidden` |
| Top card eyebrow (`.Sub`) | `pkg.eyebrow` ("Everything you need", "Most popular", "The complete home") | optional; hide if empty |
| Top card title (`.Main`) | `pkg.title` | 35px/900 uppercase `#814882` (D'LIFE red substituted) |
| Top card old price `.APrice` | `pkg.originalPrice` via `formatLakh` split | diagonal strike `#d80f0f` |
| Top card new price `.CPrice` | `pkg.offerPrice` | 25px/600 (top card) / 31px in plate |
| Top card tagline `.Txt` | `pkg.tagline` | 14px uppercase |
| Top card anchor `href="#essential"` | `href="#${pkg.slug}"` → `#craft`, `#signature`, `#signature-luxe` | smooth scroll; scroll-mt for our fixed desktop header |
| Showpiece image | `pkg.heroImage` | height 260/320/380/`calc(100vh-94px)` |
| Showpiece plate eyebrow/title/tagline/price | `pkg.eyebrow`, `pkg.title`, `pkg.tagline`, `originalPrice`/`offerPrice` | mobile hides tagline+price in plate |
| Showpiece rooms `h3` | `pkg.rooms[].name` (uppercase via CSS) | use only included rooms; room with optional items still shown with its included list + optional sub-list (e.g., if a room had only optional items, still render it) |
| Showpiece included `li` | `room.items` where `inclusionType !== 'optional'`, label `${name}${qty ? ` · ${qty}` : ''}`; append `warrantyNote` softly if desired | plain text, no icons/status column; brand can be inline muted or omitted (D'LIFE includes Hettich/Faber in text) |
| Showpiece `.subCnt` "Accessories" | `room.items` where `inclusionType === 'optional'`: heading "Optional add-ons", list `name · qty` + `+₹addOnPrice` | quiet purple price suffix |
| Showpiece CTA 1 "Frequently Asked Questions" | `/faq` | HelpCircle icon |
| Showpiece CTA 2 "View Package Video" | `pkg.videoUrl` if present; else `/estimate?pkg=${pkg.slug}` "Customise & See Live Estimate" | Sparkles icon for estimator; play icon for video |
| Showpiece CTA 3 "Contact Us for More Details" | `/contact?package=${pkg.slug}#enquiry` (listing) / `#enquiry` (detail) | Phone icon; contact page already handles `?package=` |
| "Buy Direct from Company & Save 30%" | "Buy Direct from Our Factory & Save up to 31%" + static Gracewood paragraph | 31% = max actual saving |
| 4 badges | 100% CUSTOMIZED (active) · FACTORY-DIRECT PRICING · ON-TIME DELIVERY · LIFETIME SERVICE | circle component; hover purple |
| D'LIFE detail `#essential` page (`single-offers`) | `/offers/[slug]` → `PackageShowcase mode="detail"` | white/solid header via no `.hero-under-header`; extras below |
| FAQ / video / contact on D'LIFE | Gracewood extras: FAQ accordion, LeadForm, compare table, made-to-fit, CtaBand | retained below parity core |

---

## 6. QA checklist for the implementation

- [ ] `/offers` at 1440: banner is image-only, `aspect-[1920/670]` (h≈503), transparent header over it; header turns fixed white at scroll ≥400 (60px) and top-card anchor jumps land with section image visible below the 60px header (`scroll-mt-[60px]`).
- [ ] `/offers` top cards: 3 columns in 1320 container, ~429×280 image, plate 265×min110 centered bottom with `bg-white/65`, uppercase title 35px/900 purple, price row old 22px diagonal strike → new 25px/600 purple, tagline 14px uppercase; entire card is a single anchor (`#craft` etc.); shine hover; no badges/bullets/buttons/zoom.
- [ ] `/offers` showpieces: 3 stacked at `id="craft" | "signature" | "signature-luxe"`; image height 806px at 900 viewport; plate 600px wide bottom-centered desktop with title/tagline/price; 2-col plain inclusions (17px, bullets, 35px block gap); 2nd panel bg `#f4f2ee`, 1st/3rd `#f8f0e7`; padding 75×58 at 1440; 3 outlined buttons (306/292/320 min-width, 58px, 16px regular, purple icons, sweep hover); CTA targets `/faq`, `/estimate?pkg=…`, `/contact?package=…#enquiry`.
- [ ] `/offers` trust block: heading 34px/400 `#4c4c4c` desktop + 22px/700 black mobile variant, justified paragraph, 4 circles 155px desktop / 125px 2×2 mobile, first active solid purple, others white desktop / lilac mobile, hover purple.
- [ ] `/offers` extras (compare, made-to-fit, FAQ, CtaBand) render below trust block; mobile table still scrolls; item counts consistent (included vs optional).
- [ ] `/offers` mobile 390: top cards hidden; H1 22px/700 2 lines; intro paragraph visible; each package 350px wide: image 260px, plate 260×83 with eyebrow 17 + title 23 only, panel price row + 12px tagline + "View details" 142×39 `#dfd4bd`; collapsed panel `#f4f2ee`; click expands centered inclusions + 3 full-width 55px outlined buttons, label becomes "Close details", panel `#f8f0e7`; click again collapses.
- [ ] `/offers/signature` (and craft, signature-luxe) at 1440: solid white header at top (no transparent overlay / no PageHero), page bg `#f8f8f8`; showcase image uses `pkg.heroImage`; same plate/panel/CTA row as listing with `h1` plate title; inclusions visible; FAQ button + estimate + `#enquiry` contact; no sticky chip bar, no sticky sidebar, no gallery above showcase.
- [ ] Detail mobile 390: showcase appears immediately under header with 35px top padding, item 350px, collapsed panel and "View details" toggle (same as listing); no 64px chip-bar gap; bottom nav does not permanently cover last CTA.
- [ ] Anchor scroll & keyboard: anchors work with keyboard and smooth scroll; `aria-expanded`/`aria-controls` on disclosure; focus-visible sweep outlines visible; reduced-motion disables transitions/animations; accordions native keyboard-operable.
- [ ] Regression: `PackageCard` default variant still works on home, location and city×service pages; detail "Other packages" cards link to detail pages; JSON-LD still validates; no console/hydration errors.
- [ ] Visual comparison screenshots at 1440 and 390 for D'LIFE vs Gracewood at same scroll offsets (banner, top cards, package 1 plate/panel, trust block, detail showcase, mobile collapsed/expanded).

---

## 7. Reference: exact D'LIFE CSS rules (for implementation fidelity)

```css
/* Line-flanked heading (D'LIFE .offersPage #PackageOffers .linez) */
.linez { position: relative; }
.linez::before { content:""; position:absolute; top:50%; left:0; width:100%; height:1px; background:#ddd; z-index:0; }
.linez h1 { position:relative; z-index:1; width:fit-content; margin:auto; background:#fff; padding:0 12px; margin-bottom:25px; font-weight:400; }
@media (max-width: 992px) { .linez::before { display:none; } .linez h1 { font-weight:700; font-size:22px; } }
@media (min-width: 992px) { .linez h1 { padding:0 32px; margin-bottom:0; } }
@media (min-width: 1441px) { .linez h1 { padding:0 64px; } }

/* Package showpiece */
.offer-item + .offer-item { margin-top: 28px; }
@media (min-width: 992px) { .offer-item + .offer-item { margin-top: 32px; } }
.pack-img { height: 260px; }
@media (min-width: 576px) { .pack-img { height: 320px; } }
@media (min-width: 768px) { .pack-img { height: 380px; } }
@media (min-width: 992px) { .pack-img { height: calc(100vh - 94px); } }

.pack-plate { position:absolute; bottom:0; left:0; right:0; margin:auto; width:fit-content; min-width:260px; max-width:calc(100% - 40px); background:hsla(0,0%,100%,.65); color:#000; padding:18px 13px 10px; text-align:center; text-transform:uppercase; }
@media (min-width: 992px) { .pack-plate { min-width:600px; max-width:600px; } }

.pack-panel { background:#f8f0e7; padding:22px 12px 26px; text-align:center; position:relative; }
@media (min-width: 992px) { .pack-panel { text-align:start; padding:55px 32px; } }
@media (min-width: 1200px) { .pack-panel { padding:75px 58px; } }
@media (min-width: 1441px) { .pack-panel { padding:95px 80px 90px; } }
@media (min-width: 992px) { .offer-list > .offer-item:nth-child(even) .pack-panel { background:#f4f2ee; } }
@media (max-width: 992px) {
  .pack-panel.is-collapsed { background:#f4f2ee; }
  .pack-panel.is-collapsed .cntdiv { display:none; }
}

/* Inclusions */
@media (min-width: 992px) { .cntSec { column-count:2; } }
.cntSec > *:not(:last-of-type) { margin-bottom:35px; }
.cntSec h3 { font-size:20px; margin-bottom:12px; font-weight:500; }
@media (min-width: 992px) { .cntSec h3 { font-size:22px; margin-bottom:8px; } }
@media (min-width: 1441px) { .cntSec h3 { font-size:24px; margin-bottom:10px; } }
.cntSec ul li { font-size:16px; font-weight:400; color:#000; }
@media (min-width: 992px) { .cntSec ul li { font-size:17px; } }
@media (min-width: 1441px) { .cntSec ul li { font-size:18px; } }
.cntSec ul li:not(:last-of-type) { margin-bottom:8px; }
@media (max-width: 992px) { .cntSec, .cntSec h3, .cntSec ul { text-align:center; } .cntSec ul { list-style:none; padding-left:0; } }

/* Nested sub-list */
.subCnt { margin-top:30px; padding-left:15px; }
.subCnt h5 { font-size:18px; font-weight:400; color:#000; margin-bottom:10px; }
.subCnt ul li { font-size:15px; font-weight:400; color:#000; }
@media (min-width: 992px) { .subCnt ul li { font-size:16px; } }

/* CTA row */
.btnGrp { display:flex; flex-wrap:wrap; justify-content:center; padding-top:45px; margin:-6px; }
@media (min-width: 992px) { .btnGrp { padding-top:70px; margin:-10px; } }
@media (min-width: 1200px) { .btnGrp { padding-top:95px; } }
@media (min-width: 1441px) { .btnGrp { padding-top:125px; } }
.btnGrp > * { width:100%; padding:6px; }
@media (min-width: 992px) { .btnGrp > * { width:auto; padding:10px; } }
.offer-btn { position:relative; display:inline-flex; align-items:center; justify-content:center; overflow:hidden; width:100%; height:55px; padding:0 30px; border:1px solid #814882; background:#fff; color:#000; font-size:16px; }
@media (min-width: 992px) { .offer-btn { width:fit-content; height:58px; } }
.btnGrp > *:nth-child(1) .offer-btn { min-width:306px; }
.btnGrp > *:nth-child(2) .offer-btn { min-width:292px; }
.btnGrp > *:nth-child(3) .offer-btn { min-width:320px; }
@media (max-width: 992px) { .btnGrp > * .offer-btn { min-width:0; width:100%; } }
.offer-btn > span { position:relative; z-index:1; padding-right:20px; }
.offer-btn > svg { position:relative; z-index:1; width:22px; height:22px; color:#814882; }
.offer-btn::before { content:""; position:absolute; inset:0; background:#996c9a; transform:scaleX(0); transform-origin:right; transition:transform .6s ease; }
.offer-btn:hover::before, .offer-btn:focus-visible::before { transform:scaleX(1); transform-origin:left; }
.offer-btn:hover, .offer-btn:focus-visible { color:#fff; }
.offer-btn:hover > svg, .offer-btn:focus-visible > svg { color:#fff; }

/* Mobile view toggle */
.offer-view-btn { min-width:142px; height:39px; background:#dfd4bd; color:#000; border-radius:5px; margin:20px auto 0; font-size:15px; }
@media (min-width: 992px) { .offer-view-btn { display:none; } }
```

*End of report.*
