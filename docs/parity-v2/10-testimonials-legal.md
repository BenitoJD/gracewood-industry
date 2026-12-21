# 10 · Testimonials, Referrals, Legal, Sitemap & Thank-you - Deep Parity Audit v2

**Date:** 19 Dec 2026 · **Mode:** Analysis only (no application source modified; only this report written)
**Reference:** D'LIFE Interiors (`https://dlifeinteriors.com`) → Gracewood (`http://localhost:3000`)

| Section | D'LIFE reference | Gracewood |
|---|---|---|
| Testimonials listing | `/testimonials/` | `/testimonials` |
| Testimonial detail | `/testimonials/client/honey-rose/` | `/testimonials/priya-karthik` |
| Referrals | `/platinum-membership/` | `/referrals` |
| Privacy / Terms | `/privacy-policy/` | `/privacy-policy`, `/terms` |
| Sitemap | `/sitemap/` | `/sitemap` |
| Thank-you | `/thank-you/` | `/thank-you` |

**Method.** Live Chromium/Playwright at **1440×900** and **390×844**: full-page and above-fold screenshots, DOM + computed-style probes, click/hover/keyboard interaction tests, and an internal-link crawl. D'LIFE's AOS animations and late jQuery-driven sections hide content/raise page-height artefacts in headless loads; D'LIFE pages were clicked and scrolled to trigger AOS/Splide/Nitro before measurement. Screenshots are in `/tmp/audit2/` (manifest in Appendix B); measurement dumps are `/tmp/audit2/*.out` and `*.json`. Gracewood dev-server screenshots include the Next.js dev "N" indicator, which is not an app element. All D'LIFE-related issues noted below (AOS-hidden content, late jQuery, uninitialised FAQ answers, dead `#referral-cta` loops) are reference-site fragility and must **not** be copied.

---

## 0. Executive summary

Most of the v1 template rebuild is now present and visually close at 1440: the D'LIFE-style inner banner (desktop), hairline "Customer Testimonials" heading, 2-column horizontal review cards, video showcase shell, grey detail template, Platinum-style referral landing, image-only legal banner, flat dotted sitemap, and grey thank-you card all exist. Remaining gaps are mainly **structural/standalone chrome on `/referrals`**, **responsive banner geometry**, **incomplete data-driven showcase features on `/testimonials`** (1 video → no thumbnail strip; 6 reviews → no desktop Load More), and a set of **exact card/detail/footer/link/typography mismatches** listed below.

