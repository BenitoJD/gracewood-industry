# 08 · Testimonials, Referrals & Legal Pages — UI/UX Parity Audit

**Date:** 19 Dec 2026 · **Mode:** Analysis only (no application source modified; only this report written)
**Reference:** D'LIFE Interiors (`https://dlifeinteriors.com`) → Gracewood Industry (`http://localhost:3000`)

## Scope & method

| Section | D'LIFE reference | Gracewood page(s) |
|---|---|---|
| Testimonials listing | `/testimonials/` | `/testimonials` (`src/app/(frontend)/testimonials/page.tsx`) |
| Testimonial detail | `/testimonials/client/honey-rose/` | `/testimonials/[slug]` (`src/app/(frontend)/testimonials/[slug]/page.tsx`) |
| Referral programme | `/platinum-membership/` (+ `/silver-envoy/`) | `/referrals` (`src/app/(frontend)/referrals/page.tsx` → `CmsPage`) |
| Privacy / legal | `/privacy-policy/` | `/privacy-policy`, `/terms` (`CmsPage legal`) |
| Sitemap | `/sitemap/` | `/sitemap` |
| Thank-you | `/thank-you/` | `/thank-you` |
| Shared hero consistency | Inner-banner variants above | `/estimate`, `/style-quiz` (PageHero usage only) |

Measurements were captured with Playwright at **1440×900** and **390×844** (bounding boxes, computed styles, scroll heights) plus full DOM/CSS extraction from `/tmp/dlife-all.css` and the page-specific stylesheets. Screenshots referenced: `/tmp/pages/dlife-*-1440.png`, `/tmp/pages/ours-*-1440.png` and new 390px captures (`/tmp/pages/*-390.png`). D'LIFE standard pages render `Roboto`; the standalone Platinum page renders `SF UI Display` + `Cormorant Garamond`.

> **Note on D'LIFE interactivity:** the testimonial carousel and "Load More" rely on jQuery initialised late by Nitro. In our headless runs jQuery was still undefined at 5 s, so the initial card grid and Splide mount did not appear until the first click. Intended behaviour (from inline JS) is documented below.

---

## 0. Executive summary — highest-impact gaps

1. **Inner banner system is one-size-fits-all in Gracewood.** D'LIFE has 4 distinct page-open patterns: photo banner + 2-line oversized caption (`/testimonials/`, `/sitemap/`), photo banner with **no caption** (`/privacy-policy/`), **no banner** with solid white header + grey `#f8f8f8` body (`/testimonials/client/...`, `/thank-you/`), and a standalone campaign landing page with its own hero/nav/footer (`/platinum-membership/`). Our `PageHero` is used on every scoped page (incl. detail and privacy) and always adds breadcrumbs + eyebrow + description + children. Heights drift from 503→552 px desktop and are 600 px on all mobile pages because content grows the hero; D'LIFE is fixed at 503 px (1440) / 679 px (390) driven by art-directed 1920×670 / 428×745 images.
2. **`/testimonials` is missing D'LIFE's video-testimonial showcase entirely** (centred 34 px H1 + review count + 3-video Splide carousel + 3-thumbnail strip + "View More Videos" link) and has no hairline "Customer Testimonials" heading.
3. **Testimonial cards are a different component.** D'LIFE: 2-column grid (≥1200), wide horizontal cards (652×317), 130 px circular photo left with purple quote badge, purple 20 px name, stars top-right, 16/26 justified quote, source + "more…" footer, square corners, shadow `0 2px 6px rgba(0,0,0,.16)`. Ours: 3-column grid, 424×313 vertical cards, stars + "Verified client" at top, Quote icon, 15 px quote, 40 px initials avatar at bottom with 14 px name and "Read ↗". No photos/avatars scale, no load-more paging.
4. **`/testimonials/[slug]` has the wrong template construction.** D'LIFE detail is a minimal `noBanner` grey page with a centred "CUSTOMER TESTIMONIALS" heading (light + medium split) and one full-width card. Ours is a full PageHero (author name as H1) + 940/340 two-column article layout with sidebar, home-behind block, "More stories" and CtaBand (3,144 px tall vs D'LIFE ~1,600 px).
5. **`/referrals` is a generic CMS article, not the D'LIFE Platinum landing template.** D'LIFE has a 100vh dark hero with Cormorant Garamond 92 px gradient headline and logo-only header, 971 px centred container, "WHY REFER?", numbered 4-step rows on `#f6f6f6`, full-bleed `#d9d9d9` disclaimer, dark gradient rounded CTA card (580 px) with gold pill button, two-column FAQ accordion, and a 127 px compact footer. Ours is PageHero + 611 px rich-text column + sidebar + purple CtaBand with normal site nav/footer.
6. **Privacy/Terms read like a blog post, not D'LIFE's legal page.** D'LIFE uses an image-only 503 px banner, full 1320 px container, 16/26 justified body copy in pure black, uniform 24 px/500 headings, 35 px paragraph rhythm, purple un-underlined links (standalone links 24 px), section padding 46/80 px. Ours caps the column at 611 px (`max-w-3xl` + `max-w-[68ch]`), 17/29.75 left-aligned `#4c4c4c`, 28 px uppercase H2 with `mt: 2em`.
7. **`/sitemap` styling diverges:** D'LIFE is a single centred "Sitemap" H1 + flat alphabetical link list in 3 columns ≥1200 / 2 columns 992–1199, 19 px/500 `#4c4c4c` links with 40 px left padding and a 6 px purple bullet, 20 px row gap. Ours has 7 uppercase 12 px purple group headings, 15 px underlined links with 8 px spacing, 3 columns from 1024 px.
8. **`/thank-you` looks like a marketing page, not D'LIFE's confirmation card.** D'LIFE: `#f8f8f8` body, white 520 px card with `0 20px 30px rgba(0,0,0,.08)`, 78 px outlined circle with purple tick, uppercase bold 28 px "THANK YOU", 20 px subtitle, 14 px body copy with inline purple phone link, dashed divider, purple uppercase availability heading and 18 px/500 hours. Ours: white section, green lucide check in 64 px tinted circle, 48 px "Thank you, we're on it.", two pill CTAs, 3 step cards, footer links, no card/shadow.
9. **Banner imagery is arbitrary.** `PageHero` hashes the crumb name into the gallery pool: `/testimonials` currently gets `gallery-inside-the-factory-1.jpg` and `/estimate` `gallery-inside-the-factory-4.jpg`; `/testimonials/[slug]` and `/style-quiz` share `gallery-interiors-recent-work-5.jpg`. D'LIFE uses curated per-page desktop + mobile banners.
10. **Interactions feel static.** D'LIFE animates sections with AOS fade-up and uses smooth accordion/fade-in states; our scoped pages use no `Reveal` wrapper, FAQ accordion (to be built on `/referrals`) uses instant `<details>`, and there is no "+2 cards" load-more or thumbnail-driven carousel.

---

## 1. Cross-cutting: D'LIFE inner-banner / page-open variants vs our `PageHero`

### 1.1 D'LIFE template variants (measured)

| Variant | Pages | Structure & exact values |
|---|---|---|
| **A. Photo banner + caption** | `/testimonials/`, `/sitemap/` | `section#InnerBanner { height:auto; position:relative }`; `<picture>`: desktop source `media="(min-width:468px)"` (1920×670), mobile fallback (428×745) → rendered **1440×503 px** / **390×679 px**; `img { width/height:100%; object-fit:cover }`. No CSS overlay; `.caption` absolute inset, `display:flex; align-items:flex-end`, transform `translateY(-70px)` at 992–1440, `-125px` ≥1441, `-40px` 768–991, `-25px` 576–767, `-5%` 468–575, `-45%` <468. Inside `.container` (20 px padding mobile, 60 px ≥768, 100 px ≥1441). Title: **26/32 px mobile**, 20/26 at 468–767, 29/36 at 768–991, 46/52 at 992–1199, **52/56 at 1200–1440**, 60/75 ≥1441; `font-weight:500`, white, `text-shadow:0 1px 3px rgba(0,0,0,.5)`. First line `<strong>` weight 500 + `border-bottom:2px solid #fff`; second line `<span>` block width 100%, weight 300. Header is transparent over the banner (`#Header` 101 px desktop). Caption measured at 1440: title box y=321, h=112 (bottom 433 → 70 px above banner bottom). |
| **B. Photo banner, no caption** | `/privacy-policy/` | Same `#InnerBanner` img/picture sizing (503 px / 679 px) with **no `.caption` element at all**. Content starts immediately after. |
| **C. No banner + white header + grey body** | `/testimonials/client/honey-rose/`, `/thank-you/` | `body.whiteHeader` (solid white header). Wrapper `.testimonialPage.noBanner` / `.thankyouPage.DetailPage`: `background:#f8f8f8; margin-top:141px` (1200–1440; 124 px ≥992, 95 px ≥576, 84 px mobile, 143 px ≥1441). No inner banner, no breadcrumbs, no page hero. |
| **D. Campaign landing page** | `/platinum-membership/`, `/silver-envoy/` | No site nav at all — hero `<header class="hero-section">` with logo top-left, own sections, own compact dark footer (`#212121`, 127 px). See §4. |

Container baseline for standard D'LIFE pages: `.container { width:100%; max-width:100%; margin:auto; padding:0 20px }`, `≥768: 0 60px`, `≥1441: 0 100px`. At 1440 content is **x=60 → width 1320 px** (identical effective width to our `.container-page` at 1440: max-w 1380, gutter 30 → content 60→1380, 1320 px).

### 1.2 Gracewood `PageHero` today

File: `src/components/layout/PageHero.tsx`.

- Section classes: `hero-under-header relative isolate flex min-h-[600px] flex-col justify-end overflow-hidden bg-[#2b172c] text-white md:min-h-[503px]`.
- Container: `container-page relative z-10 w-full pb-10 pt-[calc(var(--header-h)+34px)] max-lg:pr-[58px] md:pb-[70px] md:pt-[calc(var(--header-h)+64px)]`.
- Always renders: `<Breadcrumbs tone="dark" />` → eyebrow (`11px/12px`, uppercase, `tracking-[0.22em]`, white/80) → H1 `.dl-banner-title` (`30px → sm:38px → lg:52px`, weight 500, `drop-shadow(0 1px 3px rgba(0,0,0,.5))`) → optional description (`15/16px`, white/85) → optional `children` (stats/chips).
- Background: one `SmartImage` picked deterministically by hashing the last crumb name across `getGalleryAlbums()` (interior + factory), `object-cover`; overlay `bg-gradient-to-t from-black/60 via-black/15 to-black/5`.
- `em` inside title becomes a block second line: `font-weight:300; color:#fff; text-shadow…` (globals.css `.dl-banner-title em`). No underline on the first line.

Measured heights:

| Page | 1440 hero height | 390 hero height | Hero image |
|---|---|---|---|
| `/testimonials` | **552 px** (content pushes past 503) | 600 px | `gallery-inside-the-factory-1.jpg` |
| `/testimonials/priya-karthik` | 503 px | 600 px | `gallery-interiors-recent-work-5.jpg` |
| `/referrals` | **512 px** (2-line H1) | 600 px | `gallery-interiors-recent-work-2.jpg` |
| `/privacy-policy` | 503 px | 600 px | `gallery-interiors-recent-work-3.jpg` |
| `/terms` | 503 px | 600 px | `gallery-interiors-recent-work-8.jpg` |
| `/sitemap` | 503 px | 600 px | `gallery-interiors-recent-work-4.jpg` |
| `/estimate` | **532 px** | 600 px | `gallery-inside-the-factory-4.jpg` |
| `/style-quiz` | **532 px** | 600 px | `gallery-interiors-recent-work-5.jpg` (same as detail) |

