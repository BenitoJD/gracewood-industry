# 07 · Blog, FAQ & Careers - UI/UX Parity Audit (D'LIFE vs Gracewood)

**Date:** 2026-12-19
**Scope:** D'LIFE `/blog/`, `/blog/category/...`, `/blog/l-shaped-kitchen-guide-design-layout-ideas/`, `/faq/`, `/careers/`, `/jobs/` and the Apply modal vs Gracewood `/blog`, `/blog/[slug]`, `/blog/category/[slug]`, `/blog/page/[page]`, `/faq`, `/careers`, `/careers/[slug]` and `ApplyForm`.
**Method (analysis only, no source edits):** live Playwright DOM/computed-style extraction at 1440×900 and 390×844, D'LIFE CSS (`/tmp/dlife-all.css`) and saved HTML, Gracewood source + live computed styles. Raw measurements: `/tmp/dlife-inspect.json`, `/tmp/dlife-modal.json`, `/tmp/dlife-mobile.txt`, `/tmp/dlife-mobile2.txt`, `/tmp/ours-inspect.txt`, screenshots in `/tmp/pages/`.

Current content counts: Gracewood = **3** blog posts, **4** categories, **10** FAQs (6 categories), **2** jobs, **3** packages. D'LIFE = ~340 posts, 18 categories, 14 FAQs, 40 vacancies, 1 sidebar offer package.

---

## 0. Executive summary