| Page | 1440 height D'LIFE / GW | 390 height D'LIFE / GW | Remaining distance |
|---|---|---|---|
| `/testimonials` | 4120* / 3341 | 4015* / 3782 | 80px extra listing top gap at ≥768; 1 video ⇒ no 3-thumb strip; 6 reviews ⇒ no desktop Load More; card micro-diffs |
| Detail | 1598 / 2529 | 1614 / 3329 | +931/+1715px from two extra bands; 40px desktop top gap missing; card 285→240; mobile name-row border bug |
| `/referrals` | 4092 / 4730 | 4225 / 4782 | Site header/nav/rail/bottom-nav + 883px site footer instead of logo-only hero + 127px compact footer; mobile "Why refer" order reversed |
| Privacy / Terms | 2640 / 2483 (privacy) | - / 2776 | Mobile banner 540 vs 679; no inline links (0 anchors vs D'LIFE 3); generic photo banner |
| `/sitemap` | 2362 / 2690 | 4153 / 4580 | 67 links vs 39 (25 `→` subtypes); column geometry off by 13–27px; mobile banner 540 vs 679 |
| `/thank-you` | 1840 / 1850 | 2421 / 1644 | Card 40px higher at desktop; extra link row; phone link not underlined; second availability line wraps to 2 lines on mobile |

\* D'LIFE page height after jQuery initialises the listings (8 cards / 4 cards). D'LIFE's 390 `/thank-you` height includes its long mobile footer; our footer is shorter.

---

## 1. Cross-cutting: inner banner & title system (`PageHero`)

**File:** `src/components/layout/PageHero.tsx`

### What matches
- Desktop 1440 height **503px**, container x=60 → 1320px, title box y=319–433 / h=114 vs D'LIFE y=321–433 / h=112.
- Title scale is exact at every breakpoint: **52/56 w500** ≥1200, **46/52** ≥992, **29/36** ≥768, **26/32** <768, **60/75** ≥1441; text-shadow `0 1px 3px rgba(0,0,0,.5)`; white; first line underlined (`border-b-2` + 2px pad), second line `em` block w300. D'LIFE uses `.title strong` / `<br>` / `<span>`; ours uses `span` + `em` - visually equivalent.
- `imageOnly` variant on Privacy/Terms correctly omits caption; `showBreadcrumbs/showEyebrow/showDescription` allow pure caption banners on `/testimonials` and `/sitemap`.
- Sitemap banner uses `titleTag="div"` and keeps the only `<h1>` for the content "Sitemap" heading (matches D'LIFE's heading hierarchy). On `/testimonials` ours makes the banner title the `h1`; D'LIFE's only `h1` is the video heading (minor semantic swap, no visual impact).

### Remaining discrepancies

| # | Finding | D'LIFE measured | Gracewood measured | Fix |
|---|---|---|---|---|
| B1 | **Banner height is not aspect-ratio driven** at 390 and intermediate widths | 390: **679**; 468: **163** (switches to 1920×670 desktop image); 768: **268**; 992: **346**; 1200: **419**; 1440: **503**; 1600: **558** | 390: **540**; 468: **620**; ≥768: **503** at every width (768, 992, 1200, 1600) | Replace `h-[540px] min-[468px]:h-[620px] md:h-[503px]` (line 72) with image-ratio sizing: `<picture>` mobile (428×745) below 468px, desktop (1920×670) ≥468px, `img { width:100%; height:auto; object-fit:cover }`. At minimum fix 390→679 and ≥1441→scaled height. |
| B2 | **390 caption is bottom-anchored, D'LIFE's sits higher** | Title `y=245–373` (banner 679; caption shifted `translateY(-45%)`, bottom-anchored inside shifted caption; 305px below title to banner bottom) | Title `y=435–500` (banner 540; 40px below title) | Implement D'LIFE caption transform per breakpoint (`-45%` <468, `-5%` ≥468, `-25px` ≥576, `-40px` ≥768, `-70px` ≥992, `-125px` ≥1441) or, with corrected 679px mobile banner, top-align caption block to reach `y≈245`. |
| B3 | **Art direction absent on legal banners** | `/privacy-policy/` swaps to a dedicated portrait graphic below 468px (`privacy-mobile-banner.jpg`), desktop `privacy-banner.jpg` | `CmsPage` passes one image; both `<img>` layers use `page-privacy-policy.jpg` / terms image with `object-cover` | Add optional `mobileImage` on CMS page/`CmsPage` and upload/seeding mobile crops; at minimum use a privacy/terms-appropriate graphic instead of generic people/colour-swatch photos. The desktop privacy photo crops heads out of frame at 503px. |
| B4 | **Image-only banner still has a scrim** | Privacy banner: no overlay/caption at all | `imageOnly` applies `bg-gradient-to-t from-black/30 via-transparent to-black/10` (line 106) | Remove or reduce the scrim for `imageOnly` (D'LIFE lets the artwork carry the contrast). P2. |

---

## 2. `/testimonials` - listing page

**Files:** `src/app/(frontend)/testimonials/page.tsx`, `src/components/testimonials/VideoTestimonials.tsx`, `TestimonialsListing.tsx`, `TestimonialCard.tsx`, `TestimonialAvatar.tsx`, `RatingStars.tsx`, `Testimonials.module.css`.

### 2.1 Video testimonial showcase

| Metric | D'LIFE (after init) | Gracewood | Gap |
|---|---|---|---|
| Section box | y=503, **h=975**, `padding:60px 0` | y=503, **h=771**, `padding:60px 0` | **−204px** because no thumbnail strip |
| Heading | "14000+ SATISFIED CUSTOMERS \| D'LIFE Interiors Reviews", 34/38 w400, bold span w700, centred, mb12 | "REAL HOMES, REAL VOICES \| Gracewood Customer Videos", 34/38 w400, bold span w700, centred | Copy is brand-adapted (acceptable) |
| Count line | 18px `#814882`, y=613, `"( As per November 2025)"` | 18px `#814882`, y=609, `"( 1 video · factory tours & delivered homes )"` | Awkward singular/plural copy; 25.2px line-height vs normal 21px (inset +3px) |
| Main carousel | 1320×480 at y=672, 3 YouTube slides, prev/next arrows/drag; **clean thumbnail only** | 1320×480 at y=672; 1 landscape **mp4**; play-button circle, dark bottom gradient, title + duration badge overlay | With 1 video there are no thumbs; overlay chrome not in D'LIFE |
| Thumbnail strip | 1334×200 at y=1160; 3 × 445×200; item padding 7px; active only `img scale(1.04)` | **Not rendered** (`thumbs.length > 1`); at 390 1 video → 0 thumbs | Need ≥3 landscape videos seeded; active thumb also adds purple border + purple tint (not D'LIFE) |
| View More Videos | 18px `#814882`, centred, y=1397, mt44; hover `#fcc524` | 18px `#814882`, y=1196, mt44; hover `#fcc524` verified | Position shifts up 201px without strip |

- **D'LIFE video click:** opens Fancybox overlay (`role=dialog`, toolbar/zoom/share/fullscreen, counter `1 / 3`, prev/next arrows) with YouTube nocookie iframe (`autoplay=1`).
- **Gracewood video click:** opens custom z-80 modal with native `<video controls autoplay playsinline src="/media/reel-inside-gracewood.mp4">`, title beneath, top-right Close; Escape closes and restores body scroll; close button verified; backdrop click handler exists. Works at 1440 and 390 after hydration. Modal is a reasonable adaptation for mp4, but D'LIFE's 3-item carousel/nav has no equivalent until 3 videos exist.
- **Seed gap:** only one non-portrait video exists (`getVideos()` filter `orientation === 'portrait'` skipped). Add 2+ landscape videos (or relax/expose videos from `/videos`) so the strip, active state and carousel parity appear. `src/scripts/seed.ts` / CMS `Videos` collection.
- **Mobile (390):** D'LIFE section y=679 h=478, carousel 350×175 y=821, thumbs 353×75 y=999, View More y=1095. Ours y=540 h=409, carousel 350×175 y=821, no thumbs, View More lower in the shorter banner flow. Once banner height is fixed and 3 videos exist, geometry should align:
  - D'LIFE thumb padding mobile: **1.5px** (ours `p-[7px]` at all sizes below 1441 → 3 thumbs at 390 would be 350/3 with 14px gaps instead of full-bleed 1.5px gutters). Add `p-[1.5px] min-[576px]:p-[7px] min-[1441px]:p-[10px]`.
  - D'LIFE thumb strip margins: `-1.5px` mobile / `-7px` desktop (`-mx-[7px] min-[1441px]:-mx-[10px]` in ours is close; add mobile `-mx-[1.5px]`).

### 2.2 Hairline "Customer Testimonials" heading + section spacing

| Metric | D'LIFE | Gracewood | Gap |
|---|---|---|---|
| Section box | y=1478, h=1617 (8 cards), `padding:0 0 80px` | y=1274, h=1184 (6 cards), computed **`padding:80px 0`** at 1440 | **+80px** blank between video section and heading |
| Heading box | y=1478, 387×38, 34/38, 300 + span 500, padding 0 18px, mb40, hairline full width | y=1354 (should be 1274), 387×38, 34/38, outer 300 + inner span 500, padding 0 18px, mb40, hairline x=12 w=1416 | Line-heading styles match; only the 80px section top padding is wrong |
| Mobile heading | 22/28 w500, padding 0 12px, mb16 | 22/28 (visual weight 500 via spans), padding 0 12px, mb16 | Match |

**Root cause of the 80px gap:** `Section` (`src/components/ui/Section.tsx`) hard-codes `py-12 md:py-20`, and `testimonials/page.tsx` (lines 101–107) passes `pt-0 pb-[30px] min-[576px]:pb-[55px] min-[992px]:pb-20 min-[1441px]:pb-[105px]`. Because `md:py-20` is a different variant from the unprefixed overrides, it remains and wins at ≥768px. At 390 the computed padding is correctly `0 0 30px`, so this bug is **desktop/tablet only**. Fix: render a plain `<section>` here, or use `md:pt-0 pb-[30px]! …` / make `Section` accept explicit padding. Acceptance: section starts at video end (y=1274 in current data; y=1478 when 3-video strip exists) with `pt=0`.

### 2.3 Review cards (listing)

| Anatomy | D'LIFE 1440 | Gracewood 1440 | Gap |
|---|---|---|---|
| Grid | flex wrap, item 50% (≥1200), item padding 8px (6px mobile), listing x=52 w=1336 | CSS grid 2-col ≥1200, p-2, listing x=52 w=1336 | Match |
| Card box | 652×317 first card (row heights vary 291–395 by quote), white, radius 0, shadow `0 2px 6px rgba(0,0,0,.16)`, padding **32 22 35** | 652×268 (row 2 cards 294), same shadow/padding | Anatomy matches; heights differ only from copy length |
| Avatar | 130×130 desktop, pad 6px, white, shadow `0 3px 20px rgba(0,0,0,.1)`, real client photo | 130×130, pad 6, same shadow, **monogram gradient** (no photos in data) | Upload client photos (or use neutral avatar imagery); monograms are the biggest visual tell on desktop |
| Quote badge | 32×32 desktop (26px mobile, 40px ≥1441), purple, positioned `right:20px; bottom:0` inside circle | **34×34** desktop (32px mobile), purple, `translate-x-[8%] translate-y-[6%]` hanging outside circle | Set sizes 26 / 32 (≥576) / 40 (≥1441) and position `right:20px; bottom:0`; 390 badge measured 32 vs D'LIFE 26 |
| Name row | h=49, name 20/24 w500 `#814882`, mb4, padding-right 20, row `padding-bottom:20px; margin-bottom:20px`, bottom border `#e2e2e2` | h=45, name 20/24 w500 `#814882`, mb0, pb20 mb20 border | Add `mb-1` (4px) to listing name so row is 49px |
| Quote | 16/26 `#505050`, justified, `padding-bottom:32px` | 16/26 `#505050`, justified, pb32 | Match |
| Footer | Source 16px `#afafaf` left (purple source name), `more...` 16px right, line-height normal (~19px), **single flex row at 390 too** | Source + meta + `more...` 16px at ≥768, **14px at 390**; line-height 25.6px; **flex-col centred at 390** → source row and `more...` stacked, 49px tall vs 19px | Make footer row `justify-between` at all widths, `text-[16px] leading-normal` at all widths; D'LIFE 390: source x=50, more x=290, both y=1605, h=19 |
| Extra meta | Source only | `Source : Google · 3BHK Apartment · Nagercoil` | Acceptable enrichment; keep on one line/truncate on mobile if it causes wrap |
| Load More | 85 reviews: 8 initial desktop / 4 mobile; +2 each click (`fadeIn`); visible desktop y=2994, 18px `#814882`, mt55, chevron 13×8; 390 y=2962, 15px, mt25 | **6 reviews**: no button at 1440 (all 6 shown); at 390 4 shown, `Load More` 15px at y=2877, mt25; click → 6 cards, button disappears; hover `#fcc524` verified | Seed ≥9–10 reviews so desktop shows 8 + Load More (+2 steps) and 390 starts at 4 with multiple +2 clicks; 1–2 extra existing reviews would demonstrate it |
| Extra note | None | 14px grey line + WhatsApp "Share your experience" link below grid | Brand-appropriate extra; minor |

**Tested interactions:** `View More Videos` hover → `#fcc524` (PASS); `Load More` hover → `#fcc524`, click adds 2 (PASS, 390); card `more...` base `#afafaf` hover → `#814882` (PASS); video button opens modal / Escape closes (PASS after hydration). Note: on 390, SSR renders all 6 cards (`useState(8)`) and the effect reduces to 4 after hydration, causing a brief 6→4 flash; consider a CSS/hydration-safe split if this becomes visible in production.

---

## 3. `/testimonials/priya-karthik` - detail page

**File:** `src/app/(frontend)/testimonials/[slug]/page.tsx`; card in `TestimonialCard.tsx` (`detail` variant).

### 3.1 Measured comparison

| Metric | D'LIFE 1440 / 390 | Gracewood 1440 / 390 | Gap |
|---|---|---|---|
| Wrapper top | **y=141** / 84 (D'LIFE has 40px gap below 101px header) | **y=101** / 84 | Missing 40px desktop gap (`lg:mt-10`) |
| Wrapper bg / header | `#f8f8f8`, white header, no banner | same | Match |
| Wrapper height | 573 / 609 | 528 / 589 | −45 / −20 |
| H1 | "CUSTOMER TESTIMONIALS", y=206 / 119; 34/38 300 + span 500; mobile 22/28 w500; mb **55** / **18** | y=166 / 119; 34/38 300 + span 500; mobile 22/28 w500; mb 55 / **16** | Mobile `mb-4` (16) should be 18px (`mb-[18px] min-[992px]:mb-[55px]`) |
| Card | 1320×**285** at y=299 / 350×**473** at y=165; pad **32 60 35 45** desktop, **25 30 35** mobile; shadow `0 2px 6px rgba(0,0,0,.16)` | 1320×**240** at y=259 / 350×**455** at y=163; same padding/shadow | Desktop card **45px shorter**; D'LIFE detail name line-height 33.6 (row 55h), extra info spacing; ours name 20/24 row 45h |
| Avatar | 152×152 desktop, 112 mobile; pad 6 desktop, **4 mobile**; real photo; badge **40 desktop / 26 mobile**, right:20 bottom:0 | 152×152 desktop, 112 mobile; pad 6 both; monogram; badge 40 desktop / **34 mobile** (also no badge positioning alignment) | Mobile avatar pad 6→4; badge base 34→26 and align to `right:20px; bottom:0`; add photos |
| Name row | Desktop h=55, bottom border `#e2e2e2` + pb20 + mb20; **mobile: no border, no padding, mb15, h=53** | Desktop h=45, border + pb20 + mb20; **mobile keeps border + pb20** → measured h=**69** (visible line under stars/name in mobile screenshot) | Apply border/pb only from `min-[992px]` in detail variant (`border-b border-[#e2e2e2] pb-[20px]` should move into the ≥992 branch) |
| Quote | 16/26 justify desktop `#505050`, pb32; 15/22 centred mobile pb25 | same | Match |
| Source | `Source : Google` (16px `#afafaf`, purple label) | `Source : Google · 3BHK Apartment · Nagercoil`; "View original review" only if `sourceUrl` (null on Priya) | Extra meta okay; no source link on either |
| Extra content | **None** - D'LIFE page has only heading + single card | **Two extra bands:** "The home behind this review" (485px desktop / 769 mobile) + "More Client Stories" (532px / 1116 mobile, includes 3 compact cards + "All customer testimonials") | Page 2529 vs 1598 desktop (+931), 3329 vs 1614 mobile (+1715). For strict "minimal grey" parity remove both bands; if internal linking is retained, this is an intentional deviation, not D'LIFE parity. "More stories" cards themselves use a different compact design (72px avatar, 18px name, `Read story →`) with no D'LIFE equivalent |

**Links tested:** `/projects/chettikulam-courtyard-home` (200), three `/testimonials/*` more-story links (200), `/testimonials` back link (200). The project/package secondary band currently renders only "View case study" (package relation is empty for this testimonial).

---

## 4. `/referrals` - referral / Platinum landing

**Files:** `src/app/(frontend)/referrals/page.tsx`, `src/components/referrals/ReferralLanding.tsx`, `ReferralFaq.tsx`, `referrals.module.css`, `content.ts`; chrome via `src/app/(frontend)/layout.tsx`.

### 4.1 Page shell, header and footer - biggest remaining parity gap

| Element | D'LIFE `/platinum-membership/` | Gracewood `/referrals` | Gap |
|---|---|---|---|
| Top chrome | **No site nav.** Hero is a `<header class="hero-section">`; brand logo-only link inside hero (desktop `x=235 y=113`, 277×64; mobile `x=40 y=85`, 141×33) | Full site `Header` overlays hero: 101px desktop / 84px mobile, logo left + utility bar (Nagercoil–Kanyakumari, Call Now) + nav/dropdowns + mobile bottom nav (84px) + fixed rail ("Free Estimate", phone, WhatsApp, mail) | Keep site-wide nav by choice, or give `/referrals` a standalone layout; as-is it is visibly not the D'LIFE landing. |
| Footer | Compact dark footer `#212121`, **127px desktop / 159px mobile** (`padding:35px 0 43px` / `34px 0 39px`): logo + copyright left, 7 social icons right | Full site footer `#ececec`, **883px desktop / 771px mobile** + dark bottom bar + socials | Replace with compact dark footer on this route (or a minimal route layout) → removes ~756px desktop / ~612px mobile |
| Total page height | 4092 / 4225 | 4730 / 4782 | +638 / +557 |

### 4.2 Hero (100vh / gradient display)

| Metric | D'LIFE 1440 / 390 | Gracewood 1440 / 390 | Gap |
|---|---|---|---|
| Height | **900 / 844** (100vh) | **900 / 844** | Match |
| Background | Dark `#151515` with 3D platinum-medal artwork right; no photo | Interior photo with dark gradient overlay | Brand adaptation; visual differs |
| H1 font | Cormorant Garamond 400, uppercase, 92/96.6 desktop, 49/51.45 mobile, gradient `linear-gradient(96deg,#fff 41.37%,#999 99.07%)` + background-clip:text | Same exact gradient/size/line-height; "REFER A FRIEND" vs "PLATINUM MEMBERSHIP" | Match (brand copy) |
| H1 position | x=235, **y=432**, 580×193 desktop; x=40, **y=597**, 310×103 mobile | x=235, **y=361**; x=40, **y=487** | **71px higher desktop / 110px higher mobile** because hero adds an eyebrow row, gold button and WhatsApp link |
| Lead | 27/40.5 w300 desktop, 14/21 mobile, y=641 / 707, 3 lines; bottom gap 137 / 74px | 27/40.5 w300, 14/21, y=570 / 605, max 580; **strong spans** (w600) not in D'LIFE; bottom gap filled by CTA row | Extra hero CTA row and bold spans; if keeping CTA, align remaining space deliberately or remove from hero |
| Hero extra | Logo top-left only | "- GRACEWOOD INDUSTRY" eyebrow at top + "MAKE A REFERRAL" pill + "or WhatsApp us →" | Remove eyebrow; CTA optional (D'LIFE has no hero button) |

### 4.3 Why refer

| Metric | D'LIFE 1440 / 390 | Gracewood 1440 / 390 | Gap |
|---|---|---|---|
| Section | y=900, h=**512**, `padding:87px 0 0` / h=**571**, `padding:54px 0 0` | y=900, h=**544**, `padding:87px 0 32px` / h=**604**, `padding:54px 0 40px` | Extra bottom padding 32/40px; D'LIFE lets image sit flush into next section |
| Mobile order | **Copy first** (`WHY REFER?` y=898, paragraphs), **image second** (y=1100–1415) | **Image first** (y=898–1212), heading y=1260 | Reverse mobile order (`order-2 min-[992px]:order-1` for image, copy `order-1 min-[992px]:order-2`) |
| H2 | 45/67.5 w600 uppercase desktop, mb15 left; mobile 34/**51** w600 centered mb10 | 45/67.5 desktop (matches); mobile 34/**39.1** (`leading-[1.15]`) | Mobile line-height must be 1.5 (51px); update `SECTION_H2` base leading |
| Visual | 419×425 3D platinum card on white/pedestal; no border radius/shadow | 419×425 desktop, 310×314 mobile; **arched** `rounded-t-[200px] rounded-b-[24px]`, warm gradient, floating "THANK-YOU REWARD" badge | Imagery/content divergence; replace arch+badge with D'LIFE-like flat artwork if strict parity desired |
| Copy | 22/28.6 `#525252` desktop; 14/18.2 mobile; two paragraphs | 22/28.6 w400 (ours `<strong>` spans for "Gracewood Referral Programme", D'LIFE has bold too); mobile 15/19.5 (font-size 15 vs 14) | Minor mobile type diff |

### 4.4 How it works

| Metric | D'LIFE 1440 / 390 | Gracewood 1440 / 390 | Gap |
|---|---|---|---|
| Section | y=1412, h=996, bg `#f6f6f6`, `padding:86px 0 60px` / y=1415, h=961, `54 0 35` | y=1444 (+32 from Why pb), h=991, same colors/padding, mobile h=984 | After removing Why bottom pad, desktop y aligns |
| H2 | 45/67.5 w600 mb15; mobile 34/51 mb22 | 45/67.5 desktop; mobile 34/39.1 | Same `SECTION_H2` leading fix |
| Intro copy | 20/24 `#666` desktop; **14/16.8** mobile | 20/24 `#666` desktop; **15/19.5** mobile | `text-[14px] leading-[1.2]` at base |
| Steps | 4 rows; numbers 37/300 desktop (30/300 mobile) 35% centered; title 24/**36** w600 uppercase `#212121` desktop, **16/24** mobile; body 20/24 `#525252`; row `padding:29px 0`; row h=152 desktop / 157 mobile | 4 rows; numbers match; title 24/**28.8**, mobile 16/**19.2**; body 20/24; row 145 desktop / 169 mobile (longer copy) | Set step H3 `leading-[1.5]` (`leading-[24px] min-[1200px]:leading-[36px]`); row heights then match for equal copy |
| Gold CTA | 217×56 desktop; 178×44 mobile; bg `#ffb914`, hover/brand pill | 219×56 desktop; 190×48 mobile (`goldBtnLg` base min-h 48); hover `#e5a40f` verified | Mobile size 48 vs 44; minor |

### 4.5 Disclaimer strip

- Both: full-bleed `#d9d9d9`, `padding:33px`, centered italic 19/1.26 `#525252` desktop, 14/1.26 mobile, max-width 826px.
- Difference: copy length → **D'LIFE h=114 desktop (2 lines) / 137 mobile; ours h=138 desktop (3 lines) / 154 mobile**. Tighten `REFERRAL_DISCLAIMER` in `content.ts` to ~2 lines at 971px if pixel parity matters.

### 4.6 Dark CTA card

| Metric | D'LIFE 1440 / 390 | Gracewood 1440 / 390 | Gap |
|---|---|---|---|
| Section | y=2522 h=736, `padding:78px 0` / y=2512 h=723, `padding:36px 0 45px` | y=2572 h=736, `padding:78px 0` / y=2586 h=711, `padding:36px 0` | Desktop +50px offset from previous sections; mobile bottom padding 36 vs 45 (add `pb-[45px]`, and mobile top 36 matches D'LIFE) |
| Card | 971×580 at x=235 y=2600, radius **28**, gradient 90deg `#242426 → #2d2d30 35% → #464447 70% → #4b494c`; mobile 310×642, radius 20, `padding:40px 24px 0` | 971×580, radius 28, same gradient string; mobile 310×639, same padding | Geometry matches |
| H2 | 45/51.75 w600, 3 lines, 430×155, at **+84px** from card top (y=2684) | 45/51.75, 3 lines, 430×155, at **+94px** (y=2744) | 10px vertical centering difference |
| CTA button | `REFER NOW` 162×50 desktop / **107×40** mobile; links to `#referral-cta` (self-loop on D'LIFE - dead end) | 161×47 desktop / **136×44** mobile; links to prefilled WhatsApp (`wa.me/916374043346`) in new tab - **better than reference** | Keep functional WhatsApp target; adjust `.btn--cta` sizing if strict: 50px/13px mobile styling in `ReferralLanding.tsx` |
| Right visual | 3D illustration (phone, hand, coins) | Interior photo with gradient | Brand adaptation |

**Anchor offset bug:** both `Make a Referral` buttons (`href="#referral-cta"`) scroll to `#referral-cta`, but measured landing position leaves the section top at **+222px** in viewport because `html { scroll-padding-top:110px }` (`globals.css` line 92) **plus** `scroll-mt-28` (112px) on the section (`ReferralLanding.tsx` line 191) stack. Remove `scroll-mt-28` on `#referral-cta` (or reset scroll-padding for the anchor) → target top 110px. Same double offset exists on `#faqs`.

### 4.7 FAQ

- Layout matches: section bg `#fefefe`, `padding:71px 0` desktop / `30px 0` mobile; inner container 971px; left heading 40% (`45/49.95 w400`, 3 lines, 388×150 desktop; 36px mobile 120h), right accordion 60% (x=703, w=503). Question 20/1.12 w500 `#525252` desktop → 16px mobile, trigger padding 29/11 desktop, 24 mobile; answer 17/1.24 desktop → 12px/14.88 mobile; hairlines `#aaa`; 36px dark circle with arrow.
- **Ours works correctly:** initial first open (`aria-expanded=true`, panel 88px), clicking Q2 opens Q2 / closes Q1 (panels 67px, arrow `rotate:180deg`), clicking Q1 restores. Keyboard native button works.
- D'LIFE itself is fragile: before first click all 4 `.faq-item__body` blocks render visible (FAQ section 707px); clicking Q2 collapses Q1 and leaves Q2 closed (no panel opens) until model is clicked again. Do not emulate.
- Minor: D'LIFE FAQ accordion top border starts at y=3330; ours at y3379 because section sits 50px lower (upstream spacing). Once upstream paddings fixed, alignment matches.

### 4.8 Links

- `MAKE A REFERRAL` (hero + below How it works): `#referral-cta` (matches D'LIFE's self-anchor).
- `or WhatsApp us`, `REFER NOW`: prefilled `https://wa.me/916374043346?...`; D'LIFE's `REFER NOW` points to `#referral-cta` (dead loop); ours is the correct functional improvement.
- `+91 63740 43346` → `tel:+916374043346`; gold button hover verified `#ffb914 → #e5a40f`, border-radius 9999px, 15px/600.

---

## 5. Privacy Policy & Terms

**Files:** `src/components/layout/CmsPage.tsx` (legal branch + `LEGAL_PROSE`), `src/app/(frontend)/privacy-policy/page.tsx`, `src/app/(frontend)/terms/page.tsx`, seed content `src/scripts/seed-data.ts` lines 1128–1170.

### What matches
- `variant="imageOnly"` banner: no caption/eyebrow/crumbs/description; 503px desktop height matches D'LIFE; transparent header over banner; white content section.
- Container 1320px desktop / 350px mobile; content section padding **46px 0 80px** desktop, **35px 0 50px** mobile (D'LIFE `.privacyContents`: `46px 0 80px`); first paragraph y=549 both.
- Paragraphs: **16/26, black, justified, mb35** desktop (D'LIFE exact); **15/22, mb25** mobile (D'LIFE exact). Measured ours privacy p1: x=60 w=1320 h=52 mb35 justify; mobile x=20 w=350 15/22 mb25 justify. Terms uses same `LEGAL_PROSE`.
- Headings: 24px, w500, black, padding `10px 0 22px` desktop (`10px 0 15px` mobile), normal case. Matches D'LIFE `.privacyContents h4`.
- Legal prose link styling exists in the stylesheet (`#814882`, no underline, hover `#fcc524`, inline 16/400) - but no links currently exist in either page's content.

### Remaining discrepancies

| # | Finding | D'LIFE | Gracewood | Fix |
|---|---|---|---|---|
| L1 | **Mobile banner 540 vs 679** + no art direction | `privacy-banner.jpg` desktop / `privacy-mobile-banner.jpg` 390×679; `image-only` no scrim | 390×540, same photo, dark gradient scrim | Covered by B1–B4 in `PageHero`/`CmsPage`; add mobile image support in `Pages` collection/seed. |
| L2 | **Zero links in legal content** | Privacy has 3 links: inline `https://dlifeinteriors.com/` (16/400 `#814882`, no underline), `mailto:customercare@…` (16/400, no underline), standalone `+91 9744756666` (24/500 `#814882`, no underline); hover `#fcc524` | `aLinks: []` on both `/privacy-policy` and `/terms`; emails/phones are plain text (`info.gracewoodindustry@gmail.com`, `+91 63740 43346`) | Add Lexical link nodes in `seed-data.ts` (and update the CMS `Pages` docs) for privacy contact email/phone + external/website mention, and terms contact email/phone. Add a standalone-link rule (e.g. `div > p:has(> a:only-child)` / explicit node class) at 24/500; keep in-paragraph links 16/400. Verify rendered link count > 0. |
| L3 | **Banner imagery inappropriate/badly cropped** | Purpose-made privacy shield graphic; terms equivalent bespoke | Privacy uses generic photo of two people (crop cuts heads above frame at 1440); Terms uses gold fabric swatch close-up; privacy mobile same crop | Replace `page-privacy-policy.jpg` / terms banner with designed/privacy-relevant artwork or at least re-crop with faces intact; pass mobile variant. |
| L4 | **Font-size/line-height details** | H4 24px/33.6 (1.4) for most sections (first "Personal Information" measured 28.8 due to inline style), padding 10/22; paragraphs as above | H2 24px/28.8 (1.2) consistently; padding matches | Optional: set legal heading `leading-[1.4]` for closer rhythm (adds ~8px per heading); not required if first-heading parity is preferred. |
| L5 | **Lists** | D'LIFE privacy is prose paragraphs only | Privacy uses bullet lists (`ul.list-disc pl-6`, 16/26 black, 6px gap, mb35) | Ours lists are clean and readable; keep unless strict copy/structure parity is demanded. |
| L6 | **Copy polish** | - | Terms uses colon chains "Prices shown on this website: including package offers and the instant estimator: are indicative…" / "All content on this website: text, images, designs and layouts: belongs…" (visible in 1440 screenshot) | Rewrite as parenthetical/commas in `seed-data.ts` and CMS doc. P2. |

---

## 6. `/sitemap`

**File:** `src/app/(frontend)/sitemap/page.tsx`

### What matches
- Banner: caption "Gracewood Industry" underlined / "Built for the Way You Live" light; 503px desktop; title 52/56; content `<h1>Sitemap</h1>` 34/38 w400 centered, mb55; mobile 22/28 w700 mb20.
- Section padding 70px top / 90px bottom desktop; 48/50 mobile.
- Link typography: 19/500 `#4c4c4c` desktop, 18px mobile, 20px ≥1441; no underline; hover `#814882` (verified); transition 500ms. Dots 6×6 purple at left; `li { padding-left:40px; margin-bottom:20px }`. Flat list, alphabetical, no group headings.
- Column counts break at `min-[992px]` (2 cols) and `min-[1200px]` (3 cols).

### Remaining discrepancies

| # | Finding | D'LIFE | Gracewood | Fix |
|---|---|---|---|---|
| S1 | **67 links vs 39; product subtype enumeration** | 39 clean top-level labels split 13/14/12 across 3 columns | 67 links, including 25 `"Bedroom → Bed"` etc. subtype entries, 3 offer variants, and `Locations` + city duplicates; 3-column list **1052px tall** desktop / **3122px** mobile | In `sitemap/page.tsx`, stop expanding `allCats` subtype links (`rooms.flatMap` → `rooms.map` only); optionally drop 3 offer variants/merge. Result ≈42 links (≈14/column), ul height ≈640–658px, section ≈900px (D'LIFE 835px; content slightly richer). Keep alphabetical sort. |
| S2 | **Column geometry off** (CSS multi-column gap vs D'LIFE fixed 33.333% columns with 40px right padding) | 1440 columns 440px each, `pr40` → text x=**100 / 540 / 980**; content width 400px; item x=60/500/940 | 1440 CSS columns 413.3px + 40 gap → text x=**100 / 553 / 1007** (373px text cols); at 1200 text x=100/473/847 vs D'LIFE 100/500/900; ul 1320 wide | Replace `<ul class="columns…">` with three explicit flex/grid columns each `w-full min-[992px]:w-1/2 min-[1200px]:w-1/3 pr-10` (distribute links round-robin/balanced or use `columns` with column-gap 0 + `pr-10` on li? CSS columns can't add pr to column box; flex columns simplest). At 390 single column full width. |
| S3 | **Mobile banner 540 vs 679 and title vertical position** | Banner 679; `Sitemap` h1 y=727; dots top 8px mobile | Banner 540; h1 y=588; title bottom-anchored; dot top 9px mobile | Covered by B1/B2; change dot `before:top-[8px] min-[576px]:before:top-[9px] min-[1441px]:before:top-[10px]`. |
| S4 | **Total height** | 2362 desktop / 4153 mobile | 2690 desktop / ~4580 mobile | After S1/S2 and banner fix → ≈2360 desktop / ≈4100 mobile |

**Links tested:** all 67 internal sitemap destinations returned 200 individually (a burst crawl produced transient dev-server 500s on `/products/kitchen`, `/services/panel-processing`, `/services`, `/projects`; each returns 200 on retry, not broken routes). Clicking "About us" navigates `/about`.

---

## 7. `/thank-you`

**File:** `src/app/(frontend)/thank-you/page.tsx`

### What matches
- Solid white header, no banner/breadcrumbs; `#f8f8f8` page; white centred 520px card; square corners; shadow `0 20px 30px rgba(0,0,0,.08)`; desktop padding **84 46 132**; mobile padding 75 30 105; mobile card x=20 y=102 matches D'LIFE.
- Outlined 78×78 circle + purple tick; "THANK YOU" 28/33.6 w700 uppercase `#2c2a31` desktop, 24px mobile; subtitle 20px/18px `#51545a`; body 14px `#51545a`; dashed divider; purple uppercase "WE ARE AVAILABLE FROM" 22px desktop / 20 mobile, w500; list 18px/16px w500 `#4c4c4c`, 4px row gap. sr-only H1 present (accessibility improvement over D'LIFE's missing H1).

### Remaining discrepancies

| # | Finding | D'LIFE 1440 / 390 | Gracewood 1440 / 390 | Fix |
|---|---|---|---|---|
| Y1 | **Desktop card starts 40px too high** | Card **y=216** (wrapper top 141; 40px gap below 101px header), h=**650** | Card **y=176**, h=**655** | Add `lg:mt-10` (40px) to the grey wrapper on desktop; subtract 5px card height via line-height/links as below so page height stays ~1840. |
| Y2 | **Extra secondary links row increases section height** | None | `View offers` / `Explore projects` row `mt-6` (24px) below card adds ~45px; desktop section 867 vs D'LIFE 815, mobile 789 vs 714 | Remove row (strict parity) or position links absolutely inside bottom padding / reduce bottom padding. |
| Y3 | **Phone/WhatsApp links not underlined; phone copy runs inline** | Phone link purple + **underline** (`decoration: underline`), sits on its own line after "please call us on" | Phone `text-decoration: none`, hover yellow `#fcc524`; line 2 includes phone + "or WhatsApp us." | Add `underline underline-offset-2` to tel link (and decide WhatsApp link styling); optionally `<br/>` before phone to match D'LIFE's 3-line copy; keep or drop "within 5 minutes" (D'LIFE: 7 min). |
| Y4 | **Mobile availability second line wraps to 2 lines → card 655 vs 626** | Two clean 18/16px time-range lines: "8:00am - 10:00pm IST (Mon-Sat)" / "9:00am - 09:00pm IST (Sunday)" | "9:00 AM – 7:00 PM IST (Mon–Sat)" + "Online enquiries are answered during business hours" (long sentence wraps to 2 lines at 390; card 655 mobile) | Replace second line with a short line matching site hours (e.g. "Closed on Sundays" or Sunday hours if applicable) so it stays one line; adjust subtitle/paragraph line-heights to 24px/1.85 (ours 27 & 25.9). Card mobile target 626. |
| Y5 | **Logo tick weight** | Thin ~2px purple check in circle | 3px stroke check; visually slightly bolder | Optional: `strokeWidth={2.2}`. P2. |

**Spacing math after fixes:** desktop 101 header + 40 gap + section (75 + 650 + 90) + 883 footer = 1839–1840; mobile 84 + section (18 + 626 + 70) + footer = 798 + header/footer consistent. D'LIFE copy wording ("within 7 minutes") should stay adapted to Gracewood's "within 5 minutes"; use actual site hours for availability.

---

## 8. Interaction test log (live)

| Test | Viewport | Result |
|---|---|---|
| Testimonials: "View More Videos" hover | 390 | PASS - `#814882 → #fcc524`; href `/videos` |
| Testimonials: `Load More` hover / click | 390 | PASS - `#814882 → #fcc524`; 4 → 6 cards; button hides (no more data). **Not available at 1440** (6 ≤ 8) |
| Testimonials card `more...` hover + navigation | 390/1440 | PASS - hover `#afafaf → #814882`; links `more...` to `/testimonials/<slug>` |
| Video modal open / Escape / close / scroll lock | 1440, 390 | PASS once hydrated - native `<video src="/media/reel-inside-gracewood.mp4">`; dialog label title; body overflow hidden; Escape closes; works via mouse (avoiding fixed bottom-nav overlap) and DOM click. D'LIFE opens Fancybox YouTube iframe with 1/3 nav toolbar. |
| Detail links (`/projects/…`, more stories, `/testimonials`) | 1440 | PASS - all resolve 200 |
| Referrals anchor `Make a Referral` | 1440, 390 | Click lands `#referral-cta` at **top=222px** (double offset: `scroll-padding-top:110` + `scroll-mt-28`), still visible but excessive gap |
| Referrals FAQ click (Q2 / Q1) | 1440, 390 | PASS - single-open accordion; `aria-expanded` toggles `[true,false,false,false] → [false,true,false,false]`; arrow `rotate:180deg`; no JS errors |
| Referrals CTA hover / final WhatsApp link | 1440 | PASS - pill hover `#ffb914 → #e5a40f`; `REFER NOW` opens prefilled `wa.me/916374043346` in `_blank`; phone `tel:+916374043346` |
| Sitemap link hover + click | 1440 | PASS - hover `#4c4c4c → #814882`; click navigates `/about` |
| Thank-you tel hover / href | 1440 | PASS (colour) - `#814882 → #fcc524`, `tel:+916374043346`; underline missing (Y3) |
| Privacy/Terms inline links | - | **No anchors exist to test** (L2) |
| Internal link crawl (7 pages, 73 unique internal main links) | - | All reachable (4 transient 500s under batch load; each 200 individually). External links: WhatsApp/tel only. No `#`/`javascript:` dead anchors in main content. |

No page-level console `pageerror` occurred on Gracewood scoped pages. Dev-only hydration delay of this client island (≈1.3–4.4s in dev) delayed modal/listener attachment but not production-relevant; re-tested after hydration.

---

## 9. Consistency issues across the scoped pages

1. **Banner/caption system is inconsistent across breakpoints:** 1440 matches D'LIFE; 390 is 139px shorter and bottom-anchored while D'LIFE's title floats mid-banner; 468–1200 and 1600 drift by up to 457px. Every PageHero page (testimonials, sitemap, privacy, terms, plus `/estimate` & `/style-quiz` outside scope) inherits this.
2. **Detail and Thank-you both miss D'LIFE's 40px desktop gap below header**; both grey pages are flush at y=101 while D'LIFE starts at y=141 (mobile both 84). Fix together in a shared detail/thank-you wrapper class or `main` spacing.
3. **Review card badge/avatar tokens drift between listing and detail:** listing badge 34px @1440 / 32px @390; detail badge 40px @1440 / 34px @390; D'LIFE uses 32/26 listing and 40/26 detail; avatar padding 6px everywhere vs D'LIFE 4px mobile; all avatars are monograms across listing, detail and "More stories" (no client photos anywhere).
4. **Review card mobile anatomy drifts from its own desktop:** listing footer becomes stacked 14px centered; detail name row keeps desktop bottom border + 20px padding on mobile; both break D'LIFE's mobile card rhythm.
5. **Referrals is the only scoped page that abandons D'LIFE's landing shell:** it keeps the site header, fixed rail, mobile bottom nav and full 883/771px site footer, whereas D'LIFE's Platinum page is a standalone 127/159px-footer campaign page. It also reverses D'LIFE's mobile "Why refer" copy→image order and uses 1.15 heading leading on mobile vs D'LIFE's 1.5.
6. **Legal prose has styled links but zero links in content:** `LEGAL_PROSE` defines `[&_a]` rules that never fire; both legal pages contain plain-text emails/phones (and CMS edits are stored in DB, so seed-data and live CMS docs must both be updated).
7. **Sitemap labels mix navigation and taxonomy:** 25 product-subtype labels with `→` sit alongside city/offer links, whereas D'LIFE's list is a clean top-level link dump; CSS multi-column also makes column widths/gutters diverge from the reference's fixed 1/3 columns.
8. **Mobile thank-you card height/section height drift** from the extra links row + wrapping availability line (655 vs 626 card; section 789 vs 714), even though desktop metrics are nearly identical.

---

## 10. Prioritized fix list

### P0 - do first (structural / highest visual impact)

| ID | Fix | Files | Acceptance |
|---|---|---|---|
| P0-1 | **Give `/referrals` a standalone landing shell** - no site header/nav/rail/mobile bottom nav; logo-only inside hero; compact `#212121` footer (127px desktop / 159px mobile; logo + copyright + socials). Either move route into its own route group/layout without `Header`/`Footer`/`FixedRail`/`MobileBottomNav`, or conditionally suppress chrome in `layout.tsx` for `/referrals` and render `LandingHeader`/`LandingFooter` in `ReferralLanding.tsx`. | `src/app/(frontend)/layout.tsx`, `src/app/(frontend)/referrals/page.tsx`, `src/components/referrals/ReferralLanding.tsx`, optional `src/components/referrals/LandingFooter.tsx` | Page height ≈4092/4225; no site nav/rail/bottom nav; footer 127/159px |
| P0-2 | **Rebuild banner sizing/positioning on `PageHero`** - image-ratio heights at all widths (mobile `<468` 428:745; desktop ≥468 1920:670) and D'LIFE caption transforms/positioning; keep title scale (already exact). | `src/components/layout/PageHero.tsx` (+ callers `CmsPage.tsx`, `testimonials/page.tsx`, `sitemap/page.tsx`, optionally mobile image props) | 390 h=679 & title `y≈245`; 1440 h=503; 468/768/992/1200/1600 match 163/268/346/419/558 |
| P0-3 | **Fill the testimonial showcase + remove 80px listing gap** - seed ≥3 landscape videos and ≥9–10 published testimonials so 3-thumb strip and desktop Load More render; replace `Section` with plain `<section>`/explicit padding so heading follows video section; add mobile thumb padding 1.5px / margins. | `src/scripts/seed.ts` / `seed-data.ts` (videos, testimonials), `src/app/(frontend)/testimonials/page.tsx` (lines 101–113), `src/components/testimonials/VideoTestimonials.tsx`, `TestimonialsListing.tsx` | Video section shows 3 thumbs & height ≈975/478; listing heading y = video section end (pt 0); Load More present at 1440 (8 initial) and 390 (4 initial) |

### P1 - clear parity mismatches

| ID | Fix | Files | Acceptance |
|---|---|---|---|
| P1-1 | **Review card mobile/desktop anatomy** - mobile footer single row `justify-between` 16px/leading-normal; name `mb-1`; badge sizes 26/32/40 and position `right:20px; bottom:0`; avatar pad 4px mobile; detail name row border/pb only ≥992, detail name lh 33.6 desktop & info spacing to card ≈285px; detail mobile h1 mb 18. | `src/components/testimonials/TestimonialCard.tsx`, `TestimonialAvatar.tsx`, `RatingStars.tsx` (optional height) | 390 listing footer h≈19 single row; detail mobile row h≈53 no line; card desktop 285; badge 26@390 / 32@1440 listing / 40 detail |
| P1-2 | **Detail page minimal template + desktop top gap** - add `lg:mt-10` (40px) to grey wrapper; remove "The home behind this review" and "More Client Stories" bands (or explicitly keep as brand extension and document deviation); mobile h1 mb18. | `src/app/(frontend)/testimonials/[slug]/page.tsx` | Wrapper y=141 @1440; page height ≈1600 desktop / ≈1615 mobile; card at y=299 |
| P1-3 | **Referrals content layout parity** - mobile "Why refer" copy first/image second; H2 mobile line-height 1.5 (51px); remove Why bottom padding at all sizes; step title line-height 36 desktop / 24 mobile; intro 14px mobile; CTA section mobile `pb-[45px]`; CTA card button mobile height 40/font 13 (optional); remove `scroll-mt-28` double offset; tighten disclaimer copy to 2 lines desktop. | `src/components/referrals/ReferralLanding.tsx` (lines 14, 94–130, 161, 183–191, 200), `content.ts`, `referrals.module.css` | Why h=512/571; How starts desktop 1412 & mobile 1415; H2 51px mobile; CTA card mobile section h=723; anchor target top ≈110px |
| P1-4 | **Legal links + content** - add real anchors (mailto/tel/URL) in privacy & terms copy; style standalone contact links 24/500; update both `seed-data.ts` and live CMS `Pages` docs. | `src/scripts/seed-data.ts` (1128–1170), `src/components/layout/CmsPage.tsx` (`LEGAL_PROSE`), CMS `Pages` for `privacy-policy`/`terms` | ≥1 link on each legal page; inline 16/400 purple no underline; standalone 24/500; hover `#fcc524` |
| P1-5 | **Sitemap flat list cleanup** - stop emitting product-subtype links (25 fewer) and optionally merge offer variants; switch to fixed 3/2/1 columns `w-full min-[992px]:w-1/2 min-[1200px]:w-1/3 pr-10` (or balanced explicit columns). | `src/app/(frontend)/sitemap/page.tsx` (lines 51–53, 109–121) | ~39–42 links; ul height ≈600–660; desktop text x=100/540/980; page ≈2360/4100 |
| P1-6 | **Thank-you spacing + links** - add `lg:mt-10` to grey wrapper; remove separate links row; add tel underline; single-line availability line for mobile; line-height alignment to reach card 650/626. | `src/app/(frontend)/thank-you/page.tsx` (lines 53–95) | Card y=216 desktop, 520×650 / 350×626; phone link underline; section height 815/714 |
| P1-7 | **Legal/Privacy banner imagery** - replace generic privacy photo (cropped heads) and terms swatch with relevant artwork; support mobile image; remove gradient scrim for `imageOnly`. | `src/components/layout/PageHero.tsx`, `CmsPage.tsx`, `src/scripts/seed-data.ts` / Media | Banner 679 mobile; no overlay; appropriate imagery at 1440/390 |

### P2 - polish & content

| ID | Fix | Files |
|---|---|---|
| P2-1 | Video frame/thumb chrome: remove or tone down play circle + title/duration overlay if strict D'LIFE (clean thumbnail only); change active thumb to scale-only (no purple border/tint); add prev/next arrows if 3 videos; fix count copy grammar (`1 video` line) and line-height. | `src/components/testimonials/VideoTestimonials.tsx` |
| P2-2 | Referrals hero: drop eyebrow "GRACEWOOD INDUSTRY" + hero CTA row to align H1 y=432/597 with D'LIFE (or redesign spacing deliberately); replace arched photo+badge with flat 3D-medal-equivalent visual; CTA card heading +10px vertical; body copy mobile 14px. | `src/components/referrals/ReferralLanding.tsx`, `referrals.module.css` |
| P2-3 | Legal typography/details: optional H2 line-height 1.4 (33.6px); fix terms colon-chain copy; privacy mobile content rhythm. | `src/components/layout/CmsPage.tsx`, `src/scripts/seed-data.ts` |
| P2-4 | Sitemap dot top: 8px mobile / 9px ≥576 / 10px ≥1441. | `src/app/(frontend)/sitemap/page.tsx` |
| P2-5 | Upload real client photos for all testimonials (listing, detail, compact cards) - removes monogram gradient across the board. | CMS `Testimonials` media / seed script; `TestimonialAvatar.tsx` already supports `photo` |
| P2-6 | Thank-you tick stroke ~2px, subtitle/paragraph line-heights (24px, 1.85) to close remaining 5px desktop height delta. | `src/app/(frontend)/thank-you/page.tsx` |
| P2-7 | Review mobile hydration flash (8→4 after effect): render initial batch via CSS (`hidden`/mobile order) or `useSyncExternalStore` so no 6→4 jump pre-hydration; keep progressive enhancement. | `src/components/testimonials/TestimonialsListing.tsx` |
| P2-8 | Referrals FAQ/section anchor offsets: `scroll-padding-top:110px` on `html` (`globals.css:92`) stacks with `scroll-mt-28` on `#referral-cta` and `#faqs`; use one mechanism. | `src/app/(frontend)/globals.css`, `src/components/referrals/ReferralLanding.tsx` (lines 191, 256) |

---

## Appendix A - Key measured matrices

### A1. Banner geometry across widths (px)
| Width | D'LIFE height | Gracewood height | D'LIFE title/caption |
|---|---|---|---|
| 390 | 679 | 540 | caption container y=245, h=128 (title y=245–373) |
| 468 | 163 | 620 | desktop image source active; caption transform -8px |
| 768 | 268 | 503 | caption transform -40px |
| 992 | 346 | 503 | caption transform -70px |
| 1200 | 419 | 503 | caption transform -70px |
| 1440 | 503 | 503 | caption y=-70; title box y=321 h=112 |
| 1600 | 558 | 503 | caption y=-125 |

Gracewood title box: 1440 y=319 h=114 (52/56); 390 y=435 h=65 (26/32). D'LIFE title: 26/32 mobile, 52/56 desktop, strong underlined + light block second line.

### A2. Testimonials card numbers
| Token | D'LIFE | Gracewood |
|---|---|---|
| Listing card @1440 | 652×317 first row; 291–395 range; pad 32/22/35; shadow `0 2px 6px rgba(0,0,0,.16)`; radius 0 | 652×268 first row / 294 other; same pad/shadow/radius |
| Avatar | 130 pad6 desktop; 112 pad4 mobile; photo | 130 pad6 desktop; 112 pad6 mobile; monogram |
| Badge | 32 desktop, 26 mobile, 40 ≥1441; listing right 20 bottom 0; detail 40 desktop / 26 mobile | 34 desktop, 32 mobile; detail 40 desktop / 34 mobile; offset translate 8%/6% |
| Name | 20/24 w500 `#814882`; mb4 listing; detail lh 33.6; mobile 18/24 centered | 20/24 w500 `#814882`; mb0 listing; detail lh 24; mobile 18/24 |
| Row | Desktop 49h (listing) / 55h (detail); mobile 53h no border; border only ≥768 listing / ≥992 detail | Desktop 45h both; mobile 48h listing / **69h detail with border** |
| Quote | 16/26 justify `#505050` pb32 desktop; 15/22 centre pb25 mobile | same |
| Footer | 16px `#afafaf`, source purple; more... 16px; single row even at 390 | 16px ≥768 but 14px @390; stacked centered @390; line-height 25.6 |
| Load More | 85 reviews, 8/4 init, +2; 18px @1440 mt55, 15px @390 mt25; hover yellow | 6 reviews, no desktop button; 4→6 at 390; styles match when shown |
| Detail page | 1598/1614 tall; card 285/473; wrapper 141/84 | 2529/3329 tall; card 240/455; wrapper 101/84; +2 bands |

### A3. Referrals key numbers
| Metric | D'LIFE 1440 | GW 1440 | D'LIFE 390 | GW 390 |
|---|---|---|---|---|
| Hero | 900; H1 y432 92/96.6 | 900; H1 y361 | 844; H1 y597 49/51.45 | 844; H1 y487 |
| Why section | y900 h512 pad 87 0 0 | y900 h544 pad 87 0 32 | y844 h571; copy y898 then img y1100 | y844 h604; img y898 then h2 y1260 |
| How section | y1412 h996 pad 86 0 60 | y1444 h991 | y1415 h961 | y1448 h984 |
| Disclaimer | h114, 2 lines | h138, 3 lines | h137 | h154 |
| CTA section/card | y2522 h736; 971×580 y2600 | y2572 h736; 971×580 y2650 | y2512 h723 pad 36 0 45; 310×642 | y2586 h711 pad 36 0 36; 310×639 |
| FAQ | y3258 h707 (all answers visible pre-JS) | y3308 h539; grid x703 w503 | all answers visible pre-JS | y3296 h715; works |
| Footer / header | footer 127 dark; logo in hero | footer 883; site header 101 overlay | footer 159 dark; logo in hero | footer 771; site header 84 + bottom nav |

### A4. Sitemap
| Metric | D'LIFE | Gracewood |
|---|---|---|
| Links | 39 (13/14/12) | 67 (incl. 25 `→` subtypes) |
| Columns @1440 | 3 × 440 (pr40) → text x 100/540/980 | CSS columns 3 × 413.3 gap 40 → text x 100/553/1007 |
| Columns @1200 | 3 cols, text x 100/500/900 | 3 cols, text x 100/473/847 |
| List height @1440 | 582 | 1052 |
| h1 / padding / dots | 34/38 w400 mb55; 70/90 pad; 6px dot top 9 (8 mobile) | matches (dot top 9 mobile) |
| Page total | 2362 desktop / 4153 mobile | 2690 desktop / ~4579 mobile |

### A5. Thank-you
| Metric | D'LIFE | Gracewood |
|---|---|---|
| Card @1440 | x460 y216 520×650; pad 84 46 132 | x460 y176 520×655; same pad |
| Card @390 | x20 y102 350×626; pad 75 30 105 | x20 y102 350×655; same pad |
| Icon | 78px circle, 1px `#d1d1d1`, purple thin check | 78px circle; 3px purple check |
| Copy | 28/33.6 700 `#2c2a31`; sub 20/24; body 14/26; tel underline own line; avail 22/33.6; li 18/25.2 | 28/33.6; sub 20/27; body 14/25.9; tel no underline + WhatsApp inline; avail 22/27.5; li 18/25.2 |
| Extra | none | links row mt24 (`View offers`, `Explore projects`); availability line 2 wraps at 390 |

---

## Appendix B - Screenshot & evidence manifest (`/tmp/audit2/`)

- **Banners/testimonials:** `dl-testimonials-{1440,390}-{fold,full,triggered}.png`, `gw-testimonials-{1440,390}-{fold,full}.png`, `dl-testimonials-1440-video-modal.png`, `gw-testimonials-1440-modal.png`, `gw-testimonials-390-modal.png`, `gw-testimonials-390-afterload.png`.
- **Detail:** `dl-detail-{1440-triggered,390-triggered}.png`, `gw-detail-{1440,390}-full.png`, `gw-detail-*.json`.
- **Referrals:** `dl-referrals-{1440,390}-{fold,full}.png`, `dl-referrals-1440-faq.png`, `gw-referrals-{1440,390}-{fold,full}.png`, `gw-referrals-{1440,390}-afterfaq.png`.
- **Legal:** `dl-privacy-{1440,390}-triggered.png`, `gw-privacy-{1440,390}-full.png`, `gw-terms-{1440,390}-full.png`.
- **Sitemap:** `dl-sitemap-{1440,390}-{fold,full}.png`, `gw-sitemap-1440-{fold,full}.png`, `gw-sitemap-390-{fold,full}.png`.
- **Thank-you:** `dl-thankyou-{1440,390}-{fold,full}.png`, `gw-thankyou-{1440,390}-{fold,full}.png`.
- **Raw probe outputs:** `banner.out`, `testi-metrics.out`, `testi-390.out`, `detail-metrics.out`, `referral-probe.out`, `referral-compact.out`, `dl-faq.out`, `legal.out`, `interact.out`, `links.out`, plus per-page `{dl,gw}-*-{1440,390}.json`.

*End of report. No application source files were modified.*