Type at 1440: H1 52/57.2, weight 500 (match); eyebrow 12 px `letter-spacing:2.64px`; description 16/26 white/85. Mobile H1 30/34.2 vs D'LIFE 26/32. Unlike D'LIFE, no 60 px step at ≥1441, no `<picture>` art direction, no fixed banner height.

**Internal consistency (`/estimate`, `/style-quiz`):** both use `PageHero` identically (eyebrow, title with `em`, description, breadcrumb, optional children chips on `/style-quiz` and `/estimate`), so hero styling is internally consistent across the site — but every scoped page inherits the same structural divergences from D'LIFE. Any `PageHero` variant work fixes all of them at once.

### 1.3 Gaps & target spec for `PageHero`

| Gap | Target |
|---|---|
| Height grows with content (`min-h` + flow content) | Lock banner on desktop: `md:h-[503px] md:min-h-0 md:max-h-[503px]`; content anchored bottom with overflow controlled. Mobile use art-directed portrait image ratio (`min-h-[600px]` → ideally height from mobile image aspect, 679 px at 390, or `h-[min(679px,100vw*745/428)]`). |
| No mobile art direction | Add `mobileImage` / desktop+mobile media pair; render `<picture>`/two images with `md:hidden` / `hidden md:block`; default map per route. |
| Arbitrary hashed banner pool (factory image on testimonials/estimate) | Curated banner map per route/page in `PageHero` props or `lib/banners.ts` (e.g. `testimonials: warm kitchen/dining`, `privacy: calm detail shot`, `sitemap: interior`, `referrals: dark campaign artwork`). Avoid factory photos on trust/owner pages. |
| Only one banner pattern | Add `variant?: 'caption' | 'imageOnly' | 'none'` (or separate `InnerBanner` + `DetailHeader` components). `imageOnly` for Privacy/Terms; no banner + solid white header for detail/thank-you. |
| Caption styling not matching D'LIFE | Title line 1: `font-medium` + `border-b-2 border-white/95 pb-0.5` (or pseudo underline); line 2 (`em`): `block font-light`. Sizes: `text-[26px] leading-[32px]` mobile; `md:text-[52px] md:leading-[56px]`; `min-[1441px]:text-[60px] min-[1441px]:leading-[75px]`; `min-[1441px]:` container padding 100 px. |
| Extra title chrome always on | Allow `showBreadcrumbs`, `showEyebrow`, `showDescription` or a `minimal` flag; D'LIFE detail/privacy carry none. Keep breadcrumbs only on listing/marketing pages if desired. |
| Overlay darker than D'LIFE | Keep a lighter scrim (`from-black/45 via-black/10 to-transparent`) or none when photo is pre-graded; rely on title text-shadow. |
| No reveal/motion | Title/caption entrance `hero-content-in` exists; optionally stagger with existing `Reveal` for inner content. |

---

## 2. D'LIFE `/testimonials/` vs our `/testimonials`

### 2.1 D'LIFE section-by-section (measured 1440 / 390)

#### A. `#InnerBanner` — 503 px / 679 px, caption
- Caption: **"Your Experience Means the World to Us"** (`<strong>`, 2 px underline) / **"Working Towards Client's Happiness"** (`<span>`, light 300).
- Desktop image 1920×670; mobile 428×745 (`media="(min-width:468px)"`).
- Header transparent overlay 101 px; fixed glass rail + purple "Free Estimate" pill on right are site chrome.

#### B. `#testimonialSlideSec` — video testimonial showcase
- Section: `padding:60px 0` at 992–1440 (`44px 0` mobile, `75px 0` ≥1441); white background; `slideSec { max-width:1400px; margin:auto }` inside 1320 px container.
- Heading (`.HeadingSec.cntr`): `<h1><span>14000+ SATISFIED CUSTOMERS |</span> D'LIFE Interiors Reviews</h1>` + `.count "( As per November 2025)"`.
  - H1: **34/38 px, weight 400** at 1440 (22/28 weight 700 mobile; 40/45 ≥1441); centred; black; `margin-bottom:12px` desktop (5 px mobile). Inner `<span>` weight 700 desktop.
  - `.count`: 18 px purple `#814882` desktop (16 px mobile), centred, margin-bottom pushes carousel to y=672 (heading top 563 → slideSec 672; ~38 px gap under count).
- Main carousel `.splide#main-carousel`: **height 480 px** at 1200–1440 (175 px mobile, 280 @576, 340 @768, 420 @992, 560 @1441); full-width single slide intended (Splide perPage 1, no pagination), `margin-bottom:15px` desktop (5 px mobile). Slides are YouTube `maxresdefault.jpg` thumbs; click opens Fancybox video embed (`data-fancybox="group"`).
- Thumbnails `.thumbnails`: flex, 3 items × **33.333%**, item height **200 px** at 992–1440 (250 px ≥1441; 75 px mobile; 150 px @576), padding 7 px (10 px ≥1441; 1.5 px mobile), container margins -7 px. Active thumbnail gets `img { transform: scale(1.04) }` + `.is-active`; clicking a thumbnail calls `splide.go(index)`.
- "View More Videos" link `.viewBtn`: centred flex, `font-size:18px` desktop (15 px mobile), purple `#814882`, `margin-top:44px` desktop (22 px mobile), 16 px right padding before arrow SVG (rotated 270°, width 10–12 px), hover → yellow `#fcc524`; links to video gallery page.
- Measured box: section y=503 h=975; carousel 1320×480; thumbs 1334×200 at y=1160; link y=1397.

#### C. `#Testimonials.Testimonial-details` — customer reviews
- Section: `padding:0 0 80px` at 992–1440 (30 px mobile, 55 @576, 105 ≥1441), `#Testimonials` y=1478.
- Heading `.HeadingSec.cntr.linez`: `<h3>Customer <span>Testimonials</span></h3>` — H3 **34/38 px**, weight **300**, `<span>` weight **500**, black, white background, `padding:0 18px`, `margin:0 auto 40px`, sitting on a **1 px `#ddd` horizontal rule** (`::before` at top:50%) that spans the viewport. Mobile ≤992: line hidden, heading 22/28, weight 500, margin-bottom 16 px, `padding:0 12px`.
- Grid `.testimonialListing`: flex wrap, margins -8 px, item `padding:8px`, item width **50% at ≥1200** / 100% below (6 px padding mobile). 85 reviews in source, 5-star `jquery-star-rating` icons 14 px, yellow `#FFC107`.
- **Load More UX (inline JS):** initially shows **8 cards desktop / 4 mobile** (`slice(0, matchMedia('(min-width:992px)').matches ? 8 : 4).show()`); each "Load More" click reveals **+2** with jQuery `fadeIn('slow')`; button fades out when exhausted. Button `.loadBtn`: centred block, transparent bg, purple `#814882`, **18 px** desktop (15 mobile, 16 @992, 20 ≥1441), `margin-top:55px` desktop (45 @992, 25 mobile), label + chevron-down SVG (13×8 px), hover → text `#fcc524` + icon. (Observed: jQuery late-load leaves the listing blank until interaction on slow/headless loads — do not copy the fragility; implement progressive enhancement/server-rendered batch.)
- **Card `.testimonialBx`** (measured first card at 1440: **652×317 px**; at 390: **350×458 px**):
  - Box: white, `border-radius:0`, no border, `box-shadow:0 2px 6px rgba(0,0,0,.16)`, flex wrap, `align-items:center`; padding **32px 22px 35px** at 1200–1440, `32px 40px 35px 45px` @992, `35px 40px 35px 45px` ≥1441, `28px 45px 35px 40px` @576, **25px 30px 35px** mobile.
  - Left `.lftSec`: `.avatar` circle **130×130 px** at 1200–1440 (150 px @992, 112 px mobile, 134 @576, 178 ≥1441), white bg, `padding:6px`, `box-shadow:0 3px 20px rgba(0,0,0,.1)`, `border-radius:50%`, image cover. Purple quote badge `::before` circle at bottom-right: 32×32 px (34 px @576, 40 px ≥1441) bg `#814882`, white quote glyph 16–20 px. Mobile: avatar centred (`margin:auto; margin-bottom:20px`).
  - Right `.ritSec`: `width:calc(100% - 130px); padding-left:25px` (desktop 1200–1440; 30 px @768, 40 px @992/1441); mobile 100%.
  - Name row `.dflx`: flex `space-between`, `align-items:center`, `border-bottom:1px solid #e2e2e2`, `padding-bottom:20px`, `margin-bottom:20px` (mobile: no border, column-reverse, name centred, stars `margin:auto auto 10px`). Name `<h3>`: **20 px** desktop (18 mobile), weight 500, purple `#814882`, `padding-right:20px`, `margin-bottom:4px`, line-height 24 px.
  - Quote `.infoBx`: `padding-bottom:32px` desktop (25 mobile, 28 @576); `<p>` **16/26 px**, `#505050`, **text-align: justify** desktop, 15/22 px centred ≤576, 17 px ≥1441.
  - Footer `.dFlx`: `justify-content:space-between`, aligned centre. Source `.sourse`: 16 px `#afafaf`, source name `<span>` purple `#814882`. Link `.moreBt` "more..." 16 px `#afafaf`, hover purple.
- Section ends at y≈1711; footer starts after.

#### Mobile rules summary (390)
- Banner 679 px, title 26/32 at y=245.
- Slide section 478 px: padding 44 px 0; H1 22/28 weight 700; count 16 px; main carousel h=175; thumbs 118×75; "View More Videos" 15 px mt 22.
- Testimonials: padding 0 0 30; heading 22/28 weight 500, mb 16; 1 col, item 362 wide (padding 6); card 350×458, padding 25 30 35; avatar 112 px centred; right col 290; name 18 px centred; quote 15/22 centred; "Load More" 15 px.

### 2.2 Gracewood `/testimonials` today

File: `src/app/(frontend)/testimonials/page.tsx`; card `src/components/cards/Cards.tsx` (`Stars`, `TestimonialCard`); `PageHero`, `Section`, `Container`, `CtaBand`.

- **PageHero**: 1440×552 (mobile 600). Breadcrumbs Home → Testimonials; eyebrow "Client stories"; H1 two lines ("Trusted in homes across" + brass-light italic `em` "Kanyakumari & Tirunelveli."), 52/57.2 centred? left-aligned; description 16/26 max-w-2xl; stats row: `5.0` display 36 px brass-light + "average rating", "from 3 published reviews". Banner image hash → factory image.
- **Section 1** (`py-20` = 80 px desktop, 48 px mobile; white; 1320 content):
  - Verified banner: flex between, `bg-sand/60`, `border-line`, radius 2 px, padding 24 px, height 94 px desktop (170 px mobile), ShieldCheck green + copy, WhatsApp `ButtonLink` "Share your experience" (44 px high rounded-control 8 px). Margin-bottom 32 px.
  - Grid: `grid gap-6 md:grid-cols-2 lg:grid-cols-3`; 3 cards each **424×313 px** at 1440 (360×313 mobile, 1 col). Section total height 599 px.
  - Card (`TestimonialCard`): `<figure>` white, 1 px `#e2e2e2` border, radius 2 px, padding 24 px, flex-col; hover `-translate-y-0.5 shadow-soft`. Top row: 5 stars 16 px brass + "Verified client" 12 px green with shield. Quote icon 24 px brass/60. Blockquote 15/24.4 px `#4c4c4c`, curly quotes, flex-1. Footer border-t `#e2e2e2`, pt 16: 40 px avatar (initials "DL" on sand because no photo) + name 14 px/600 ink + meta 12 px muted ("2BHK Apartment · Tirunelveli") + "Read ↗" 12 px purple.
  - No section heading above the grid; no video section; no load-more; only 3 reviews (all 5★).
