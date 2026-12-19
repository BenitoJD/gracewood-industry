# 09 · Blog, FAQ & Careers — Deep Independent Parity Audit v2

**Date:** 2026-12-19
**Scope:** D'LIFE `/blog/`, `/blog/l-shaped-kitchen-guide-design-layout-ideas/`, `/blog/category/apartment-interior-works/`, `/faq/`, `/careers/` vs Gracewood `/blog`, `/blog/home-interior-cost-nagercoil-2026`, `/blog/category/kitchen-ideas` (+ `room-ideas`, `process-quality`), `/blog/page/2`, `/faq`, `/careers`, `/careers/interior-design-consultant`.
**Method:** Live Playwright DOM + computed-style extraction at **1440×900** and **390×844**, screenshots, click/hover/typing interaction tests. Analysis only — no source edits.

> **Evidence:** Screenshots + raw JSON are in `/tmp/audit2/bfc/` (e.g. `gw-blog-1440-full.png`, `dl-blog-390-fold.png`, `gw-post-390-fold.png`, `gw-faq-390-fold.png`, `gw-careers-1440-fold.png`, `gw-modal-1440.png`, `dl-modal-forced-1440.png`, `gw-career-detail-1440-fold.png`, `*.json`).
> **D'LIFE live caveat:** Under headless Chrome in this session D'LIFE's Nitro-cached page loads break Bootstrap/jQuery (`jQuery`/`bootstrap` undefined; FAQ `aria-expanded` is stale-`true` on collapsed items; Apply Now click does not open the modal). Interactive D'LIFE values were therefore taken from its shipped CSS plus a forced `.show` modal state; Gracewood interactions were tested directly.

---

## 0. Executive summary