| Page | Biggest parity gaps | Severity |
|---|---|---|
| `/blog` | No two-column layout (left white card + 429px sticky sidebar); no Search / Categories / Most Popular / Recent / Offer Package boxes; card construction differs (ours giant 1320×257 featured + 648×609 bordered tiles vs D'LIFE 3 overlay `blogBox` + compact horizontal `blogCard` rows); category pills live at top instead of sidebar; no Load More; section is white instead of `#f8f8f8` with white panels; mobile cards much taller. | **P0** |
| `/blog/[slug]` | Ours uses a dark hero + 980/300 grid + 611px text column (`max-w-[68ch]`); D'LIFE has **no hero** - `#f8f8f8` page, 875px white article card, 27px normal title, 18px purple date, justified 16/26 body with full-width inline images, 429px sticky sidebar (top 85px) with search/categories/popular/recent/offer. Sidebar in ours is 300px and has no discovery boxes or offer card. | **P0** |
| `/blog/category/[slug]`, `/blog/page/[page]` | Category page reuses index hero + pills + featured logic; with 1 post it renders a half-width card (`md:grid-cols-2`). D'LIFE archive = dedicated banner, `Category: <span>Name</span>` title, horizontal list only + sidebar + Load More. Pagination links for categories (`/blog/category/[slug]/page/N`) have no route (future 404). | **P0/P1** |
| `/faq` | Ours = 240px topics sidebar + 6 grouped sections + rounded white chevron accordions + full `CtaBand`. D'LIFE = single 1235px column, one flat numbered list (14), 34px bold “FAQ’s” heading, square `#d6d6d6` bordered items, collapsed headers `#f5f4f5`, purple numbers, large `+/−` glyph, justified answers, centered 304×45 purple CTA (hidden ≤576px), no sidebar/groups/band. | **P0** |
| `/careers` | Ours = 503px text hero, “2 OPEN POSITIONS” uppercase heading, full-width 1320×130 bordered list cards with chips + outlined “View role & apply →”, culture cards, CtaBand, detail pages. D'LIFE = photo-only banner (600px desktop / **163px** mobile), 34px normal “Current Job Vacancies”, 2-col 652px shadow cards (radius 5, pad 40/36/46/42), title 19px + plain “Qualification : / Experience :” bullets, solid purple 115×38 “Apply Now” opening a centered 450px modal. | **P0** |
| Apply UX | Ours = inline bordered 440px card on a separate detail page, 2-col 48px fields, radius 8, yellow submit, extra fields (city, portfolio, note, consent), dashed resume block. D'LIFE = 450px white modal (radius 10, backdrop `rgba(54,54,54,.8)`), “CONTACT TO DISCUSS” header, single-column 50px fields (border `#707070`, radius 5, 15px), phone country selector, job Select2 dropdown, “Attach a Biodata with Photo” (PDF), full-width purple 45px Submit, contact footer. | **P0/P1** |

---

## 1. Shared measurements & tokens (both sites)

| Property | D'LIFE | Gracewood (current) |
|---|---|---|
| Body font | Roboto 400 16px, color `#212529` | Roboto 400 16px/25.6px, color `#4c4c4c` |
| Primary purple | `#814882` (hover sweep `#996c9a`), light tint `#f5eaf5`, pink accent `#c579c6` | `--color-evergreen: #814882`, `--color-brass: #fcc524` (repurposed yellow), `--color-sand: #f8f8f8` |
| Text greys | Body `#4c4c4c`, sidebar headings `#191919`, black `#000`, muted border `#e2e2e2` | `--color-body: #4c4c4c`, `--color-ink: #212529`, `--color-muted: #818285`, `--color-line: #e2e2e2` |
| Container @1440 | 1440 wide, `padding: 0 40px` → **1360 inner**; blog row cols: left card **x=60 w=875**, sidebar **x=951 w=429** (16px gutter) | `.container-page`: max-width 1380, gutter 30 → **1320 inner** (x=60..1380) |
| Header offset | Fixed header; post template offsets page by **141px** at 1440 (84/95/124/141/143 breakpoints) | `main { padding-top: 101px }` at 1440 (84 mobile ≥380, 68 below) |
| Sticky sidebar | `position: sticky; top: 85px` (`.col-lg-4.stickyTop`) | `lg:sticky lg:top-28` = **112px** |
| Surfaces | Flat: white panels on `#f8f8f8`, **no borders, no radius, no shadows** except job cards | Every card has `border border-line` + `rounded-card` (2px) (+ hover shadow/lift) |
| Button language | `.MainBtn`: purple `#814882`, white, **radius 8px**, pad 9×20, `.hoveranim` left-to-right `#996c9a` sweep 0.6s; `ReadBtn`: square 86×28, 12px; `loadBtn`: square `#f5eaf5` 165×43, 18px | `Button` variants (`rounded-control` 8px, purple or brass yellow), `PostCard` uses text link “Read article ↗” |
| Page rhythm | No CTA band on blog/FAQ/careers; content → footer | `CtaBand` (purple `#814882`, 561px, py 80, LeadForm card) appended to `/blog`, category, post, FAQ, careers |
| Inner banner | 503px desktop (`1920×670` image); portrait 679px tall on mobile (`428×745`); caption bottom-left with `strong` 2px white underline + `span` weight 300, shadow `0 1px 3px rgba(0,0,0,.5)`; careers is textless 600px desktop / 163px mobile | `PageHero`: 503px desktop / `min-h-[600px]` mobile; adds breadcrumbs, eyebrow, description; second title line is light `em` block; photo picked from random gallery pool |

Global hover convention (D'LIFE): `.hoveranim` = `position: relative; overflow: hidden` with `::before { background:#996c9a; transform: scaleX(0); transform-origin:right; transition: transform .6s ease }`, `:hover::before { scaleX(1); transform-origin:left }` (already mirrored in Gracewood `.btn-sweep`).

---

## 2. D'LIFE templates - section by section (exact values)

### 2.1 `/blog/` - Blog index (`body.page-template-template-blog`)

**A. Inner banner `#InnerBanner`**
- Box: `1440×503` at 1440; `position: relative`, image `width/height:100%; object-fit:cover` (`blog-banner.jpg` 1920×670, mobile `blog-mobile-banner.jpg` 428×745).
- Caption `.caption`: absolute full-size, `display:flex; align-items:flex-end`, inside `.container`; vertical anchor shifts via `transform: translateY(...)`: `-45%` base, `-5%` ≥468, `-25px` ≥576, `-40px` ≥768, **`-70px` ≥992**, `-125px` ≥1441. Measured title box at `x=60, y=321` (bottom-anchored).
- Title `.title`: Roboto **500, 52px/56px** at 1200–1440 (weights/sizes: 26/32 base, 20/26 ≥468, 29/36 ≥768, 46/52 ≥992, 52/56 ≥1200, 60/75 ≥1441), white, `text-shadow: 0 1px 3px rgba(0,0,0,.5)`.
  - Line 1 `<strong>`: `font-weight:500; border-bottom: 2px solid #fff`. Line 2 `<span>`: `font-weight:300`.
  - No breadcrumbs, no eyebrow, no description, no CTA.
- Mobile (390): banner **390×679**; caption title 26px/32px at `x=20, y=277`.
- Transparent header overlays banner; header switches to white fixed when scrolled.

**B. Section shell `#BlogSec`**
- Background `#f8f8f8` at ≥992 (white below); padding `48px 0 38px` base → `36px 0 60px` ≥576 → **`50px 0 80px` ≥992**. Content height 2886px at 1440 (left card ends at y=1624).
- Layout: `.container` (1440, `padding: 0 40px`) → `.row` → `.col-lg-8` (`891px`, pad 8) with white `.BlogSecLft` at **x=60 w=875**, plus `.col-lg-4.stickyTop` (`445px`, pad 8, `sticky; top:85px`) holding `.BlogSecRit` at **x=951 w=429**.

**C. Left card `.BlogSecLft`**
- `background:#fff`, no radius/border/shadow; padding `36px 25px 60px 18px` desktop (18px right, 25px left, 36 top, 60 bottom).
- `.titleSec.active` centered: `<h1>` Roboto **400 22px/25px `#212529`** at 1440, margin-bottom 0 (responsive: 22/22 500 base, 23/23 500 ≥576, 21/24 400 ≥992, 22/25 ≥1200, 26/26 ≥1551). Mobile margin-bottom 30px.

**D. Pinned feature row 1 - 3 overlay tiles (`.spacing > .blogsListing`)**
- `.spacing` padding `20px 0 22px` (≥1441: `28px 0 32px`).
- `.blogsListing`: flex wrap, `margin: -5.5px`; item `padding:5.5px; width:50%` (≥1200: **33.333%**, measured `281×203`, tile `270×192`).
- Tile `.blogBox`: **height 192px**, relative, overflow hidden; `::before` bottom 50% `linear-gradient(transparent, #000)` opacity .8 z1; image absolute cover, `transition: .6s all`, hover `scale(1.06)`.
- Caption `.cntBx`: full-size flex, content bottom-aligned, `padding: 14px 18px`, z2.
  - `h4`: **16px/18px, 500, white**, margin-bottom 6px (2-line ellipsis text, e.g. “L-Shaped Kitchen Guide: Design, Layout,...”).
  - Bottom `.dFlx` space-between: date **13px/20px 500 `#c579c6`** (e.g. “Dec 08 2026”); “Read more” **12px/20px 500 white**, hover `#c579c6`.

**E. Pinned list grid - 4 compact horizontal cards (`.BlogSecLft > .BlogsListing:not(#blogList)`)**
- Container: flex wrap, `margin: -16px -6px` desktop (base -10px); item `width:100%`, `padding:16px 6px` → 2 cols **≥1200 (50%)**, single col 992–1199; ≥768–991 not used (desktop hidden ≤992). Card measured **410×182** at 1440 (`678×214` cell incl. padding? measured cell 422×214, card 410×182).
- `.blogCard`: `display:flex; flex-wrap:wrap`; no bg/border/radius.
  - `.lftSec`: `width:115px` (≥1441: 130px); `.imgBx` 100% overflow hidden, cover; **hover image `scale(1.08)`** (0.6s).
  - `.ritSec`: `width: calc(100% - 115px); padding: 0 6px 0 14px` (≥1441: pad 22px, width calc(100%-130)).
  - `h4`: **17px/22px 500 `#000`**, margin-bottom 8px (base 18/22; ≥1441 18px).
  - `.date`: **14px `#4c4c4c`**, margin-bottom 14px (base 18, ≥1441 18).
  - `.infoBx`: margin-bottom 12px; `p` **14px/20px `#4c4c4c`, text-align: justify**, truncated excerpt with “...”; measured 3 lines (60px).
  - `.ReadBtn`: **86×28**, bg `#814882`, white **12px**, flex centered, radius 0, label “Read More”, `.hoveranim` sweep `#996c9a`.

**F. Pinned feature row 2** - same 3 `blogBox` tiles as (D).

**G. Load-more stream `.BlogsListing#blogList` + `#loadMore`**
- Additional horizontal `.blogCard` items all present in DOM, hidden by default; inline script slices `#blogList .item`: shows **20 desktop / 6 mobile**, each click adds **4 desktop / 2 mobile** (`fadeIn("slow")`), hides button when exhausted. Live quirk under Nitro: initial batch is not auto-shown until the first click on Load More (first click reveals 20/6; click handler bound with jQuery).
- Button `a#loadMore.loadBtn.hoveranim` (measured desktop **165×43**, centered):
  - Base (mobile): purple text 15px, transparent bg, `margin: 28px auto 0`, no radius.
  - ≥992: `min-width:165px; height:43px; background:#f5eaf5; color:#814882; border-radius:0; font-size:18px; margin-top:75px` (≥1441: min 185, h 45, 20px, mt 90), flex centered, `::before` hover sweep `#996c9a`, hover text white.
  - Label “Load More” + chevron svg `span { padding-right: 20–25px }`, svg `13×8` (`16×9` ≥1441) fill `#814882`.
- No numeric pagination on D'LIFE blog index.

**H. Sidebar `.BlogSecRit` (white square boxes, hidden ≤992px; identical on index / post / category)**

| Box | Padding / margin | Heading | Body details |
|---|---|---|---|
| Search `.searchBx` | `30px 26px 44px 28px` (base 24 20 36; ≥1551 38 34 62 38); mb 24 (base 15) | `h3` 22px/20px 500 `#191919` | form mt 15; input **h53**, `border:1px solid #707070; border-radius:0; font-size:15px; padding:10px 25px`, placeholder “Search here”; absolute right button 56px wide, icon 21×21 `#b1b1b1`, hover purple |
| Categories `.categoryBx` | `32px 34px 44px 27px` (base 25 20 30; ≥1551 40 50 62 35); mb 18 | `h2` same 22/20 500 | `ul mt 22` (base 18); `li` border-bottom `1px #e2e2e2` except last; `a` flex `padding:13px 0 15px`, **16px `#4c4c4c`** (≥1441 17, ≥1551 18), hover purple; 18 items |
| Most Popular Post `.popularPostBx` | `32px 25px 44px 24px` (base 30 20 38; ≥1551 34 45 50 40); mb 25 | `h3` 22/20 500, mb 19 | `.popularListing` margin `-11px 0` items pad `11px 0`; each horizontal `.blogCard`: **left 140px** (≥1551 175), right calc(100%-140) `padding-left:18px` (≥1551 28); `h4` **15px/21px 400**, mb 12 (base 6); date 14 `#4c4c4c` mb 20; Read More 86×28 12px |
| Recent Posts `.recentPostBx` | `34px 40px 44px 30px` (base 28 30 35 24; ≥1551 40 64 56 38); mb 22 | `h2` 22/20 500 | `ul mt 25`; `li` relative `padding-left:20px`, mb 8; `::before` 7×7 purple dot `left:0; top:11px`; `a` **14px/26px `#000`** (≥1551 15/30), hover purple; 5 links |
| Offer Package `.offerPackBx` | `22px 18px 36px` (≥1441 `36px 30px 70px`); mb 0 | `h2` centered 22/20 500, mb 16 | `.PackgBox` mb 22 (image h **220px**, title overlay “Everything” 18/22 + “ESSENTIAL” 24/29, offer price row, caption “Essential woodwork for a 2BHK”); CTA `.MainBtn` **208×45**, 13px 500, radius 8, “Discuss Your Home Interiors” (opens lead modal) |

**I. Footer** - straight to site footer. No CTA band, no estimate section.

**Mobile rules (≤991px; desktop `.blogDesk` display none, `.blogMob` shown)**
- `#BlogSec`: white, `padding: 48px 0 38px`; no sidebar, no pinned tile rows; single column.
- Title: `h1` 22px/22px 500 `#212529`, left aligned, margin-bottom 30px.
- List `.BlogsListing#blogList`: item padding 10px (card 350×434 at 390); `.blogCard` stacks: image full width **height 210px**; `.ritSec` `padding-top:16px`; `h4` 18px/22px 500 mb 8; date 14px mb 18; excerpt 14px/20px; Read More 86×28 12px; batches 6 then +2 per click; `#loadMore` plain purple text 15px, `margin-top:28px`.
- Banner 390×679; caption 26/32 at x=20.

---

### 2.2 `/blog/category/<slug>/` - Category archive (same `.blogPage`)

- Body `archive category`; uses the **archive banner** (e.g. `apartment-banner.jpg`) with same caption markup (`<h2>Amazing Experiences by DLIFE<br><span>Creating Beautiful Interiors</span></h2>`), same 503px desktop / 679px mobile behavior.
- Section/shell identical to index (`#BlogSec`, `#f8f8f8`, 50/80 padding, left card 875 + sidebar 429, `.col-lg-4.stickyTop`).
- Left card `.BlogSecLft` padding `36px 25px 60px 18px`; title `<div class="titleSec"><h2>Category: <span>Apartment Interior Works</span></h2></div>` centered, 22px/25px 400 `#212529`, **span inherits**; mb 35px at 1440 (not `.active`).
- List: **only `.BlogsListing#blogList`** horizontal cards (no pinned 3-tile rows), 2 cols ≥1200, Load More same batches (Observed: 18 cards on “Apartment Interior Works”).
- Sidebar: Search, Categories, Most Popular, Recent Posts, Offer Package (same CSS). No numeric pagination.

---

### 2.3 `/blog/<post>/` - Single post (`body.single-post.whiteHeader`, wrapper `.blogPage.DetailPage`)

**A. Page shell**
- **No inner banner, no hero image, no title hero.**
- `body` background white; `.blogPage.DetailPage { background:#f8f8f8; margin-top:141px }` (84/95/124/141/143 at breakpoints) so the article starts below fixed white header.
- `#BlogSec`: `background:#f8f8f8; padding:50px 0 80px`; row: `.col-lg-8` → white `.BlogSecLft` **x=60 w=875**, y=191; `.col-lg-4.stickyTop` (`sticky; top:85px`) → `.BlogSecRit` **x=951 w=429**, y=191.

**B. Article card `.BlogSecLft`**
- `background:#fff`, no border/radius/shadow; padding **`40px 29px 95px 36px`** at 1200–1440 (base `25px 12px 15px`, ≥576 `30px 20px 25px`, ≥992 `35px 25px 75px 28px`, ≥1441 `45px 35px 110px 50px`). Measured card 875×4163.
- `.titleSecs` margin-bottom 35px:
  - `h1` **27px/38.4px 400 `#232323`**, mb 14px (base 22/500; ≥576 24; ≥992 27; ≥1441 30; weight 500 ≤992).
  - `.date` **18px 400 `#814882`**, plain text “December 03, 2026” (no author, no read time, no breadcrumb, no category).
- Body (plain WP paragraphs, `text-align` inherited from paragraph rule):
  - `p`: **16px/26px `#4c4c4c`, `text-align: justify`, margin-bottom 40px** (30 base, 35 ≥768, 40 ≥1200; 15/25 ≤576; 18/30 ≥1551).
  - Images: inline inside `<p><img></p>`; `img { width:100%; height:100%; margin-bottom:22px }` → full 810px content width, measured first image `810×540`. Images appear after the first 3 paragraphs and again mid-article.
  - `h2–h6`: **22px/33.6px 400 `#000`**, `padding:10px 0 20px`, mb 0 (base 18, ≥576 20, ≥992 22, ≥1441 24; weight 500 ≤992). Used `<h3>` for all subheads.
  - Links: `#814882` (e.g. “D’LIFE Interiors”, “customised kitchen designs”), `<strong>` bold.
  - No callouts, no key-takeaways, no TOC, no FAQ, no share row, no author box, no related section, no CTA band.
- Article ends and page goes straight to footer.

**C. Sidebar**
- Same 5 boxes as index (Search → Categories → Most Popular Post → Recent Posts → Offer Package), on `#f8f8f8`, sticky `top:85px`.

**D. Mobile**
- No banner; page starts under header; card padding `25px 12px 15px`; sidebar hidden; title 22px 500; date 18px purple; paragraphs 15px/25px justified; `h3` 18px 500; images 100% width within card. No share/related/CTA.

---

### 2.4 `/faq/` - FAQ page (`body.faqPage`)

**A. Inner banner `#InnerBanner`**
- Desktop `1440×503` (`faq-banner.jpg` 1920×670); mobile `390×679` (`faq-mobile-banner.jpg` 428×745).
- Caption bottom-left (same transform `-70px` desktop): line 1 `<strong>` “Frequently Asked Questions” (2px white underline, 500), line 2 `<span>` “We are always glad to answer” weight 300. 52px/56px at 1200–1440; 26px/32px mobile at `x=20`. No breadcrumb/eyebrow/description.

**B. Section `#Faq`**
- White bg; padding `46px 0 50px` base → `50px 0 55px` ≥576 → **`75px 0 60px` ≥992**.
- `.faqContents`: `margin:auto; max-width:1235px` at ≥992 (measured `x=103, w=1235`).
- `.HeadingSec`: margin-bottom `12px` base / `25px` ≥576 / **`30px` ≥992**; `<h1>` “FAQ’s” **700**, 22px/28px mobile → 28/34 ≥576 → **34px/38px** ≥992 → 40/45 ≥1441, black, left aligned.
- No sidebar, no topics nav, no category grouping, no section headings.

**C. Accordion `.CommonAcco > .accordion#accordionFaq` (Bootstrap collapse)**
- `.CommonAcco` margin-bottom `30/35/40/45px` at ≥576/768/992/1441; `.accordion > *:not(:last-of-type) { margin-bottom: 12px }`.
- Item `.accordion-item`: `border: 1px solid #d6d6d6; border-radius: 0; background: #fff`; no shadow. (Measured closed item `1235×60` at 1440; first open `1235×118`.)
- Button `.accordion-button` (collapsed): full width, `display:flex; align-items:flex-start; padding: 19px 70px 19px 25px` desktop (mobile `15px 40px 15px 10px`), font **19px/22px 400 `#000`** at 1200–1440 (16 base, 17 ≥576, 18 ≥992, 19 ≥1200, 20 ≥1441), `background:#f5f4f5`.
  - Expanded `[aria-expanded=true]`: `background: transparent`; box-shadow none, outline 0.
  - Number `.num`: `color:#814882; font-weight:500; padding-right:22px` desktop (6/12/18/22 at base/576/992/1200); text “1.” etc.
  - Indicator `::after`: absolute `right:45px; top:50%; transform: translateY(-50%)`; **content `"+"` → `"-"` when open**, `font-size:45px` desktop (30 base, 38 ≥576), `font-weight:100`, box 25×25 (15/20), flex centered, no background image, no rotation animation.
  - Single-open behavior via `data-bs-parent="#accordionFaq"`; first item (1) open on load.
- Answer `.accordion-body`: `padding: 10px 25px 20px` desktop (`0 25px 20px` mobile); `.infoBx p`: **16px/26px `#4c4c4c`, text-align: justify** desktop, **14px/20px** ≤576; links purple; 14 numbered FAQs total (no categories).

**D. Bottom CTA**
- `<a href="#" class="MainBtn hoveranim"><span>Contact a Design Consultant for More Details</span></a>` centered under list: **304×45**, bg `#814882`, white 13px/500, pad 9×20, radius 8, `.hoveranim` sweep `#996c9a`; gap ~40px after last item. **`display:none` at ≤576px.**
- No lead-form band; straight to footer.

---

### 2.5 `/careers/` (+ `/jobs/`) - Careers listing

`/jobs/` returns 200 with the **identical** template/content (40 vacancies, same heading, canonical self) - a legacy duplicate. Gracewood `/jobs` is 404.

**A. Inner banner `#InnerBanner`**
- Desktop: photo-only group banner (`1440×600`, `object-fit:cover`), **empty caption** (no title/eyebrow/overlay text).
- Mobile: **390×163** strip crop (`height:163px`); not portrait.
- Transparent header overlays it.

**B. Section `#JobSec`**
- White; padding `48px 0 50px` base → `60px 0 65px` ≥576 → **`68px 0 95px` ≥992** → `80px 0 125px` ≥1441.
- `.HeadingSec`: margin-bottom `15/25/32/38/45px`; `<h1>` “Current Job Vacancies” **400 34px/38px `#000`**, sentence case, left aligned (mobile: 22/28 **700**; ≥576 28/34; ≥1441 40/45). No eyebrow, no count, no intro paragraph.

**C. Listing `.jobListing`**
- `display:flex; flex-wrap:wrap; margin:-8px`; each `.item` `width:100%; padding:8px`; **≥768: width 50%** → 2-column grid, 16px gutter; measured cell 668×224, card **652×208** at 1440. All 40 vacancies in one grid (no pagination/filters).
- Card `.vacancyBx`: `background:#fff; border-radius:5px; box-shadow: 0 2px 6px rgba(0,0,0,.16); border:0; padding:40px 36px 46px 42px` desktop (base `30px 30px 38px 30px`; ≥576 `35px 33px 42px 36px`; ≥1441 `45px 38px 50px 50px`); `display:flex; flex-wrap:wrap; position:relative; height:100%`; AOS fade-up.
  - Left `.LftSec`: `width: calc(100% - 130px); padding-right:20px` ≥1200 (below: `width:100%; padding-bottom:22px`).
    - `h4`: **19px 500 `#000`**, mb **22px** desktop (base 18px mb 15; ≥1441 20px mb 30); measured line-height 28.8px (1.6).
    - `ul`: native list bullets (`list-style: disc`, outside), inside offsets; `li`: **16px/26px `#4c4c4c`**, `margin-bottom:19px` desktop (14 base, 16 ≥768, 19 ≥992, 22 ≥1441; base 15/22 mobile). Text lines are plain “Qualification : Diploma/Degree in Interior Design”, “Experience : 1-3 Years”, optional “Specialization : Civil”; no chips/icons.
  - Right `.RitSec`: `width:130px; display:flex; align-items:flex-end` (button bottom-aligned).
    - Button `.MainBtn.hoveranim` “Apply Now”: **115×38** (mobile 106×38), bg `#814882`, white **17px/400** desktop (15 base, 16 ≥576), `padding:0 16px`, radius **8px** (5px base), border `1px solid #814882`, sweep hover. Triggers `#jobModal` (no navigation; D'LIFE has no job detail pages).
- No culture/perks cards, no CTA band, no intro - listing then footer.

**D. Apply modal `#jobModal.modal.fade.jobPopup`**
- Triggered by every Apply Now button; vertically centered Bootstrap modal; `.modal-backdrop` = **`rgba(54,54,54,.8)`**.
- `.modal-dialog`: `border:0`; **width 450px at 1200–1551** (min-width 500 ≥768, 600 ≥1551). Measured dialog 450×844, content **450×577** at `x=495, y=162`.
- `.modal-content`: `background:#fff; border:0; border-radius:10px; box-shadow:none`; no visible scrollbar.
- Header: `margin:0 40px; padding:24px 0 18px; border-bottom:1px solid #ccc` (base 25 0 20 / margin 25; ≥576 35 0 25 / 35; ≥992 45 0 30 / 65). Title **“CONTACT TO DISCUSS”** (uppercase in DOM) **20px/30px 500 `#000`** at 1200–1551 (19 base, 22 ≥576, 24 ≥992). Close `btn-close`: 20×20 (18 base, 22 ≥576, 27 ≥992), `close.svg` X, no radius.
- Body: **`padding: 25px 40px 40px`** desktop 1200–1551 (base 25 25 40; ≥576 30 35 65; ≥992 35 65 85). Single column; `.form-group { margin-bottom: 10px }` (12 base, 15 ≥576).
  - Inputs `.form-control`: `width:100%; height:50px; border:1px solid #707070; border-radius:5px; font-size:15px; padding:10px 20px; background:#fff`; placeholder color default; measured text `rgb(38,57,72)`. Placeholder-only (no visible labels, no asterisks).
  - Field order: **Your Name** (text, required) → **Contact Number** (tel, required; country flag + code selector e.g. +91 via select2/intl-tel) → **Email** (email, required) → **Job title `<select>`** enhanced by Select2 (`height:50px; radius:5px; border 1px #707070; font-size:15px; padding:10px 20px`; chevron at right; `minimumResultsForSearch: Infinity`; lists all 40 job titles; defaults to first role, does **not** preselect the clicked vacancy) → **Upload row `.upload`** (height 35px desktop, flex space-between align-center): left `.txt` **“Attach a Biodata with Photo”** 13px `#000` (base 14px, ≥576 15px), right `<input type=file accept=".pdf" required>` plain native control, 13px `#707070`, no border/bg (PDF only; photo expected in the biodata).
  - Submit `<input type=submit class="MainBtn hoveranim">`: **width 100%, 370×45**, `margin-top:12px`, bg `#814882`, white 15px 500, radius 8, text “Submit”; sweep hover.
  - Footer `.btmSec`: `margin-top:15px; text-align:center`; line 1 “If you have any further queries please do contact” 15px `#000`; line 2 flex centered: `Email :` / `Tel :` labels **purple `#814882`**, links **700 black** `recruitments@dlifeinteriors.com`, `+91 860 697 01 37` (mobile stacked, left/right width 100%).
- No consent checkbox, no city/portfolio/cover-note fields, no “required fields” hint, no visible success state in static template.
- Mobile: modal body/header padding 25px; title 19px; inputs still 50px (base CSS height from shared form styles).

---

## 3. Gracewood current state + exact gaps

### 3.1 `/blog` - `src/app/(frontend)/blog/page.tsx`, `src/components/blog/BlogList.tsx`, `PostCard` in `src/components/cards/Cards.tsx`

**What ships today (measured 1440):**
- `PageHero`: 1440×503, breadcrumbs “Home › Blog” (y=180), eyebrow “THE GRACEWOOD JOURNAL” 12px, `h1` 52px/57.2px 500 white 2 lines (“Ideas, costs & craft:” + light second line via `.dl-banner-title em`), description 16/26 white/85. Banner image randomly chosen from gallery album pool. Mobile hero `min-h-[600px]`, h1 30px/34.2.
- `Section tone="canvas"` (white, `py-12 md:py-20` = 80px top/bottom), `.container-page` 1380/30 → 1320 content; no sidebar/two-column shell.
- Category pills row at top (`h-9` 36px, `px-4`, 13px 500, radius 3, active purple bg, inactive white + `#e2e2e2` border; hover tint `#f5eaf5`); 5 pills; mobile wraps to 80px height.
- Featured `PostCard`: full width **1320×257** (`md:col-span-2 md:flex-row`), image 659×255 (50%), padded 32px, title **30px/41.25 500**, date + read time 12px, excerpt 14px 2-line, “Read article ↗” 14/20 600 purple `#814882`; card `border border-line rounded-[2px] bg-white`, hover `-translate-y-1` + shadow overlay.
- Grid: 2 columns 648×609 cards (`gap-6`), 16/10 image (648×405), category badge top-left, body p-5 (20px), title 20px/1.375 500, excerpt 14px 2-line, same read link; only **3 posts** total.
- No Load More; numeric pagination component exists in `BlogList` (`totalPages > 1`), currently not rendered (`totalPages = 1`); **`/blog/page/2` → 404**.
- `CtaBand` after section (purple `#814882`, 561px, py 80, “Reading is good. Estimating is better.”, LeadForm card).
- Mobile 390: hero 600, pills 80px, cards single column 358×~430 (16/10 image 224px), same big card layout.

**Gaps vs D'LIFE:**

| Area | D'LIFE | Gracewood | Gap |
|---|---|---|---|
| Template shell | `#f8f8f8` page; white left card 875 + 429 sticky sidebar, 16px gutter | White section, single 1320 column | Add two-column shell + sidebar + `#f8f8f8` bg |
| Banner | Photo banner, 2-line title (bold underlined + light), no breadcrumb/eyebrow/desc; mobile 390×679 portrait | Photo banner + breadcrumbs + eyebrow + desc + light `em` line; mobile 600 | Dedicated blog banner image; optional hide breadcrumbs & desc or accept as brand divergence |
| Categories placement | Sidebar list with dividers (18 items) | Top pills (5) + `All articles` | Move to sidebar; remove top pills (or keep compact on mobile) |
| Card language | Pinned 3 overlay tiles (192px) → 4 horizontal compact cards (410×182, thumb 115) → 3 overlay tiles; no borders/radius/shadows; hover only image zoom | 1 giant featured horizontal card 1320×257 + 2-col 648×609 bordered tiles with 16/10 images, lift + shadow | Rebuild card system: `BlogTile` overlay + `BlogRow` compact; featured giant + tall tiles are non-parity |
| Card typography | Tile: 16/18 500 white, date 13 `#c579c6`, “Read more” 12; Row: 17/22 500 title, date 14, excerpt 14/20 justified, solid purple `Read More` 86×28 12px | Tile: 20–30px title, date 12 muted, “Read article ↗” text link | Align sizes/colors/buttons |
| Pagination | “Load More” square `#f5eaf5` 165×43 18px, centered mt 75 desktop; plain purple text 15px mobile; batches 20/4 desktop, 6/2 mobile; no numeric pages | None at 3 posts; 40px numbered pages + Newer/Older when >1 page | Add Load More (client) + keep `/blog/page/[n]` crawlable |
| Sidebar | Search, Categories, Popular (3), Recent (5), Offer Package + CTA | None | New `BlogSidebar` component |
| Bottom | Footer only | 561px CtaBand | Keep CtaBand as intentional lead-gen divergence (or make optional) |

---

### 3.2 `/blog/[slug]` - `src/app/(frontend)/blog/[slug]/page.tsx`

**What ships today (measured 1440):**
- Dark hero `<header>` y=101..531 (**430px**) `bg-evergreen-deep` (#2b172c) with radial blur; breadcrumbs 12px (`Blog / Kitchen Ideas`), `h1` **48px/52.8 500** (max-w 4xl, 896×158), excerpt 18/28 canvas/70, meta row 14px: initials avatar + author “Gracewood Design Team”, date, “Updated …”, clock + “5 min read”.
- `Section tone="canvas"` py 56; grid `lg:grid-cols-[minmax(0,1fr)_300px] gap-10` → **980px / 300px** inside 1320.
- Main column: hero image 980×551 radius 4 (`aspect-[16/9]`); Quick answer card `max-w-[68ch]` = **611px**, bg sand/70, left border 4px brass (#fcc524), radius 2, p 24, title 12px eyebrow + answer 20–21.6px display; Key takeaways card same 611px white border radius 2 p 24; RichText `max-w-[68ch]` = **611px**: body p **17px/29.75**, h2 28px/33.6 400, images rounded 2 (in prose), links purple; linked FAQ section 611px with `Accordion` (bordered rounded 2px card, summary 15/24 500 pad 20/24, yellow chevron 16px rotating, answer 15/24.375, pad 0 24 24); share row 980px border-t pt 24 mt 40: label + green WhatsApp pill + outlined “All articles” pill.
- Sidebar `lg:sticky lg:top-28` (**112px**), 300px, space-y 24:
  - “Free tool” card: `rounded-card border border-brass/40 bg-sand/70 p-6`, eyebrow purple, h2 20px, copy 14px, purple button `ButtonLink` md h44 w-full, phone link.
  - “Written by” card: white bordered p 24, initials avatar 44px, author name/role/bio 14px.
  - Category card: white bordered p 24, `Badge tone="sand"`, description, “More in {category} →” link.
- Below section: Related articles on `bg-sand` py 80: eyebrow + h2 30px + 2-up grid (2 cards rendered because only 3 posts; `related.slice(0,3)`), then `CtaBand` (“Planning a project?”) 561px.

**Gaps vs D'LIFE:**

| Area | D'LIFE | Gracewood | Gap |
|---|---|---|---|
| Top of page | **No hero/banner**; `#f8f8f8` page starts below fixed header; white article card 875 (pad 40/29/95/36) | 430px dark purple hero + breadcrumb + excerpt + author/date/read meta | Remove/replace hero; move title/date into white article card. Keep breadcrumb/category/author meta as small inline details if desired |
| Background & shell | `#f8f8f8` page, white left card 875 + 429 sidebar, 16px gutter, sticky top 85 | White section, 980 + 300, gap 40, sticky top 112 | Rework grid to `875 / 429`, sticky `85px`, `#f8f8f8` |
| Title/date | 27px/38.4 400 `#232323` mb 14; date 18px purple `#814882` | 48px 500 white hero title; date 14px canvas/65 in meta row | Align article title scale/weight/color; date purple 18px |
| Body measure | 810px full card width inside 875 card; no max-w | 611px (`68ch`) inside 980 column → ~369px dead space | Remove `max-w-[68ch]` on RichText/quick answer; use full 810px |
| Body type | 16px/26 justified `#4c4c4c`, p mb 40; h2–h6 22px 400 black, pt 10 pb 20; img full 810 wide mb 22 inline | 17/29.75 left-aligned, h2 28px, image 980×551 separate with aspect 16/9 + radius | Add `post-body` typography: 16/26, justify, mb 40, h2/h3 22px 400 pt 10 pb 20, full-width images mb 22, no radius |
| Article extras | None (no FAQ, share, related, author bio, CTA) | Quick answer, key takeaways, FAQ accordion, share pills, related section, CtaBand | Keep as deliberate value-adds (GEO/SEO/engagement) but visually subordinate them and match spacing/typography; don't let them break the single white-card feel |
| Sidebar | 429px: Search, Categories, Most Popular (3), Recent (5), Offer Package + CTA | 300px: Free tool, Written by, Category (no search/categories/popular/recent/offer) | Replace/augment with shared `BlogSidebar`; preserve Free tool as extra card if desired |
| Mobile | No banner; card pad 25/12/15; title 22 500; body 15/25; no sidebar | 430px dark hero, body 17px, 611 max-w doesn't matter, hero image, cards, FAQ, related, CtaBand | Apply mobile typography + remove hero |

---

### 3.3 `/blog/category/[slug]` and `/blog/page/[page]`

- **Category page** (`blog/category/[slug]/page.tsx`): `PageHero` (eyebrow journal, title = category name, description, crumbs Home › Blog › Cat) + `Section canvas` + `BlogList` with `activeCategory`, `basePath=/blog/category/{slug}`.
  - Renders top pills (active purple), featured logic if `posts.length > 2` (post 1 featured full-width if `isFeatured` else posts[0]), then 2-col grid.
  - **Bug:** with 1 post (e.g. `/blog/category/kitchen-ideas`, `/blog/category/cost-guides`), `featured` is null and `rest.length <= 2` switches to `md:grid-cols-2`, so the lone `PostCard` is 648px wide with the right half blank (visible in `ours-blog-category-1440.png`).
  - **Broken future links:** `BlogList` pagination builds `/blog/category/{slug}/page/N`, but no such route exists (only `/blog/page/[page]`). With >9 posts it will 404.
  - **D'LIFE archive:** dedicated category banner, `.titleSec` `Category: <span>Name</span>` (22px 400 centered, mb 35), white left card containing only horizontal list + Load More, sidebar sticky, `#f8f8f8` shell, no pills, no featured hero tile.
- **`/blog/page/[page]`** (`blog/page/[page]/page.tsx`): PageHero with `title="Ideas, costs & craft: page N"` + breadcrumbs + pills + `BlogList showFeaturedOnFirstPage={false}` + CtaBand. Currently `/blog/page/2` → 404 because only 3 posts. Fine as SEO fallback; if adopting Load More, keep route and align visuals/shell.

---

### 3.4 `/faq` - `src/app/(frontend)/faq/page.tsx`, `src/components/ui/Accordion.tsx`

**What ships today (measured 1440):**
- `PageHero`: 503px, crumbs, eyebrow “HELP CENTRE”, h1 52/57.2 (“Questions, answered” + light “honestly.”), description 16/26.
- `Section tone="canvas"` py 80; container grid `lg:grid-cols-[240px_minmax(0,1fr)] gap-10` → **240 + 1040**.
- Sidebar `lg:sticky lg:top-28` (112px): label “TOPICS” 12px; 6 topic links (`h-9`, 14px 500, pill on mobile, plain text desktop); “Still stuck?” white bordered card 240×170 p 20 (h2 18px, copy 14px, outlined phone button).
- Main: 6 groups (`Cost & Packages`, `Timeline & Process`, `Warranty & Service`, `Products & Materials`, `Locations`, `General`), each `h2` **30px/36 500** mb 16 (with `space-y-10` = 40px between groups); `Accordion` = single `rounded-card border border-line bg-card` wrapper with `divide-y`, items `<details name="faq-{group}">`; summary `px-6 py-5` (20/24), **15px/24 500 `#212529`**, right chevron `size-4` **yellow `#fcc524`** rotating 180° when open; answer pad `0 24 24`, **15px/24.375 `#4c4c4c`**, left aligned; first item of first group open (`defaultFirst`).
- 10 FAQs total. Mobile: topic pills wrap at top (80px), single column, same accordion.
- `CtaBand`: eyebrow “Still have a question?”, title “Talk to a designer, no pressure, no obligation.”, 561px purple, LeadForm card (visible on mobile).

**Gaps vs D'LIFE FAQ:**

| Area | D'LIFE | Gracewood | Gap |
|---|---|---|---|
| Banner | Photo + underlined bold / light caption 52/56; mobile 390×679 | Photo + breadcrumb + eyebrow + description + light em second line; mobile 600 | Optional brand divergence (hero copy); consider hiding eyebrow/breadcrumb/description on FAQ, use dedicated FAQ banner |
| Content layout | Single centered `max-w-[1235px]` column | 240px topics sidebar + 1040 main | Remove topics sidebar (or collapse to mobile-only anchor chips); single `max-w-[1235px] mx-auto` |
| Grouping | Flat numbered list 1–14, no category headings | 6 groups with 30px headings | Flatten to numbered list (optionally keep subtle group labels, see fix list) |
| Heading | “FAQ’s” 34px/38 700 `#000` (22/28 700 mobile), mb 30 (12 mobile) | No page heading in section (group h2 30px 500) | Add “FAQ’s” heading |
| Accordion shell | Items gap 12px, each `border 1px #d6d6d6`, radius 0, white | One rounded 2px bordered container with `divide-y` | Switch to separate square items with 12px gap |
| Button row | 19px/22 400 `#000` (16/22 mobile), padding 19px 70px 19px 25px (mobile 15 40 15 10), collapsed bg `#f5f4f5` → transparent open | 15px/24 500 `#212529`, pad 20/24, white bg, blue-black | Match type scale, padding, collapsed gray bg; add index number `#814882` 500 with 22px right pad (6px mobile) |
| Indicator | `+` / `−` glyph, 45px thin, right 45px (30px/15px mobile) | 16px yellow chevron rotating | Replace chevron with text `+/−` (absolute right, pure CSS, no rotation) or align size/contrast |
| Answer | 16px/26 `#4c4c4c` justified, pad 10px 25px 20px; mobile 14/20, pad 0 25 20 | 15px/24.375 left, pad 0 24 24 | Match size/leading/justification/padding |
| Bottom CTA | Centered purple `MainBtn` 304×45, 13px/500, radius 8, after 40px; hidden ≤576 | Full 561px purple CtaBand w/ lead form | Add centered parity button (anchor to callback/modal), keep CtaBand optional |
| Default state | First item only open, one at a time (`data-bs-parent`) | First item of first group open, one per group | Already equivalent via `<details name>`; with flat list `name="faq"` gives one-open globally |

---

### 3.5 `/careers`, `/careers/[slug]`, `ApplyForm`

**`/careers` today (measured 1440; `src/app/(frontend)/careers/page.tsx`):**
- `PageHero` 503px: crumbs, eyebrow “CAREERS”, h1 52/57.2 500, description 16/26; mobile 600.
- `Section canvas` py 80: `SectionHeading` eyebrow “OPEN ROLES” + title **“2 OPEN POSITIONS”** rendered `text-display-md uppercase` 36.8/44.16 500 + description 16/26; list `grid gap-4` (16px) → **1 column full-width cards 1320×130**, white `rounded-card` (2px) `border-line` p 24, flex row justify-between; meta row 12px muted with briefcase/map-pin icons + department · location · employment type; `h2` **24px/32 500 `#212033`**; second line 14px “2+ years experience · ₹20,000 – ₹32,000 per month”; CTA pill **168×44** outlined `border-evergreen/20` radius 8, 14/20 600 purple, “View role & apply →” (hover fills purple).
- Culture section `tone="sand"` py 64: 3 white bordered cards (h3 20px 500 + 14px copy).
- `CtaBand` eyebrow “Didn’t find your role?”, title “Send us your CV anyway, we’re growing fast.”, 3 points, purple band 561px with LeadForm.
- Only 2 jobs. Mobile: hero 600, cards 358 wide stacked (button full-width), culture cards stacked, CtaBand + LeadForm.
- `jobs` schema fields: `title, slug, department, location, employmentType, experience, salaryRange, description, requirements[], postedAt, isActive, seo` - **no qualification/specialization fields**.

**`/careers/[slug]` today (`careers/[slug]/page.tsx`):**
- `PageHero` 503px: eyebrow “{department} · {location}”, h1 = job title, crumbs, children meta row (employment type, location, experience, salary); mobile 600.
- `Section canvas` `py-10 md:py-16`: grid `lg:grid-cols-[minmax(0,1fr)_440px] gap-10` → **840 / 440**; left: “← All open roles” link, h2 24px “About the role” + `RichText` 17px body, requirements checklist with green checks; right: `#apply` `lg:sticky lg:top-28` (112px) containing `ApplyForm`. No CtaBand.
- `ApplyForm` (`src/components/forms/ApplyForm.tsx`): white `rounded-card` (2px) `border-line` p 24/28 shadow-soft; h3 24px/32 500 “Apply for this role”; hint 14px “Fields marked * are required. PDF or Word documents up to 5 MB.”; 2-col grid `sm:grid-cols-2 gap-4`: Full name*, Mobile number*, Email, Current city, Portfolio/LinkedIn (full), Resume/CV* full-width dashed-border upload (`rounded-control` 8px, native file button styled as purple pill), Why are you a good fit? textarea (full), consent checkbox 12px text, error box, submit `Button variant="brass" size="lg"` yellow `#fcc524` **175×50**, radius 8, text `#211321`, full width mobile; success state card with green check “Application received”.
- API `src/app/api/applications/route.ts`: requires jobId, name ≥2, phone ≥10 digits, consent, resume File, ≤5 MB, MIME PDF/DOC/DOCX; honeypot `website`; 1.2s time trap; stores file privately + application + notification email.

**Gaps vs D'LIFE careers:**

| Area | D'LIFE | Gracewood | Gap |
|---|---|---|---|
| Banner | Textless photo 1440×600; mobile **390×163** strip | `PageHero` 503 w/ eyebrow, h1, desc, crumbs; mobile 600 | Add optional `PageHero` career/banner variant (`min-h` 600 desktop, 163 mobile, hide caption) or accept brand hero; at least use a dedicated careers group/factory photo |
| Section heading | “Current Job Vacancies” 34/38 **400**, sentence case, left, mb 38; no eyebrow/desc/count | Eyebrow + “2 OPEN POSITIONS” 36.8 **500 uppercase** + desc | Replace with plain sentence-case heading (keep count subtly or drop); remove uppercase eyebrow |
| List layout | 2-col 652px cards, gutter 16; card radius 5, shadow `0 2px 6px rgba(0,0,0,.16)`, p `40 36 46 42`, no border | 1-col 1320×130 cards, radius 2, border, p 24, no shadow | Switch to `md:grid-cols-2`, shadow card style & padding |
| Card content | h4 19px 500 black mb 22; plain `ul` disc bullets 16/26 `#4c4c4c` mb 19: “Qualification : …”, “Experience : …”, optional “Specialization : …”; no chips/icons/salary | Icon chips (department/location/type), h2 24px, salary/exp line, outlined link button | Rework card content: add `qualification`/`specialization` fields to Jobs collection; render plain bullets; drop icon chips inside card |
| Apply action | Solid purple `Apply Now` **115×38**, 17px 400, radius 8, bottom-right in 130px column; opens modal | Outlined pill 168×44 “View role & apply →” linking to detail page | Make primary purple Apply Now button → opens shared `JobApplyModal` |
| Extra sections | None (no culture cards, no CtaBand) | 3 culture cards + CtaBand | Remove culture section or move to separate page; keep CtaBand only as explicit brand choice |
| Job detail | None (modal only) | Full detail page + JobPosting schema | Keep detail page for SEO; add Apply Now button/modal trigger; optionally keep form on detail styled like modal |
| Apply form | Modal: 450px, radius 10; header 20px 500 uppercase “CONTACT TO DISCUSS” + divider + 20px X; body p 25 40 40; single-column 50px inputs `border #707070` radius 5 font 15 pad 10 20; phone w/ country selector; job Select2 dropdown (all roles); “Attach a Biodata with Photo” + native `accept=".pdf"` file input; full-width purple 45px Submit; contact footer (email/tel) | Inline 440px bordered card; 2-col 48px inputs radius 8 border `#e2e2e2` bg canvas/60; labeled fields + extras (city, portfolio, note, consent); dashed upload w/ purple Choose File pill; yellow 175×50 submit; no contact footer | Build `JobApplyModal` reusing `ApplyForm` (add `variant="dl-modal"`) or new compact form; align field styling, single column, purple submit, PDF-only biodata option, contact footer. Keep consent + honeypot server-side |
| `/jobs` | Duplicate of `/careers` (200) | 404 | Optional redirect `/jobs` → `/careers` |

---

## 4. Prioritized fix list (concrete, file-level)

### P0 - Structural parity

**P0.1 Blog index: two-column D'LIFE shell + sidebar + tile/row cards + Load More**
Files: `src/app/(frontend)/blog/page.tsx`, `src/components/blog/BlogList.tsx`, `PostCard` in `src/components/cards/Cards.tsx` (or new components), new `src/components/blog/BlogSidebar.tsx`, new `src/components/blog/LoadMorePosts.tsx`, `src/lib/data.ts`.

1. `blog/page.tsx`: change `<Section tone="canvas">` to
   ```tsx
   <section className="bg-white py-12 lg:bg-[#f8f8f8] lg:pb-20 lg:pt-[50px]">
     <div className="mx-auto w-full max-w-[1440px] px-5 lg:px-10">
       <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_429px]">
         <div className="min-w-0 bg-white lg:rounded-none lg:px-[25px] lg:pb-[60px] lg:pl-[18px] lg:pr-[25px] lg:pt-9">
           <BlogList ... variant="index" />
         </div>
         <aside className="hidden lg:sticky lg:top-[85px] lg:block lg:self-start">
           <BlogSidebar categories={categories} posts={posts.docs} packages={packages} />
         </aside>
       </div>
     </div>
   </section>
   ```
   (At 1440 inner = 1360 → left 915 / right 429 with 16px gap; to hit exact 875/429 use `lg:grid-cols-[875px_429px] justify-center` at xl, or `lg:grid-cols-[minmax(0,875px)_429px] lg:justify-between`.)
2. `BlogList.tsx` - index variant:
   - Title: `<h1 className="mb-[30px] text-center text-[22px] font-medium leading-[25px] text-[#212529] lg:mb-0 lg:text-[22px] lg:font-normal">Everything About Home Interiors in India and More</h1>` (use brand/SEO H1, e.g. keep existing PageHero H1 then make this an h2 or remove hero title duplication; parity design uses this in-card title).
   - Remove top category pills from `/blog` (they move to sidebar). Keep pills only on mobile if desired (`lg:hidden`).
   - Pinned tiles: `grid grid-cols-2 gap-[11px] py-5 lg:grid-cols-3 lg:pb-[22px] lg:pt-5` with first 3 posts rendered by new `BlogTile`:
     ```tsx
     <Link className="group relative flex h-[192px] items-end overflow-hidden">
       <SmartImage ... className="object-cover transition-transform duration-700 group-hover:scale-[1.06]" />
       <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 to-transparent" />
       <span className="relative z-10 flex w-full flex-wrap items-end gap-y-1.5 px-[18px] py-[14px]">
         <h3 className="mb-1.5 line-clamp-2 w-full text-[16px] font-medium leading-[18px] text-white">{post.title}</h3>
         <span className="flex w-full items-center justify-between">
           <span className="text-[13px] font-medium leading-5 text-[#c579c6]">{formatDate(post.publishedAt)}</span>
           <span className="text-[12px] font-medium leading-5 text-white transition-colors group-hover:text-[#c579c6]">Read more</span>
         </span>
       </span>
     </Link>
     ```
   - Compact horizontal rows for next 4 posts: `grid grid-cols-1 gap-x-3 gap-y-8 md:grid-cols-2 lg:pt-4` with `BlogRow`:
     ```tsx
     <Link className="group flex">
       <div className="relative h-[182px] w-[115px] shrink-0 overflow-hidden xl:w-[130px]">
         <SmartImage ... className="object-cover transition-transform duration-700 group-hover:scale-[1.08]" />
       </div>
       <div className="min-w-0 flex-1 pl-[14px] pr-[6px] xl:pl-[22px] xl:pr-[22px]">
         <h3 className="mb-2 line-clamp-2 text-[18px] font-medium leading-[22px] text-black xl:text-[17px]">{post.title}</h3>
         <p className="mb-3.5 text-[14px] text-[#4c4c4c] xl:mb-[18px]">{formatDate(post.publishedAt)}</p>
         <p className="mb-3 line-clamp-3 text-justify text-[14px] leading-5 text-[#4c4c4c]">{post.excerpt}</p>
         <span className="btn-sweep inline-flex h-7 min-w-[86px] items-center justify-center bg-[#814882] px-2 text-[12px] leading-none text-white [--sweep-color:#996c9a]">Read More</span>
       </div>
     </Link>
     ```
   - Pinned tiles row 2: next 3 posts.
   - Load-more stream: remaining posts in same row layout, revealed client-side (initial 20 desktop / 6 mobile, +4 / +2 per click; with 3 posts it's simply hidden). New `LoadMorePosts.tsx` (client) fetching `/api/blog-posts?limit=4&page=N` or a server action; `aria-live="polite"` status, `aria-controls`.
   - Load More button:
     ```tsx
     <button className="btn-sweep mx-auto mt-7 flex w-fit items-center justify-center gap-3 text-[15px] text-[#814882] lg:mt-[75px] lg:h-[43px] lg:min-w-[165px] lg:bg-[#f5eaf5] lg:text-[18px] lg:hover:text-white">
       Load More <ChevronDown className="size-[13px] lg:size-4" />
     </button>
     ```
     (Chevron in D'LIFE is a wide 13×8 chevron; `ChevronDown` with `size-4` acceptable.)
3. New `src/components/blog/BlogSidebar.tsx` (server component; hidden below lg, white square boxes, no border/radius):
   - Search: `bg-white p-6 pb-9 lg:px-[26px] lg:pb-[44px] lg:pl-7 lg:pr-[26px] lg:pt-[30px] mb-[15px] lg:mb-6`; `h3 text-[22px] font-medium leading-5 text-[#191919]`; form `relative mt-3.5`; input `h-12 w-full rounded-none border border-[#707070] px-5 py-2.5 text-[14px] lg:h-[53px] lg:px-[25px] lg:text-[15px]` placeholder “Search here”, submit GET `/search?q=`; icon button absolute right 0 h-full w-[50px] lg:w-14 with `Search` icon `size-[18px] lg:size-[21px] text-[#b1b1b1] hover:text-[#814882]`.
   - Categories: `p-6 pb-[30px] lg:px-[34px] lg:pb-[44px] lg:pl-[27px] lg:pt-8 mb-[15px] lg:mb-[18px]`; `h2` same heading; `ul mt-[18px] lg:mt-[22px]`; `li border-b border-[#e2e2e2] last:border-0`; `a flex py-3 pb-3.5 text-[15px] text-[#4c4c4c] transition-colors hover:text-[#814882] lg:py-[13px] lg:pb-[15px] lg:text-[16px] xl:text-[17px]`; include “All articles” first / active state.
   - Most Popular Post: `bg-white px-5 pb-[38px] pt-[30px] lg:px-[25px] lg:pb-[44px] lg:pl-6 lg:pt-8 mb-5 lg:mb-[25px]`; heading mb-4 lg:mb-[19px]; 3 items `flex` thumb `w-[140px] h-[160px]` (stacked on smaller lg widths; use `lg:w-[120px] xl:w-[140px]` to fit 429 col) + right `pl-[18px]`, title `mb-3 text-[15px] font-normal leading-[21px]`, date `mb-5 text-[14px] text-[#4c4c4c]`, mini Read More `h-7 min-w-[86px] text-[12px]`.
   - Recent Posts: `bg-white px-6 pb-[35px] pl-6 pt-7 lg:px-10 lg:pb-[44px] lg:pl-[30px] lg:pt-[34px] mb-[22px]`; list `mt-[25px] space-y-2`; `li relative pl-5 before:absolute before:left-0 before:top-[11px] before:size-[7px] before:rounded-full before:bg-[#814882]`; `a text-[14px] leading-[26px] text-black hover:text-[#814882]`.
   - Offer Package: `bg-white px-[18px] pb-9 pt-[22px] xl:px-[30px] xl:pb-[70px] xl:pt-9`; `h2 mb-4 text-center text-[22px] font-medium leading-5 text-[#191919]`; mini pack card using `getPackages()` featured package: image `h-[220px] xl:h-[270px]`, centered white translucent title box with eyebrow/title, price row (`Offer` label, strikethrough `formatLakh(originalPrice)` 20px, purple price 22px/27px bold), caption, CTA `h-[45px] w-full rounded-lg bg-[#814882] text-[13px] font-medium text-white btn-sweep` “Discuss Your Home Interiors” linking `/offers/{slug}` or `#callback` (modal trigger optional).
   - Data: pass `categories`, `popular` (e.g. `getBlogPosts({ limit: 3 })` or posts flagged featured), `recent` (latest 5), `package` (`getPackages()[0]` featured). `getBlogPosts` returns newest first, sufficient for recent/recent.
4. `blog/page.tsx` should pass `packages` + full post totals to `BlogList`/`LoadMorePosts`; fetch with `limit: 20` (or 9 + count) instead of 9. Keep `CtaBand` only if intentional (D'LIFE has none).

**P0.2 Blog post: white article card on `#f8f8f8`, 875/429 grid, `post-body` typography, shared sidebar**
Files: `src/app/(frontend)/blog/[slug]/page.tsx`, `src/app/(frontend)/globals.css` (add `.post-body` under `@layer components` or outside), `BlogSidebar.tsx`.

1. Remove the `<header className="... bg-evergreen-deep ...">` block (or collapse it to a compact breadcrumb strip inside the white card). Build:
   ```tsx
   <article className="bg-[#f8f8f8] pb-20 pt-[50px]">
     <div className="mx-auto w-full max-w-[1440px] px-5 lg:px-10">
       <div className="grid gap-4 lg:grid-cols-[minmax(0,875px)_429px]">
         <div className="min-w-0 bg-white px-3 pb-[15px] pt-[25px] sm:px-5 sm:pb-[25px] sm:pt-[30px] lg:px-[29px] lg:pb-[95px] lg:pl-9 lg:pr-[29px] lg:pt-10">
           {/* breadcrumbs 12px muted, eyebrow/category optional */}
           <h1 className="mb-3.5 text-[22px] font-medium leading-[1.45] text-[#232323] sm:text-[24px] lg:text-[27px] lg:font-normal">{post.title}</h1>
           <div className="mb-[35px] flex flex-wrap items-center gap-x-4 gap-y-1 text-[18px] font-normal text-[#814882]">
             <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
             {/* keep author/readTime as secondary smaller meta if desired */}
           </div>
           {/* hero image inside card, full width, mb-[22px] (or keep as first inline image) */}
           ...
         </div>
         <aside className="hidden lg:sticky lg:top-[85px] lg:block lg:self-start">
           <BlogSidebar ... />
         </aside>
       </div>
     </div>
   </article>
   ```
   2-col container inner 1360: 875+16+429 = 1320, leaving 40px; use `lg:justify-center` or `lg:grid-cols-[minmax(0,875px)_429px] lg:justify-between` (D'LIFE content is inset 60px each side: 875 at x=60 and 429 ends at 1380 → total 1320 centered in 1440, i.e. 60px gutters).
2. In `globals.css` add `.post-body` (replace/augment `.prose-gracewood` rules for blog):
   ```css
   .post-body { color:#4c4c4c; font-size:15px; line-height:25px; text-align:justify; }
   @media (min-width:768px){ .post-body{ font-size:16px; line-height:26px; } }
   .post-body p { margin-bottom:30px; }
   @media (min-width:768px){ .post-body p{ margin-bottom:35px; } }
   @media (min-width:1200px){ .post-body p{ margin-bottom:40px; } }
   .post-body img { display:block; width:100%; height:auto; margin-bottom:22px; }
   .post-body h2,.post-body h3,.post-body h4 { color:#000; font-weight:400; font-size:18px; padding:10px 0 20px; margin:0; line-height:1.5; }
   @media (min-width:576px){ .post-body h2,.post-body h3,.post-body h4{ font-size:20px; } }
   @media (min-width:992px){ .post-body h2,.post-body h3,.post-body h4{ font-size:22px; } }
   @media (max-width:992px){ .post-body h2,.post-body h3,.post-body h4{ font-weight:500; } }
   .post-body a { color:#814882; text-decoration:underline; text-underline-offset:3px; }
   ```
   Apply `className="post-body"` to the RichText wrapper and remove `max-w-[68ch]` on body/quick answer/key takeaways/FAQ (or set `max-w-none`). Style Quick Answer/Key Takeaways as white/sand callouts within the 810px flow (keep `rounded-none` or radius 2, `mb-8`); move hero image into the card flow above body (full 810px, no `aspect-[16/9]` crop if possible - use `aspect-[3/2]` or natural, `mb-[22px]`). Keep FAQ/share/related as small additions: FAQ inside card below body, share row after FAQ, related on white/`#f8f8f8` below; `CtaBand` keep as brand choice.
3. Mobile: card padding `25px 12px 15px`; title 22px 500; body 15/25; hide sidebar; no hero.

**P0.3 FAQ page: flat numbered square accordions + centered CTA**
Files: `src/app/(frontend)/faq/page.tsx`, `src/components/ui/Accordion.tsx`.

1. Extend `Accordion` props: `variant?: 'default' | 'dl'`, `numbered?: boolean`, keep `<details name>` one-open behavior and `defaultFirst`. For `variant="dl"`:
   - Wrapper: `space-y-3` (12px), no border/bg/divide.
   - `<details className="group border border-[#d6d6d6] bg-white">`.
   - `<summary className="relative flex cursor-pointer list-none items-start bg-[#f5f4f5] py-[15px] pl-[10px] pr-10 text-left text-[16px] font-normal leading-[22px] text-black group-open:bg-transparent sm:py-[19px] sm:pl-[25px] sm:pr-[70px] lg:text-[18px] xl:text-[19px]">`
     - Number `<span className="pr-1.5 font-medium text-[#814882] sm:pr-[12px] lg:pr-[18px] xl:pr-[22px]">{i+1}.</span>`
     - Question text.
     - Indicator pseudo: add `after:absolute after:right-[15px] after:top-1/2 after:flex after:size-[15px] after:-translate-y-1/2 after:items-center after:justify-center after:text-[30px] after:font-thin after:leading-none after:content-['+'] group-open:after:content-['−'] sm:after:right-[25px] sm:after:size-5 sm:after:text-[38px] lg:after:right-[45px] lg:after:size-[25px] lg:after:text-[45px]` (Tailwind arbitrary `content` supports `+`/`−`; alternatively render two spans with `group-open:hidden` / `hidden group-open:inline` - use `aria-hidden` spans for reliable rendering). No chevron rotation.
   - Answer: `px-[25px] pb-5 pt-0 text-[14px] leading-5 text-[#4c4c4c] sm:pt-2.5 sm:text-[16px] sm:leading-[26px] text-justify`.
2. `faq/page.tsx`:
   - Remove the topics sidebar grid; render:
     ```tsx
     <Section tone="canvas" className="pb-[50px] pt-[46px] sm:pb-[55px] sm:pt-[50px] lg:pb-[60px] lg:pt-[75px]">
       <div className="mx-auto w-full max-w-[1235px]">
         <h1 className="mb-3 text-[22px] font-bold leading-7 text-black sm:mb-[25px] sm:text-[28px] sm:leading-[34px] lg:mb-[30px] lg:text-[34px] lg:leading-[38px]">FAQ’s</h1>
         <Accordion variant="dl" numbered name="faq" defaultFirst items={faqs.map(...)} className="mb-10" />
         <a href="#callback" className="btn-sweep mx-auto mb-0 hidden h-[45px] min-w-[304px] items-center justify-center rounded-lg bg-[#814882] px-5 text-[13px] font-medium text-white sm:flex">
           Contact a Design Consultant for More Details
         </a>
       </div>
     </Section>
     ```
   - If keeping FAQ categories for user navigation, use subtle inline `<h2>` group labels (e.g. `mt-8 mb-3 text-[20px] font-medium text-black`) inside the same 1235 column; do not use side rail or cards. (Parity: D'LIFE has none.)
   - Remove `Accordion` old wrapper styles from FAQ usage only (other pages keep default).
   - Keep `CtaBand` optional below; D'LIFE has footer immediately after section.
   - Mobile rules come free from classes: heading 22/28 bold mb 12, button 16/22 pad 15 40 15 10, answer 14/20 pad 0 25 20, CTA hidden.

**P0.4 Careers listing: 2-col shadow cards + Apply Now modal**
Files: `src/app/(frontend)/careers/page.tsx`, new `src/components/forms/JobApplyModal.tsx`, `src/collections/Jobs.ts`, `src/app/api/applications/route.ts` (maybe unchanged).

1. Banner: in `careers/page.tsx`, pass a dedicated careers image and add a `variant`/prop to `PageHero` (`src/components/layout/PageHero.tsx`) e.g. `banner?: 'default' | 'plain'`, with `plain`: `md:min-h-[600px] max-md:min-h-[163px]`, hide breadcrumbs/eyebrow/title/description (renders only image + overlay); mobile banner aspect strip. Keep header overlay.
2. Replace `SectionHeading` with:
   ```tsx
   <h1 className="mb-[15px] text-[22px] font-bold leading-7 text-black sm:mb-8 sm:text-[28px] sm:font-normal sm:leading-[34px] lg:mb-[38px] lg:text-[34px] lg:leading-[38px]">Current Job Vacancies</h1>
   ```
   (or keep “Open roles” as visually hidden eyebrow; no uppercase display title).
3. Listing grid & card:
   ```tsx
   <div className="flex flex-wrap lg:-m-2">
     {jobs.map((job) => (
       <div key={job.id} className="w-full p-2 md:w-1/2">
         <article className="flex h-full flex-wrap rounded-[5px] bg-white px-[30px] pb-[38px] pt-[30px] shadow-[0_2px_6px_rgba(0,0,0,0.16)] sm:px-[33px] sm:pb-[42px] sm:pl-9 sm:pt-[35px] lg:px-9 lg:pb-[46px] lg:pl-[42px] lg:pt-10 xl:px-[38px] xl:pb-[50px] xl:pl-[50px] xl:pt-[45px]">
           <div className="w-full pb-[22px] lg:w-[calc(100%-130px)] lg:pb-0 lg:pr-5">
             <h2 className="mb-[15px] text-[18px] font-medium leading-[1.6] text-black sm:mb-[22px] sm:text-[19px] xl:mb-[30px] xl:text-[20px]">{job.title}</h2>
             <ul className="list-disc space-y-[14px] pl-5 text-[15px] leading-[22px] text-[#4c4c4c] sm:space-y-4 sm:text-[16px] sm:leading-[26px] lg:space-y-[19px] xl:space-y-[22px]">
               <li>Qualification : {job.qualification ?? '-'}</li>
               <li>Experience : {job.experience ?? 'Fresher'}</li>
               {job.specialization ? <li>Specialization : {job.specialization}</li> : null}
             </ul>
           </div>
           <div className="flex w-[130px] items-end">
             <button type="button" onClick={() => openModal(job)} className="btn-sweep flex h-[38px] items-center justify-center rounded-[5px] border border-[#814882] bg-[#814882] px-4 text-[15px] font-normal text-white sm:rounded-lg sm:text-[16px] lg:text-[17px]">
               Apply Now
             </button>
           </div>
         </article>
       </div>
     ))}
   </div>
   ```
   (`openModal` lives in a client `CareersList` wrapper or each card has a `JobApplyModal` instance / shared context.)
4. `src/collections/Jobs.ts`: add optional `qualification` (text), `specialization` (text) fields (row with existing experience/salary) and seed values for both jobs; optionally keep `department/location/employmentType` for detail hero + schema. If retaining salary/exp, render as the second/third plain bullet instead of chips.
5. New `JobApplyModal.tsx`:
   - Trigger from card button; portal to `document.body`; backdrop `fixed inset-0 z-[1050] bg-[rgba(54,54,54,0.8)]`; dialog centered `flex min-h-full items-center justify-center p-4`; panel `w-full max-w-[450px] overflow-hidden rounded-[10px] bg-white` (md `max-w-[500px]`, 2xl `max-w-[600px]`), no shadow, `role="dialog" aria-modal="true" aria-labelledby`.
   - Header: `mx-10 flex items-center justify-between border-b border-[#ccc] pb-[18px] pt-6`; title `text-[20px] font-medium leading-[30px] text-black uppercase` “Contact to discuss”; close button `size-5` X (`lucide-react X`), 27px lg.
   - Body: `px-10 pb-10 pt-6`; form single column with `space-y-2.5`; inputs `h-[50px] w-full rounded-[5px] border border-[#707070] bg-white px-5 text-[15px] text-[#263948] placeholder:text-[#6c757d] focus:border-[#814882] focus:outline-none focus:ring-2 focus:ring-[#814882]/15`; fields: Your Name*, Contact Number* (country code select `+91` prefix or keep simple tel), Email*, Job title `<select>` with all active jobs (`h-[50px] rounded-[5px] border border-[#707070] px-5 text-[15px]`), upload row `flex h-[42px] flex-wrap items-center justify-between`: label `text-[13px] text-black sm:text-[15px]` “Attach a Biodata with Photo”, `<input type="file" accept=".pdf" required className="text-[13px] text-[#707070] file:mr-2 file:border-0 file:bg-transparent file:p-0 file:text-[13px]" />`; submit full width `mt-3 h-[45px] w-full rounded-lg border border-[#814882] bg-[#814882] text-[15px] font-medium text-white btn-sweep` “Submit”; footer `mt-[15px] text-center text-[15px] leading-relaxed text-black`: “If you have any further queries please do contact” + `Email :`/`Tel :` labels `text-[#814882]` + bold black links (`site.email`, `site.phoneE164`).
   - Reuse `ApplyForm` state logic: either add `variant="dl-modal"` to `ApplyForm` (hide card chrome, single col, purple submit, optional `resumeRequired` PDF-only) and embed inside modal, or create shared submit hook. Keep consent requirement on server (if hidden consent, auto-consent in modal with microcopy) and keep honeypot/time-trap. Add focus trap, ESC close, body scroll lock, restore focus, `aria-live` success state inside modal.
   - Note: D'LIFE defaults job select to first role regardless of clicked card; better UX: preselect clicked job (keep as improvement) or match D'LIFE default-first. Recommend preselecting clicked job.
6. Keep `/careers/[slug]` detail pages: add an “Apply Now” button in hero/body that opens the same modal OR keep inline `ApplyForm` but restyle it to D'LIFE-like fields (`ApplyForm.tsx`: change input class to `h-[50px] rounded-[5px] border-[#707070] px-5 text-[15px]`, submit purple full-width `h-[45px]`, card radius 10px) to visually match. Ensure `JobPosting` schema still works.

### P1 - Archive consistency, polish, accessibility

**P1.1 Category archive + pagination fixes**
Files: `src/app/(frontend)/blog/category/[slug]/page.tsx`, `src/app/(frontend)/blog/page/[page]/page.tsx`, `src/components/blog/BlogList.tsx`.

- Category page: use `BlogList` archive mode - horizontal row cards only (no top pills, no featured tile), 2-col ≥1200 inside white card, sidebar with `BlogSidebar`, Load More, title `Category: <span>{cat.name}</span>` `text-[22px] leading-[25px] font-normal text-[#212529] text-center mb-[35px]`; keep `PageHero` breadcrumb/category title brand or switch to archive banner.
- Fix `BlogList` line 70: when `rest.length === 1` do not force `md:grid-cols-2`; use `rest.length <= 1 ? 'grid-cols-1' : ...` (or archive row list).
- Remove/disable pagination links to nonexistent `/blog/category/[slug]/page/N`; either add that route or rely on Load More + `/blog/page/N` only for the main blog.
- `/blog/page/[page]`: wrap in same `#f8f8f8` shell + sidebar + title; keep `noindex`? fine as is; ensure Load More state preserved or use numeric pagination only there.

**P1.2 Search route/behavior**
- Sidebar search submits to `/search?q=` (existing `/search` page) or a blog search route; add category/query handling in `getBlogPosts` if needed; ensure empty state matches D'LIFE minimalism.

**P1.3 FAQ polish / keyboard / schema**
- `Accordion` details/summary: keep native keyboard support, add `focus-visible` outline (already global), ensure `+ / −` spans `aria-hidden`; verify rotating/animation parity (D'LIFE Bootstrap collapse animates height; native details is instant - acceptable, optional CSS grid transition).
- Keep FAQ JSON-LD `faqSchema(faqs)` (already present) - flattening groups doesn't affect schema.
- Hide CtaBand on FAQ or keep below button; do not show two competing purple CTAs stacked.

**P1.4 Careers content & modal accessibility**
- Add qualification/specialization fields + seed 6–10 roles (or ensure 2-col grid still looks balanced with 2 cards; test odd counts, equal-height cards via `h-full` + flex).
- Modal a11y: `role="dialog"`, `aria-modal`, focus trap, ESC, return focus to triggering button, scroll lock, `aria-live` success/error; close button `aria-label="Close"`; error focus management.
- Test application API with PDF/docx >5MB, missing consent (if modal auto-consents adjust server), and success state inside modal.

**P1.5 Dedicated banner assets**
- Upload dedicated blog, blog-category (optional), FAQ, careers banners (1440×503 / 1920×670 for blog/FAQ, 1440×600 careers, 428×745 / 390×163 mobile crops) and pass `image` to `PageHero` instead of random gallery pool. `PageHero` `pickBannerImage` uses hash of last crumb; hardcoding per template gives parity and avoids irrelevant hero photos.

### P2 - Enhancements / housekeeping

- Optional `/jobs` → `/careers` permanent redirect (if legacy links matter).
- Remove culture-cards section from `/careers` or move to separate “Life at Gracewood” content; if keeping CtaBand on these pages, document as intentional conversion divergence.
- Keep Quick Answer / Key Takeaways / Related / Share on posts (GEO & engagement advantages over D'LIFE) but style within `post-body` rhythm (sand/white, no max-w-68ch).
- Add reading-time/author meta unobtrusively under D'LIFE-style date (12px muted) if desired; D'LIFE has none.
- Consider adding `viewCount` field to BlogPosts for true “Most Popular” sorting (currently fall back to featured/newest).
- Mobile QA at 390 after changes: blog list 6 initial + 2 per Load More, tile row 2-cols (D'LIFE keeps 3-tile rows desktop only; mobile uses horizontal card list), FAQ 14/20 answers, careers 1-col cards + 163px banner, modal fits 390 with internal scroll.
- Visual regression screenshots at 1440 and 390 for blog, post, category, FAQ, careers, modal; axe/lighthouse checks.

---

## 5. Intentional divergences to keep (recommended)

- **CtaBand** after blog/FAQ/careers (Gracewood lead-gen pattern) - D'LIFE relies on header “Free Estimate” tab; keep if product wants, but avoid stacking with FAQ centered CTA.
- **Blog post value-adds**: Quick answer + Key takeaways (answer-engine snippets), FAQ accordion with `FAQPage` schema, share row, related articles, author byline - keep, restyled within the white article card.
- **Job detail pages** `/careers/[slug]` with `JobPosting` JSON-LD - D'LIFE has none; keep for SEO and add modal quick-apply from listing.
- **ApplyForm privacy consent, honeypot, time-trap, 5MB validation, success state** - keep server-side; D'LIFE modal lacks consent; don't copy that weakness.
- **Roboto display type/eyebrow/breadcrumb brand system** on heroes - keep identity, but consider trimming FAQ/careers hero copy to approach D'LIFE's photo-first banners.

---

## 6. Evidence index

- D'LIFE CSS extracts: `/tmp/css_blog.txt`, `/tmp/css_faq.txt`, `/tmp/css_faq2.txt`, `/tmp/css_job.txt`, `/tmp/css_jobpopup.txt`.
- D'LIFE HTML (cleaned): `/tmp/dlife/blog.clean.html`, `post.main.html`, `faq.main.html`, `careers.main.html`, `cat.html`.
- Measurements: `/tmp/dlife-inspect.json` (1440 computed styles), `/tmp/dlife-modal.json` + `/tmp/pages/dlife-apply-modal-1440.png`, `/tmp/dlife-mobile.txt` (blog 390), `/tmp/dlife-mobile2.txt` (FAQ/careers 390), `/tmp/ours-inspect.txt`, `/tmp/inspect-ours2.mjs` output.
- Screenshots: `/tmp/pages/dlife-{blog,blog-post,faq,careers}-1440.png`, `/tmp/pages/ours-{blog,blog-post,faq,careers,career-detail,blog-category}-1440.png`, mobile `-390.png` variants.