- **CtaBand** (`#callback`): purple `#814882` section 1440×561 (mobile 1063), eyebrow + display uppercase title + 3 check bullets + tel/WhatsApp buttons + `LeadForm` card "Request a callback". No D'LIFE equivalent on this page.
- Total scroll height 2400 px at 1440 (D'LIFE 2736).

### 2.3 Gap list — `/testimonials`

| # | Gap | D'LIFE | Gracewood now | Fix target |
|---|---|---|---|---|
| T1 | Video testimonial showcase | Full section: H1 + count + Splide carousel 480 px + 3 thumbs (200 px) + View More Videos | Absent | New `VideoTestimonials` section on `testimonials/page.tsx` sourcing `getVideos()` (reuse YouTube IDs/thumbnails like `src/components/videos/VideoGallery.tsx` + `lib/video`); `py-15` desktop / `py-11` mobile; centred H1 `text-[34px] leading-[38px] font-normal`, count `text-[18px] text-evergreen`; carousel `h-[175px] sm:h-[280px] md:h-[340px] lg:h-[420px] xl:h-[480px]`; thumbnails strip 3×`h-[75px] sm:h-[150px] lg:h-[200px]`, padding 7 px, active `scale-[1.04]`; link `mt-11 text-[18px] text-evergreen hover:text-brass`. |
| T2 | Section heading + hairline | Centred "Customer Testimonials" 34/38, light 300 + medium 500 span, 1 px `#ddd` line behind, mb 40 | None (dives straight into verified banner/cards) | Add heading above listing: relative wrapper with `before:absolute before:top-1/2 before:h-px before:bg-[#ddd]` (hidden <lg), inner span `bg-white px-[18px] text-[34px]/[38px] font-light` with second word `font-medium`; mobile `text-[22px]/[28px] font-medium mb-4`; heading margin-bottom 40 px desktop. |
| T3 | Grid columns/card composition | 2 cols ≥1200, horizontal avatar-left card 652×317, 16 px gaps (item padding 8) | 3 cols ≥1024, vertical card 424×313, 24 px gaps | Change grid to `grid gap-0 lg:grid-cols-2` with cards padded via wrapper (`p-2` item = 16 px gutters) or `grid gap-4 xl:grid-cols-2`; redesign `TestimonialCard` horizontal: `flex flex-wrap items-center gap-0 p-[25px_30px_35px] sm:p-[28px_45px_35px_40px] lg:p-[32px_22px_35px]`; white, square corners, shadow `0 2px 6px rgba(0,0,0,.16)`, no border. |
| T4 | Avatar size/layout | 130 px circle photo left (150 px ≥992, 112 mobile), white pad 6, shadow `0 3px 20px rgba(0,0,0,.1)`, purple 32 px quote badge bottom-right; centred on mobile | 40 px initials circle inside footer | Move avatar to left column: `size-[112px] lg:size-[130px] 2xl:size-[178px] rounded-full bg-white p-1.5 shadow-[0_3px_20px_rgba(0,0,0,.1)]`; render client photo if `photo` exists else initials styled same size; overlay quote badge `size-8 rounded-full bg-evergreen text-white` (use Quote icon or SVG). |
| T5 | Card typography | Name 20 px/500 purple #814882 top-left, stars 14 px top-right, 1 px divider `#e2e2e2` pb 20 mb 20; quote 16/26 #505050 justify; footer 16 px #afafaf + purple source + "more..." | Stars top-left + green "Verified client" top-right; 24 px quote icon; 15 px body; 14 px ink name; 12 px muted meta; "Read ↗" 12 px | Apply target type classes (`text-[20px] font-medium text-evergreen` name; `text-[16px] leading-[26px] text-[#505050] text-justify` quote, mobile `text-[15px] leading-[22px] text-center`); move rating beside name; keep verified badge as a small inline chip if desired; source + "more…" label `text-[16px] text-[#afafaf]`, hover purple. |
| T6 | Load More interaction | 8 initial desktop / 4 mobile, +2 per click fade-in; centred purple 18 px control | All cards rendered; only 3 exist | Add client `TestimonialsListing` component with initial batch (8/4), "Load More" button (+2 each click, smooth reveal), hidden when exhausted; for 3 reviews hide button automatically; keep server-rendered first batch intact for no-JS (don't replicate D'LIFE's blank-on-load bug). |
| T7 | Page open | 503 px banner, 2-line caption with underline + light second line; fixed height | 552 px (grew from stats), breadcrumbs + eyebrow + desc + stats; factory image | Lock hero to 503 px; override PageHero copy to two-line caption "Client stories across Kanyakumari & Tirunelveli"/light line or keep description with constraints; curated warm-interior banner + mobile image. |
| T8 | Verified banner & CtaBand | Not present (D'LIFE has no CTA band on this page) | 94 px sand strip + 561 px purple CtaBand with lead form | Decision: keep conversion band (brand value) but reduce prominence or move below Load More; restyle verified strip as a lightweight single-line text under heading (no card) if keeping parity; at minimum it should not push the card grid so far down. |

---

## 3. D'LIFE `/testimonials/client/honey-rose/` vs our `/testimonials/[slug]`

### 3.1 D'LIFE detail template (measured)

- `body.whiteHeader`; wrapper `.testimonialPage.noBanner` at y=141, width 1440, height 573, `background:#f8f8f8`, `margin-top:141px` (84 px mobile, 95 @576, 124 @992, 143 ≥1441).
- `section#Testimonials`: `padding:65px 0 130px` desktop (35 0 55 mobile); no breadcrumbs, no hero.
- Heading `.HeadingSec.cntr`: `<h1>CUSTOMER <span>TESTIMONIALS</span></h1>` — y=306 h=38, **34/38 px**, "CUSTOMER" weight **300**, "TESTIMONIALS" weight **500**, centred, black; margin-bottom 55 px desktop (16 px mobile, 32 ≤992). Mobile: 22/28 weight 500.
- Single card `.testimonialBx` in `.testimonialListing` (item width 100%, padding 8 px): **1320×285 px** at 1440 (x=60, y=399), white, `box-shadow:0 2px 6px rgba(0,0,0,.16)`, square, flex row, padding **32px 60px 35px 45px** desktop (28 45 35 40 @576, 25 30 35 mobile).
  - Avatar `.avatar`: **152×152 px** white circle, padding 6 px, shadow `0 3px 20px rgba(0,0,0,.1)`, image cover, 40 px quote badge (34 px @576) at bottom-right. Mobile 112 px centred.
  - Right `.ritSec`: `calc(100% - 150px)` at ≥992, `padding-left:40px`; name row `.dflx` border-bottom `#e2e2e2` pb 20 mb 20 (in detail computed name line-height 33.6, h=34, box h=55): name `<h3>` 20 px weight 500 purple `#814882`; stars right.
  - Quote p: **16/26 px**, `#505050`, justified, `margin-bottom:30px` (measured y=516 h=52); mobile 15/22 centred.
  - `Source : Facebook` 16 px `#afafaf` with purple `<span>`; no "more…" link; no sidebar, no related cards, no CTA band.
- Page ends after card + 130 px bottom padding; big standard footer follows. Total scroll height 1598 px desktop (mobile wrapper h=590; heading y=219; card 350×~? with avatar centred).

### 3.2 Gracewood `/testimonials/priya-karthik` today

File: `src/app/(frontend)/testimonials/[slug]/page.tsx`.

- PageHero 503 px desktop / 600 mobile: breadcrumbs Home → Testimonials → Priya & Karthik S.; eyebrow "Client story · 3BHK Apartment · Nagercoil"; H1 = author name 52 px (30 mobile); hash banner `gallery-interiors-recent-work-5.jpg`.
- Main section `py-16` (64 px) white, grid `minmax(0,1fr) 340px` gap 40, content width 940 + 340.
  - Article card 940×426: rounded 4 px, 1 px border, shadow-soft, split `sm:grid-cols-[220px_1fr]`; left 220 px photo/initials gradient; right `p-6 md:p-8`: Stars 16 px + green "Verified client" chip; blockquote display **30.4/41.8 px**; meta row border-t pt 20 mt 24: 5.0/5, location, source; optional source link.
  - "The home behind this review": eyebrow + project card 940×238 (260 px image, title 24 px, buttons).
  - "All client stories" back link.
  - Sticky aside 340 px: sand estimate card (300 px height) + "More client stories" list (221 px).
  - "More stories" section `bg-sand py-16`: heading + 3-col grid of compact cards (424×289) — note compact cards are `link={false}` so no read link; total 517 px.
  - CtaBand 561 px (mobile 1063). Total scroll height 3144 px (mobile: hero 600 + section 1947 + more 846 + CtaBand 1063).

### 3.3 Gaps & fixes — detail page

| # | Gap | Target |
|---|---|---|
| D1 | Full photo hero + author-name H1; D'LIFE detail has **no banner** and a white solid header | Remove `PageHero` from `testimonials/[slug]/page.tsx`; render `<main>` flow with `bg-[#f8f8f8] pt-[var(--header-h)]` (header is already solid white when no hero — verify `HeaderClient` route logic marks `/testimonials/` subroutes and `/referrals` etc. as white-header pages). Use a plain centred page heading above the card. |
| D2 | Missing "CUSTOMER TESTIMONIALS" split-weight heading | Add `<h1 class="text-center text-[22px] leading-[28px] font-medium lg:text-[34px] lg:leading-[38px] lg:font-light">CUSTOMER <span class="lg:font-medium">TESTIMONIALS</span></h1>` with `mb-4 lg:mb-[55px]`; keep customer name as the card name (or small eyebrow above quote if needed for SEO; set `<title>` unchanged). |
| D3 | Card is display-quote heavy vs D'LIFE horizontal review card | Restructure top to single full-width card (max 1320) `bg-white shadow-[0_2px_6px_rgba(0,0,0,0.16)] flex flex-wrap items-center p-[25px_30px_35px] md:p-[32px_60px_35px_45px]`; avatar left `size-[130px] xl:size-[152px]` white ring + quote badge; right column flex-1 `lg:pl-10`; name row `flex justify-between border-b border-[#e2e2e2] pb-5 mb-5`: name `text-[20px] font-medium text-evergreen` + `Stars` right; quote `text-[15px] leading-[22px] md:text-[16px] md:leading-[26px] text-[#505050] md:text-justify`; footer source `text-[16px] text-[#afafaf]` with purple span. Drop the 220 px photo split/initials gradient; use client photo inside the avatar (130/152 px). |
| D4 | Section spacing/background | Wrapper `bg-[#f8f8f8]`; section `pt-9 pb-[55px] md:pt-[65px] md:pb-[130px]`; no 64 px `py` white section around card. |
| D5 | Sidebar + extra sections make the template 2× longer than D'LIFE | Remove sticky sidebar on detail (estimate CTA and related list duplicate bottom sections). Keep "The home behind this review" and "More stories" as optional supporting bands **below** the D'LIFE-style review block on white, and keep `CtaBand` only if conversion needs it (consider single compact CTA). This is a layout simplification, not content removal. |

---

## 4. D'LIFE `/platinum-membership/` (and `/silver-envoy/`) vs our `/referrals`

### 4.1 D'LIFE `/platinum-membership/` — standalone campaign template

**Page-level:** `<body>` has no theme wrapper; children = `header.hero-section#hero`, `main#main-content`, `footer.site-footer`, no site nav, no fixed rail, no contact modals, no forms. Total height 4092 px at 1440.

**Design tokens (`:root`):**
`--color-dark-bg:#151515; --color-charcoal-card:#272629; --color-text-primary:#000; --color-text-secondary:#666; --color-text-muted:#888; --color-section-light:#f5f5f5; --color-disclaimer-bg:#e6e6e6; --color-divider:#ddd; --color-accent-gold:#ffb914; --color-accent-gold-hover:#e5a40f; --color-footer-bg:#202020; --font-head:"Cormorant Garamond",Georgia,serif; --font-sans:"SF UI Display",sans-serif; --transition-speed:.25s`.
Container: `--container-max-width: 971px` at 1200–1550 (95% at 991–1199, 808 px at 992, 100% padding 40 px mobile / 60 px ≥768); ≥1551: 1223 px; ≥1771: 1554 px. Section spacing variable 72–110 px.

**Buttons:** `.btn` pill `border-radius:9999px`, SF UI Display 600, `padding:.85rem 2.35rem` (`13.6px 37.6px`) at ≥768, `font-size:.9375rem` (15 px), `letter-spacing:.03em`; primary gold `#ffb914` text `#171717`, hover `#e5a40f`; focus-visible ring `0 0 0 3px rgba(255,185,20,.5)`; active `scale(.98)`.

**Section 1 — Hero (`header.hero-section`, 100vh = 900 px at 1440×900, 844 px at 390×844):**
- Background full-bleed dark artwork: desktop `BannerDsk.jpg` (2268×1675), mobile `BannerMob.jpg` (585×1131) swapped at 576 px; `img object-fit:cover`, `bg #151515`.
- Logo inside hero (not a nav): link absolute `left:0` at ≥992, `top:113px` at 1200–1550 (85 px mobile, 100 @768, 133 ≥1551); logo width `277px` at 1200–1550 (`141px` mobile, 200 @768, 349 ≥1551). Links to `#hero`.
- Content wrapper `.hero-content-section`: full height flex, `align-items:flex-end`, `padding-bottom:134px` at 1200–1550 (`70px` mobile, 100 @768, 168 ≥1551).
- H1 `.hero-section__heading`: "PLATINUM MEMBERSHIP" — **Cormorant Garamond 400**, `font-size:92px` at 1200–1550 (`49px` mobile, 55 @768, 72 @992, 117 ≥1551), `line-height:1.05`, `margin-bottom:15px`, max-width 580 px; **gradient text** `linear-gradient(96deg,#fff 41.37%,#999 99.07%)` with `background-clip:text` and transparent fill. Measured 580×193 at x=235 y=432.
- Lead `.hero-section__lead`: **27px / 1.5 (40.5 px), weight 300**, white, `margin-bottom:.25rem`; `"Know someone planning their interiors? <strong>Refer them to D’LIFE and earn up to ₹25,000 when their project is confirmed.</strong>"`; measured 580×122.

**Section 2 — Why Refer (white):**
- `.why-refer`: `background:#fff; padding:87px 0 0` at 1200–1550 (54 px mobile, 60 @992, 112 ≥1551); h=512.
- `.why-refer__grid`: column centred/text-centre below 992; row `gap:87px; align-items:center; text-align:left` ≥992 (gap 60 @992, 110 ≥1551).
- Visual first (order 1 at ≥992), `width:45%; max-width:480px` (419×425 rendered) — platinum plaque on black pedestal art.
- Content second: `width:50%; max-width:580px`; H2 `.why-refer__heading` **45px, weight 600, line-height 1.5 (67.5), letter-spacing -1.7px**, black, `margin-bottom:15px`; paragraphs **22px/1.3 (28.6), `#525252`**, `margin-bottom:10px`, `strong` 600. Text: "Recommend a Name You Know and Trust through **PLATINUM MEMBERSHIP** referral programme." / "Your recommendation could be the start of their new home journey."

**Section 3 — How It Works (`#f6f6f6`):**
- `.how-it-works`: `background:#f6f6f6; padding:86px 0 60px` at 1200–1550 (54 0 35 mobile, 60 0 45 @768, 108 0 76 ≥1551); h=996. AOS fade-up on header, each step, action.
- Header: H2 **45/1.5, 600, -1.7px**, `margin-bottom:15px`; intro `<p>` **20px/1.2, `#666`, max-width 746px** (`margin-bottom` header 23 px).
- Steps `.how-it-works__steps`: flex column, margin-bottom 33 px; each `.step-item` `display:flex; padding:29px 0; border-bottom:1px solid #aaa` (row at ≥768; last-child no border; 25 px 0 mobile, 33 ≥1551). Number `.step-item__number`: **37px, weight 300, line-height 1**, black, `width:35%; text-align:center` (30 px mobile block above content; 47 ≥1551). Content `.step-item__content { flex:1 }`: title H3 **24px, weight 600, `#212121`, `margin-bottom:9px`** (16 mobile, 20 @768, 30 ≥1551); desc **20px/1.2, `#525252`, max-width 650px** (14 mobile, 16 @768, 18 @992, 25 ≥1551; `<br>` after first line in step 01). Steps: `01 REFER`, `02 CONNECT`, `03 CONFIRM`, `04 REWARD`.
- Action centred: gold pill button **"MAKE A REFERRAL"** — measured 217×56, 20 px/600, padding 5 px 30 px, radius 9999, letter-spacing -1.03 px, bg `#ffb914`; href `#referral-cta` (no form in DOM).

**Section 4 — Disclaimer strip (`aside.eligibility-disclaimer`):**
- Full-bleed `background:#d9d9d9; padding:33px 0; text-align:center` (41 px ≥1551); h=114.
- Text: *"*Clients who share a minimum of three leads can register as Silver Envoy Partners and become eligible for a 3% benefit from the fourth lead onwards."* — **italic, 19px/1.26 (23.9), `#525252`, weight 400, max-width 826px**, centred (14 px mobile, 17 @768, 24 ≥1551).

**Section 5 — Referral CTA card (`#referral-cta`, white section):**
- `.referral-cta`: `padding:78px 0` at 1200–1570 (36 0 45 mobile, 55 0 @768, 100 0 ≥1551); h=736.
- `.referral-cta__card`: **971×580 px** within 971 container; **`border-radius:28px`** (20 px mobile), `overflow:hidden`, white text; desktop `flex row justify-between; min-height:580px; background:linear-gradient(90deg,#242426 0%,#2d2d30 35%,#464447 70%,#4b494c 100%)` (mobile: `linear-gradient(180deg,#353537 0%,#292929 45%,#1f1f21 100%)`, column, padding 2.5rem 1.5rem 0 / 3rem 2.25rem 0 @576).
- Left content 50%, padding `56px 0 56px 56px`, flex centre: H2 3 stacked lines `KNOW SOMEONE / PLANNING THEIR / INTERIORS?` — **45px/1.15, 600, -1.7px**, white, mb 24; desc **18px/1.24, `#dadada`, max-width 520px, mb 24**; gold pill **"REFER NOW"** 162×50 (`15px/600`, `padding:13.6px 37.6px`, radius 9999, `#ffb914`/`#171717`, hover `#e5a40f`); contact label 18px/1.35 white mb 5: "Or call us on `<a>+91 949 508 7777</a>`" with `tel:` link (hover gold + underline), sub `rgba(255,255,255,.75)`: "to share a referral or check your referral status."
- Right visual 50%: flex align-end justify-centre, artwork image `max-width:672px; object-position:bottom right`; `::after` radial glow 446×446 `radial-gradient(50% 50% at 50% 50%,#494949 0%,rgba(175,175,175,0) 100%)` blur 88 px; mobile `height:243px`.

**Section 6 — FAQs (`#faqs`, `#fefefe`):**
- `.faq-section`: `padding:71px 0` (30 px mobile, 60 @768, 89 ≥1551); h=707.
- Grid: flex row `align-items:center; justify-content:space-between; gap:5rem` ≥992 (column gap 2.5rem below); intro col `width:40%` (388 px), accordion `width:60%; flex:1` (503 px).
- Intro: H2 3 lines "Platinum / Membership / Refer & Earn FAQs" — **45px/1.11, weight 400, `#212121`, mb 16** (36 px mobile, 56 ≥1551); desc **17px/1.35, `#525252`, max-width 435px** (14 mobile, 22 ≥1551).
- Accordion: `border-top:1px solid #aaa`; `.faq-item` `border-bottom:1px solid #aaa; overflow:hidden`. Trigger full-width flex between, gap 1rem, `padding:29px 0 11px` desktop (24px 0 mobile), text-left; question **20px/1.12, weight 500, `#525252`** (16 mobile, 25 ≥1551), hover `#000`; arrow icon-wrap 36×36 rotates 180° when `.is-expanded` (27 px icon desktop). Answer body `max-height` transition .3s cubic-bezier(.4,0,.2,1), inner `padding-bottom:25px`, answer text **17px/1.24, `#525252`, max-width 650px** (12 mobile, 15 @768, 22 ≥1551). First item open by default (`faq-item is-expanded`). 4 Q&As about participation, unlimited referrals, no end date, payout on project completion.
- Note: both CTA anchors point to `#referral-cta`; no modal/form exists in the page DOM. Treat CTA destination as a gap to *improve* with a real LeadForm/modal or WhatsApp prefilled message.

**Section 7 — Compact footer:** `.site-footer` `background:#212121; padding:35px 0 43px` (34 0 39 mobile, 44 0 54 ≥1551); h=127; 3-zone flex row ≥992 — D'LIFE logo 146 px left, copyright 14 px centre (`Copyright © 2026 DLIFE Interiors. All Rights Reserved.`), 7 round social icons 26 px right; mobile column centred, brand logo hidden. Total page 4092 px.

### 4.2 D'LIFE `/silver-envoy/` (partner/ambassador track) — relevant summary

Separate standalone landing template (same idea, bootstrap 5 variant): hero 900 px `background:#18365d`, title "D'LIFE INTRODUCES THE SILVER ENVOY PROGRAMME" 83.2 px "SF UI Display Bold" white, "Apply Now" CTA + floating Apply Now/call buttons. Sections: `Join the Silver Envoy Programme` (38 px centered Westack heading, intro copy on partnership for professionals), `Silver Envoy Process` (4-step process with connecting visual: Contact Submission → Lead Verification → …), `Benefits for Silver Envoy` (5 service cards, e.g. 3% referral reward), `How to Share a Lead` (copy + contact form with name/phone/email etc., phone numbers 94950 87777 / 86069 62138), `Terms and Conditions` disclaimer, `FAQ` accordion (6 items), plus footer. Total ~4638 px at 1440; includes a real lead form (2 instances — inline + modal `#envoyModal`). If Gracewood wants parity for architect/builder partners, split `/referrals` (client refer & earn, Platinum-style) and a partner/Silver-Envoy-style track (either a section with steps+benefits+form or `/partners` route).

### 4.3 Gracewood `/referrals` today

File: `src/app/(frontend)/referrals/page.tsx` (20 lines) → `<CmsPage slug="referrals" />`; content seeded in `src/scripts/seed-data.ts` lines 1173+; `CmsPage.tsx`:
- PageHero 1440×512 (mobile 600): crumbs, eyebrow "Referral & partner programme", H1 "Know someone planning their home? Send them our way." 52/57.2 (2 lines), description 16/26 max-w 672, hash banner `gallery-interiors-recent-work-2.jpg`.
- White section `py-20` (80 px; 48 mobile) with container grid `minmax(0,1fr) 300px` gap 48; left column `max-w-[68ch]` → measured **611 px wide** (x=60) and **1308 px tall** at 1440; right sticky aside 300 px: beige estimate card + "Explore" links.
- RichText body: 17px/29.75, `#4c4c4c`; H2 28 px uppercase weight 400 margin-top 2em; `<ol>` 4 steps (text list, not visual rows); `<ul>` partner benefits; H2 "The fine print"; H2 "How to send a referral" with WhatsApp number in paragraph. No visual hero campaign, no steps layout, no disclaimer strip, no dark CTA card, no FAQ accordion, no referral form (CTA band only asks "Request a callback").
- Purple CtaBand 1440×561 (mobile 1063) with `LeadForm` callback + tel/WhatsApp buttons.
- Total 3228 px at 1440 (mobile 4987? scroll 390: hero 600 + section 2501 + CtaBand 1063).

### 4.4 Gap list & fix plan — `/referrals`

**Priority P0 (template):** Replace the generic `CmsPage` on `/referrals` with a dedicated landing template composed in `src/app/(frontend)/referrals/page.tsx` + new section components (e.g. `src/components/referrals/*` or co-located). Keep header nav/footer (Gracewood site) unless a campaign header is explicitly wanted — D'LIFE hides nav, but our header is part of brand consistency; can render slim/logo-only variant if approved. Target specs:

| Section | Target implementation (Tailwind) | Notes / content mapping |
|---|---|---|
| **Wrap** | Optional dark hero; sections inside `mx-auto w-full max-w-[971px] px-5 md:px-[60px] lg:px-0` wrapper; body white, SF-like tracking. Load `Cormorant_Garamond` via `next/font/google` scoped `.font-referral-head` if acceptable; otherwise `font-serif`. | D'LIFE container is 971 px, much narrower than our 1380 px container. Use a dedicated `ReferralContainer`. |
| **Hero** | Full-bleed dark artwork `min-h-[844px] lg:min-h-[900px]` (`100svh`), `bg-[#151515]`, desktop/mobile artwork swap, logo top-left at `top-[85px]` mobile / `lg:top-[113px]`, content bottom aligned `pb-[70px] md:pb-[100px] xl:pb-[134px]`. H1 `font-serif text-[49px] md:text-[55px] lg:text-[72px] xl:text-[92px] leading-[1.05] font-normal bg-gradient-to-r from-white via-[#ccc] to-[#999] bg-clip-text text-transparent max-w-[580px]`; lead `text-[14px] sm:text-[18px] lg:text-[22px] xl:text-[27px] font-light leading-[1.5] text-white max-w-[580px]` with `<strong>` second sentence. | Replace PageHero on `/referrals` only. Copy from existing seed hero or D'LIFE-style: "Know someone planning their home?" + "Refer them to Gracewood and earn a thank-you reward when their project is confirmed." |
| **Why refer** | White section `pt-[54px] lg:pt-[60px] xl:pt-[87px]` no bottom padding; grid centred column → `lg:flex lg:items-center lg:gap-[60px] xl:gap-[87px] lg:text-left`; visual `lg:w-[45%] lg:max-w-[480px]` (use a Gracewood award/plaque or craft image/illustration); content `lg:w-1/2 lg:max-w-[580px]`. H2 `text-[34px] lg:text-[40px] xl:text-[45px] 2xl:text-[56px] font-semibold tracking-[-1.2px] xl:tracking-[-1.7px] leading-[1.5] mb-[10px] xl:mb-[15px]`; p `text-[14px] md:text-[18px] xl:text-[22px] 2xl:text-[28px] leading-[1.3] text-[#525252] mb-[10px]`. | Content: "Why refer?" / "Recommend a name you know and trust through the Gracewood referral programme." |
| **How it works** | `bg-[#f6f6f6] pt-[54px] pb-[35px] md:pt-[60px] md:pb-[45px] xl:pt-[86px] xl:pb-[60px] 2xl:pt-[108px]`; header H2 same 45 px/600; intro `text-[14px] md:text-[16px] xl:text-[20px] leading-[1.2] text-[#666] xl:max-w-[746px]`. Steps wrapper `flex flex-col mb-9 xl:mb-[33px]`; each row `flex flex-col md:flex-row md:items-start py-[25px] xl:py-[29px] border-b border-[#aaa] last:border-b-0 md:last:border-b-0`; number `text-[30px] xl:text-[37px] font-light leading-none md:w-[35%] md:text-center mb-[.65rem] md:mb-0`; content `flex-1`: H3 `text-[16px] md:text-[20px] xl:text-[24px] font-semibold text-[#212121] mb-2 xl:mb-[9px]`, p `text-[14px] md:text-[16px] lg:text-[18px] xl:text-[20px] leading-[1.2] text-[#525252] lg:max-w-[650px]`. Centred gold pill CTA: `inline-flex h-11 md:h-[50px] xl:h-14 items-center justify-center rounded-full bg-[#ffb914] px-[25px] xl:px-[30px] text-[16px] md:text-[18px] xl:text-[20px] font-semibold text-black tracking-[-0.64px] xl:tracking-[-1.03px] hover:bg-[#e5a40f] active:scale-[.98]`. | Map Gracewood's 4 steps: Share referral → We connect → Project confirmed → Thank-you reward. Update copy from literal list to `01–04` rows. |
| **Disclaimer strip** | Full-bleed `bg-[#d9d9d9] py-[33px] text-center italic text-[14px] md:text-[17px] xl:text-[19px] 2xl:text-[24px] leading-[1.26] text-[#525252] max-w-[826px] mx-auto`. | Existing fine-print bullets can be condensed into 1–2 legal lines (keep full terms in a small disclosure/link). |
| **Dark CTA card** | White section `py-9 md:py-[55px] xl:py-[78px] 2xl:py-[100px]`; card `max-w-[971px] min-h-[580px] rounded-[20px] lg:rounded-[28px] overflow-hidden flex flex-col lg:flex-row bg-gradient-to-b lg:bg-[linear-gradient(90deg,#242426_0%,#2d2d30_35%,#464447_70%,#4b494c_100%)] text-white`; content `lg:w-1/2 lg:px-14 flex flex-col justify-center py-10`; H2 3 lines `text-[30px] lg:text-[40px] xl:text-[45px] 2xl:text-[56px] font-semibold leading-[1.15] tracking-[-0.9px] lg:tracking-[-1.7px] mb-[17px] xl:mb-6`; desc `text-[14px] md:text-[16px] xl:text-[18px] leading-[1.24] text-[#dadada] max-w-[520px] mb-6`; gold pill `"REFER NOW"` (link to form or `#referral-form` modal); contact line `text-[14px] md:text-[16px] xl:text-[18px] text-white` + tel link `hover:text-[#ffb914] hover:underline`; sub `text-white/75`. Visual right `lg:w-1/2 relative flex items-end justify-center` with Gracewood artwork/photo + radial glow. | Add a real form/modal here (D'LIFE's CTAs are anchors to self): reuse `LeadForm` in referral mode or a compact `<dialog>`/modal "Share a referral" with referrer name/phone, referral name/phone, rooms, consent checkbox; or prefilled WhatsApp CTA. |
| **FAQ** | `bg-[#fefefe] py-[30px] md:py-[60px] xl:py-[71px] 2xl:py-[89px]`; grid `flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between lg:gap-20`; intro `lg:w-[40%]` H2 `text-[36px] xl:text-[45px] 2xl:text-[56px] font-normal leading-[1.11] text-[#212121] mb-[13px] xl:mb-4` 3 `<span class="block">` lines; desc `text-[14px] xl:text-[17px] 2xl:text-[22px] leading-[1.35] text-[#525252] lg:max-w-[435px]`. Accordion `lg:w-[60%] lg:flex-1 border-t border-[#aaa]`: items `border-b border-[#aaa]`; trigger `flex w-full items-center justify-between gap-4 py-6 lg:pt-[29px] lg:pb-[11px] text-left`; question `text-[16px] xl:text-[20px] 2xl:text-[25px] font-medium leading-[1.12] text-[#525252] pr-2`; chevron wrap 36 px, rotate-180 when open, animated `grid-rows`/max-height transition; answer `text-[12px] md:text-[15px] xl:text-[17px] 2xl:text-[22px] leading-[1.24] text-[#525252] max-w-[650px] pb-[25px]`. First item open. | Extend `src/components/ui/Accordion.tsx` with a `variant="hairline"`/`plain` prop (square, no card border, `#aaa` dividers, question 20 px 500, custom chevron rotation, optional animated open). Questions: who can refer, how many, validity, payout timing. |
| **Footer** | Keep Gracewood site footer (recommended) or render compact `bg-[#212121] py-[35px] pb-[43px]` logo/copyright/social strip for campaign parity. | Decide once across landing templates. |

Also: use `Reveal` (`src/components/ui/Reveal.tsx`) with fade-up 0.7 s/100 px on headers, steps, cards to mirror D'LIFE's AOS `animate__fadeInUp`; respect reduced motion (already built in).

---

## 5. D'LIFE `/privacy-policy/` vs our `/privacy-policy` and `/terms`

### 5.1 D'LIFE `/privacy-policy/` (measured)

- **Banner:** `#InnerBanner` 1440×503 (390×679) — image only, **no caption / no title**, desktop `privacy-banner.jpg` (1920×670), mobile `privacy-mobile-banner.jpg` (428×745). Header transparent overlay; content begins at y=503.
- **Content section** `#privacyPolicy`: container padding `0 60px` desktop (20 mobile, 100 ≥1441) → **content 1320 px wide at 1440** (not a narrow blog column). `.privacyContents { padding:46px 0 80px }` desktop (35 0 50 mobile, 40 0 64 @576, 52 0 98 ≥1441).
- **Typography (measured 1440):**
  - `p`: **16px / 26px**, color `#000` (computed rgb(0,0,0)), **text-align: justify**, `margin-bottom:35px` (25 mobile). Mobile measured 15/22 with 25 mb.
  - `h2–h6`: uniform **24px, weight 500, color #000**, `padding:10px 0 22px` desktop (`10px 0 15px` mobile), `margin-bottom:0`, line-height normal (h4 28.8 px). Headings here use h4 then h3 without visual distinction — all identical.
  - Links: global rule `text-decoration:none; font-size:24px; font-weight:500; color:#814882; transition:.4s`; but links inside `<p>` are overridden to **16px weight 400**; hover → yellow `#fcc524`. Standalone contact email/phone links at page end render **24 px/500 purple**.
  - Content copy ~6 sections; direct contact phone/email at end.
- No sidebar, no CTA band, no cards; standard big footer follows. Scroll 2640 px at 1440.

### 5.2 Gracewood `/privacy-policy` and `/terms` (measured)

- Both route files (`privacy-policy/page.tsx`, `terms/page.tsx`) delegate to `<CmsPage slug="…" legal />`.
- **PageHero**: 1440×503 / 390×600. Breadcrumbs Home → Privacy Policy; eyebrow "LEGAL"; H1 "Privacy Policy" 52 px; description "How Gracewood Industry collects, uses and protects the information you share with us." 16/26. Hash banner `gallery-interiors-recent-work-3.jpg` for privacy, `—8.jpg` for terms.
- **Section**: `py-20` (80 px desktop; 48 mobile) white; `<Container className="max-w-3xl">` (768 incl 30 px padding) then inner `max-w-[68ch]` → **text column 611 px wide** (x=366 at 1440; 360 wide at 390).
- **Prose (`.prose-gracewood`)**: body **17px / 1.75 (29.75 px)**, `#4c4c4c`, left aligned; paragraph gap `1.1em`; H2 **28 px**, weight 400, **uppercase**, ink `#212529`, `margin-top:2em`; H3 1.3rem; links purple underlined 3 px offset; blockquote/table styles; section total height 1465 px at 1440 (1877 mobile).
- No white card, no table of contents, no CTA band (`legal` hides sidebar and CtaBand). Footer 688 px.
- Terms page identical shell/typography (only content differs). Scroll 2656 px privacy at 1440.

### 5.3 Gaps & fixes — Privacy & Terms

| # | Gap | Target (Tailwind / CSS) |
|---|---|---|
| L1 | Hero carries breadcrumb + "LEGAL" eyebrow + H1 + desc; D'LIFE Privacy banner is image-only, no caption | Add `variant="imageOnly"` (or banner `showCaption={false}` etc.) to `PageHero` and use for legal pages: 503 px desktop (fixed), 679 px mobile via portrait image; curated privacy/terms banner pair. If SEO H1 needed, render visually hidden `<h1 className="sr-only">Privacy Policy</h1>` or a proper H1 in content (D'LIFE has no h1 here, but a visually hidden H1 is safer). |
| L2 | Narrow 611 px column; D'LIFE content spans full 1320 px | In `CmsPage.tsx` legal branch remove `max-w-3xl` and `max-w-[68ch]`: use `<Container>` full width + inner `max-w-none` (or cap ~1320). Target text measure full width as D'LIFE. |
| L3 | Body copy 17/29.75 `#4c4c4c` left aligned; D'LIFE 16/26 `#000` justified, 35 px paragraph rhythm | Scope legal overrides (e.g. `.prose-legal` in globals or class on `RichText`): `font-size:16px; line-height:26px; color:#000; text-align:justify;` paragraphs `margin-bottom:35px` desktop / 25 px mobile; mobile 15/22. Avoid forcing justify on narrow mobile if desired, but match D'LIFE which justifies at desktop. |
| L4 | Headings 28 px uppercase weight 400 with 2em top margin; D'LIFE uniform 24 px/500 with 10/22 padding and no extra top margin | `.prose-legal h2, h3, h4 { font-size:24px; line-height:1.2; font-weight:500; color:#000; text-transform:none; margin:0; padding:10px 0 22px; }` mobile `padding:10px 0 15px;` (if retaining `<h2>` visual hierarchy is desired, keep identical style for parity). |
| L5 | Links underlined purple; D'LIFE un-underlined purple, inline links 16/400, standalone contact links 24/500 | `.prose-legal a { text-decoration:none; color:#814882; transition:color .4s; } .prose-legal a:hover { color:#fcc524; }` inline `p a { font-size:16px; font-weight:400; }`; standalone contact links `font-size:24px; font-weight:500;`. |
| L6 | Section padding / background | `#privacyPolicy`-equivalent: white section `py-[35px] pb-[50px] sm:py-10 sm:pb-16 lg:pt-[46px] lg:pb-20 min-[1441px]:pt-[52px] min-[1441px]:pb-[98px]` instead of uniform `py-20`; content max-width as above. |
| L7 | Terms has no D'LIFE counterpart in scope | Keep `/terms` on the same new legal template so both are consistent; link both from sitemap/footer. |
| L8 | No reveal animation on content | Optional subtle `Reveal` on legal content or skip (D'LIFE animates the whole `.privacyPolicyBox` with fade-up). |

---

## 6. D'LIFE `/sitemap/` vs our `/sitemap`

### 6.1 D'LIFE `/sitemap/` (measured)

- **Banner:** Variant A, 1440×503 / 390×679; caption **"D'LIFE Home Interiors"** (`strong` underlined 2 px) + **"The Best Interior Designers"** (`span` light 300), 52/56 desktop, 26/32 mobile.
- **Section `#siteMap`:** `padding:70px 0 90px` desktop (48 0 50 mobile, base); white; container 1320.
  - Heading `.HeadingSec.cntr h1` **"Sitemap"**: **34/38 px, weight 400, black, centred**, margin-bottom **55px** desktop (20 mobile, 35 @576, 70 ≥1441); mobile 22/28 weight 700, mb 20.
  - `.siteLinks`: `display:flex; flex-wrap:wrap`; direct children `width:100%; padding-right:40px` below 992; **50% at 992–1199; 33.333% at ≥1200** (3 columns × 440 px at 1440, right padding 40 px => 400 px list width); `<992` each col except last `margin-bottom:20px`; at 992–1199 last col `margin-top:30px`.
  - Columns are plain `<ul>` with **no headings** — flat global link list split across 3 columns (39 links; 13/14/12 items). Each `li`: `position:relative; padding-left:40px; margin-bottom:20px` desktop (list item width 400, text starts x=100); `::before` **6×6 px purple `#814882` dot** at `left:0; top:9px` (top 8 mobile, 10 ≥1441). Link `a`: **19px** at 576–1440 (18 mobile, 20 ≥1441), **weight 500, color `#4c4c4c`**, transition .5s; hover → `#814882`.
  - Measured columns y=666 h=582; section h=835; total page 2363 px.
  - Mobile: section 1767 px; single column 350 px wide; items left padding 40, 20 px mb; links 18 px/500; dot at x=20; heading "Sitemap" 22/28 700 centered.

### 6.2 Gracewood `/sitemap` (measured)

File: `src/app/(frontend)/sitemap/page.tsx`.
- PageHero 1440×503 / 390×600: eyebrow "Sitemap"; H1 "Every page, in one place" 52 px; breadcrumbs; image `gallery-interiors-recent-work-4.jpg`.
- Section `py-20` (80 px; 48 mobile) white; Container grid `gap-10 md:grid-cols-2 lg:grid-cols-3`; content 1320, cols 413 px wide with 40 px gaps; 7 groups: Main pages (19 links), Package offers (3), Products (Kitchen, Bedroom, Living, Dining, Kids with subtypes), Services (5), Projects, Locations, Legal (2). Section height **1516 px** at 1440 (mobile 2620 px), total 2707.
- Group `<h2>`: **12px**, weight 600, uppercase, `tracking-[0.14em]`, purple `#814882`, margin-bottom 12 px, height 16.
- Links: `text-[15px]` (0.9375rem), `#4c4c4c` body color, underlined via `.link-underline` (purple 50% underline 1 px offset 4), hover evergreen; `<ul>` `space-y-2` = 8 px rows (18 px line); no bullet dots, no 40 px indent; links rendered inline width auto.
- Mobile: one column stacked, headings 16 px tall, links 15 px underlined, total 2620 px.

### 6.3 Gaps & fixes — Sitemap

| # | Gap | Target |
|---|---|---|
| S1 | Different page title hierarchy: hero H1 "Every page, in one place" + eyebrow "Sitemap"; D'LIFE hero caption is brand slogan and the content H1 is "Sitemap" | Use banner caption variant: line 1 "Gracewood Industry" (`strong` underlined) / line 2 tagline light (e.g. "Built for the way you live"), then centered content `<h1>Sitemap</h1>` 34/38 weight 400 mb 55 px (22/28 700 mb 20 mobile). Keep the descriptive line as a visual subtitle or `sr-only` if desired. |
| S2 | Link list: 15 px underlined links, 8 px spacing, 12 px uppercase group headings, no dots/indent, 7 groups leading to 1516 px tall content | Match D'LIFE flat list styling: each link `text-[18px] sm:text-[19px] min-[1441px]:text-[20px] font-medium text-[#4c4c4c] hover:text-evergreen transition-colors duration-500`; `li relative pl-10 mb-5 before:absolute before:left-0 before:top-[9px] before:size-1.5 before:rounded-full before:bg-evergreen`; 3 columns at `xl:grid-cols-3` (≥1200), 2 at `lg:grid-cols-2` (992–1199), 1 below; `gap-x-0` with `pr-10` per col instead of gap-10. |
| S3 | Group headings break D'LIFE look and add height; content huge because of nested Products | Flatten to a single alphabetical/curated link list (like D'LIFE) split into 3 `<ul>` columns (e.g. 52/3 items per col), or keep headings only as small hidden-on-mobile separators. At minimum remove the uppercase purple 12 px heading styling; D'LIFE columns have no headings. Products subtypes could be top-level links. |
| S4 | Section padding / hero height | Section `pt-12 pb-[50px] sm:pt-[70px] sm:pb-90px` (48/50 mobile, 70/90 desktop) vs `py-20`; lock banner to 503 desktop / 679 mobile with curated interiors banner pair. |
| S5 | No dotted bullets/40 px rhythm | Implement via `before:` pseudo dots above; do not use default list disc. Target total content height ~835 px at 1440 (vs 1516 px) with similar link count only if flattened; with ~45 links in 3 cols ~15 rows/col × 48 px ≈ 720 + heading ≈ 815. |

---

## 7. D'LIFE `/thank-you/` vs our `/thank-you`

### 7.1 D'LIFE `/thank-you/` (measured)

- `body.whiteHeader`; **no banner**, no breadcrumbs; wrapper `.thankyouPage.DetailPage` starts at y=141 desktop (`margin-top:141px`, 84 mobile), `background:#f8f8f8`; section `#ThankYou` `background:#f8f8f8; padding:75px 0 90px` desktop (18 px 0 70px mobile, 45 0 80 @576, 90 0 100 ≥1441); h=815 desktop.
- Card `.thankPop`: **520 px wide** (350 mobile = container − 40), white, `box-shadow:0 20px 30px rgba(0,0,0,.08)`, **square corners**, centred, `padding:84px 46px 132px` desktop (75px 30px 105px mobile; 79 38 120 @576; 88 55 145 ≥1441); measured **520×650 at x=460 y=216**.
- Contents (desktop / mobile measured):
  1. `.tick`: **78×78 px circle**, `border:1px solid #d1d1d1`, flex centred, `margin:0 auto 25px`; SVG checkmark **36×24 px**, fill purple `#814882`. (No green fill/background.)
  2. `<h3>` **"THANK YOU"**: **28px** desktop (24 mobile, 26 @576, 30 ≥1441), **weight 700, uppercase, color `#2c2a31`**, centred, `margin-bottom:16px` (20 mobile, 18 @576). (Note: semantic h3, not h1; keep an sr-only h1 if desired.)
  3. `<h5>` "Your enquiry has been submitted": **20px** desktop (18 mobile, 22 ≥1441), weight 400, `#51545a`, centred, `margin-bottom:15px`.
  4. `.infoBx`: `padding-bottom:35px; position:relative` with a **dashed divider image** (`Line-dashed.svg`) 2 px high across bottom (`::before`); `<p>` **14px, color `#51545a`**, centred; copy "One of our team members will contact you within 7 minutes. If you wish to contact us immediately, please call us on **`(+91) 974 475 6666`**" where the phone is a purple `#814882` link (14 px, weight 400), hover yellow inherited.
  5. `.timing`: `margin-top:30px` desktop (40 mobile, 35 @576); `<h3>` **"WE ARE AVAILABLE FROM"** — 22px desktop (20 mobile, 24 ≥1441), weight 500, uppercase, **purple `#814882`**, centred, `margin-bottom:20px` (15 mobile, 25 ≥1441); `<ul>` centered, `li` **18px** desktop (16 mobile, 17 @576), weight 500, `#4c4c4c`, `margin-bottom:4px`; two lines: `8:00am - 10:00pm IST (Mon-Sat)` / `9:00am - 09:00pm IST (Sunday)`.
- No buttons, no step cards, no links except the inline phone. Standard footer follows; total page 1840 px.

### 7.2 Gracewood `/thank-you` (measured)

File: `src/app/(frontend)/thank-you/page.tsx`.
- Normal header (white), main `padding-top:101px`; section `bg-white py-20 md:py-28` (112 px top/bottom at desktop; 80 px mobile) → measured section 1440×804 at y=101; main h=905.
- Container `max-w-2xl` (672 incl 30 px padding → 612), centred text.
- Green circle: 64 px `rounded-full bg-success/10`, CheckCircle2 lucide 36 px `text-success`.
- H1 "Thank you, we're on it." — **48px** desktop (36 mobile), weight 500, display font, `mt-24px`, color ink.
- Paragraph: 18 px/28, `#4c4c4c`, max-w-lg (512), mt 16: "Your enquiry has reached our design team. A Gracewood consultant will call or WhatsApp you within 5 minutes during business hours (Mon–Sat · 9:00 AM – 7:00 PM)."
- Buttons row mt 32: WhatsApp `ButtonLink` (min-h 50, rounded 8 px, green `#25d366`) "Continue on WhatsApp" + outline phone button "+91 63740 43346".
- 3-step cards grid mt 48: `sm:grid-cols-3` gap 16, each white border `#e2e2e2` radius 2 px padding 20 px, 181×162 at desktop (360×94 stacked mobile): "1. Designer call", "2. Free site visit", "3. Factory production" with descriptions (18 px display title + 14 px body).
- Footer links mt 32: "Back to home · Browse packages" purple underlined 14 px.
- Total scroll height 1593 px (mobile 1881? section mobile 974 + header 84 + footer 823).

### 7.3 Gaps & fixes — Thank-you

| # | Gap | Target |
|---|---|---|
| Y1 | White page with loose centred stack; D'LIFE is a grey `#f8f8f8` page holding a single white shadowed 520 px confirmation card | Rewrite `thank-you/page.tsx`: `<section className="bg-[#f8f8f8] py-[18px] pb-[70px] sm:pt-[45px] sm:pb-20 lg:pt-[75px] lg:pb-[90px]">`; inside `<Container>` render `<div className="mx-auto w-full max-w-[520px] bg-white px-[30px] pb-[105px] pt-[75px] text-center shadow-[0_20px_30px_rgba(0,0,0,0.08)] sm:px-[38px] sm:pb-[120px] sm:pt-[79px] lg:px-[46px] lg:pb-[132px] lg:pt-[84px]">`. Note `main` already offsets header; no PageHero exists (keep no banner). |
| Y2 | Tick icon: green filled-tint circle 64 px; D'LIFE outlined 78 px circle + purple tick | Replace with `<span className="mx-auto mb-[25px] flex size-[78px] items-center justify-center rounded-full border border-[#d1d1d1]"><Check className="size-[36px] text-evergreen" strokeWidth={1.5}/></span>` (or inline SVG 36×24 path, fill `#814882`). |
| Y3 | Headline 48 px display mixed case; D'LIFE uppercase 28 px/700 `#2c2a31` | `<h1 className="mb-4 text-[24px] font-bold uppercase leading-[1.2] text-[#2c2a31] sm:mb-[18px] sm:text-[26px] lg:mb-4 lg:text-[28px] 2xl:text-[30px]">Thank you</h1>` + subtitle `<p className="mb-[15px] text-[18px] font-normal text-[#51545a] lg:text-[20px] 2xl:text-[22px]">Your enquiry has been submitted</p>` (can keep "we're on it" as subtitle if preferred; match D'LIFE structure). Use tone `#2c2a31` for heading rather than global ink `#212529`. |
| Y4 | Body 18 px + big CTA buttons + phone button; D'LIFE 14 px body with inline purple phone link and no buttons | `.infoBx`: `<div className="relative pb-[35px] after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-[repeating-linear-gradient(90deg,#c9c9c9_0_6px,transparent_6px_12px)]">` (or dashed SVG) with `<p className="text-center text-[14px] leading-[1.85] text-[#51545a]">One of our team members will contact you within 5 minutes.<br/>If you wish to contact us immediately, please call us on <a href="tel:…" className="text-evergreen transition-colors hover:text-brass">+91 63740 43346</a></p>`. If WhatsApp CTA is strategically required, place it as a small text link below the card rather than primary pills. |
| Y5 | Missing availability block; instead 3 process cards + footer links | Replace step cards with `.timing`: `<div className="mt-[30px] lg:mt-[35px]"> <h2 className="mb-[15px] text-center text-[20px] font-medium uppercase text-evergreen lg:mb-5 lg:text-[22px] 2xl:text-[24px]">We are available from</h2><ul className="space-y-1 text-center text-[16px] font-medium text-[#4c4c4c] sm:text-[17px] lg:text-[18px]"><li>9:00am – 7:00pm IST (Mon–Sat)</li><li>Closed on Sunday</li></ul></div>` using Gracewood hours from `site.hours` (currently Mon–Sat 9–7; adjust copy to actual hours, don't copy D'LIFE hours). Move "Back to home / Browse packages" to a small muted link row **below the card** outside it if needed. |
| Y6 | Page background/total height | White section → `#f8f8f8`, `py` 75/90 px desktop, 18/70 px mobile; keep header solid white (already). Card max-w 520; content height ~650 px desktop / ~626 mobile. |

---

## 8. Consolidated prioritized fix list

### P0 — template-level construction (biggest parity wins)

1. **`src/components/layout/PageHero.tsx`** — add variants + fixed heights + art-directed mobile image + curated banner map + D'LIFE caption line styling.
   - Variants: `caption` (default), `imageOnly` (privacy/terms), plus allow pages to skip `PageHero` entirely (detail, thank-you).
   - Desktop lock `md:h-[503px]`, mobile portrait art (`≤467px` image pair) yielding ~679 px at 390; container padding `min-[1441px]:px-[100px]`; title `text-[26px] leading-[32px] md:text-[52px] md:leading-[56px] min-[1441px]:text-[60px] min-[1441px]:leading-[75px]`; line 1 underline 2 px white, line 2 light; optional small-line `29/36` at 768.
   - New props: `mobileImage`, `variant`, `showBreadcrumbs`, `showEyebrow`, `showDescription`, `fixedHeight`; replace hash-picked factory banners with curated route→media map (testimonials, privacy, terms, sitemap, referrals, estimate, style-quiz, detail fallback).
2. **`src/app/(frontend)/testimonials/page.tsx`** — rebuild page: banner caption; add `VideoTestimonials` section; centred hairline "Customer Testimonials" heading; new listing component with 2-col horizontal cards, D'LIFE typography/spacing, "+2" Load More (8 desktop / 4 mobile first batch). Keep CtaBand/verified strip only as secondary below grid.
3. **`src/components/cards/Cards.tsx` (`TestimonialCard`)** — replace with D'LIFE horizontal card anatomy (130/150/178 px avatar + quote badge, 20 px purple name + stars row with 20 px divider, 16/26 justified quote, 16 px source/more footer, square shadow card, mobile centred 112 px avatar + 18 px name + 15/22 centred quote). Update compact variant used by "More stories" accordingly (or provide `variant="compact"` matching detail cards).
4. **`src/app/(frontend)/testimonials/[slug]/page.tsx`** — remove PageHero + sidebar; `#f8f8f8` page, centred split-weight "CUSTOMER TESTIMONIALS" heading, single 1320-wide horizontal card with 152 px avatar and 16/26 quote; keep "home behind review"/"more stories" as optional bands below; drop/condense CtaBand.
5. **`src/app/(frontend)/referrals/page.tsx`** — replace `CmsPage` with dedicated landing template: 100vh dark hero (Cormorant Garamond 92 px gradient heading, logo, lead), 971 px container, why-refer split, `#f6f6f6` 4-step rows with big light numbers + gold pill CTA, `#d9d9d9` italic disclaimer, 580 px dark gradient rounded CTA card + gold pill + contact line, two-column FAQ accordion (hairline, first open, animated), optional compact footer. Wire real CTA to a referral LeadForm/modal or prefilled WhatsApp — not `#` self-anchor. Use `Reveal` fade-up on sections.
6. **`src/components/layout/CmsPage.tsx`** (legal branch) + **`src/app/(frontend)/privacy-policy/page.tsx`** / **`terms/page.tsx`** — legal variant uses image-only banner, full-width 1320 px content, `.prose-legal` typography (16/26 justified black, 35 mb, 24 px/500 headings padding 10/22, un-underlined purple links, 16/400 inline vs 24/500 standalone, section padding 46/80), remove `max-w-3xl` and `max-w-[68ch]` for legal. (Non-legal CmsPage usage — about — keep unchanged unless redesigned separately.)
7. **`src/app/(frontend)/thank-you/page.tsx`** — restyle into grey `#f8f8f8` page + 520 px white shadow card: outlined 78 px circle with purple tick, 28 px bold uppercase `#2c2a31` "THANK YOU", 20 px `#51545a` subtitle, 14 px copy with inline purple phone link, dashed divider, purple uppercase availability block, 18 px/500 hours; move extra CTAs/links below card or drop step cards.

### P1 — layout & type refinements

8. **`src/app/(frontend)/sitemap/page.tsx`** — banner caption variant + centered content "Sitemap" heading; flatten link list to 3-col (xl) / 2-col (lg) / 1-col layout with 19 px/500 `#4c4c4c` links, 40 px left padding, 6 px purple dot, 20 px row rhythm, no group headings (or visually de-emphasised), section padding 70/90 desktop / 48/50 mobile.
9. **`src/components/ui/Accordion.tsx`** — add `variant="hairline"` (plain accordion: `border-t border-[#aaa]`, items `border-b border-[#aaa]`, trigger padding 29/11 desktop, 20 px/500 `#525252` questions, 17/1.24 answers, 36 px rotating arrow, animated height) for `/referrals` FAQ and reuse elsewhere.
10. **`globals.css`** — add `.prose-legal` scope + optional `.dl-heading-linez` heading utility and `.dl-oval` etc.; keep existing `.dl-banner-title em` compatible.
11. **`src/app/(frontend)/testimonials/page.tsx`** — consider `Reveal` on hero stats/cards/sections (D'LIFE AOS fade-up 100 px, 0.7 s) and proper image thumbnails for cards via media relation; ensure `Testing` image not factory shot.

### P2 — content & polish

12. **Referrals content** (seed + CMS or hard-coded in new template): concise "Why refer", 4 steps, disclaimer strip, FAQ Q&As, reward copy ("thank-you reward" / amount as approved by business), contact phone/WhatsApp. Add `getFAQs`/dedicated FAQ group or local data.
13. **Testimonials data**: upload client photos for the 3 existing testimonials (or add more reviews), ensure ratings render D'LIFE-style 14 px yellow stars (`#FFC107`), include source values; build video testimonial section from `getVideos()`.
14. **Estimate/Style quiz**: inherit the updated `PageHero` fixed height + curated banner/mobile images; `/estimate` currently uses a factory photo (`gallery-inside-the-factory-4.jpg`) — swap to interiors/package image. Confirm em-light second lines still wrap correctly at fixed 503 px with chips/desc.
15. **CtaBand on testimonials/detail**: evaluate de-emphasis or removal on detail to match D'LIFE; if kept, keep after D'LIFE-style core sections and ensure it doesn't crowd the template.

---

## Appendix A — Measured side-by-side matrix (1440 / 390)

| Metric | D'LIFE | Gracewood | Target |
|---|---|---|---|
| **/testimonials hero** | 1440×503 / 390×679 | 1440×552 / 390×600 | 503 / ~679 |
| Banner title | 52/56 w500 (26/32 mobile) | 52/57.2 w500 (30/34.2 mobile) | 52/56 / 26/32 |
| Video showcase | Present: H1 34/38 + count 18 purple; carousel 480 px (175 mobile); 3 thumbs 200 px (75 mobile); "View More Videos" 18 px purple | Absent | Build |
| Listing heading | "Customer Testimonials" 34/38 w300+500 span, 1 px #ddd line, mb 40 | None | Build |
| Grid / card | 2-col ≥1200; 652×317; padding 32 22 35; white shadow, square | 3-col ≥1024; 424×313; padding 24; border, radius 2 | 2-col ≥1200; 652×317 |
| Avatar | 130 circle left (150 @992, 112 mobile) + 32 purple quote badge | 40 px initials in footer | 130 / 112 |
| Name / quote | 20 w500 `#814882`; 16/26 `#505050` justify | 14 w600 ink; 15/24.4 body | Match |
| Load more | 8 init desktop / 4 mobile; +2/click fade; 18 px purple control | None | Implement (progressive) |
| Page height / content | 2736; 85 reviews; 8 shown | 2400; 3 reviews; all shown | — |
| **Detail wrapper** | y=141, bg `#f8f8f8`, no banner, solid header | PageHero 503 + white section | Grey `#f8f8f8`, no hero |
| Detail heading | "CUSTOMER TESTIMONIALS" 34/38 w300 + w500 span, mb 55 | Hero H1 = author name 52 px | Centered split heading |
| Detail card | 1320×285; pad 32 60 35 45; avatar 152; quote 16/26 justify; source 16 #afafaf | 940×426; photo 220; quote 30.4/41.8; sidebar 340; more cards + CtaBand | Single wide card |
| Detail scroll height | 1598 | 3144 | ~1600–2000 |
| **Referrals/Platinum wrap** | 971 px container; no site nav; custom 127 px footer | 1380 container grid 1fr/300, content 611 px; site nav/footer | Dedicated landing, max-w 971 |
| Hero | 100vh 900 / 844; Cormorant 92 px gradient; lead 27/40.5 w300; logo 277 px inside hero | PageHero 512 / 600; Roboto 52; crumb/eyebrow/desc | Campaign hero |
| Section headings | 45/1.5 w600 ls -1.7 (FAQ 45/1.11 w400) | 28 px uppercase w400 | Match |
| Body/step copy | 20–22 px, `#525252`/`#666` | 17/29.75 `#4c4c4c` | Match |
| How it works | 4 rows, 37 px w300 number 35% col, 24 w600 title, `#aaa` dividers, `#f6f6f6` | Ordered list in prose | Match |
| Disclaimer | `#d9d9d9` full-bleed, 33 px pad, italic 19/1.26 `#525252` | None | Build |
| CTA card | 971×580, radius 28, dark gradient, 45 px heading, gold pill 15/600, tel link | Purple CtaBand 561 px + callback LeadForm | Build dark card |
| FAQ | 40/60 split, 45 px 3-line heading, hairline accordion 20 px/500 Q, 17/1.24 A, first open | None | Build |
| Footer | compact 127 px `#212121` | standard 688 px | Keep site footer or compact strip |
| Total height | 4092 | 3228 | — |
| **Privacy** | Banner image only 503/679; container 1320; pad 46/80; p 16/26 black justify mb35; h 24/500 pad 10/22; links purple no underline (p 16/400, standalone 24/500) | Hero 503/600 with title+crumb+eyebrow+desc; column 611; 17/29.75 left #4c4c4c; h2 28 uppercase mt 2em; underlined links | Match D'LIFE |
| Privacy total height | 2640 | 2656 (column 1465 vs 1112) | ~similar |
| **Sitemap** | Banner caption brand slogan; content "Sitemap" 34/38 mb55; 3 cols ≥1200 (440 each, pr40); links 19/500 #4c4c4c; li pl40 mb20 + 6 px purple dot; no group headings; section pad 70/90 | Hero title "Every page, in one place" 52; 7 groups with 12 px uppercase purple h2 + 15 px underlined links, 8 px rows; 3 cols ≥1024; section pad 80; content 1516 tall | Flat dotted list |
| Sitemap total height | 2363 | 2707 | ~2360 |
| **Thank you** | No banner; `#f8f8f8`; wrapper y=141/84; section pad 75/90 (18/70); card 520×650, pad 84 46 132, shadow 0 20 30 .08; tick 78 circle border #d1d1d1 + 36×24 purple check; h 28/700 uppercase #2c2a31; sub 20 #51545a; p 14 #51545a; dashed divider; timing h 22/500 uppercase purple; li 18/500 #4c4c4c | White py-28 (112); green 64 px circle + 36 green CheckCircle; H1 48 w500; p 18; 2 pill buttons; 3 step cards; footer links; no card | D'LIFE card pattern |
| Thank-you total height | 1840 | 1593 | ~1840 |

## Appendix B — Key D'LIFE CSS references (for implementation)

- Inner banner: `#InnerBanner{height:auto;position:relative}`; `.caption{position:absolute;top:0;left:0;width:100%;height:100%;display:flex;align-items:flex-end;transform:translateY(-70px)}` (breakpoints: -45% <468; -5% ≥468; -25px ≥576; -40px ≥768; -70px ≥992; -125px ≥1441); title `font-size:26px/32px;font-weight:500;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.5)` → 20/26 ≥468 → 29/36 ≥768 → 46/52 ≥992 → 52/56 ≥1200 → 60/75 ≥1441; `h1 span{font-weight:300;width:100%}`; `h1 strong{border-bottom:2px solid #fff;font-weight:500}`.
- Standard `.container{padding:0 20px}` → `0 60px` ≥768 → `0 100px` ≥1441; `max-width:100%`.
- Testimonials: `.testimonialListing{margin:-8px;display:flex;flex-wrap:wrap}`; `>*{width:50%;padding:8px}` at ≥1200; card `box-shadow:0 2px 6px rgba(0,0,0,.16);padding:32px 22px 35px` (1200–1441) / `32px 40px 35px 45px` ≥992 / `35px 40px 35px 45px` ≥1441; avatar `130×130;padding:6px;box-shadow:0 3px 20px rgba(0,0,0,.1)`; quote `16px/26px;color:#505050;text-align:justify`; name `20px;font-weight:500;color:#814882`; source/more `16px;color:#afafaf`; source span `#814882`; `#Testimonials.Testimonial-details{padding:0 0 80px}`; `.linez::before{top:50%;height:1px;background:#ddd}`; loadBtn `18px;color:#814882;margin-top:55px`; hover `#fcc524`.
- Privacy: `.privacyContents{padding:46px 0 80px}`; headings `24px;font-weight:500;color:#000;padding:10px 0 22px`; `p{margin-bottom:35px}` (16/26 black justified); `a{text-decoration:none;color:#814882}` hover `#fcc524`; `p a{font-size:16px;font-weight:400}`.
- Sitemap: `#siteMap{padding:70px 0 90px}`; heading mb 55; `.siteLinks>*{width:33.333%;padding-right:40px}` ≥1200, 50% ≥992, 100% below; `li{padding-left:40px;margin-bottom:20px}`; dot `6×6 #814882 top:9px`; `a{font-size:19px;font-weight:500;color:#4c4c4c}` hover `#814882`.
- Thank-you: wrapper `background:#f8f8f8;margin-top:141px`; section `padding:75px 0 90px`; `.thankPop{max-width:520px;background:#fff;box-shadow:0 20px 30px rgba(0,0,0,.08);padding:84px 46px 132px;text-align:center}`; `.tick{width:78px;height:78px;border-radius:50%;border:1px solid #d1d1d1;margin-bottom:25px}`; `h3{font-size:28px;font-weight:700;color:#2c2a31;text-transform:uppercase;margin-bottom:16px}`; `h5{font-size:20px;color:#51545a;font-weight:400;margin-bottom:15px}`; `p{font-size:14px;color:#51545a}`; timing `h3{font-size:22px;font-weight:500;color:#814882;text-transform:uppercase;margin-bottom:20px}`; `li{font-size:18px;font-weight:500;color:#4c4c4c}`.
- Platinum landing: `--container-max-width:971px` (1200–1550); `--color-accent-gold:#ffb914`; `.hero-section{position:relative;background:#151515;color:#fff;overflow:hidden}` + 100vh measured; `__heading{font-family:"Cormorant Garamond";font-weight:400;line-height:1.05;font-size:92px;background:linear-gradient(96deg,#fff 41.37%,#999 99.07%);background-clip:text;color:transparent}`; `.why-refer{padding:87px 0 0}`; `.how-it-works{background:#f6f6f6;padding:86px 0 60px}`; `.step-item{padding:29px 0;border-bottom:1px solid #aaa}`; `.step-item__number{font-size:37px;font-weight:300;width:35%;text-align:center}`; `.eligibility-disclaimer{background:#d9d9d9;padding:33px 0;text-align:center}` text `19px/1.26 italic #525252 max-width:826px`; `.referral-cta{padding:78px 0}`; `__card{border-radius:28px;min-height:580px;background:linear-gradient(90deg,#242426 0%,#2d2d30 35%,#464447 70%,#4b494c 100%)}`; `__heading{font-size:45px;font-weight:600;line-height:1.15;letter-spacing:-1.7px}`; `.btn{border-radius:9999px;font-weight:600;font-size:.9375rem;padding:.85rem 2.35rem}`; `.faq-section{padding:71px 0;background:#fefefe}`; `.faq-section__grid{display:flex;align-items:center;justify-content:space-between;gap:5rem}` intro 40% / accordion 60%; `faq-item border-bottom:1px solid #aaa`; question `20px/1.12;font-weight:500;color:#525252`; answer `17px/1.24;color:#525252;max-width:650px`; footer `background:#212121;padding:35px 0 43px`.

---

*End of report. No application source files were modified. Screenshots at 390 px were added as `/tmp/pages/dlife-*-390.png` and `/tmp/pages/ours-*-390.png`; measurement JSON at `/tmp/audit-dlife-{1440,390}.json` and `/tmp/audit-scope08-ours-{1440,390}.json`.*