| Page | Status | Biggest remaining gaps |
|---|---|---|
| `/blog` | **Desktop shell ✅; sidebar/offer + mobile hero ❌** | 875/429 shell, left-card padding 36/25/60/18, tile row (270×192, 16/18/500, date 13 `#c579c6`, read 12) and row cards (thumb 115, 17/22/500, Read More 86×28) match. Remaining: row block sits 14px too low + cards 4px tall (date line-height); sidebar search box 8px short gap; sticky top 101 vs 85; Popular thumbs fixed 160px (all cards 160 vs 160/118/160); Offer card overlay/CTA/price/shadow differ; mobile hero caption sits 266px too low and is 44px narrower; mobile index title left vs centered. |
| `/blog/[slug]` | **Desktop near-parity; mobile shell ❌** | Desktop 875/429, card padding 40/29/95/36, 27/38.4/400 title, 18px purple date, 810px hero image, 16/26 justified body mb 40, 22px 400 h2 match. Remaining: card starts at y=151 vs D'LIFE 191 (−40px top); sticky sidebar 101 vs 85. **Mobile:** white full-bleed 390px card at y=84 vs D'LIFE `#f8f8f8` page + 20px gutters + 350px card at y=132. Minor date/h1/h2 line-height + heading alignment; zero in-body images in seeded content. |
| `/blog/category/[slug]`, `/blog/page/[page]` | **Shell ✅; 1-post archive width ❌** | Shell, centered `Category: <span>Name</span>` 22/25 400 mb 35, row grid 410px ×2 at ≥1200, padding all match. **Bug:** 1-post categories (`kitchen-ideas`, `room-ideas`, `cost-guides`) stretch the lone row card to **832px** (D'LIFE grid item stays **410px**, 50%). `/blog/page/2` is 404 (only 5 posts, 9/page → totalPages 1 — expected). No `/blog/category/[slug]/page/N` links exist anymore; sitemap consistent. |
| `/faq` | **Near pixel parity ✅** | Banner 503/679, 1235px column, 34/38/700 "FAQ’s", square `#d6d6d6` items, 12px gap, 19/22/400 headers, `#f5f4f5` collapsed → transparent open, purple 19/500 number pr 22, 25×25 thin 45px `+/−` at right 45, answer 16/26 justified pad 10/25/20, 304×45 purple CTA at x=568, hidden ≤576, exclusive one-open accordion all match. Remaining: mobile heading left vs D'LIFE centered (≤992), accordion bottom margin 40 vs 30 on mobile, mobile hero caption offset, 10 vs 14 FAQs. |
| `/careers` | **Close ✅; card details ❌** | Textless banner 600 desktop / 163 mobile, 34/38/400 "Current Job Vacancies" (22/28/700 mobile), 2-col 652×~208 cards radius 5 pad 40/36/46/42 shadow `0 2px 6px rgba(0,0,0,.16)`, 115×38 purple Apply Now, 450px modal (radius 10, rgba(54,54,54,.8) backdrop, CONTACT TO DISCUSS, 50px #707070 fields radius 5, PDF upload, full-width purple 45px submit, contact footer) all match. Remaining: **bullets are shown** (D'LIFE `ul` is `list-style:none; padding:0` — no bullets/indent); h4 line-height 28.8/30.4 vs D'LIFE 20.5/28.8; Apply Now not centered in 130px column (desktop x 546 vs 553, mobile x 50 vs 62); row layout switches at 992 instead of 1200; Jobs collection lacks qualification/specialization fields; modal mobile inset 16 vs 8px and +consent line (630 vs 560/577 tall). |
| `/careers/[slug]` | **Extra page, coherent; bugs** | Not in D'LIFE (keep for SEO). 838/450 grid, 450px sticky form top 117, single-column 50px fields, validation/upload/consent/success verified. Bugs: `Apply Now` anchor lands 222px below top (`scroll-mt-28` + global `scroll-padding-top:110px` double offset); hero meta low contrast over light photos; JobPosting JSON-LD uses placeholder description + GitHub `sameAs`; listing cards never link to detail pages (orphaned except sitemap). |
| Apply modal | **Functional + close** | Focus moves to first input, Tab trap cycles, Escape closes, focus restores to trigger, backdrop click wired, native required validation, 5 MB / PDF validation, success state + Close verified (network stubbed). Remaining: mobile width 358 (16px inset) vs D'LIFE 374 (8px inset); height 625 vs D'LIFE 577 (consent note + footer leading); static `+91` prefix vs D'LIFE intl-tel flag/country selector; native `<select>` vs Select2; focus drops to body on success state. |

**Content baselines:** Gracewood 5 posts, 4 categories (1 post each except `process-quality` 2), 10 FAQs, 2 jobs, 3 packages (sidebar shows **Craft**). D'LIFE ~340 posts, 18 categories, 14 FAQs, 40 jobs (plus `/jobs/` duplicate = 200), sidebar shows **Essential**. Load More thresholds (20/+4 desktop, 6/+2 mobile) are never reached with 5 posts; button correctly hidden.

---

## 1. Blog index `/blog` — remaining discrepancies (measured 1440 / 390)

### 1.1 Matches (no action)
- Shell: `#f8f8f8` section `padding: 50px 0 80px`; container 1440/pad 60; grid `875px / 429px` gap 16 at x=60/951; white left card `875×571` pad `36px 25px 60px 18px`; centered title 22/25/400.
- Pinned tiles: 3-up, 270×192, gap 11, y=634; caption pad 14/18; title 16/18/500 white clamp 2; date 13/20/500 `#c579c6`; "Read more" 12/20/500 white → `#c579c6` hover; image zoom `scale 1.06` (Tailwind `scale` property) 600ms; bottom 50% dark gradient.
- Row cards: thumb 115px, title 17/22/500 `#000` mb 8, date 14 `#4c4c4c` mb 14, excerpt 14/20 justified clamp 3 mb 12, Read More 86×28 `#814882` 12px + sweep `#996c9a`; image zoom 1.08.
- Sidebar order + box shells: Search (padding 30/26/44/28, h 162, input 53px, icon 21px at right 56px) → Categories (32/34/44/27; rows pad 13/15, 16px, `#e2e2e2` dividers) → Most Popular Post (32/25/44/24; heading mb 19; image 140; title 15/21/400; date 14 mb 20) → Recent Posts (34/40/44/30; 14/26 black; 7px purple dots; 8px gaps) → Offer Package. Typography 22/20/500 `#191919` on all headings.
- Sidebar search submit → `/search?q=…` works (200, relevant results). Category links work and active category is purple 500.
- Mobile: white section `48px 0`; 20px gutters; card image 210px; caption pt 16; title 18/22/500 mb 8; date 14 mb 18; excerpt 14/20 justified; Read More 86×28; Load More styled as plain 15px purple mt 28 when needed.

### 1.2 Remaining gaps
| # | Item | D'LIFE | Gracewood | Files |
|---|---|---|---|---|
| B1 | Gap after first tile row | rows start **y=848** (22px below tile bottom 826) | rows start **y=862** (36px) | `src/components/blog/BlogList.tsx` |
| B2 | Row card height / date line-height | **410×182**, date 14px/normal (16px) | **410×186**, date 14px/20px (`leading-5`) | `src/components/blog/BlogRow.tsx` |
| B3 | Search box bottom margin | 24px (Categories starts y=739) | 16px `mb-4` (Categories y=731) | `src/components/blog/BlogSidebar.tsx` |
| B4 | Search input padding-left | 25px | 20px (`px-5`, right 56px) | `BlogSidebar.tsx` |
| B5 | Sidebar sticky offset | `top: 85px` | `top: 101px` (`lg:top-[101px]`) | `blog/page.tsx`, `blog/[slug]/page.tsx`, `blog/category/[slug]/page.tsx`, `blog/page/[page]/page.tsx` |
| B6 | Popular card thumb height | image stretches to card height (cards **160 / 118 / 160**, box 597) | all thumbs fixed `h-[160px]` (3×160, box **639**, +42px) | `BlogSidebar.tsx` |
| B7 | Categories list | 18 category links, starts directly with first category | 4 categories + extra "All articles" active row | `BlogSidebar.tsx` (acceptable adaptation; optional remove "All articles" on index) |
| B8 | **Offer Package card** | box 429×486; image 393×220; overlay **220×85 centered** bottom, bg `rgba(255,255,255,.65)`, pad `18px 13px 10px`, uppercase; eyebrow **18px/400**, title **24px/900**; price area in CBox `padding: 25px 15px 35px` + `box-shadow: 0 3px 25px rgba(0,0,0,.1)`; label 12px uppercase mr 15; old price **20px** `#4c4c4c` with **red 2px diagonal strike (`rotate(10deg)`)**, new 22px/600 purple; caption **13px uppercase `#000`**; CTA **208×45 centered** | box 429×441; overlay full-width **393×71** bg white/75 pad 10/16, eyebrow 13px light, title 24px/500; no CBox padding/shadow; old price 16px `line-through` grey; caption 13px normal-case `#4c4c4c`; CTA **393×45 full-width** | `BlogSidebar.tsx` |
| B9 | Mobile hero caption | title y=277 h=96 (ends y=373, = 55% of 679), width 350 | title y=574 h=65 (ends 639, bottom-anchored), width 306 | `src/components/layout/PageHero.tsx` |
| B10 | Mobile index title | centered, 22/22/500, mb 30 | `text-left` | `BlogList.tsx` (mobile `TitleTag`) |

Additional layout notes: D'LIFE index shows 2 tile rows + 2×2 rows; Gracewood with 5 posts shows 1 tile row + 1 row (content count, not a bug). Row hover zoom and button sweep verified working (`scale: 1.06/1.08`, `::before scaleX(1)`). Tile gradient is `from-black/85 via-black/40` vs D'LIFE `linear-gradient(transparent,#000)` .8 — visually equivalent.

---

## 2. Blog post `/blog/[slug]`

### 2.1 Matches
- Desktop shell: `#f8f8f8`, container pad 60, grid `875px / 429px`, left card pad `40px 29px 95px 36px`, white 875 wide; no hero/banner (starts under header).
- Title **27px/38.4/400 `#232323` mb 14**; date **18px `#814882`**; hero image **810×540** (3:2, radius 0, mb 22); matches D'LIFE's first 810×540 image position (y 338 vs 339).
- Body: **16/26 `#4c4c4c` justified, mb 40**; h2 **22/33.6/400 black, pad 10px 0 20px**; links `#814882`; images CSS full-width mb 22 radius 0; mobile body **15/25 mb 30**; h2 mobile 18px/500; sidebar identical 5 boxes; exclusive.
- Mobile: sidebar hidden, card pad `25px 12px 15px`.
- Value-adds all present and styled in-card: Quick answer (brass left border, sand/70), Key takeaways (white bordered list), FAQ (D'LIFE `.dl` accordion, 3 linked FAQs), Share row (WhatsApp + outlined All articles), Related articles (2-up overlay tiles 395×192). D'LIFE has none of these (keep as intentional).

### 2.2 Remaining gaps / bugs
| # | Item | D'LIFE | Gracewood | Files |
|---|---|---|---|---|
| P1 | **Mobile shell** | page `#f8f8f8`; container pad 20; white card **350px at x=20, y=132**; section top pad 48; body 326px wide | white page; card **full-bleed 390 at x=0, y=84**; section pt 0 (card nearest y=84); body 366 wide | `src/app/(frontend)/blog/[slug]/page.tsx` (`article` / container / grid classes) |
| P2 | Desktop card top offset | y=**191** (`margin-top:141px` + section pad 50) | y=**151** (`main` pt 101 + section pt 50) | same (`lg:pt-[50px]` → `lg:pt-[90px]`) |
| P3 | Sidebar sticky top | 85px | 101px | same (`lg:top-[101px]`) |
| P4 | Mobile title / date metrics | h1 22/500/**33.6** mb **10**; date 18/normal (h 21) | h1 22/500/**31.9** mb **14**; date 18/**28px** line-height; author/read meta row adds a second 24px line | `blog/[slug]/page.tsx` |
| P5 | Body h2 details | text-align start; mobile 18/24 | text-align inherits justify; mobile 18/1.5 (27px) | `src/components/blog/post-body.module.css` |
| P6 | In-body images | Every post interleaves 3–5 full-width 810×540 images inside paragraphs (`<p><img></p>`) | All 5 seeded posts contain **0 upload blocks**; only `heroImage` is rendered (as a dedicated 810×540 block above the body) | seed content / `src/scripts/seed.ts`, `post-body.module.css` already supports it |
| P7 | Breadcrumb inside card, author/read meta | none | "Blog / Category" 12px at top of card, avatar + "Gracewood Design Team · N min read · Updated" 12px | intentional value-add; keep but it shifts title 8px up (y 223 vs 231); no bug |

---

## 3. Category archive & pagination

| Item | D'LIFE | Gracewood | Verdict |
|---|---|---|---|
| Banner | 503 desktop / 679 mobile with generic caption | 503/679 with `The Gracewood journal: <em>Category</em>` | Copy divergence only (intentional); mobile hero caption y offset (B9) applies |
| Shell | `#f8f8f8`, 875/429, left pad 36/25/60/18, sticky 85 | identical geometry, sticky 101 | ✅ except B5 |
| Title | `Category: <span>Name</span>` 22/25/400 centered, mb 35 desktop / 22/22/500 mb 30 mobile | identical | ✅ |
| List | horizontal rows only, 2-col ≥1200 (410px), gap 12/32, mobile 350 wide image 210 | identical for 2-post `process-quality` (410×186 at x=78/500, y=649) | ✅ (row date/height B2 applies) |
| **1-post category** | item stays **410px** (50% width at ≥1200) | stretches to **832px** full inner width | ❌ **Bug** — `src/components/blog/LoadMorePosts.tsx` `resolvedGrid = posts.length === 1 ? 'grid grid-cols-1 gap-y-8' : gridClassName` |
| Load More | 20/+4 desktop, 6/+2 mobile | same logic; hidden for ≤5 posts | ✅ (not reachable live with 5 posts) |
| `/blog/page/2` | D'LIFE has no numeric pagination | **404** (5 posts, 9/page → totalPages 1); `/blog/page/1` 404; `/blog/page/N` route works for N≥2 only when totalPages≥N; sitemap adds `/blog/page/N` only for i≤totalPages | Expected. Only note: category `/page/N` route does not exist and is no longer linked anywhere (future-safe) |
| Missing categories/posts | full routes 404 (`/blog/category/nope`, `/blog/nope`) | 404 | ✅ |

---

## 4. FAQ `/faq`

### 4.1 Matches (verified live, 1440 & 390)
- Banner: 1440×503 / 390×679, no breadcrumb/eyebrow/desc, 2-line 52/56 title (500 underlined + 300 light, text-shadow) — copy differs (brand).
- Section: white, padding `75px 0 60px` desktop / `46px 0 50px` mobile; 1235px column x=103 (desktop) / 350 x=20 (mobile).
- Heading: "FAQ’s" **34/38/700** y=578 desktop; **22/28/700** y=725 mobile; mb 30 / 12.
- Items: 10 items, 12px gaps, `1px #d6d6d6` radius 0, white; summary pad `19px 70px 19px 25px` (mobile `15px 40px 15px 10px`), **19/22/400 black** (16/22 mobile), closed `#f5f4f5` → open transparent; number purple 500 pr 22 (6 mobile); indicator 25×25 (15 mobile) 45px (30) weight 100 `+`/`−`; answer `padding:10px 25px 20px` (0 25 20 mobile), **16/26 justified `#4c4c4c`** (14/20 mobile); first item open, exclusive `<details name="faq">` (click item 3 closes item 1; Enter toggles; cursor pointer).
- CTA: 304×45, purple, radius 8, 13/500, centered at x=568; `display:none` at 390; links to `/contact#enquiry` (anchor exists).

### 4.2 Remaining gaps
| # | Item | D'LIFE | Gracewood | Files |
|---|---|---|---|---|
| F1 | Mobile heading alignment | `text-align: center` at ≤992 (computed center at 390) | left (`text-align: start`) | `src/app/(frontend)/faq/page.tsx` |
| F2 | Accordion bottom margin | 30px base → 35 ≥576 → 40 ≥992 → 45 ≥1441 | constant 40px (`mb-10`) | `faq/page.tsx` |
| F3 | Mobile hero caption | title y=309, width 337 (ends 373) | title y=574, width 306 (ends 639) | `PageHero.tsx` (B9) |
| F4 | Copy/count | "Frequently Asked Questions / We are always glad to answer", 14 FAQs | "Questions, answered / honestly.", 10 FAQs | content / brand divergence |

Note: D'LIFE's live HTML ships `aria-expanded="true"` on collapsed buttons (so live items 2+ render transparent with `−` while bodies are hidden). This is a D'LIFE caching bug; Gracewood's closed state (grey + `+`) follows D'LIFE's intended stylesheet and is correct.

---

## 5. Careers `/careers`

### 5.1 Matches
- Banner: textless 1440×600 / 390×163 (`variant="plain"`), transparent header overlay — exact height parity.
- Section: white, padding `68px 0 95px` desktop / `48px 0 50px` mobile; heading "Current Job Vacancies" **34/38/400** y=668 (22/28/700, y=211 mobile); mb 38 (mobile 15 at 390) — visual parity.
- Grid: `-m-2` + `p-2`, 2-col 668px cells ≥768, cards **652px** x=60/728, radius 5, pad `40px 36px 46px 42px`, shadow `0 2px 6px rgba(0,0,0,.16)`; content widths Lft `444px` + Rit `130px`; h4 19/500 black mb 22; li 16/26 `#4c4c4c` mb 19; Apply Now 115×38 17/400 purple radius 8.
- Modal: 450px (1200–1550), 600px ≥1551, radius 10, white, shadow none; overlay `rgba(54,54,54,.8)`; header `mx 40`, pad `24 0 18`, border-b `#ccc`; title "CONTACT TO DISCUSS" 20/30/500; close 20×20; body pad `25 40 40`; single-column 50px inputs border `#707070` radius 5 font 15 placeholder-only; select 50px with chevron; file `accept=".pdf"`; submit 370×45 purple radius 8 mt 12; footer 15px line 1 black, purple "Email :/Tel :" + bold black links; 390: pad 25, title 19px, stacked footer.

### 5.2 Remaining gaps / bugs
| # | Item | D'LIFE | Gracewood | Files |
|---|---|---|---|---|
| C1 | **Bullets in cards** | `ul`/`li` `list-style:none; padding:0` — plain lines aligned with title (x=102); no markers | `list-disc pl-5` → disc markers at x≈111, text indented to x=122 (mobile 70); visible in screenshots | `src/components/careers/CareersList.tsx` |
| C2 | Card title line-height | 19px/**28.8px** desktop; 18px/**20.5px** mobile (D'LIFE global h4 scale 20.5/24/28.8) | `leading-[1.6]` → **30.4px** desktop / **28.8px** mobile | `CareersList.tsx` |
| C3 | Apply Now alignment | button centered in 130px `.RitSec` (desktop x=553; mobile x=62) | left-aligned (desktop x=546; mobile x=50) | `CareersList.tsx` (add `mx-auto` / `justify-center`) |
| C4 | Row breakpoint | text+button side-by-side ≥1200; stacked ≤1200 (Lft 100%, pb 22, button below) | switches at **992px** (`min-[992px]:w-[calc(100%-130px)]`) | `CareersList.tsx` |
| C5 | Job data schema | Qualification / Experience / Specialization lines from job data | `Jobs` collection has no `qualification`/`specialization` fields; `jobQualification()` guesses from requirements text or department fallback (CNC shows invented "ITI / Diploma or equivalent hands-on factory experience"); specialization never shown | `src/collections/Jobs.ts`, `src/components/careers/jobDisplay.ts`, seed/migration |
| C6 | Modal mobile inset | 8px margins → dialog **374px** | `p-4` 16px → dialog **358px** | `src/components/forms/JobApplyModal.tsx` |
| C7 | Modal height / footer rhythm | 450×~577 (live/prior; 519 forced without Select2); compact footer 15px/normal | 450×**625**; 390: 358×630 vs 374×560; consent note adds ~48px; footer `leading-relaxed` (24px lines vs 18px) | `JobApplyModal.tsx` (keep consent copy; tighten leading if desired) |
| C8 | Phone / dropdown | intl-tel flag + country selector (+91 default, dropdown); Select2 searchable job list | static `+91` prefix with divider, no flag/selector; native `<select>` (correctly prefilled with clicked role) | `JobApplyModal.tsx` (acceptable simplification; document or add flag) |
| C9 | Modal success focus | n/a | On success the submit button unmounts and focus falls to `<body>`; move focus to success heading/Close | `JobApplyModal.tsx` |
| C10 | Modal upload row | desktop 35px / mobile label 14px stacked 43px | desktop ~42px min-height; label 13px | `JobApplyModal.tsx` (minor) |

**Verified interactions (Gracewood):** Apply Now opens modal; focus → `Your Name`; Tab order cycles Name → Phone → Email → Job select → Upload → Submit → Email link → Tel link → Close → Name; Escape closes and returns focus to the triggering Apply Now button; empty submit focuses Name and reports invalid Name/Phone/Email/Resume; PDF upload + consent + stubbed `POST /api/applications` → success card "Application received … within 7 working days" + Close. Backdrop mousedown closes (source verified). D'LIFE live click was non-functional under automation so its modal focus/validation could not be observed.

---

## 6. Career detail `/careers/interior-design-consultant` (Gracewood-only page) + ApplyForm

**Layout verified:** PageHero 503/679 with breadcrumbs, eyebrow `DESIGN & SALES · NAGERCOIL`, title 52/56, meta row; section 68/95; grid `838px / 450px` gap 32; white card radius 10 shadow pad 40; sticky apply col top 117; form card 450, radius 10, pad 32, title "APPLY FOR THIS ROLE" 20/30/500, labels 13px, single-column 50px fields radius 5 border `#707070`, purple 45px full-width submit; mobile: 350px stacked cards, pad 24. Validation (native required name/phone/resume), consent error text, file upload, and success state all pass.

**Bugs / gaps:**
1. **Anchor double offset (P2):** `#apply` has `scroll-mt-28` (112px) while `globals.css` sets `html { scroll-padding-top: 110px }`. Clicking "Apply Now" on 390 lands form at **y=222** (112+110) below the top instead of ~110; desktop similarly leaves a ~105px gap below the 117px sticky offset. Keep one offset only. Files: `src/app/(frontend)/careers/[slug]/page.tsx`, `src/app/(frontend)/globals.css`.
2. **Hero meta contrast (P2):** `text-canvas/75` meta row ("Full Time · Nagercoil · Experience · ₹25,000 – ₹45,000…") over light hero photos is low contrast; strengthen gradient/text-shadow or use solid chips. Same PageHero overlay is weaker than D'LIFE banners on bright images.
3. **JobPosting JSON-LD (P2 SEO bug):** `description` is the literal `'See job page for full description'` instead of real job text; `sameAs` is hardcoded `https://github.com/BenitoJD/gracewood-industry`; no `baseSalary`/`validThrough` even though `salaryRange`/`isActive` exist. File: `careers/[slug]/page.tsx`.
4. **Orphan detail pages (P2):** cards in `CareersList` have no link to `/careers/[slug]`; detail pages are only reachable via sitemap. Link card titles to detail (keep Apply Now modal on the listing) or drop detail pages.
5. **`/jobs` (P2 optional):** D'LIFE `/jobs/` returns 200 duplicate of `/careers/`; Gracewood `/jobs` is 404 — add redirect if desired (`next.config.ts`).
6. PageHero mobile caption/width issue applies (B9); hero meta wraps to 5 lines at 390 (fits, but caption block ends near card at y=687 vs banner 679 — check overlap after B9 fix).

---

## 7. Shared PageHero banner bug (affects all key pages)

**Files:** `src/components/layout/PageHero.tsx`

| Property | D'LIFE `#InnerBanner .caption` | Gracewood `PageHero` |
|---|---|---|
| Mobile vertical anchor | full-height flex-end wrapper with `transform: translateY(-45%)` (<468) → title bottom at **55% of banner height**: 390×679 banner ends at y=**373** (blog title y=277, FAQ y=309) | `justify-end pb-10` (40px): title ends at y=**639** (y=574) → **266px too low** |
| 468–575 | `translateY(-5%)` | pb 40px |
| 576–767 | `translateY(-25px)` | pb 40px |
| 768–991 | `translateY(-40px)` | md:pb-[70px] (70px) |
| 992–1440 | `translateY(-70px)` | pb 70px ✅ |
| ≥1441 | `translateY(-125px)` | pb 70px (**55px too low**) |
| Mobile horizontal width | container 20px gutters → title box width **350px** (x=20) | extra `max-md:pr-[64px]` → width **306px** |
| Title size 390 | 26/32/500 (strong 500 underline 2px, span 300) | 26/32/500 same ✅ |

**Fix direction:** remove `max-md:pr-[64px]`; apply D'LIFE's caption transform on a full-height flex-end wrapper (or equivalent bottom offsets per breakpoint), set `filter: drop-shadow`/existing text-shadow, and add the ≥1441 offset.

---

## 8. Prioritized fix list

### P0 — High-visibility structural parity
1. **PageHero mobile/tablet/1441 caption position + width** — `src/components/layout/PageHero.tsx`. Title currently ends at bottom (y=639) instead of 55% of banner (y=373) at 390, and is constrained to 306px vs 350px. Affects `/blog`, `/blog/category/*`, `/faq`, `/careers/[slug]`.
2. **Post page shell offsets** — `src/app/(frontend)/blog/[slug]/page.tsx`:
   - Mobile: `bg-[#f8f8f8]`, container `px-5`, article `pt-12` → white card 350px at x=20, y=132 (currently 390px full-bleed at y=84, white page).
   - Desktop: `lg:pt-[90px]` → card y=191 (currently 151, 40px higher than D'LIFE).

### P1 — Component-level fidelity
3. **Blog index row rhythm** — `src/components/blog/BlogList.tsx` (reduce gap after tiles from 36 to 22, e.g. tiles `pb-[2px]` + rows `pt-5`), `src/components/blog/BlogRow.tsx` (date `leading-normal` → card 182px), mobile index title `text-center` in `BlogList.tsx`.
4. **Sidebar polish** — `src/components/blog/BlogSidebar.tsx` + all four page files: search `mb-6` (24px); input `pl-[25px]`; popular thumb remove fixed `h-[160px]` (stretch to content); sticky `lg:top-[85px]` if strict parity.
5. **Offer Package card** — `BlogSidebar.tsx`: overlay 220×85 centered, `bg-white/65`, pad `18px 13px 10px`, uppercase, eyebrow 18/400, title 24/900; CBox `padding: 25px 15px 35px` + `shadow-[0_3px_25px_rgba(0,0,0,0.1)]`; label 12/uppercase; old price 20px with 2px red rotated diagonal strike; caption 13px uppercase `#000`; CTA `mx-auto h-[45px] w-fit px-5` (≈208px).
6. **1-post category row width** — `src/components/blog/LoadMorePosts.tsx`: delete the `posts.length === 1` full-width override so the item remains a 410px half-column at ≥1200.
7. **FAQ mobile heading center** — `src/app/(frontend)/faq/page.tsx`: add `text-center min-[993px]:text-left`; accordion margin responsive `mb-[30px] min-[576px]:mb-[35px] min-[992px]:mb-10`.
8. **Careers cards** — `src/components/careers/CareersList.tsx`: remove `list-disc pl-5` (D'LIFE has no bullets/no indent); h4 `leading-[20.5px] min-[468px]:leading-[24px] min-[1200px]:leading-[28.8px]`; center Apply Now (`mx-auto`); move LftSec side-by-side styles from `min-[992px]` to `min-[1200px]`; `src/collections/Jobs.ts` add `qualification`/`specialization` fields + seed/migration, update `jobDisplay.ts` to prefer them.
9. **Apply modal polish** — `src/components/forms/JobApplyModal.tsx`: mobile overlay inset `p-2` (374px wide); footer `leading-normal`; move focus to success heading/Close on success; optionally flag/country prefix.

### P2 — Polish, content, SEO
10. **Post typography/details** — `blog/[slug]/page.tsx` h1 mobile `leading-[33.6px] mb-2.5`, date `leading-normal`; `post-body.module.css` h2 `text-align:left`, mobile line-height 24px; seed inline upload images into posts so body images render (810×540, mb 22, full width).
11. **Career detail** — `careers/[slug]/page.tsx`: fix anchor double offset (remove `scroll-mt-28` or global scroll-padding), strengthen hero meta contrast, real JobPosting description + proper `sameAs` + salary; link listing cards to detail pages; optional `/jobs` redirect.
12. **Content parity** — 5 posts/4 categories/10 FAQs/2 jobs vs 340/18/14/40; no `Load More` visible at current volume (logic reviewed and matches 20/+4, 6/+2); "All articles" extra category row; banner imagery comes from gallery pool instead of dedicated per-page banners. D'LIFE `/blog/page/2` equivalent is absent because totalPages=1.

### Verified clean / do not change
- Blog index/post/category 875/429 grid, padding, background, tile/row/typography/CTA styles, hover zoom+sweep, search route.
- FAQ desktop and mobile accordion geometry/typography/indicator/CTA/exclusive behavior.
- Careers hero heights, heading, 2-col 652 shadow card geometry, Apply modal 450px styling, focus trap/Escape/focus restore, required/file validation, success state.
- Intentional additions to keep: Quick answer/Key takeaways/post FAQ/share/related, post breadcrumb + author meta, FAQ CTA link to contact, modal consent note, job detail pages + inline ApplyForm.
