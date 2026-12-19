# Parity Audit 02 — Company, Design & Build, Custom-Made, Factory

**Reference:** D'LIFE Interiors (`https://dlifeinteriors.com`)
**Target:** Gracewood Industry Next.js app (`http://localhost:3000`, repo `/Users/benito/Desktop/Gracewoodindustry`)
**Scope:** D'LIFE `/company/`, `/design-and-build/`, `/custom-made/` (+ pattern scan of `/csr/`, `/procedures/`) vs. Gracewood `/about`, `/design-and-build`, `/services`, `/services/[slug]` (e.g. `/services/cnc-cutting`), `/factory`
**Mode:** Analysis only — no source files modified
**Evidence:** Live DOM + computed styles measured with Playwright at 1440×900 and 390×844 on both sites (scripts in `/tmp/inspect-dlife.mjs`, `/tmp/inspect-ours.mjs`, `/tmp/probe-dlife.mjs`, `/tmp/probe2.mjs`); D'LIFE CSS parsed from `/tmp/dlife-all.css` with media-query context; screenshots in `/tmp/pages/` (1440) and `/tmp/pages390/` (390) and slices in `/tmp/slices/`, `/tmp/mob/`.

---

## 1. Executive summary

D'LIFE builds these pages from a **small, repeated set of full-width section templates** — every section is either (a) a centred heading + justified paragraph, (b) a 50/50 image/text split row, (c) a full-width alternating image/text row, or (d) a full-bleed interactive widget (5-circle slider, 6-tile mosaic, 2-col photo grid). All CTAs are **purple buttons that open an enquiry modal**; there are no inline forms, no CTA bands, no cards, no eyebrows, and no uppercase headings on these pages.

| D'LIFE page (template) | Gracewood page(s) | Template match today |
|---|---|---|
| `/company/` (`.companyPage`) | `/about` (CMS prose + aside) | **None** — prose layout, no images, no sections |
| `/design-and-build/` (`.designPage`) | `/design-and-build` (4 pillar cards + steps + comparison table) | **Partial** — same topic, different construction |
| `/custom-made/` (`.customHomePage`) | `/services` (3×2 card grid + steps) and `/services/[slug]` (split card + inline form) | **None** — no photo mosaic, no split rows |
| Factory story inside `/company/` (`#FactorySection`, `#FactoryDiscount`) + `#DesignListing` | `/factory` (stats band, 4 machine cards, dark quality section, inline form) | **None** — D'LIFE has no dark/stat/card vocabulary |
| `/csr/`, `/procedures/` | — | Pattern scan only (§8) |

### Top parity gaps (ranked)

1. **Inner banner construction.** D'LIFE banners are image-ratio banners with **only a two-line title** (line 1 `<strong>` weight 500 + 2px white underline, line 2 `<span>` weight 300; 52/56 at 1440, 26/32 at 390). Ours (`PageHero.tsx`) adds breadcrumbs, eyebrow, description, 1–2 buttons, is `min-h-[600px]`/`[503px]` with fixed paddings, and stretches to 562px on `/design-and-build` and `/factory`. Company banner has **no title at all** (image only, 537px at 1440 / 678px at 390).
2. **Heading system.** D'LIFE: sentence case, weight 400, 34/38 at 1440 (`#000`), centred; mobile **22/28 weight 700 centred**; **no eyebrows**. Ours (`SectionHeading`) is left-aligned, uppercase, 36.8px/44.16px, weight 400–500, always with an uppercase tracked eyebrow. (`prose-gracewood h2` is uppercase 28px.)
3. **Section construction.**
   - `/about` needs D'LIFE's 8-block company construction (welcome block → split image/text → 5-circle slider → factory block + photo grid → factory-direct comparison → locations split → support/CTA), not prose + sticky beige aside + purple CTA band.
   - `/design-and-build` needs the 5-step icon-progress strip + four alternating full-width image/text rows (`#DesignListing`, 50/50, edge-to-edge inside container, `#f8f8f8`/white alternation), replacing pillar cards, numeric steps, comparison table, package teaser.
   - `/services` needs the 6-tile hover mosaic (`#custom-made-home`) + two alternating value rows (`#HomeInteriorSec`) instead of text-only cards + numbered steps.
   - `/services/[slug]` and `/factory` need to be assembled from the same primitives (banner → split rows → 5-step strip / 5-circle slider → mosaic → footer).
4. **CTA + lead-capture pattern.** D'LIFE: every CTA is the same **purple button** (45px high, 13px/500, padding 9×20, radius 8px, hover `#996c9a` left-to-right sweep 0.6s) that opens a **modal enquiry form** (450px wide, radius 10px, header 20px/500 + `#ccc` divider, full-width 50px inputs, full-width purple submit). Ours uses **yellow/brass primary buttons**, two-button hero stacks, a 561px purple `CtaBand` with inline compact form at the end of every page, plus full inline `LeadForm` blocks on `/services/[slug]` and `/factory`. None of those blocks exist in D'LIFE's page construction.
5. **Container gutters.** D'LIFE `.container`: 20px (<768) / **60px** (768–1440) / 100px (≥1441), no max-width (content x=60..1380 at 1440). Ours `.container-page`: 15px at 390, ~25–30px at 768–1439, max-width 1380 → at 1024 our content is 30px wider per side; at 1920 D'LIFE is 1480 wide vs our 1320. Mobile gutter is 15px vs 20px.
6. **Alternating full-bleed backgrounds, justified body copy, purple-dot lists.** D'LIFE alternates `#fff` / `#f8f8f8` section bands; body copy inside sections is 16/26 `#4c4c4c`, `text-align: justify` (15/22 on mobile); bullet lists use 6–7px `#814882` dots at 18–19px/30–32px, not green check marks. Ours uses white/sand but with cards, green checks, 14px descriptions, no justification.
7. **Imagery.** D'LIFE pages are photo-dense: every split row is a real photo taking a full 50% column (660×374–613 at 1440) with no rounding; the custom-made mosaic is 6 full-bleed photos with giant 900-weight uppercase overlay titles. Our `/about`, `/services` and `/design-and-build` bodies contain **zero photos**; `/factory` uses 4 small 4:3 card images.

### Two D'LIFE live-page quirks (do **not** copy the breakage; implement the intent)

- On the live `/company/`, the Splide slider in `#ImplementationSec` is **not initialised** (no `.is-initialized`, no `.is-active` slides): the 5 circles and the white content card are invisible and leave a ~280px blank band between the "Just One Company…" heading and the paragraph below. The CSS/JS define the intended working widget (5×185px circles, connected by hairlines, synced to an auto-advancing 455px card, 2500ms loop) — specified in §3.2.4.
- On the live `/design-and-build/`, `.CompletionSteps.owl-carousel` computes to **`display:none`** (OWL never initialises; 0px tall), leaving a blank 75px+ gap under "100% Customized Home Interiors By Experts". The intended 5-step icon + progress-arrow strip is fully described in CSS — specified in §4.2.2.
- Also note: `#FactorySection .imgListing` is empty in the live HTML; the CSS defines a 2-column grid of tall photos (560px at 1440). We should populate it with Gracewood factory photos.

---

## 2. Shared D'LIFE design system (the template layer)

### 2.1 Container, grid & breakpoints

| Token | D'LIFE | Ours today |
|---|---|---|
| Container class | `.container` | `.container-page` (`globals.css:151`) |
| Padding | 20px `<768`; **60px `≥768`**; 100px `≥1441` | `clamp(15px, 3.2vw, 30px)` → 15px @390, 24.6px @768, 30px @1024+ |
| Max-width | none (`100%`) | `1380px` (content 1320 max at 1440+) |
| Content box @1440 | x=60 → w=1320 | x=60 → w=1320 (coincides at 1440 only) |
| Inner caps | HeadingSec 1455, Factory `.cntSec` 1365, `.implementSec` 1330, `.discountSec` 1320 | none (uses `max-w-3xl` on headings) |
| Breakpoints | 468, 576, 768, 992, 1200, 1441, 1551, 1681 | Tailwind sm 640, md 768, lg 1024, xl 1280 |

**Fix (shared):** update `.container-page` in `src/app/(frontend)/globals.css` (and `--page-gutter`, which `.snap-rail` also uses):

```css
:root { --page-gutter: 1.25rem; }               /* 20px */
@media (min-width: 768px)  { :root { --page-gutter: 3.75rem; } }  /* 60px */
@media (min-width: 1441px) { :root { --page-gutter: 6.25rem; } }  /* 100px */
.container-page { width: 100%; max-width: none; margin-inline: auto; padding-inline: var(--page-gutter); }
```

Caveat: `container-page` is used by `Footer.tsx`, `CtaBand.tsx`, `ProjectShowcase.tsx` and `Section.tsx`; header alignment is already full-bleed in D'LIFE style, so aligning footers to 60px matches D'LIFE. If a global change is out of scope for this pass, add `.dl-container` with the same rules and use it on these five pages.

### 2.2 Inner banner (`#InnerBanner`) — the single most visible gap

DOM (D'LIFE):
```html
<section id="InnerBanner">
  <div class="imgBx"><picture>…desktop ≥468 / mobile <468…</picture></div>
  <div class="caption"><div class="container"><div class="title">
    <strong>Design, Production &amp; Execution</strong><br><span>By One Company</span>
  </div></div></div>
</section>
```

| Property | Value (measured + CSS) |
|---|---|
| Height | Driven by image ratio (no fixed px). Desktop art 2561×955 → **537px at 1440** (company) / 960×335 → **503px at 1440** (design-and-build, custom-made). Mobile art 429×746 → **~679px at 390** (picture switches at 468px). |
| Background | Full-bleed photo, `object-fit: cover`. No overlay gradient in CSS (the photos themselves are darker). |
| Caption wrapper | `position:absolute; inset:0; display:flex; align-items:flex-end;` offset from bottom: **`45%` of banner height `<468`**; `5%` 468–575; `25px` 576–767; `40px` 768–991; **`70px` 992–1440**; `125px` ≥1441. At 390 title rect = y 277–373 inside 679 (i.e. block centred around ~48% height); at 1440 title block y=321–433 inside 503 (bottom 70px above banner bottom). |
| Title size | `26px/32px` `<468`; `20px/26px` 468–767; `29px/36px` 768–991; `46px/52px` 992–1199; **`52px/56px` 1200–1440**; `60px/75px` ≥1441. Matches 390 measurement (26/32) and 1440 measurement (52/56). |
| Title style | Roboto, white `#fff`, `text-shadow: 0 1px 3px rgba(0,0,0,.5)`, `width: fit-content`. Line 1 `<strong>`: **weight 500 + `border-bottom: 2px solid #fff`** (inline underline spanning the text). Line 2 `<span>`: **weight 300**. Global `.caption` default weight 500. |
| Content | **Title only.** No breadcrumbs, no eyebrow, no paragraph, no buttons. Left aligned to container (x=60 at 1440, x=20 at 390). |
| `/company/` variant | Caption `display:none` (`≤468px` and all sizes). Pure image banner, height 537 at 1440 / 678 at 390. |

**Current `PageHero.tsx` gaps:**

| Item | D'LIFE | Ours (`src/components/layout/PageHero.tsx`) |
|---|---|---|
| Shell | ratio-driven banner | `min-h-[600px] md:min-h-[503px]` → grows to **562px** when content wraps (design-and-build, factory) |
| Title | 52/56 @1440, 26/32 @390, line 1 underlined | `lg:text-[52px] lg:leading-[1.1]` fw 500; mobile `text-[30px] leading-[1.14]`; line 1 no underline; line 2 `em` block fw 300 (already close) |
| Extras | none | `Breadcrumbs`, eyebrow (`11–12px uppercase tracking .22em`), description (`15/16px`), `children` CTA row — all hard-coded into every page call |
| Offset | bottom 70px @992–1440; mobile block around 41–55% height | `pb-10` mobile (bottom anchored), `md:pb-[70px]` desktop |
| Image | per-page desktop + mobile art | auto-picked from gallery albums by string hash; `image` prop exists but unused on these pages |

**Target implementation (add `variant` + explicit two-line title to `PageHero`, or create `InnerBanner.tsx`):**

```tsx
// title: strong line + light line
<h1 className="dl-banner-title ...">
  <strong className="border-b-2 border-white pb-[1px] font-medium">{line1}</strong>
  <br />
  <em className="font-light not-italic">{line2}</em>
</h1>
```

```css
.dl-inner-banner { position: relative; overflow: hidden; aspect-ratio: 429 / 746; }           /* 390 → 678 */
@media (min-width: 468px) { .dl-inner-banner { aspect-ratio: 2561 / 955; } }                 /* 1440 → 537; design/custom use 2560/894 → 503 */
.dl-inner-banner__caption { position:absolute; inset:0; display:flex; align-items:flex-end; padding-inline:20px; }
.dl-inner-banner__caption > div { width:100%; margin-bottom:45%; }
@media (min-width: 468px)  { .dl-inner-banner__caption > div { margin-bottom:5%; } }
@media (min-width: 576px)  { .dl-inner-banner__caption > div { margin-bottom:25px; } }
@media (min-width: 768px)  { .dl-inner-banner__caption { padding-inline:60px; } .dl-inner-banner__caption > div { margin-bottom:40px; } }
@media (min-width: 992px)  { .dl-inner-banner__caption > div { margin-bottom:70px; } }
@media (min-width: 1441px) { .dl-inner-banner__caption { padding-inline:100px; } .dl-inner-banner__caption > div { margin-bottom:125px; } }
.dl-inner-banner__title { font-size:26px; line-height:32px; font-weight:500; color:#fff; width:fit-content; text-shadow:0 1px 3px rgba(0,0,0,.5); }
@media (min-width:468px){ .dl-inner-banner__title{ font-size:20px; line-height:26px } }
@media (min-width:768px){ .dl-inner-banner__title{ font-size:29px; line-height:36px } }
@media (min-width:992px){ .dl-inner-banner__title{ font-size:46px; line-height:52px } }
@media (min-width:1200px){ .dl-inner-banner__title{ font-size:52px; line-height:56px } }
@media (min-width:1441px){ .dl-inner-banner__title{ font-size:60px; line-height:75px } }
```
Use real Gracewood photos at both aspect ratios (desktop ≥468: ~2560×894 for design/custom/service/factory and ~2561×955 for about; mobile: 429×746 crop). Prefer page-specific images passed via `image` prop (e.g. `page.heroImage` for about, factory/workshop photos for `/factory`, category/service photos for `/services`).

### 2.3 Heading system (`.HeadingSec`)

D'LIFE headings are sentence case, **never uppercase**, no eyebrow above. `h1–h5` inside `.HeadingSec`:

| Context | <576 (mobile) | 576–991 | 992–1440 | ≥1441 |
|---|---|---|---|---|
| Default `.HeadingSec h1–h5` | 22/28, **fw 700**, `#000`, **centred** | 28/34, fw 700, centred | **34/38, fw 400**, `#000`, centred | 40/45, fw 400, centred |
| `/company/` `HeadingSection h1` | 22/28 fw 700 `#000` | 28/34 fw 700 `#000` | **34/38 fw 300 `#4c4c4c`** (inner `<span>` fw 700) | 40/45 fw 300 |
| Purple kicker `h6` | 18px fw 500 `#814882`, mb 16 | 20, mb 18 | 22, mb 22 (992) / 24, mb 26 (1200) | 26, mb 28 |
| `#FactorySection h4` | 22/28 fw 700, left | same | **37/38, fw 400, `#000`**, centred (measured 2 lines in 76px) | 37/38 |
| `#DesignListing h3` (row title) | 22, fw 500, mb 15 | 25 (576) / 28 (768) | 31 fw 400 mb 20 (992) / **34/33.6 fw 400 mb 20** (1200) | 37, mb 25 |
| `#HomeInteriorSec h2` (custom row) | 22/33.6, fw 400, `#000`, mb 15 | 26 mb 22 (576) | **32/33.6 fw 400 mb 28** (992) | 37, mb 35 |
| `.procedureSec h2` | hidden (header repeats it) | hidden | 25 fw 500 mb 15 (992) / 28 mb 20 (1200) | 30, mb 25 |

- Heading paragraphs (`.HeadingSec .infoBx p`) are **16px/26px `#4c4c4c`, `text-align: justify`** at 1440 (15/22 on mobile; base `p` 15/22 `#000` justify; ≥576 lh 26; ≥1200 16/26, mb 30; ≥1681 17).
- `designPage #DesignSec .HeadingSec`: inline padding `0 75px` at 1200–1440 (content 1170), `0 125px` ≥1441; h1 mb 30; h2 (inside `.interiorSec`) mb 65.
- AOS: headings/blocks carry `data-aos="fade-up"` (clone = existing `Reveal` component, 100px travel, 0.7s).

**Our `SectionHeading` (`src/components/ui/Section.tsx:32–69`) gaps:** eyebrow always rendered; `text-display-md font-normal uppercase` → measured **36.8px / 44.16px, uppercase, fw 400**; left-aligned with `md:flex-row md:items-end md:justify-between`; description 15px non-justified, max-w-3xl; mb 32/44 vs D'LIFE's per-section margins; **mobile stays left-aligned uppercase 24px** vs D'LIFE **centred bold 22/28**.

**Fix:** add a D'LIFE-mode heading (new `DlHeading` or `variant="dl"` on `SectionHeading`) — no eyebrow, centred on all breakpoints, `normal-case`, `text-[22px] leading-[28px] font-bold min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:text-[34px] min-[992px]:leading-[38px] min-[992px]:font-normal min-[1441px]:text-[40px] min-[1441px]:leading-[45px] text-black`, description `mt-4 text-[15px] leading-[22px] text-[#4c4c4c] text-justify min-[576px]:leading-[26px] min-[1200px]:text-base`. Remove `uppercase` and eyebrows from all headings on these five pages (eyebrows exist nowhere on D'LIFE's pages).

### 2.4 Body copy, lists & inline links

| Token | D'LIFE |
|---|---|
| Paragraph | 15/22 `<576`, 15/26 `576–1199`, **16/26 `≥1200`** (17px ≥1681); inside sections `#4c4c4c`, `text-align: justify` (self-justified multi-line paragraphs, no hyphenation); in custom-made even row `#000`. |
| Bullet list (`#DesignListing`) | li **19px/32px** `#4c4c4c`, `padding-left:20px`, 6px circle `#814882` at `left:0; top:14px`, gap 5px between items; ul `margin-bottom:25px`. |
| Bullet list (`#HomeInteriorSec`) | li **18px/30px** `#4c4c4c`, `padding-left:20px`, **7px circle `#814882`**, gap 10px; ul mb 36. |
| Bullets on mobile | 15px/26px (design rows) / 15px/30px (custom rows). |
| Button labels | 13px/500, white, single line. |
| Links | inline text links inherit colour + underline; D'LIFE body copy uses no green/check icons. |

Ours: `prose-gracewood` is 17px/1.75 `#4c4c4c`, non-justified, h2 uppercase 28px; lists in sections use lucide `Check` icons (green `text-success` or purple) with 14–15px text; cards use `text-sm` 14px descriptions. To match, body lists move to plain purple dots at 18–19px/30–32px and paragraphs to 16/26 justified.

### 2.5 Buttons (`.btn` / `.MainBtn` / `.ComnBtn` + `.hoveranim`)

| Property | <468 | ≥468 (incl. 1440) | ≥992 | ≥1681 |
|---|---|---|---|---|
| Height | 38px | **45px** | 45px | 50px |
| Padding | 9px 15px | 9px 10px | **9px 20px** | 9px 20px |
| Radius | 5px | **8px** | 8px | 8px |
| Font | 12px / 500 | **13px / 500**, lh ~19.5px (1.5) | same | 18px / 500 |
| Border | 1px solid `#814882` | same | same | same |
| BG / text | `#814882` / `#fff` | same | same | same |
| Width | `fit-content`; auto margin when centred; left in split rows (centred ≤576) | | | |

Hover (`.hoveranim`): `::before` overlay `#996c9a` (later rule overrides `#814882`), `scaleX(0)` origin right → `scaleX(1)` origin left, **0.6s ease**; label in `span` at `z-index:1`; text stays white. (Our existing `.btn-sweep` in `globals.css:316–338` is an exact match for this animation — reuse it.)

There is **no yellow/brass button** and no outline/ghost button anywhere on these D'LIFE pages. There are no button icons (no arrow glyphs).

**Ours:** `ButtonLink` (`src/components/ui/Button.tsx`) variants `brass`/`whatsapp`/`outline`/`primary` with sizes `sm/md/lg` (min-h 36/44/50, text 13/14/15, radius 8px). Hero buttons use `brass` (yellow `#fcc524`) and `outline`; CtaBand submit uses `brass`; service detail uses `brass` + `whatsapp`; card links are text "Learn more ↗". **Fix:** add a `variant="dl"` / `DlButton` matching the table above (no shadow, no icon, 45px at ≥468, 13px/500, radius 8 at ≥468 / radius 5 at <468) and use it for every CTA on these five pages. Note D'LIFE's base button is *purple* `#814882`; brass/yellow should be reserved for other pages or removed from these.

### 2.6 Section rhythm & backgrounds (desktop 1440 / mobile 390)

| Section | BG | Padding @1440 | Padding @390 | 576 | 1441 |
|---|---|---|---|---|---|
| `.companyPage .HeadingSection` | `#fff` | 60 / 94 | 35 / 30 | 48 / 68 | 78 / 118 |
| `.companyPage #InteriorSec` | `#f8f8f8` | 48 / 54 | 0 / 45 | 0 / 48 | 72 / 58 |
| `.companyPage #ImplementationSec` | `#fff` | 68 / 64 | 36 / 40 | 50 / 52 | 88 / 76 |
| `.companyPage #FactorySection` | `#f8f8f8` | 70 / 90 | 38 / 0 | 55 / 0 | 90 / 102 |
| `.companyPage #FactoryDiscount` | `#fff` | 68 / 80 | 38 / 30 | 50 / 50 | 88 / 116 |
| `.companyPage #BranchLocation` | `#f8f8f8` | 80 / 72 | 0 / 32 | 0 / 48 | 80 / 72 |
| `.companyPage #customerSupport` | `#fff` | 86 / 86 | 46 / 46 | 60 / 62 | 108 / 86 |
| `.designPage #DesignSec` | `#fff` | 60 / 90 | 35 / 30 | 45 / 60 | 75 / 120 |
| `.customHomePage #custom-made-home` | `#fff` | 70 / 90 | 35 / 60 | 50 / 75 | 95 / 105 |
| `.customHomePage #HomeInteriorSec` row 1 (odd) | `#f8f8f8` | 95 / 90 | 44 / 42 | 56 / 60 | 115 / 105 |
| `.customHomePage #HomeInteriorSec` row 2 (even) | `#fff` | 90 / 100 | 40 / 36 | 56 / 60 | 100 / 110 |
| `.procedurePage #Procedures` | `#f8f8f8` | 60 / 80 | 44 / 40 | 40 / 65 | 75 / 95 |

Ours `Section`: `py-12 md:py-20` = 48 / 80 everywhere; `tone="dark"` = `#4c4c4c` (not used by D'LIFE on these pages).

### 2.7 Modal enquiry pattern (`.jobPopup`)

Every CTA (`Discuss Your Requirements`, `Meet Our Interior Designer`, `Get 100% Customized Interiors`, `Reach Us to Avail 30% Discount`, etc.) is an `<a class="btn …">` opening a Bootstrap modal with a **context-specific title** ("Discuss Your Requirements", "Meet Our Interior Designer", "Get Customized Home Interiors", …). Spec at 1440:

- Dialog width: **450px** at 1200–1550, 500px ≥768, 600px ≥1551; vertically centred; `.modal-content` radius **10px**, border 0.
- Header: padding `24px 0 18px`, margin `0 40px` (1200–1550), `border-bottom:1px solid #ccc`; title **20px / 500 `#000`**; close icon 20px.
- Body: padding `25px 40px 40px`; helper line "Please fill out the enquiry below" centred; fields stacked full-width, **height 50px, padding 10px 20px**, 10px gaps, placeholders only: `Name`, `Contact Number 1`, `Contact Number 2` (optional), `Email Address`, `Project Location`; submit `.MainBtn` **full width, 45px, 15px**, margin-top 12px.
- Mobile: header padding `25px 0 20px` margin `0 25px`, title 19px; body padding `25px 25px 40px`; full-width dialog.

**Ours:** no enquiry modal exists. Lead capture is inline (`LeadForm` compact/full inside `CtaBand`, `/services/[slug]` enquiry section, `/factory` visit section). A new client `EnquiryModal` + `ModalButton` is needed to match the construction while keeping the existing lead pipeline (reuse `LeadForm` `variant="compact"` inside the dialog body, or wire its submit to the same endpoint with Name / Mobile / Email / City / Requirement + consent).

### 2.8 Imagery & motion conventions

- Photos are **square-cornered**, `object-fit: cover`, flush to the 50% column or container edge; no card borders/shadows around content blocks.
- Shadows appear only on floating widgets: company slider card `0 3px 30px rgba(0,0,0,.10)`; discount poster card `0 3px 30px rgba(0,0,0,.08)`.
- Radii: **0** for sections/images/cards/list rows; **8px** buttons; **10px** slider card + modal; **50%** circles.
- Reveal: AOS fade-up (already mirrored by `Reveal`). Hover: button sweep 0.6s; mosaic tile invert + 1.1 zoom 0.5s; step circles turn `#814882` 0.3s.
- Fixed right rail + `Free Estimate` tab (shared header/footer audit — not repeated here).

### 2.9 Gracewood shared primitives — current vs D'LIFE

| Primitive | File | Current | D'LIFE equivalent | Action |
|---|---|---|---|---|
| `PageHero` | `src/components/layout/PageHero.tsx` | banner with crumbs/eyebrow/title/desc/actions; min-h 600/503 | `#InnerBanner` title-only (or image-only on company) | Add D'LIFE mode; pass only two-line title |
| `SectionHeading` | `src/components/ui/Section.tsx` | eyebrow + uppercase 36.8px left heading | `.HeadingSec` sentence-case 34/38 fw400 centred, 22/28 fw700 mobile, no eyebrow | Add `DlHeading` (or `variant="dl"`) |
| `Section` | `src/components/ui/Section.tsx` | `py-12 md:py-20`, tones white/sand/dark | varied padding, white/`#f8f8f8` only | Use explicit padding classes per section |
| `ProcessSteps` | `src/components/sections/ProcessSteps.tsx` | 40px numbered circles, 5-col, 18px/14px text, left | 5×100px icon circles + progress arrow line + 3s fill, 15/22 fw300 centred text (design strip); or 5×185px label circles + synced auto card (company slider) | Build `DesignSteps` + `CompanyStepSlider`; stop using numeric circles on these pages |
| `CtaBand` | `src/components/sections/CtaBand.tsx` | full purple band + inline form (561px @1440 / 1063px @390) | not present — CTAs open modal; page ends in content section → footer | Remove from these 5 pages; replace with `ModalButton` |
| `ServiceCard` | `src/components/cards/Cards.tsx:268` | bordered text card (number, h3 20px, 14px tagline, "Learn more ↗") | 6-tile photo mosaic with 58px/900 uppercase overlay titles + invert/zoom hover | Replace on `/services` with `MosaicTiles`; drop from `/services/[slug]` |
| `prose-gracewood` | `globals.css:482` | 17px/1.75, h2 uppercase 28px | 16/26 justify `#4c4c4c`; headings sentence case 34/38 | About page stops using prose layout |
| `Button` | `src/components/ui/Button.tsx` | brass/outline/whatsapp/primary with shadow, 14–15px | single purple 45px/13px button, hover sweep `.6s` | Add D'LIFE button variant (`DlButton`) |
| `container-page` | `globals.css:151` | 15–30px gutter, max 1380 | 20 / 60 / 100px gutter, no cap | Update gutters (§2.1) |
| `Reveal` | `src/components/ui/Reveal.tsx` | AOS fade-up 100px, 0.7s | AOS fade-up | Keep; apply on split rows/tiles |

---

## 3. D'LIFE `/company/` → Gracewood `/about`

### 3.1 Section map

| # | D'LIFE selector | y @1440 | height @1440 | height @390 | BG | what it is |
|---|---|---|---|---|---|---|
| 1 | `#InnerBanner` | 0 | 537 | 678 | photo | Image-only banner (no caption) |
| 2 | `.HeadingSection` | 537 | 379 | 507 | `#fff` | Welcome h1 + purple h6 tagline + justified lead paragraph |
| 3 | `#InteriorSec` | 916 | 503 | 954 | `#f8f8f8` | 50/50 photo + heading + body + CTA (mobile: photo above text) |
| 4 | `#ImplementationSec` | 1419 | 915 | 814 | `#fff` | "Just One Company…" + 5-circle synced slider + closing paragraph |
| 5 | `#FactorySection` | 2334 | 399 | 410 | `#f8f8f8` | Factory h4 37px + justified paragraph (+ 2-col photo grid in CSS) |
| 6 | `#FactoryDiscount` | 2733 | 789 | 916 | `#fff` | Elevated white poster card 395×506 + comparison chart 640×409 + centred CTA |
| 7 | `#BranchLocation` | 3522 | 542 | 707 | `#f8f8f8` | 50/50 text + CTA / photo 652×390 (mobile: photo above text) |
| 8 | `#customerSupport` | 4064 | 422 | 545 | `#fff` | Centred support heading + paragraph + centred CTA |
| 9 | `footer` | 4486 | 1025 | 1707 | `#f8f8f8` | Showroom mega-footer (shared, out of scope) |

Total 5511 desktop / 7236 mobile.

### 3.2 Spec per section

#### 3.2.1 `#InnerBanner` (image only)
- Full-bleed image banner, **no caption**, no overlay text; height = image ratio (2561×955 desktop → 537px at 1440; 429×746 mobile → 678px at 390). Container padding does not apply (image is 100vw).
- Header sits transparent over it (already handled by `hero-under-header` / fixed header in Gracewood).

#### 3.2.2 `.HeadingSection` (welcome block)
- White, `padding: 60px 0 94px` at 1440 (35/30 mobile; 48/68 ≥576; 78/118 ≥1441).
- `.HeadingSec.cntr` centred, max-width 1455, spans container content (x 60–1380).
- **h1** "WELCOME TO <span>D'LIFE INTERIORS</span>": 34px/38px, **weight 300**, `#4c4c4c`, `margin-bottom: 12px` at 1440 (8px base, 10px ≥576); inner `<span>` weight 700. On mobile (`≤992`): weight 700, `#000`, 22/28 (28/34 ≥576), centred.
- **h6** purple kicker "#BringHappinessInside®": `#814882`, **24px, weight 500**, lh normal (computed 19.2px), `margin-bottom: 26px` at 1440 (18/mb16 mobile → 20/18 ≥576 → 22/22 ≥992 → 24/26 ≥1200 → 26/28 ≥1441). Centred, normal case.
- **Paragraph** (`.infoBx p`): 16px/26px, `#4c4c4c`, `text-align: justify`, full content width 1320 (5 lines = 130px at 1440). Mobile 15/22 justified (374px tall = 17 lines).
- Measured stack: h1 y 597–635, h6 y 647–666, p y 692–822, section ends 916.

#### 3.2.3 `#InteriorSec` (split image + text, `#f8f8f8`)
- BG `#f8f8f8`; padding `48px 0 54px` at 1440 (mobile `0 0 45px`; 576 `0 0 48px`; ≥1200 `48 0 54`; ≥1441 `72 0 58`).
- `.listingSec`: flex wrap; two 50% columns (660px each at 1440), inner content 401px tall (row height = right column content).
  - **Left `.Lftsec`**: width 50%, `padding-right: 24px` (all widths) → image **636×401**, `object-fit: cover`, square corners, x 60.
  - **Right `.Ritsec`**: width 50%, `padding-left: 52px; padding-right: 15px` at 1200–1440 (74px/30px ≥1441) → text x 772, width 593. At `≤1200px` it gets `margin-top: 38px`.
    - **h3** "Best Interior Design Company in India": 28px (30px ≥1441), **weight 400**, lh 1.2 (33.6), `#212529`, `margin-bottom: 22px` (base 22 fw500; 24 ≥576; 26 fw400 ≥992; 28/mb22 ≥1200). Mobile **22px, fw 500, lh 24, mb 30, left**.
    - **`.infoBx`**: `margin-bottom: 30px`; at 1200–1360 **height 135px, overflow auto**, at 1360–1550 **height 230px, padding-right 16px, overflow auto** (live page scrolls its 338px paragraph inside 230px!), 1551–1680 height 254px, ≥1681 auto. Paragraph 16/26 `#4c4c4c` justified, inline links underlined. **Recommendation:** ship the intended un-clipped text (no inner scroll — the overflow box is an artifact that clips copy) but keep the column geometry.
    - **CTA** `.btn.ComnBtn.hoveranim`: `margin-top: 25px` (35px ≥468, 55px ≥992) → measured y 1280 (13px below the 230px info box + its 30px margin), 202×45, label "Discuss Your Requirements" → modal. On mobile (`≤992`) button is centred.
- **Mobile (`<1200px`):** `.Lftsec` hidden; a `.mobSec` block **above the container** shows the same photo full-bleed (763×481 natural ratio → 390×246), `data-aos="fade-up"`. Measured mobile section 954px: image 246 + text (h3 48 + 30 + body 374 + button) + 45 bottom padding. Text padding comes from container (20px).

#### 3.2.4 `#ImplementationSec` ("Just One Company…" + 5-circle slider)
- White; `padding: 68px 0 64px` at 1440 (36/40 mobile; 50/52 ≥576; 88/76 ≥1441).
- **`.HeadingSec.cntr h3`** two lines via `<br>`: "Just One Company for / Interior Design, Production & Implementation" — 34px/38px fw 400 `#4c4c4c` centred, `margin-bottom: 56px` (30px mobile; at 576–991 = 56? base 30, ≥576 56). Measured y 1487–1563.
- **`.implementSec`**: max-width **1330px** centred, relative.
  - **Thumbnail strip (`.ThumbSplide`)** — 5 items: `Consultation`, `Interior Design`, `Production`, `Execution`, `After Sales Service`.
    - Strip `padding-top: 96px` at 1200–1440 (56 base → 66 ≥576 → 76 ≥768 → 86 ≥992 → 96 ≥1200 → 106 ≥1441).
    - Horizontal hairline: 1px `#e2e2e2` full width at the top of the strip (i.e. 96px above the circles) via `::before` pseudo-element; slight overflow to viewport edges.
    - Each **circle `.roundBx`**: **185×185px at 992–1440** (100 @370–467, 125 @468, 145 @576, 165 @768, 205 @1441, 235 @1551), border 1px `#e2e2e2`, centred label **18px** (`#4c4c4c`; 11 base, 14 ≥576, 16 ≥768, 18 ≥992, 20 ≥1441, 23 ≥1551), padding 10px, `transition: .4s all`. Slides are 20% width with `padding: 0 7px` → at 1440 circles at x = 67, 266, 465, 664, 863, y = 1715.
    - Each circle has a **1px `#e2e2e2` vertical connector** above it (`::before`, width 1px, height = strip padding-top 96px, top −96px, centred) reaching the horizontal hairline (diagram-tree look from the heading to the five circles).
    - **Active state (`.is-active`)**: circle `background:#814882`, label `#fff`, and a downward chevron/arrow SVG (16×14 base scaling to 31×28px; ≈26×24 at 1200–1440) revealed at circle bottom (`::after`, bottom −24px), pointing at the card below.
    - Splide config: `perPage: 5, isNavigation: true, arrows: false, pagination: false, cover: true, rewind: true, interval: 2500; breakpoint <992: perPage 3`.
  - **Content card (`.MainSplide`)**: white, **max-width 455px**, centred, `margin-top: 56px` (35 mobile, 44 ≥576, 56 ≥992), **padding 42px 50px** (28px 20px 42px mobile; 34px 46px ≥576), **border-radius 10px**, `box-shadow: 0 3px 30px rgba(0,0,0,.10)`, overflow hidden. Measured 455×108 at x 493, y 1956. Slides cross-fade (`opacity 0 → 1`, `.4s all`), text 16px/24px `#4c4c4c` **justified** (15/25 mobile). Synced to the thumbnails, **autoplay loop, update on move, interval 2500ms**.
  - **`.infoBox`** below: `margin-top: 64px`; paragraph 17px/28px `#4c4c4c` justified (x 60–1380, 4 lines = 112px, y 2128), `margin-bottom: 30px` (base p rule).
- **Live-page state:** Splide never initialised → circles/card are invisible; only the heading, blank ~280px band (y 1619–2128 inside the section), and the paragraph render. Build the **working** version.
- **Mobile (<992):** strip shows 3 circles per view (perPage 3, `cover`, swipeable); circles 100px at 390, strip top 56px (connector lines 56px); card full container width 350px, `margin-top 35px`, `padding 28px 20px 42px`; then `infoBox` `margin-top: 64px` (measured card y 2480, h 95).

#### 3.2.5 `#FactorySection` (factory story block — reuse on `/factory`)
- BG `#f8f8f8`; `padding: 70px 0 90px` at 1440 (38/0 mobile, 55/0 ≥576, 70/90 ≥992, 90/102 ≥1441).
- `.container > .cntSec` max-width **1365px** centred.
- **`.HeadingSec.cntr`**: `margin-bottom: 35px` (18/25/35 responsive).
  - **h4** two lines "Large, Fully Equipped Modular Furniture / Factories": **37px, weight 400, line-height 38px, `#000`**, centred at ≥992; mobile **22/28 fw 700 left-aligned**; `<br>` hidden below desktop. `margin-bottom: 35px` at 1440.
  - **p**: 16/26 `#4c4c4c` justified (4 lines = 104px at 1440).
- **`.imgListing`** (photo grid — empty on live page, styles exist):
  - Flex wrap; **1 column `<768`**, **2 columns ≥768**; item widths 50%.
  - Gaps: 6px @576, 10px @768 (margin −5px / padding 5px), 16px @992, **26px @1441** (margin/padding 13px); at 1440 the measured rule is margin −5px padding 5px (13px kick-in is ≥1441).
  - Cell heights: 390px @576–767 → 440 @768 → 500 @992 → **560 @1200–1440** → 595 @1441 → 630 @1551. `img { object-fit: cover; width/height: 100% }`. Below 576 images are natural aspect (`height:auto`).
  - Measured desktop section: heading 76 + mb 35 + p 104 = 215, + mb 40 → content 255; section = 70+255+90 (without grid) = 399. With a 2-col grid the section grows by grid height (~2 rows × 560 + gaps for 4 images).

#### 3.2.6 `#FactoryDiscount` (factory-direct comparison)
- White; `padding: 68px 0 80px` at 1440 (38/30 mobile; 50/50 ≥576; 88/116 ≥1441).
- **`.discountSec`** max-width **1320px**, flex wrap:
  - **`.lftSec`**: width **395px** at 1440 (360 mobile, 375 ≥576, 410 ≥1441). Inside `.imgBx`: **white card 395×506**, `padding: 60px 65px`, `background:#fff`, `box-shadow: 0 3px 30px rgba(0,0,0,.08)`, image `object-fit: contain` (infographic poster, 100% w/h). Measured x 60, y 2801.
  - **`.ritSec`**: width `calc(100% − 395px)`, `display:flex; align-items:center; padding-left: 95px` at 1200–1440 (60px ≥768, 144px ≥1441). Image max-width **640px** centred at 1440 (500 base, 610 ≥576, 640 ≥992, 768 ≥1441) → measured 640×409 at x 645, y 2850. (Comparative bar chart: dark bar vs purple bar, axis labels.)
  - **CTA** `.btn.ComnBtn.hoveranim` centred (`margin: auto`), `margin-top: 90px` at ≥992 (50px base): "Reach Us to Avail 30% Discount" → modal. Measured y 3397, 225×45.
- **Mobile:** poster card 360×506 centred (`margin-bottom: 30px`), chart full width below, button centred `margin-top: 50px`; section 916px tall at 390.
- **Gracewood adaptation:** replace D'LIFE's 30%-discount poster/chart with a Gracewood **factory-direct value block** in the same geometry — e.g. left white poster card "BUY DIRECT FROM GRACEWOOD FACTORY / NO DEALER MARGINS" and right CSS/SVG bar comparison ("Retail / dealer quote" vs "Gracewood factory-direct") plus the CTA "Get Factory-Direct Pricing" → estimate/modal. Do not copy the 30% claim.

#### 3.2.7 `#BranchLocation` (locations split)
- BG `#f8f8f8`; `padding: 80px 0 72px` at 1200–1440 (mobile `0 0 32px`, ≥576 `0 0 48px`). Note: top padding 0 on mobile because `.mobSec` image sits flush at the top.
- **Mobile `<1200px`:** `.mobSec > .imgBx` image shown first, full width, height **255px** base / 300px ≥576 / 390px ≥768, `object-fit: cover`; then container text.
- **Desktop `.row`:** two `col-xl-6` (660 each), zero gutter beyond Bootstrap row? measured left col x 60 w 652, right image x 728 w 652 (24px gap).
  - **Left `.branchLft`**: `padding-right: 40px` (measured), max content 612.
    - h3 "Easily Accessible Branch Locations": **34/38 fw 400 `#000`**, left, `margin-bottom: 30px`.
    - p: 16/26 `#4c4c4c` justified (7 lines = 182px), `margin-bottom: 28px`.
    - CTA `.btn`: "View Our Branch Locations" 199×45 at y 3880 (left aligned), → link (not modal here; links to `/contacts/`).
  - **Right `.branchRit > .imgBx`**: **652×390** (height 390 at 992–1440; 300 ≥576; 255 base), `object-fit: cover`, `data-aos="fade-up"`. Top-aligned with text (y 3602).
- **Mobile:** image 255px tall above text (at 390), heading 22/28 fw700 centred (global `.HeadingSec` rule), paragraph 15/22 justified, CTA centred, 32px bottom padding (measured mobile section 707 = 255 image + 420 text/CTA + 32).
- **Gracewood adaptation:** Gracewood has one factory + service areas (no 29 branches). Keep the exact split geometry with honest copy — e.g. "Visit Our Factory & Experience Centre" (or "Serving Homes Across South Tamil Nadu & Kerala") + paragraph + button "View Our Locations & Service Areas" → `/locations`; right photo of the showroom/factory.

#### 3.2.8 `#customerSupport` (support / trust close)
- White; `padding: 86px 0 86px` at 992–1440 (46/46 mobile; 60/62 ≥576; 108/86 ≥1441).
- `.HeadingSec.cntr` max-width 1455:
  - h3 "Customer Support & After Sales Service": **34/38 fw 400 `#4c4c4c`**, centred, `margin-bottom: 28px`; mobile left aligned, **fw 500**, 22px.
  - p: 16/26 justified `#4c4c4c`, `margin-bottom: 35px` (4 lines = 104px).
  - CTA `.btn`: centred ("Meet Our Design Consultant"), 205×45, y 4355 → modal. Mobile centred.
- Section ends → footer (no CTA band, no form).

### 3.3 Our `/about` today

**Files:** `src/app/(frontend)/about/page.tsx` (21 lines) renders `<CmsPage slug="about" />`; `src/components/layout/CmsPage.tsx`; CMS data from `pages` collection (fields: `title`, `eyebrow`, `heroHeading`, `heroSubheading`, `heroImage`, `content` Lexical — see `src/collections/Pages.ts`). Current record: eyebrow "Our story", heading "Precision wood fabrication, built on trust.", subheading 3-line paragraph; `content` = 2 paragraphs + h2 "What we stand for" + 5-item bullet list + h2 "Where we work" + p + h2 "Visit us" + p.

**Current section map:**

| # | Selector / component | y @1440 | h @1440 | h @390 | Details |
|---|---|---|---|---|---|
| 1 | `PageHero` | 0 | 503 | 600 | crumbs "Home › About Gracewood Industry", eyebrow "OUR STORY", h1 52/57.2 fw 500 1 line, description 16px white/85; auto banner image from gallery pool (`bg #2b172c` + gradient) |
| 2 | `Section tone="canvas"` (`py-12 md:py-20`) | 503 | 1048 | 1924 | `.container-page grid gap-12 lg:grid-cols-[minmax(0,1fr)_300px]`; left `div.max-w-[68ch]` with `prose-gracewood` (17px/1.75 `#4c4c4c`; h2 uppercase 28px fw400 mt 2em; `ul` disc pl 20; li gap .35em); right sticky `<aside class="space-y-5 lg:sticky lg:top-28">`: beige card (`bg #f8f0e7 border #e2e2e2 rounded-card p-6`) "FREE ESTIMATE / Know your budget in under a minute / 14px copy / full-width purple button "Start estimate →"" + white card "EXPLORE" with 5 arrow-less text links (link-underline) |
| 3 | `CtaBand` | 1551 | 561 | 1063 | `bg-evergreen` + radial gradients + `.bg-grain`; eyebrow, uppercase h2 36.8px 2 lines, 3 check points, phone + WhatsApp buttons, hours/address line; right white `LeadForm` card "Request a callback" (Name, Mobile, consent checkbox, SLA note, yellow submit) |
| 4 | Footer | 2112 | 687 | 823 | shared |

Measured headings: h1 52px/57.2 fw500 white at x 60 y 282; prose h2 28/33.6 fw 400 uppercase at x 60 (content width 611px, col 1fr), aside h2 20/28 fw 500; CtaBand h2 36.8/44.16 fw400 uppercase white. Zero photos in the page body.

### 3.4 Gap matrix — `/about` vs `/company/`

| Area | D'LIFE `/company/` | Gracewood `/about` | Severity |
|---|---|---|---|
| Banner | image-only 537px @1440 / 678 @390, no text | photo + crumbs + eyebrow + h1 + paragraph, 503/600 | High |
| Intro | centred h1 (34/38 fw300 `#4c4c4c`, span fw700) + purple h6 24/500 + justified paragraph in 379px block | left 17px prose, no welcome heading/kicker, no centred layout | High |
| Images | 3 large photos (split image, network/office photo, showroom photo) + 2-col factory photo grid style | none in body | High |
| Sections | 8 distinct full-width bands (`#fff`/`#f8f8f8` alternating) | 2 stacked blocks (prose section + purple CTA band) | High |
| Interactive | 5-circle auto-advancing synced slider (2500ms) | none | High |
| Value/pillars | bullets 18/30 purple dots in split rows | 5-item disc list, 17px/1.75 inline in prose | Medium |
| CTAs | 4 inline purple 45px buttons, all opening modals | 1 "Start estimate →" button in aside + CtaBand form + WhatsApp/phone | High |
| Aside / extra | none | sticky beige promo card + explore card + CtaBand + section padding-left mismatch (`max-w-[68ch]` on 17px = 68ch ≈ 578px vs D'LIFE 1320 centered) | High |
| Typography | justified 16/26 `#4c4c4c`; sentence-case headings | 17/1.75 left aligned; uppercase prose h2 | Medium |
| Mobile | full-bleed images above text, centred bold 22/28 headings, 2-col factory grid, 15/22 justified copy | hero 600px with 30px h1 + eyebrow/crumbs/desc; single column prose then aside then 1063px CtaBand | High |
| CTA band | absent | 561px purple band + form | High |

### 3.5 Prioritized fix list — `/about`

**P0 — page construction (rewrite `src/app/(frontend)/about/page.tsx`; keep `CmsPage` for `/privacy-policy` and `/terms`)**

Use a bespoke page composed of D'LIFE sections (content from the existing CMS record first paragraphs + new copy arrays, same pattern as `design-and-build/page.tsx` uses const arrays):

1. **Banner (image only).** Render a new `InnerBanner` (or `PageHero` with `variant="imageOnly"`), passing `page.heroImage`/a factory/team photo, `aspect-[429/746] min-[468px]:aspect-[2561/955]`, no children, and `mt-[calc(var(--header-h)*-1)]` so the transparent header overlays it. No H1 here — the H1 moves to the welcome block (SEO H1 present on page).
2. **Welcome block (`#HeadingSection`)** — `bg-white pt-[35px] pb-[30px] min-[576px]:pt-12 min-[576px]:pb-[68px] min-[992px]:pt-[60px] min-[992px]:pb-[94px] min-[1441px]:pt-[78px] min-[1441px]:pb-[118px]`; centred `max-w-[1455px] mx-auto text-center`:
   - `<h1 className="text-[22px] leading-[28px] font-bold text-black min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:text-[34px] min-[992px]:leading-[38px] min-[992px]:font-light min-[992px]:text-[#4c4c4c]">WELCOME TO <span className="font-bold">GRACEWOOD INDUSTRY</span></h1>` + `mb-[12px]`.
   - `<p className="text-[18px] font-medium leading-[1.2] text-[#814882] mb-4 min-[576px]:text-xl min-[992px]:text-[22px] min-[992px]:mb-[22px] min-[1200px]:text-[24px] min-[1200px]:mb-[26px] min-[1441px]:text-[26px]">#BuiltOnPrecision</p>` (or "#FactoryDirectInteriors").
   - Lead paragraph `<p className="text-[15px] leading-[22px] text-[#4c4c4c] text-justify min-[576px]:leading-[26px] min-[1200px]:text-base">` — the existing 2 intro paragraphs from `page.content` (or fields).
3. **Split interior section (`#InteriorSec`)** — `bg-[#f8f8f8] pt-0 pb-[45px] min-[576px]:pb-12 min-[1200px]:pt-12 min-[1200px]:pb-[54px] min-[1441px]:pt-[72px] min-[1441px]:pb-[58px]`. Mobile: full-bleed photo first (`<div className="min-[1200px]:hidden aspect-[763/481] relative"><SmartImage …/></div>`); desktop 2-col grid `min-[1200px]:grid-cols-2` inside container: left `pr-6` with `aspect-[763/481]` image; right `min-[1200px]:pl-[52px] min-[1200px]:pr-[15px] min-[1441px]:pl-[74px] min-[1441px]:pr-[30px] min-[1200px]:mt-0 mt-[38px]`: `h3 className="text-[22px] leading-[24px] font-medium mb-[30px] min-[576px]:text-2xl min-[992px]:text-[26px] min-[992px]:font-normal min-[1200px]:text-[28px] min-[1200px]:leading-[1.2] min-[1200px]:mb-[22px] min-[1441px]:text-[30px] text-[#212529]"` ("Best Interior Design Company in Kanyakumari" / "Interior Design & Manufacturing, Under One Roof"), justified `p`, then `DlButton` "Discuss Your Requirements" (modal) with `mt-[25px] min-[468px]:mt-[35px] min-[992px]:mt-[55px]`, centred `<992`.
4. **Company step slider (`#ImplementationSec`)** — white section `pt-9 pb-10 min-[576px]:pt-[50px] min-[576px]:pb-[52px] min-[992px]:pt-[68px] min-[992px]:pb-16 min-[1441px]:pt-[88px] min-[1441px]:pb-[76px]`; centred h3 2-line "Just One Company for<br/>Interior Design, Production & Implementation" (`34/38 fw400 #4c4c4c mb-[30px] min-[576px]:mb-14`); new client component `CompanyStepSlider` (`max-w-[1330px] mx-auto`) implementing §3.2.4 with five steps (Consultation / Interior Design / Production / Execution / After Sales Service) and Gracewood copy from the existing intro/PILLARS; closing justified paragraph `mt-16 text-[17px] leading-[28px] text-[#4c4c4c] text-justify`.
5. **Factory block (`#FactorySection`)** — `bg-[#f8f8f8] pt-[38px] pb-0 min-[576px]:pt-[55px] min-[992px]:pt-[70px] min-[992px]:pb-[90px] min-[1441px]:pt-[90px] min-[1441px]:pb-[102px]`; inner `max-w-[1365px] mx-auto`; centred h4 "A Fully Equipped, In-House Modular Furniture Factory" (`text-[22px] leading-[28px] font-bold text-black text-left min-[992px]:text-[37px] min-[992px]:leading-[38px] min-[992px]:font-normal min-[992px]:text-center mb-[18px] min-[992px]:mb-[35px]`), justified paragraph (`text-[#4c4c4c]`), then 2-col tall photo grid `grid grid-cols-1 min-[768px]:grid-cols-2 gap-[6px] min-[768px]:gap-[10px] min-[992px]:gap-4 min-[1441px]:gap-[26px]` with cells `h-[390px] min-[768px]:h-[440px] min-[992px]:h-[500px] min-[1200px]:h-[560px] min-[1441px]:h-[595px]` and `SmartImage` cover (4 factory photos: CNC, cold press, edge banding, assembly).
6. **Factory-direct comparison (`#FactoryDiscount`)** — white `pt-[38px] pb-[30px] min-[576px]:pt-[50px] min-[576px]:pb-[50px] min-[992px]:pt-[68px] min-[992px]:pb-20 min-[1441px]:pt-[88px] min-[1441px]:pb-[116px]`; `max-w-[1320px] mx-auto flex flex-wrap`: left `w-[360px] min-[576px]:w-[375px] min-[1441px]:w-[410px] mx-auto mb-[30px] min-[992px]:mb-0` card `h-[506px] bg-white px-[65px] py-[60px] shadow-[0_3px_30px_rgba(0,0,0,.08)]` (poster: either designed SVG/graphic or CSS typographic poster: "BUY DIRECT FROM **GRACEWOOD** FACTORY / NO DEALER MARGINS"); right `flex-1 flex items-center pl-0 min-[768px]:pl-[60px] min-[992px]:pl-[95px] min-[1441px]:pl-[144px]` with CSS comparison bars max-w `[500px] min-[576px]:max-w-[610px] min-[992px]:max-w-[640px] min-[1441px]:max-w-[768px]`; centred `DlButton` "Get Factory-Direct Pricing" `mt-[50px] min-[992px]:mt-[90px]` → modal. (If no appetite for a designed comparison graphic, this is the one section that can be deferred — see P2.)
7. **Locations split (`#BranchLocation`)** — `bg-[#f8f8f8] pt-0 pb-8 min-[576px]:pb-12 min-[1200px]:pt-20 min-[1200px]:pb-[72px]`; mobile image first (`aspect-[16/10] min-[1200px]:hidden` h-[255px] min-[576px]:h-[300px] min-[992px]:h-[390px] object-cover), desktop `grid min-[1200px]:grid-cols-2 gap-6`: left `pr-10`: h3 34/38 fw400 `#000` left mb-[30px] (mobile centred bold 22/28), justified paragraph mb-7, `DlButton` "Explore Our Factory & Locations" → `/locations` (or `/factory`); right `relative h-[390px] min-[1200px]:h-[390px]` image (652×390, showroom/experience centre photo). Copy: "Visit Our Factory & Experience Centre in Nagercoil" — avoid implying 29 branches; mention service across Kanyakumari, Tirunelveli, Thiruvananthapuram.
8. **Support close (`#customerSupport`)** — white `py-[46px] min-[576px]:pt-[60px] min-[576px]:pb-[62px] min-[992px]:py-[86px] min-[1441px]:pt-[108px] min-[1441px]:pb-[86px]`; centred `max-w-[1455px] mx-auto`: h3 "Customer Support & After Sales Service" (`text-[22px] leading-[28px] font-medium text-left min-[992px]:text-center min-[992px]:text-[34px] min-[992px]:leading-[38px] min-[992px]:font-normal min-[992px]:text-[#4c4c4c] mb-4 min-[992px]:mb-7`), paragraph (10-year warranty, lifetime service support, SLA) justified `mb-[35px]`, centred `DlButton` "Meet Our Design Consultant" → modal.
9. **Remove** `<CtaBand>` from about; no `aside`, no beige card, no `prose-gracewood`.

**P1 — supporting**
- Add `#about` specific imagery: pass explicit real photos (factory/CNC, office/consultation, showroom, 4+ factory photos). Source from `getGalleryAlbums()` factory album / media library; never rely on hash-picked banners for this page.
- Add `EnquiryModal` + `DlButton` (shared, §9).
- Ensure `h1` exists once on the page (welcome block) and `InnerBanner` has empty alt.

**P2 — optional**
- Factory-direct poster/chart graphics (can be rendered as pure HTML/CSS or SVG to avoid new image assets).
- JSON-LD: keep `AboutPage` + breadcrumb; about breadcrumb can use "About" → `/about`.

---

## 4. D'LIFE `/design-and-build/` → Gracewood `/design-and-build`

### 4.1 Section map

| # | D'LIFE selector | y @1440 | h @1440 | h @390 | BG | what it is |
|---|---|---|---|---|---|---|
| 1 | `#InnerBanner` | 0 | 503 | 679 | photo | Two-line title banner: "Design, Production & Execution" / "By One Company" |
| 2 | `#DesignSec` | 503 | 500 | 491 | `#fff` | Centred h1 + justified intro; then "100% Customized…" h2 + 5-step icon strip (broken `display:none` live) |
| 3 | `#DesignListing` | 1003 | 1792 | 2634 | rows `#f8f8f8` / `#fff` | 4 alternating 50/50 image/text rows: Design 576px `#f8f8f8` (img left) → Production 406px `#fff` (img right) → Execution 438px `#f8f8f8` (img left) → Project Handover 374px `#fff` (img right) |
| 4 | `footer` | 2795 | 1025 | 1707 | | |

Total 3820 desktop / 5511 mobile.

### 4.2 Spec

#### 4.2.1 `#InnerBanner`
Same component as §2.2; title = `<strong>Design, Production &amp; Execution</strong><br><span>By One Company</span>`; 52/56 @1440, 26/32 @390; caption block bottom 70px above banner bottom @1440 (y 321–433 in 503px), top 277px in 679px @390; white underline 2px on line 1.

#### 4.2.2 `#DesignSec` + 5-step icon strip
- White, `padding: 60px 0 90px` at 1440 (35/30 mobile; 45/60 ≥576; 75/120 ≥1441).
- **Intro `.HeadingSec.cntr`** inline padding `0 75px` at 1200–1440 (`0 35px` at 992–1199; `0 125px` ≥1441) → content 1170 wide at 1440:
  - **h1** "Design 'N' Build": 34/38 fw 400 `#000` centred, `margin-bottom: 30px` (15 base / 22 ≥576 / 30 ≥992 / 38 ≥1441). Mobile: 22/28 **fw 700** centred.
  - **p**: 16/26 `#4c4c4c` justified, 4 lines = 104px at 1440 (2 lines of padding, block y 631–735).
- **`.interiorSec`**: `margin-top: 75px` (55 mobile, 65 ≥576, 75 ≥992, 85 ≥1441).
  - **h2** "100% Customized Home Interiors By Experts": 34/38 fw 400 `#000` centred, `margin-bottom: 65px` (30px `<992`). Measured y 810–848.
  - **`.CompletionSteps`** (intended; live `display:none` → 75px+ whitespace before row 1): 5 equal columns (`Talk to our Interior Designer & Get an Estimate`, `Detailed Drawing and Approval`, `Production at Own Factories`, `Material Delivery & Execution`, `On Time Project Hand Over`), each `.Step` centred:
    - **`.Round`**: white circle, **1px solid `#707070`**, centred icon (SVG/line icon, **max-width 50px** at ≤1441; 75px base; 40px ≤576; 36px ≤468; 28px ≤370), transition `.3s`. Diameter: 70 base → 84 ≥370 → 94 ≥468 → **100px at 1200–1440** (150 at 992–1199, 165 ≥1441); `margin-bottom: 25px` at 1200–1440 (15/18/25/35 responsive).
    - **Icon**: black line icon on white; **`.active` / `:hover` → circle `#814882`, icon inverted white** (`filter: invert(1) brightness(22)` for `<img>`; for lucide use `text-white` + `stroke-[1.5]`).
    - **`.Txt`**: **15px/22px, fw 300, `#000`**, centred, 2 lines with `<br>` (21/28 ≥1441; 19/26 768–1199; 14/20 428–767; 12/18 base). Measured 15/22.
    - **`.Progrs`** (all steps except last): horizontal 1px `#000` line starting at the right edge of the circle and running to the next circle: `position:absolute; top:36.5px; left: calc(100% − 105px); width: calc(100% − 75px)` at 1200–1440; arrow chevron `border-top/right 1px solid #000`, rotated 45°, **18×18px** at right end (`top:50%`), 28px at 992–1199, 22px at 768; line drawn by `::before` (static black 1px) and `.line` overlay (`height:1px; background:#814882; width:0%`).
    - **Active behaviour**: `.Step.active .Progrs .line { width: 100%; transition: all 3s }` and `.active .Progrs .Arrow { border-color:#814882; transition-delay: 3s }` — i.e. cycle the `.active` class through the 5 steps every 3s: the active circle fills purple, its icon inverts, and its connector line fills purple left→right over 3s then its arrow turns purple; last step has no connector. Hovering any step fills its circle purple.
  - Measured desktop geometry: heading y 810, steps occupy y 913–1003 region (section ends 1003); at 390 the strip is inside the 491px `#DesignSec` section.
- **Mobile:** intro padding 20px, h1 22/28 fw700 centred, p 15/22 justified; h2 22/28 fw700; strip: either horizontal scroll/carousel of 5 steps (D'LIFE's hidden owl was a carousel with `owl-stage-outer { overflow: visible }` at ≤400) or 1-col vertical stack with the same circles/icons/text — recommend a snap-scroll horizontal carousel at <992 and 5-col grid at ≥992 (do not hide it).

#### 4.2.3 `#DesignListing` — four alternating full-width rows
Each row = `<section class="item"><div class="dListBx"><div class="container"><div class="row">[img col][text col]</div></div></div></section>`.

| Row | Title | BG | Column order @≥992 | Image size (measured @1440) |
|---|---|---|---|---|
| 1 (odd) | Design | `#f8f8f8` | image left, text right | 660×576 at x 60, y 1003 |
| 2 (even) | Production | `#fff` | text left, image right (`flex-direction: row-reverse`) | 660×406 at x 720, y 1578 |
| 3 (odd) | Execution | `#f8f8f8` | image left, text right | 660×438 at x 60, y 1984 |
| 4 (even) | Project Handover | `#fff` | text left, image right | 660×374 at x 720, y 2421 |

- **Container** padding 60px; `.row` no gutters, columns 50% (660px), zero padding → image is flush to the 60px container edge, x 60–720 (or 720–1380); text column starts immediately at 720 with its own inner padding. Image `width/height: 100%; object-fit: cover` (height = the taller column; text drives height 374–576px).
- **Text column `.cnts`**: `height:100%; display:flex; flex-wrap:wrap; align-content:center` (vertically centred); paddings @1440:
  - odd rows (text right): `padding: 35px 0 45px 35px` (at 1441: 45/0/65/45)
  - even rows (text left): `padding: 35px 45px 45px 0` (at 1441: 45/70/65/0)
  - measured text x = 755 (odd: 720+35) or x = 60 (even, content width 615 = 660−45).
- **h3**: 34px (lh 1.2 → 33.6), **fw 400**, `#000`, `margin-bottom: 20px` (37px/25mb ≥1441; 22 fw500 mb15 mobile; 25 ≥576; 28 ≥768; 31 fw400 mb20 ≥992).
- **ul**: `margin-bottom: 25px` (35px `<992`); **li**: **19px/32px, `#4c4c4c`, `padding-left: 20px`**, position relative, 5px gap between items; `::before` **6×6px circle `#814882`, radius 50%, left 0, top 14px**; last li no mb. (mobile: 15/26, tablet 17/28 @768, 18/30 @992).
- **CTA `.MainBtn.hoveranim`**: 45px, 13px/500, purple, radius 8, padding 9×20, no icon, left aligned inside text column at ≥576; **centred below 576**.
  - Row 1: "Meet Our Interior Designer" (196×45, y 1488) → modal "Meet Our Interior Designer"
  - Row 2: "Get Customized Home Interiors" (225×45, y 1894) → modal
  - Row 3: "Plan an Interior Project" (175×45, y 2331) → modal
  - Row 4: "Deal Directly with the Company" (223×45, y 2705) → modal
- **AOS**: `.imgBx` fade-up, `.cnts` fade-up.
- **Mobile (`<992`)**: `.container` padding 0 (image is 100vw full-bleed); columns stack — **image first on all four rows** (image natural ratio full width), then text `.cnts` `padding: 38px 20px`; h3 22/28 fw 500 mb 15; li 15/26; CTA centred; row order stays Design → Production → Execution → Project Handover. Measured mobile `#DesignListing` = 2634px tall.
- No CTA band after the last row; footer follows directly.

### 4.3 Our `/design-and-build` today

**File:** `src/app/(frontend)/design-and-build/page.tsx` (187 lines). Data constants `PILLARS` (Design/Production/Execution/Handover, each 1 tagline + 4 bullet points, lucide icon), `COMPARISON` (5 rows).

**Current section map:**

| # | Block | y @1440 | h @1440 | h @390 | Details |
|---|---|---|---|---|---|
| 1 | `PageHero` | 0 | **562** | 600 | crumbs "Home › Design 'N' Build"; eyebrow "DESIGN 'N' BUILD"; h1 52/57.2 fw500 2 lines ("One team from first sketch" + em "to final handover."), description 16px 3 lines; buttons: brass "Get a free estimate" (yellow) + outline "Talk to a designer"; auto gallery banner, dark gradient |
| 2 | `Section tone="canvas"` "Four pillars" | 562 | 980 | 1688 | eyebrow "FOUR PILLARS" purple 12px; `SectionHeading` left: h2 36.8/44.16 fw400 uppercase 2 lines, desc 15px; `grid gap-5 md:grid-cols-2` of 4 cards (`rounded-card border border-line bg-card p-6 md:p-8`): 48px purple square icon tile (brass icon) + "01" brass + h3 24/32 fw500; tagline purple 16px medium; 4 bullets with green `Check` 14px icons, 15px text; hover none |
| 3 | `Section tone="sand"` "How it works" | 1542 | 497 | 989 | centred `SectionHeading` eyebrow "HOW IT WORKS", h2 36.8/44.16 uppercase; `ProcessSteps`: 5 cols, 40px numbered circles `border-brass/50 bg-card` text brass-dark 18px, 1px line, h3 18/28 fw500 at mt-4, p 14px `leading-relaxed`; mobile single column list (gap 28) |
| 4 | `Section tone="canvas"` "Why it matters" | 2038 | 834 | 954 | eyebrow "WHY IT MATTERS", h2 36.8/44.16 uppercase left, desc; bordered `rounded-card` comparison table (min-w 680, horizontal scroll; header row bg canvas; "What matters" 12px uppercase muted; "Gracewood Design 'N' Build" 18px purple; 5 rows with green checks and muted "typical"); mobile note 12px; dashed `border-brass/50 bg-sand/60` banner with `ClipboardList` icon + "Prefer a ready-made starting point? …" + purple button "View packages →" |
| 5 | `CtaBand` | 2872 | 561 | 1091 | eyebrow "START WITH A CONVERSATION", h2 36.8/44.16 uppercase 3 lines, 3 checks, phone + WhatsApp, hours/address, callback form (Name, Mobile, consent, yellow submit) |
| 6 | footer | 3433 | 688 | 823 | |

### 4.4 Gap matrix — `/design-and-build`

| Area | D'LIFE | Gracewood | Severity |
|---|---|---|---|
| Banner | 503px fixed ratio, two-line `strong`+`span` title only, white underline; mobile 679px | 562px; crumbs, eyebrow, 3-line desc, 2 buttons (yellow + outline) | High |
| Section 1 | white `#DesignSec`: centred h1 34/38 fw400 "Design 'N' Build" + justified 1170px paragraph → h2 34/38 + 5-step icon strip (100px circles, connectors, arrows, 3s purple fill) | white: eyebrow + left uppercase h2 36.8 + 2×2 bordered pillar cards (icon tiles, numbers, green checks, taglines) | High |
| Rows | 4 full-width alternating 50/50 image/text rows (`#f8f8f8`/`#fff`), 660px flush images, h3 34/400, 19/32 bullet list with purple dots, purple 45px CTA | no such rows; content in cards + sand steps section + table | High |
| Steps | 100px icon circles, centred 15/22 fw300 labels, animated connector arrow line | sand section, 40px numbered circles, 18px/14px left text | High |
| Extra blocks | none | "Why it matters" comparison table + dashed package teaser; 561px purple `CtaBand` with form | High |
| Buttons | purple 45px / 13px / radius 8 / sweep; no icons | yellow brass 50px, outline, green WhatsApp, arrow icon | Medium |
| Headings | sentence case, centred, 34/38, mobile 22/28 bold | uppercase 36.8/44.16 with purple eyebrows | Medium |
| Imagery | 4 large row photos (design sketches, factory, installation, handover) + banner | none in body | High |
| Mobile | full-bleed image then 38/20-padded text, centred CTA, h3 22/28 fw500, 2634px rows section | long card stack + table + 1063px CTA band | High |

### 4.5 Prioritized fix list — `/design-and-build`

**P0 — rewrite `src/app/(frontend)/design-and-build/page.tsx` body to the D'LIFE `designPage` construction**

1. **`PageHero`**: pass only the two-line title — `<strong>Design, Production &amp; Execution</strong>` + second line `By One Company` — remove `eyebrow`, `description`, `crumbs`, `children`; explicit `image` (drafting/workshop/design photo). Expected rendered height 503 @1440, 679 @390, title 52/56 / 26/32, line 1 2px white underline, line 2 fw300, bottom offset 70px desktop.
2. **`#DesignSec`**: `bg-white pt-[35px] pb-[30px] min-[576px]:pt-[45px] min-[576px]:pb-[60px] min-[992px]:pt-[60px] min-[992px]:pb-[90px] min-[1441px]:pt-[75px] min-[1441px]:pb-[120px]`.
   - Intro block `mx-auto max-w-[1170px] px-5 min-[768px]:px-0`: `h1` "Design 'N' Build" (`text-[22px] leading-[28px] font-bold text-black text-center min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:text-[34px] min-[992px]:leading-[38px] min-[992px]:font-normal mb-[15px] min-[576px]:mb-[22px] min-[992px]:mb-[30px] min-[1441px]:mb-[38px]`); paragraph (reuse existing hero description copy) `text-[15px] leading-[22px] text-[#4c4c4c] text-justify min-[576px]:leading-[26px] min-[1200px]:text-base`.
   - `.interiorSec` `mt-[55px] min-[576px]:mt-[65px] min-[992px]:mt-[75px] min-[1441px]:mt-[85px]`: `h2` "100% Customized Home Interiors By Experts" (same heading classes as h1, `mb-[30px] min-[992px]:mb-[65px]`).
   - New client component **`DesignSteps`** (`src/components/dl/DesignSteps.tsx`) implementing §4.2.2: 5 columns at ≥992; each step has `Round` (100px at 1200–1440: `size-[94px] min-[468px]:size-[94px] min-[992px]:size-[150px] min-[1200px]:size-[100px] min-[1441px]:size-[165px]`, `rounded-full border border-[#707070]`, active `bg-[#814882]`, icon lucide `MessagesSquare`, `PencilRuler`, `Factory`, `Truck`, `KeyRound` at `size-[36px] min-[1200px]:size-[50px]`, `stroke-[1.25]`, white on active) + label (`text-[12px] leading-[18px] min-[428px]:text-sm min-[768px]:text-[19px] min-[768px]:leading-[26px] min-[1200px]:text-[15px] min-[1200px]:leading-[22px] min-[1441px]:text-[21px] font-light text-black text-center`) + connector (`hidden min-[992px]:block absolute top-[36.5px] left-[calc(100%-105px)] w-[calc(100%-75px)] h-px bg-black` with child fill `bg-[#814882] transition-[width] duration-[3000ms] ease-linear` width 0→100% when active and a 18px rotated-square arrow at right, border turning purple after 3s). Cycle `active` every 3000ms; pause on hover/focus; respect `prefers-reduced-motion` (no auto-cycle, show all lines static). On `<992`: horizontal snap rail of step cards (or 5-row stack) with circles 94px, labels 14–19px; never hidden.
   - Step labels (D'LIFE: Talk to our Interior Designer & Get an Estimate / Detailed Drawing and Approval / Production at Own Factories / Material Delivery & Execution / On Time Project Hand Over). Gracewood copy can mirror PROCESS_STEPS titles or D'LIFE-style two-line labels.
3. **`#DesignListing`** — new component **`DlSplitRow`** (or `src/components/dl/DesignRows.tsx`) rendering the 4 rows from `PILLARS` (reuse `PILLARS[i].points` as the 4 bullets; add a 5th handover point if wanted) with row config:
   - Row 1 Design — `bg-[#f8f8f8]`, image left, bullets, CTA "Meet Our Interior Designer" (modal). Image: drafting/layout photo.
   - Row 2 Production — `bg-white`, `min-[992px]:flex-row-reverse` (text left / image right), CTA "Get Customized Home Interiors".
   - Row 3 Execution — `bg-[#f8f8f8]`, image left, CTA "Plan an Interior Project".
   - Row 4 Project Handover — `bg-white`, text left / image right, CTA "Deal Directly with the Company".
   - Each row: `<div class="container">` → `flex flex-col min-[992px]:flex-row` (row-reverse on even) → image `relative w-full min-[992px]:w-1/2 shrink-0 aspect-[16/9] min-[992px]:aspect-auto min-[992px]:min-h-[374px]` with `SmartImage` cover (image stretches to row height; set min-heights 576/460/438/374 or let content drive with `items-stretch`), text col `flex w-full min-[992px]:w-1/2 flex-col justify-center px-5 py-[38px] min-[992px]:py-[35px] min-[992px]:pb-[45px] min-[992px]:pl-[35px] min-[992px]:pr-0` (even rows: `min-[992px]:pl-0 min-[992px]:pr-[45px]`).
   - `h3`: `text-[22px] leading-[28px] font-medium text-black mb-[15px] min-[576px]:text-[25px] min-[768px]:text-[28px] min-[992px]:text-[31px] min-[992px]:font-normal min-[992px]:mb-5 min-[1200px]:text-[34px] min-[1200px]:leading-[1.2] min-[1441px]:text-[37px]`.
   - `ul`: `mb-[35px] min-[992px]:mb-[25px] space-y-[5px]`; `li`: `relative pl-5 text-[15px] leading-[26px] text-[#4c4c4c] min-[768px]:text-[17px] min-[768px]:leading-[28px] min-[992px]:text-lg min-[992px]:leading-[30px] min-[1200px]:text-[19px] min-[1200px]:leading-8` + `before:absolute before:left-0 before:top-[10px] min-[992px]:before:top-[14px] before:size-1.5 before:rounded-full before:bg-[#814882]`.
   - CTA: `DlButton` `self-center min-[576px]:self-start` (centred on mobile, left ≥576).
   - Mobile: image full-bleed (container has no horizontal padding for this section below 992: wrap rows in full-width containers: text block gets `px-5`), image first in all rows, text padding `38px 20px`.
4. **Remove** the Four Pillars card grid, the sand `ProcessSteps` section, the "Why it matters" comparison table + package teaser box, and `CtaBand` from this page. (Package cross-sell can live on `/offers`; if business wants a link, put "View packages" as a purple button in row 4 or a small text link — not as a new section.)
5. Keep `<JsonLd>` (breadcrumb, Service, HowTo) — HowTo step names should match the new 5 step labels.

**P1**
- Buy/provide the 4 row photos (sketch/design consultation, factory/CNC, installation, handover/walkthrough) — real Gracewood photos, 1320×~900 minimum, subject right-of-centre considering crops to 660×374–576.
- Remove the yellow hero button & outline button (they disappear with the banner rebuild).
- Verify mobile order/sizing at 390: banner 679px, h1 22/28 fw700, h2 22/28 fw700, steps visible, row image 390×~220 above text, bullets 15/26, centred CTA.

**P2**
- Optional subtle AOS stagger per D'LIFE (`data-aos="fade-up"` on image and text col separately).

---

## 5. D'LIFE `/custom-made/` → Gracewood `/services`

### 5.1 Section map

| # | D'LIFE selector | y @1440 | h @1440 | h @390 | BG | what it is |
|---|---|---|---|---|---|---|
| 1 | `#InnerBanner` | 0 | 503 | 679 | photo | Title: `<strong>Long-lasting Home Interiors</strong><br><span>Tailored to Fulfill Your Needs</span>` |
| 2 | `#custom-made-home` | 503 | 1284 | 957 | `#fff` | Centred h1 + justified paragraph + 6-tile photo mosaic (desktop pinwheel / mobile 2×3 grid) |
| 3 | `#HomeInteriorSec` | 1787 | 1428 | 1973 | `#f8f8f8` then `#fff` | Row 1: image left / "Why Customized Home Interiors?" bullets + CTA (798px). Row 2: "Give a Personalized Touch…" paragraph + CTA / image right (631px) |
| 4 | `footer` | 3215 | 1025 | 1707 | | |

Total 4240 desktop / 5316 mobile.

### 5.2 Spec

#### 5.2.1 `#InnerBanner`
Same banner component (§2.2), 503px @1440 (ratio ≈ 2.86:1), 679px @390; title 52/56 @1440, 26/32 @390; caption bottom 70px above banner bottom at 1440; strong fw500 + 2px white underline, span fw300.

#### 5.2.2 `#custom-made-home` (intro + 6-tile mosaic)
- White; `padding: 70px 0 90px` at 1440 (35/60 mobile; 50/75 ≥576; 70/90 ≥992; 95/105 ≥1441).
- **h1** "Custom-Made Home Interiors": 34/38 fw 400 `#000`, centred, no bottom margin; sits y 573–611 (70px below section top). Mobile 22/28 fw 700 centred. (`HeadingSec` margin-bottom 0; h1→p gap 35px at 1440.)
- **Paragraph** `.infoBx p`: max-width 1455 auto, 16/26 `#4c4c4c` justified, y 646–776 (5 lines = 130px at 1440). Mobile 15/22 justified.
- **Mosaic `.interiorListing`**: `margin-top: 55px` (65px ≥992).
  - **Desktop (`≥992`) `.boxDesk > .GridFlxs`**: height **860px at 1200–1440** (720px 992–1199, 990 ≥1441, 1160 ≥1551); width 1324px at x 58 (container 1320 + 4px bleed), 2px padding per tile side = **4px gutters** (`margin:-2px` on wrap). Grid: left column 62% (821px), right column 38% (503px).
    - Left col: **top-left wide tile** = 100% col width × 33% height → **LIVING 817×280 at x 60, y 841**; below it a 50/50 split × 67% height → **BEDROOM 406×282 (x 60, y 1124)** stacked over **KITCHEN 406×282 (x 60, y 1412)** in the left half, and **PARTITION 406×572 (x 470, y 1124)** spanning both rows in the right half.
    - Right col: **DINING 499×564 at x 881, y 841 (66% height)** over **KIDSROOM 499×288 at x 881, y 1408 (34% height)**.
    - Every tile is `<a class="Box">` wrapping `.ImgBox` (relative, overflow hidden, bg `#fff`, image 100% cover, `transition: all .5s`) + `.Title` centred via `top:50%; left:50%; translate(-50%,-50%)`: **Roboto 900, uppercase, white, 58px at 1200–1440** (46 ≥992, 64 ≥1441, 72 ≥1551, 80 ≥1681), `line-height: normal`, no letter-spacing.
    - **Hover**: `.ImgBox` background white; `img { opacity:.2; transform: scale(1.1); transition: all .5s }`; `.Title { color:#814882; transition: all .5s }` (image washes out to white, purple title).
    - Links: each tile → its category/service page (D'LIFE → `/custom-made/products/{living-room,bedroom,kitchen,living-room/living-dining-partition,dining-room,kids-room}/`).
    - Section bottom padding after grid: 90px → section ends 1787.
  - **Mobile (`<992`) `.boxMob > .customMadeListing`**: 2-col flex-wrap, margin −2px, **4px gaps**, 6 tiles in order living, bedroom, kitchen, partition, dining, kidsroom; each tile width 50%, **height 146px `<576`**, 190px ≥576, 240px ≥768; title 26px base, **32px ≥390**, 38px ≥468, 40px ≥576, 42px ≥768 (same 900 weight/white/hover as desktop; no scale on touch unless hover supported). Measured at 390: 3 rows × ~146px → grid ≈ 450px from y 1082 to 1532; section ends 1636.

#### 5.2.3 `#HomeInteriorSec` (two alternating split rows, 50/50)
`.interiorListing > .item` (row) → optional `.mobSec` image (mobile only) + `.container > .interorSec` flex wrap; columns 50% at `≥1200` (660px each), stacked below.

**Row 1 — "Why Customized Home Interiors?" (odd, `#f8f8f8`)**
- BG `#f8f8f8`; `.interorSec` `padding: 95px 0 90px` at 1200–1440 (44/42 mobile; 56/60 ≥576; 115/105 ≥1441).
- **Left image** `.lftSec` x 60, w 660, `padding-right: 56px` → photo **604×613** (y 1882–2495), `object-fit: cover`, square; `data-aos="fade-up"`.
- **Right text** `.ritSec` x 720, w 660 (visual right inset ~60–70px; content measure ≈590px), vertically centred:
  - **h2** "Why Customized Home Interiors?" 32px/33.6px, **fw 400**, `#000`, `margin-bottom: 28px` (22/33.6 fw400 mb 15 `<576`; 26/33.6 mb 22 ≥576; 37 mb 35 ≥1441). Measured y 1882–1916.
  - **ul** `margin-bottom: 36px` (`28px` mobile, 32 ≥576, 40 ≥1441); **li**: 18px/30px `#4c4c4c` (15/30 mobile, 16 ≥576, 20/30 ≥1441), `padding-left: 20px`, gap `10px`; `::before` **7px circle `#814882`**, left 0, `top: 11px` (8px ≥576); no marker on last li. 9 bullets measured y 1943–2413.
  - **CTA `.MainBtn.hoveranim`**: "Get 100% Customized Interiors", 222×45 at x 720, y 2449 (i.e. 36px after list), left aligned (centred ≤576), → modal.

**Row 2 — "Give a Personalized Touch to Your Dream Home" (even, `#fff`, reversed)**
- BG `#fff`; `.interorSec` `padding: 90px 0 100px` at 1200–1440 (40/36 mobile; 56/60 ≥576; 100/110 ≥1441); `flex-direction: row-reverse` at `≥992` → **text left, image right**.
- **Text** `.ritSec` x 60, w 660, `padding-right: 70px` → content 590px, vertically centred:
  - **h2** 32px/33.6px, fw 400, `#000`, `margin-bottom: 28px`, 2 lines (y 2692–2759).
  - **Paragraph** `.infoBx p`: 16px/26px, justified, `margin-bottom: 30px` (9 lines = 234px, y 2788–3022). (CSS: 15/25 mobile; 16/26 ≥576; 18/28 ≥992; 20/30 ≥1441. Measured 16/26 at 1440, `#000`.)
  - **CTA `.MainBtn`**: "Reach Our Expert Designer", 198×45 at x 60, y 3052, left aligned (centred ≤576) → modal.
- **Image** `.lftSec` x 720 y 2674, w 660, **660×441**, `object-fit: cover`.

**Mobile (`<1200`) for both rows:** `.lftSec` hidden; `.mobSec` photo **above** the container, full-bleed 100vw, natural ratio (≈763×481 → 390×246); text block padded by 20px container gutters; h2 22/33.6 fw 400 left mb 15; list 15/30 gap 10; paragraph 15/25; CTA centred at ≤576 (38px high, radius 5, 12px). Measured mobile `#HomeInteriorSec` = 1973px total.

### 5.3 Our `/services` today

**File:** `src/app/(frontend)/services/page.tsx` (76 lines). Data `getServices()` (6 services: CNC Cutting, Panel Processing, Furniture Manufacturing, Kitchen & Wardrobes, Assembly, Quality Control).

| # | Block | y @1440 | h @1440 | h @390 | Details |
|---|---|---|---|---|---|
| 1 | `PageHero` | 0 | 503 | 600 | crumbs "Home › Services"; eyebrow "WHAT WE DO"; h1 52/57.2 fw500 2 lines ("Complete wood fabrication:" + em "under one roof."); description 16px 2 lines; **no CTA**; auto gallery banner, gradient |
| 2 | `Section tone="canvas"` "Our expertise" | 503 | 819 | 1831 | left `SectionHeading`: eyebrow "OUR EXPERTISE", uppercase h2 36.8/44.16 "SIX SERVICES THAT BUILD YOUR HOME", desc 15px 2 lines max-w-3xl; `grid gap-5 sm:grid-cols-2 lg:grid-cols-3` of 6 `ServiceCard` (`Cards.tsx:268`): white bordered `rounded-card` card `p-6`, brass "01" 14px, h3 20/28 fw500 mt-3, tagline 14px `flex-1`, "Learn more ↗" purple 14px semibold mt-5; hover `-translate-y-1 border-brass/50 shadow-soft`; **no images**; mobile 1-col, cards ~270px each |
| 3 | `Section tone="sand"` "How we work" | 1322 | 497 | 989 | centred eyebrow "HOW WE WORK", uppercase h2 36.8/44.16, `ProcessSteps` 5 numbered 40px circles in 5 cols (mobile vertical list) — identical to §4.3 |
| 4 | `CtaBand` | 1819 | 561 | 1066 | purple band + callback form |
| 5 | footer | 2380 | 688 | 823 | |

### 5.4 Gap matrix — `/services` vs `/custom-made/`

| Area | D'LIFE `/custom-made/` | Gracewood `/services` | Severity |
|---|---|---|---|
| Banner | two-line title (52/56, underline line 1), no crumbs/eyebrow/desc | crumbs + eyebrow + h1 + desc; 600px mobile | High |
| Intro | centred h1 34/38 fw400 + justified 1320px paragraph, 70px top padding | left uppercase h2 with eyebrow + desc, no centred intro | High |
| Visual grid | 6-tile full-bleed photo mosaic (860px tall at 1440; 2-col/6-row on mobile), 58px/900 uppercase white titles, invert+zoom hover, huge purple-on-white title on hover | 6 text-only bordered cards 3×2 with 20px titles, "Learn more ↗" text, no photos | High |
| Value rows | two alternating 50/50 rows (`#f8f8f8` image+bullets+CTA; white paragraph+CTA+image reversed), 18/30 bullets w/ 7px purple dots, purple 45px CTAs | numbered 5-step section on sand (`ProcessSteps`), no value rows, no images | High |
| Steps | none on custom-made | sand "How we work" numbered circles | Medium (move to service detail, restyle there) |
| CTA band | absent | 561px purple band + form | High |
| Headings | sentence case, no eyebrows, centred 34/38, mobile 22/28 bold | uppercase 36.8/44.16 left + eyebrows | Medium |
| Type | 16/26 justify; 15/22 mobile | 15px left desc, 14px card copy | Medium |
| Mobile | 679px banner; mosaic 2-col 146px tiles (32px titles); full-bleed row images above text; centred bold headings | 600px banner with 4 text overlays; 1831px tall card stack; 989px steps; 1066px CTA band | High |

### 5.5 Prioritized fix list — `/services`

**P0 — rewrite `src/app/(frontend)/services/page.tsx` to `customHomePage` construction**

1. **`PageHero`**: title-only two lines — `<strong>Complete Wood Fabrication</strong><br><span>Under One Roof</span>` (or D'LIFE-style "Long-lasting Home Interiors / Tailored to Your Needs" adapted); remove crumbs/eyebrow/description; explicit banner image (workshop/joinery photo, ratio ≈2.86:1 desktop + 429×746 mobile). Target 503px @1440, 679px @390.
2. **`#custom-made-home`** — `bg-white pt-[35px] pb-[60px] min-[576px]:pt-[50px] min-[576px]:pb-[75px] min-[992px]:pt-[70px] min-[992px]:pb-[90px] min-[1441px]:pt-[95px] min-[1441px]:pb-[105px]`:
   - Centred `h1` "Custom-Made Interiors & Wood Components" (or "Custom-Made Home Interiors"): `text-center text-[22px] leading-[28px] font-bold text-black min-[576px]:text-[28px] min-[576px]:leading-[34px] min-[992px]:text-[34px] min-[992px]:leading-[38px] min-[992px]:font-normal`.
   - Intro paragraph `mt-[15px] min-[576px]:mt-[25px] min-[992px]:mt-[35px] mx-auto max-w-[1455px] text-[15px] leading-[22px] text-[#4c4c4c] text-justify min-[576px]:leading-[26px] min-[1200px]:text-base` (adapt current SectionHeading description: "Whether you are a homeowner planning interiors or an architect, builder or hotel sourcing precision components…").
   - New component **`MosaicTiles`** (`src/components/dl/MosaicTiles.tsx`) implementing §5.2.2 with 6 tiles mapped to the real services (link to `/services/{slug}`):
     - Recommended 6 labels (short, uppercase, must fit 406px tiles at 58px/900): e.g. `CNC CUTTING` (wide top-left), `PANELS` or `PANEL PROCESSING`, `FURNITURE`, `WARDROBES` / `KITCHEN`, `ASSEMBLY`, `QUALITY` — or if labels are long, reduce desktop title to `text-[clamp(26px,3.6vw,58px)]`; alternatively map the 6 tiles to room categories (`/products/*`: Living, Bedroom, Kitchen, Partition, Dining, Kids Room) with `usePathname`-independent links, exactly matching D'LIFE, and show the service cards elsewhere. **Best parity:** use the 6 room-category tiles from `/products` (the same 6 labels D'LIFE uses) OR 6 service tiles; pick one, keep the geometry exact.
     - Desktop pinwheel geometry: wrap `relative mx-[-2px] hidden h-[720px] min-[992px]:block min-[1200px]:h-[860px] min-[1441px]:h-[990px] min-[1551px]:h-[1160px]`; left col `w-[62%] h-full` with top tile `h-[33%]`, then two half-width columns each `h-[67%]` — second column holds two stacked 50% tiles (bedroom/kitchen), third holds one tall tile (partition); right col `w-[38%] h-full` with 66% (dining) + 34% (kidsroom); each tile `p-[2px]`; `.Box` relative block h-full overflow-hidden bg-white; image `absolute inset-0 object-cover transition-all duration-500 group-hover:scale-[1.1] group-hover:opacity-20`; title `absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center font-black uppercase leading-none text-white transition-colors duration-500 group-hover:text-[#814882] text-[46px] min-[1200px]:text-[58px] min-[1441px]:text-[64px] min-[1551px]:text-[72px] min-[1681px]:text-[80px]` (use `group` on the anchor; if hover:opacity-20 leaves a white bg, add `bg-white` on `.Box`).
     - Mobile mosaic: `grid grid-cols-2 gap-1 min-[992px]:hidden`; tiles `relative h-[146px] min-[576px]:h-[190px] min-[768px]:h-[240px] overflow-hidden`; titles `text-[26px] min-[390px]:text-[32px] min-[468px]:text-[38px] min-[576px]:text-[40px] min-[768px]:text-[42px] font-black uppercase text-white`.
     - Section margin-top: `mt-[55px] min-[992px]:mt-[65px]`.
3. **`#HomeInteriorSec`** — two alternating rows built with a new **`DlValueRow`** (`src/components/dl/DlValueRow.tsx`) implementing §5.2.3:
   - **Row 1** (`bg-[#f8f8f8]`): mobile image `relative aspect-[763/481] min-[1200px]:hidden` + `SmartImage`; desktop grid `min-[1200px]:grid-cols-2` inside container: left `min-[1200px]:pr-14` image `min-h-[520px] h-full` (target 604×613; `aspect-[604/613]`), right text `flex flex-col justify-center py-0`: `h2` "Why Customized Interiors?" (classes as §5.2.3: `text-[22px] leading-[33.6px] font-normal text-black mb-[15px] min-[576px]:text-[26px] min-[576px]:mb-[22px] min-[992px]:text-[32px] min-[992px]:mb-7 min-[1441px]:text-[37px]`), `ul` 9 bullets (`space-y-2.5 mb-9 min-[1441px]:mb-10`), each `relative pl-5 text-[15px] leading-[30px] text-[#4c4c4c] min-[576px]:text-base min-[992px]:text-lg min-[1441px]:text-xl before:absolute before:left-0 before:top-[11px] min-[576px]:before:top-2 before:size-[7px] before:rounded-full before:bg-[#814882]`; CTA `DlButton` "Get 100% Customized Interiors" (modal) `self-center min-[576px]:self-start`. Row padding: `pt-11 pb-[42px] min-[576px]:pt-14 min-[576px]:pb-[60px] min-[1200px]:pt-[95px] min-[1200px]:pb-[90px] min-[1441px]:pt-[115px] min-[1441px]:pb-[105px]`. Copy = why custom-made / factory-direct interiors.
   - **Row 2** (`bg-white`, reversed): `min-[1200px]:flex-row-reverse`; text left `min-[1200px]:pr-[70px]` (max-w-[590px]): `h2` "Give a Personalized Touch to Your Dream Home" (or Gracewood equivalent), paragraph 16/26 justified `mb-[30px]` (`text-[15px] leading-[25px] min-[576px]:text-base min-[576px]:leading-[26px] min-[992px]:text-lg min-[992px]:leading-[28px] min-[1441px]:text-xl min-[1441px]:leading-[30px]`), CTA "Reach Our Expert Designer" (modal); image right `aspect-[660/441]`. Padding: `pt-10 pb-9 min-[576px]:pt-14 min-[576px]:pb-[60px] min-[1200px]:pt-[90px] min-[1200px]:pb-[100px] min-[1441px]:pt-[100px] min-[1441px]:pb-[110px]`.
   - Mobile images full-bleed above text, text inside container (20px gutters), CTA centred `<576`.
4. **Remove** the `ServiceCard` grid, the sand `ProcessSteps` section and `CtaBand` from `/services`. (The 5-step strip now belongs on `/services/[slug]`; the comparison/process content can live there too.)
5. Keep `<JsonLd>` ItemList + breadcrumb.

**P1**
- Provide 6+6 photos: six landscape/portrait tiles that crop well at the pinwheel ratios (wide 817×280, square-ish 406×282, tall 406×572, large 499×564, wide 499×288; mobile crops 2:1-ish at 146px height) + one 604×613 and one 660×441 row photo. Use `service.heroImage` / category `heroImage` via `SmartImage` with explicit `sizes` and `priority` for the first tile.
- Copy: 9 bullets for the "Why customized" row (from current value props / custom-made benefits), ~9-line paragraph (≈520 chars) for the "personalized touch" row.

**P2**
- Hover polish: 0.5s transitions on tile img/title; `prefers-reduced-motion` already neutralises via `globals.css` transition reset? (the global reduced-motion block only targets certain classes — add group-hover transitions to the existing reduce rule or rely on Tailwind's `motion-reduce:` variants).

---

## 6. Service detail `/services/[slug]` (e.g. `/services/cnc-cutting`) vs D'LIFE custom-made/design primitives

D'LIFE has **no service-detail page**; the nearest constructions are the `/custom-made/` split rows + mosaic and the `/design-and-build/` intro + 5-step icon strip. Target = assemble `/services/[slug]` from those same primitives so it feels native to the D'LIFE system rather than a separate card+form template.

### 6.1 Our `/services/[slug]` today

**File:** `src/app/(frontend)/services/[slug]/page.tsx` (157 lines). Data: `service` (name, slug, tagline, heroImage, description, features[]), `others` (5 other services), `site`, `leadSettings`.

| # | Block | y @1440 | h @1440 | h @390 | Details |
|---|---|---|---|---|---|
| 1 | `PageHero` | 0 | 503 | 600 | crumbs "Home › Services › CNC Cutting"; eyebrow "SERVICE"; h1 52/57.2 fw500 1 line "CNC Cutting"; description 16px 2 lines (tagline); buttons: brass "Get a free quote" + WhatsApp green "WhatsApp us"; auto gallery banner |
| 2 | Split section | 503 | 664 | 1114 | `Section tone="canvas" className="py-12 md:py-16"`; container `grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start`: left image `aspect-[16/10] rounded-panel border border-line` (x 60? width 678? measured img 678×? at 1440: x 60..738? from screenshot x≈40/1000 → 57..740) + `p mt-7 text-lg leading-relaxed` (18px); right `rounded-card border border-line bg-card p-6 md:p-8`: h2 24/32 fw500 "What we offer", 6 bullets with 20px green-check circles (15px text), divider, outline phone button + ghost "Homeowner? Get an estimate →" |
| 3 | Process | 1167 | 465 | 989 | sand, `py-12 md:py-16`; centred eyebrow "OUR PROCESS", uppercase h2 36.8/44.16 2 lines "HOW YOUR ORDER MOVES THROUGH THE FACTORY"; `ProcessSteps` (40px numbered circles, 5 cols; mobile vertical) |
| 4 | Enquiry | 1632 | 445 | 803 | white `py-12 md:py-16` id `#service-enquiry`; `grid lg:grid-cols-[0.85fr_1.15fr]`: left eyebrow "REQUEST A QUOTE", h2 38.4/42.24 fw500 "Tell us about your cnc cutting requirement" (lower-cased service name!), p 16px; right `LeadForm variant="compact"` card (title 24/32 "Get a quote for CNC Cutting", Name, Mobile, consent, SLA note, **yellow** submit "Request a quote") |
| 5 | More services | 2077 | 418 | 629 | sand `py-12 md:py-16`; left SectionHeading eyebrow "MORE SERVICES", uppercase h2 36.8/44.16 "EXPLORE WHAT ELSE WE DO"; `grid gap-3 sm:grid-cols-2 lg:grid-cols-3` of 5 small bordered links (title 18px, 12px line-clamp-1 tagline, brass arrow →); hover border-brass/60 |
| 6 | `CtaBand` | 2495 | 561 | 1063 | purple band + callback form |
| 7 | footer | 3056 | 687 | 823 | |

### 6.2 Target construction (D'LIFE primitives applied to service detail)

1. **InnerBanner** (503 @1440 / 679 @390): `<strong>{service.name}</strong><br><span>{short 2nd line from tagline}</span>` — 52/56, underline on line 1, no crumbs/eyebrow/buttons.
2. **Intro block** (`#custom-made-home` style, compact): white, `pt-[35px] pb-0 min-[576px]:pt-[50px] min-[992px]:pt-[70px]`, centred `h1` `{service.name}` 34/38 fw400 (mobile 22/28 bold) + justified paragraph (service.description, 16/26 `#4c4c4c`, max-w-[1455px]).
3. **Row A ("What we offer")** — `#HomeInteriorSec` odd row: `bg-[#f8f8f8]`, padding 95/90 at 1200; image left (604×613; `service.heroImage` or relevant workshop photo), text right: h2 "What we offer" (32/33.6 fw400 `#000` mb 28) + `service.features` as 18/30 list with 7px purple dots, gap 10px, ul mb 36 + `DlButton` "Get a Quote for {service.name}" → modal.
4. **Row B ("Built for your project")** — `#HomeInteriorSec` even row: `bg-white`, padding 90/100, reversed (text left 590px, image right 660×441): h2 + justified paragraph (use tagline + SLA/factory facts) + `DlButton` "Talk to Our Team" (→ modal or tel link styled identical).
5. **DesignSteps section** (`#DesignSec` interiorSec pattern): white, centered h2 "How Your Order Moves Through the Factory" 34/38 fw400 mb 65 desktop / mb 30 mobile + `DesignSteps` 5-step icon strip (same component as `/design-and-build`, §4.2.2; map `PROCESS_STEPS`).
6. **More services** — reuse `MosaicTiles` (5 remaining services → 5 tiles; use the mobile 2-col grid and a desktop mosaic split e.g. left 62% two tiles stacked / right 38% three tiles or a 3+2 pinwheel; or D'LIFE `#custom-made-home` 6-slot layout with a 6th tile pointing to `/services` "All Services"). Titles uppercase 900, hover invert+zoom, links to `/services/{slug}`. No bordered mini-cards.
7. **Footer** directly — **remove** inline enquiry `LeadForm`, `CtaBand`, "More services" bordered list, green-check circles, phone outline button and WhatsApp green button from the body (phone/WhatsApp remain in header/fixed rail/modal).

### 6.3 Gap matrix — `/services/[slug]`

| Area | D'LIFE primitive | Ours | Severity |
|---|---|---|---|
| Banner | title-only 2-line, 503/679px | crumbs + eyebrow + 1-line h1 + desc + 2 buttons (yellow + green), 503/600px | High |
| Body blocks | 50/50 flush photo rows alternating `#f8f8f8`/`#fff`; 32px sentence-case h2; 18/30 lists with purple dots; 45px purple CTA | `py-16` split with rounded bordered image (16:10) + paragraph + bordered card with 24px h2, green-check circles, phone outline button + ghost link | High |
| Process | 5-step icon+progress strip (100px circles, centred 15/22 fw300) in white section after intro | sand section, uppercase eyebrow/h2, 40px numbered circles, 18/14px text | Medium |
| Lead capture | modal from CTA button | inline compact form section 445px + CtaBand 561px (two forms on one page) | High |
| More services | mosaic tiles / full-bleed photo tiles | 5 small bordered text links with brass arrows | Medium |
| Type | 16/26 justify, 22/28 bold centred mobile | 15–18px left, uppercase 36.8px headings, lowercase "cnc cutting" in h2 | Medium |
| Mobile | full-bleed images above text; centred 22/28 bold h2; 4 rows + strip → focused page | 600px hero + 1114px split card + 989px steps + 803px form + 629px list + 1063px CTA band | High |

### 6.4 Prioritized fix list — `/services/[slug]`

**P0 — rewrite `src/app/(frontend)/services/[slug]/page.tsx`**
- Replace `PageHero` usage with title-only two-line banner (line 2: derive from tagline, e.g. first 2–4 words or add a `bannerLine` field to the Services collection; fallback to "Precision at Every Step").
- Rebuild sections 2–6 using the shared D'LIFE components (`DlHeading`-style intro, `DlValueRow` ×2, `DesignSteps`, `MosaicTiles`).
- Remove `LeadForm` inline section, `#service-enquiry` scroll target (point CTAs to modal instead), `CtaBand`.
- Fix the heading casing bug: never `.toLowerCase()` the service name in visible headings.
- Keep `JsonLd` (breadcrumb + Service schema; `@id`).
- Keep `generateStaticParams`/`generateMetadata` unchanged; `others` feeds the mosaic.

**P1**
- Photos: banner (2.86:1 + 429×746), Row A 604×613, Row B 660×441, 5 mosaic tiles (service `heroImage`s or category images).
- Services collection: optional `bannerLine` + `whyPoints`/`processNote` fields, or derive from existing `tagline`/`description`/`features`.

---

## 7. `/factory` vs D'LIFE factory story

D'LIFE's factory story is spread across three templates: **`#FactorySection`** (heading 37/38 + justified paragraph + 2-col tall photo grid on `#f8f8f8`), **`#FactoryDiscount`** (factory-direct comparison block, §3.2.6) and **`#ImplementationSec`** (5-circle auto slider, §3.2.4), with machine/process detail expressed as **`#DesignListing` alternating rows** (§4.2.3). Target `/factory` = InnerBanner + these templates with Gracewood's own content.

### 7.1 Our `/factory` today

**File:** `src/app/(frontend)/factory/page.tsx` (200 lines). Data: `MACHINES` (4: Cold Press, Nesting, Edge Banding, Side Boring), `PROCESS_STEPS` (HowTo schema), `factoryAlbum` gallery images (first 4 used as card images), `site`, `leadSettings`.

| # | Block | y @1440 | h @1440 | h @390 | Details |
|---|---|---|---|---|---|
| 1 | `PageHero` | 0 | **562** | 600 | crumbs "Home › Factory & quality"; eyebrow "FACTORY & QUALITY"; h1 52/57.2 2 lines ("Where your interiors are" + em "actually made."); desc 16px 2 lines; buttons: brass "Book a factory visit" (anchor `#visit`) + outline "Get a free estimate"; auto banner |
| 2 | Stats band | 562 | 121 | 221 | `div.border-b border-line bg-sand` → container `grid grid-cols-2 gap-6 py-7 md:grid-cols-4`: `0.1 mm` / `4` / `100%` / `8 days` in purple 30–36px fw500 + 14px labels |
| 3 | Machinery | 683 | 803 | 2150 | white `Section` py 80: left eyebrow "OUR MACHINERY", uppercase h2 36.8/44.16 2 lines, desc 15px; `grid gap-5 sm:grid-cols-2 lg:grid-cols-4` of 4 cards (`rounded-card border border-line bg-card overflow-hidden`): 4:3 image (or `Placeholder`), body `p-5` with brass "01", h3 20/28 fw500, p 14px; hover none; mobile 1-col 4 stacked cards (2150px) |
| 4 | Process | 1486 | 493 | 1045 | sand `Section`: centred eyebrow "FROM BRIEF TO HANDOVER", uppercase h2 36.8/44.16 "A PROCESS BUILT TO REMOVE SURPRISES"; `ProcessSteps`; footnote 12px centred muted ("*Typical production window…") |
| 5 | Quality | 1979 | 639 | 1317 | **dark `Section tone="dark"` bg `#4c4c4c`**: left eyebrow brass-light "QUALITY CONTROL", h2 41.6/44.9 fw500 white 2 lines, p 16px white/70; right `grid sm:grid-cols-2 gap-3` of 6 cards (`rounded-card border border-canvas/10 bg-canvas/[0.04] p-5`): 20px brass-light `ShieldCheck`, h3 18px white, p 14px white/65 |
| 6 | Visit | 2617 | 523 | 1015 | white `Section id="visit"` scroll-mt-24: `grid lg:grid-cols-[0.9fr_1.1fr]`: left eyebrow "SEE IT FOR YOURSELF", h2 40/44 fw500 2 lines "Walk through our factory and experience centre", p 16px, 3 contact lines with Factory/Check/ArrowRight icons (14px), outline button "Open in Google Maps"; right `LeadForm compact` card "Book a factory visit" (Name, Mobile, consent, SLA note, yellow submit "Request a visit") |
| 7 | footer | 3140 | 688 | 823 | |

No CtaBand on `/factory`. Totals: 3828 desktop / 7172 mobile.

### 7.2 Gap matrix — `/factory` vs D'LIFE factory templates

| Area | D'LIFE factory vocabulary | Gracewood `/factory` | Severity |
|---|---|---|---|
| Banner | title-only 2-line, 503/679px, line 1 underlined, bottom 70px desktop (centred-ish mobile) | 562px, crumbs, eyebrow, 2 CTAs (yellow + outline), desc | High |
| Factory overview | `#FactorySection`: `#f8f8f8`, centred h4 **37/38 fw400 `#000`** + justified 16/26 paragraph + **2-col grid of 560px-tall photos** (10px gaps @1440, container max 1365) | 121px stats band (numbers) then white heading + 4 small 4:3 card thumbnails | High |
| Stats | none (numbers in prose) | 4-stat band with 30–36px purple numbers | Medium (remove or fold into paragraph) |
| Machine / process detail | `#DesignListing` alternating 50/50 rows: 660px flush photos, h3 34/400, 19/32 purple-dot bullets, 45px purple CTA; alt bg `#f8f8f8`/`#fff` | 4 bordered cards `p-5` with 14px copy; separate sand process section with 40px numbered circles | High |
| Quality | `#HomeInteriorSec` rows (h2 32/400 + 18/30 purple-dot list + CTA) or `#customerSupport` centred block; page palette only `#fff`/`#f8f8f8` | Full-width **dark `#4c4c4c`** section with 6 translucent bordered cards + ShieldCheck icons | High |
| Interactive | 5-circle synced auto slider (`#ImplementationSec`); step strip (`DesignSteps`) | none | High |
| Visit / lead capture | `#BranchLocation` split (text+CTA left / 652×390 photo right on `#f8f8f8`; mobile photo above text) + modal form | Inline LeadForm card + contact list with icons + outline maps button | High |
| Buttons | purple 45px / 13px / radius 8 / sweep only | brass, outline, green none; outline maps button | Medium |
| Type / headings | sentence case, centred 34–37px fw400, mobile 22/28 fw700; 16/26 justify | uppercase 36.8/44.16 + eyebrows; 41.6px white dark heading; 14px card copy | Medium |
| Mobile | 679px banner; 1-col 390px photos → 2-col ≥768; image-above-text rows; centred bold headings; no dark block | 600px hero + 221px stats + 2150px card stack + 1045px steps + 1317px dark cards + 1015px form | High |

### 7.3 Prioritized fix list — `/factory`

**P0 — rewrite `src/app/(frontend)/factory/page.tsx`**
1. **`PageHero`** title-only: `<strong>Inside Our Factory</strong><br><span>Where Precision Is Made</span>` (or "Where Your Interiors Are / Actually Made" — keep two short lines), no crumbs/eyebrow/desc/buttons; explicit banner image (CNC router / factory floor; 2.86:1 desktop + 429×746 mobile). 503px @1440, 679 @390. Remove anchor `#visit` CTA (visit CTA becomes modal/locations section).
2. **Factory overview = `#FactorySection` clone**: `bg-[#f8f8f8] pt-[38px] pb-0 min-[576px]:pt-[55px] min-[992px]:pt-[70px] min-[992px]:pb-[90px] min-[1441px]:pt-[90px] min-[1441px]:pb-[102px]`; inner `mx-auto max-w-[1365px]`; centred (mobile left) `h2`/`h4` "A Fully Equipped, In-House Modular Furniture Factory" with `text-[22px] leading-[28px] font-bold text-black min-[992px]:text-[37px] min-[992px]:leading-[38px] min-[992px]:font-normal min-[992px]:text-center mb-[18px] min-[992px]:mb-[35px]`; justified paragraph 16/26 `#4c4c4c` (fold the stats into prose naturally, e.g. "0.1 mm CNC tolerance, four core machines, 100% checked before dispatch, typical 8-day production window for standard packages*"); **photo grid**: `grid grid-cols-1 min-[768px]:grid-cols-2 gap-[6px] min-[768px]:gap-[10px] min-[992px]:gap-4 min-[1441px]:gap-[26px]` with cells `relative h-[390px] min-[576px]:h-[390px] min-[768px]:h-[440px] min-[992px]:h-[500px] min-[1200px]:h-[560px] min-[1441px]:h-[595px] min-[1551px]:h-[630px]` and `SmartImage` cover from `factoryImages` (fallback `Placeholder`) — 4–6 real factory/CNC/assembly photos, AOS fade-up. Remove the separate machinery card grid and the stats band.
3. **Machines = `#DesignListing` rows** (shared `DlSplitRow`, same component as `/design-and-build`): 4 alternating rows — Cold Press & Lamination, CNC Nesting/Cutting, Edge Banding, Side Boring & Assembly — each with 660px tall flush photo (row heights driven by content, target 374–576px), `h3` 34/400 `#000` mb 20, 3–4 bullets each (`MADE` list 19/32 `#4c4c4c` with 6px purple dots, pl 20, gap 5px) from `MACHINES[i].desc` + factory facts, and a purple `DlButton` (row CTAs can open the visit modal with a prefilled interest, e.g. "Book a Factory Visit" / "Get a Free Estimate" / "Talk to Our Team" / "Request a Quote"). Backgrounds: row 1 `#f8f8f8` img left → row 2 `#fff` img right → row 3 `#f8f8f8` img left → row 4 `#fff` img right. Mobile: full-bleed image first, text `38px 20px`, centred CTA.
4. **Quality = `#HomeInteriorSec`-style two-row block** (or one row + customerSupport close): Row on `#f8f8f8` with image left (604×613: QC measurement/checklist photo) + right `h2` "Quality Checked at Every Stage, Not Just at the End" (32/33.6 fw400 `#000` mb 28) + 6 bullets (Material intake, dimensional accuracy, surface finish, hardware trial fit, protective packing, handover checklist) as 18/30 purple-dot list gap 10 + purple CTA "See Our Quality Process" (modal or scroll to visit). **Delete the dark `#4c4c4c` section and its 6 translucent cards** (no dark section exists in D'LIFE's page vocabulary).
5. **Process = `DesignSteps` strip** (shared with `/design-and-build`, §4.2.2): white section, centred h2 "A Process Built to Remove Surprises" / "From Brief to Handover" 34/38 fw400 mb 65 desktop + 5-step icon strip with 3s fill animation; footnote "*Typical production window…" centred 12px muted below (`mt-6 text-center text-xs text-muted`). Alternatively use the `CompanyStepSlider` (5 circles + auto card) — pick the strip to match `/design-and-build`; the 5-circle slider can be used on `/about`.
6. **Visit = `#BranchLocation` split**: `bg-[#f8f8f8] pt-0 pb-8 min-[576px]:pb-12 min-[1200px]:pt-20 min-[1200px]:pb-[72px]`; mobile image first (`h-[255px] min-[576px]:h-[300px] min-[992px]:h-[390px]` cover); desktop 2 cols: left text `pr-10`: `h2` "Walk Through Our Factory & Experience Centre" (34/38 fw400 `#000` mb 30 desktop; mobile 22/28 bold centred), paragraph 16/26 justified mb 7 (address, hours, "tell us when you'd like to visit"), `DlButton` "Book a Factory Visit" → modal (replaces inline `LeadForm`), optional inline text link "Open in Google Maps" (`link-underline`, not an outline button); right image 652×390 (showroom/factory visit photo). Remove contact-icon list (icons/outline button) and inline form.
7. **Remove** `LeadForm`, `CtaBand` (not present), stats band, icon rows, `Reveal` card wrappers; keep `<JsonLd>` (breadcrumb, AboutPage, HowTo — update HowTo step titles to match `DesignSteps` if changed).

**P1**
- Provide 4–6 factory photos for the overview grid (≥1300×1120 for 595–630px-tall cells at 2 cols) and 4 row photos (660×~450)+ 604×613 + 660×441 + 652×390. Existing `factoryAlbum` images can seed the grid; new on-site photography is the main asset dependency.
- Fold the stat claims ("0.1 mm", "4", "100%", "8 days") into copy with the footnote asterisk retained.

**P2**
- Optional `FactoryDiscount` factory-direct block on `/factory` (same component as `/about` §3.2.6 item 6) between quality and visit to reinforce factory-direct pricing.

---

## 8. Reusable template patterns from `/csr/` and `/procedures/`

These pages are out of scope for rebuild, but two templates are worth harvesting for Gracewood (news/careers/FAQ/quality sections etc.).

### 8.1 `/procedures/` — "white accordion-card grid" (`.procedurePage`)

- **Banner:** standard `#InnerBanner` with two-line title (`D'LIFE Makes Your Dream a Reality` / `We Design and Create Stylish Interiors`), 503px at 1440.
- **Section `#Procedures`:** BG `#f8f8f8`; padding `60px 0 80px` at 1440 (44/40 mobile, 40/65 ≥576, 75/95 ≥1441). Centred `h1` "Procedures": 34/38 **fw 500** `#000`, `margin-bottom: 50px` (20 mobile, 70 ≥576, 50 ≥992).
- **Grid `.procedureSec .accordion .listingSec`:** flex wrap, margin −8px, items 50% width with 8px padding (16px gutters) at ≥992; single column `<992` (padding 5px, 10px gutters).
- **Each card `.accordion-item`:** white, height 100%, **border 0, radius 0 at ≥992** (radius 10px `<992`); no shadow.
  - Desktop: `.accordion-header` is **hidden** — all cards render open as a static 2-col grid. Card body padding `40px 30px 55px 35px` at 1200–1440 (30 30 35 30 ≥992; 60 60 80 45 ≥1441; mobile `5px 12px 30px 22px`).
  - Body `.cntSec`: flex wrap; left `.LftSec .icon` = **purple circle 80×80px at 1200–1440** (65 ≥992, 105 ≥1441; hidden `<992`) holding a white 45px icon; right `.RitSec` = `calc(100% − 80px)` with `padding-left: 34px` (38px ≥1441): **h2 28px fw 500 `#000` mb 20** (25/15 ≥992; 30/25 ≥1441; hidden `<992`), paragraph **16/30 `#4c4c4c` left-aligned** (15/25 mobile).
- **Mobile (`<992`) = real accordion:** button row `padding: 15px 48px 12px 24px`, **18px fw 500 `#000`**, 45px purple circular icon (25px white icon) + 15px gap + label, chevron 15px at `right: 26px` (rotates 180° when `aria-expanded="true"`), collapse panel with the same body content (h2 hidden because the button repeats it).
- **Reuse:** FAQ-style "How we work / Procedures / Quality checks" grids on `/faq`, `/design-and-build` or `/factory`; can replace any bento of bordered cards. Accessibility: use `<details>`/`<summary>` or button+`aria-expanded` with `hidden` panel; on desktop render all open (like D'LIFE).

### 8.2 `/csr/` — text-led banner, quote band, priority blocks (`.SignaturePage`)

- **`#MainBanner` (text-only hero):** white band, large top padding (`130px → 334px` top, `40–103px` bottom across breakpoints), inside container `.bannerContent`: purple kicker **h3 `#814882`, uppercase, fw 300**, 24/28 → 40/50 at 1440 (44/50 ≥1551), followed by **h1 `#814882`, uppercase, fw 700, 35/30 → 100/90 at 1440** (120/110 ≥1441, 139/135 ≥1551). Useful pattern for text-only landing pages or the CSR/careers-style hub — **not** used on company/design/custom pages (those use photo banners).
- **`#bannerSec`:** full-bleed image band with `.imgInnr img { transition: .8s all }` zoom-on-hover; `#ourProperty` priority strip (`padding: 80px 0 55px` at 1200, `128px 0 65px` ≥1560) with `.ourPropertSec` intro.
- **`#Tagline .tagDtl`:** centred pull-quote — italic 700 22/28 → 32px at 1440 in `#814882` (Source Sans Pro), attribution line below; reusable for a mission quote on `/about` or testimonials band.
- **`#videoSec`:** full-width video band; **`#aboutSec .dFlx`:** two-column "About us" with committee boxes (`.csrCommitteBox`) using `.btn.hoveranim` buttons; **`#sliderSec`:** Swiper image carousel inside container.
- The `.jobPopup` enquiry modal is shared by CSR CTAs exactly as on company pages (§2.7).

---

## 9. Shared component plan & rollout

### 9.1 New / changed components

| Component | Suggested file | Type | Props / behaviour | Spec |
|---|---|---|---|---|
| `InnerBanner` | `src/components/layout/InnerBanner.tsx` (or extend `PageHero.tsx`) | server | `image` (Media/number, explicit), `alt`, `line1`, `line2`, `variant: 'title' \| 'imageOnly'` (company/about), `ratio?: 'company' \| 'wide'` (`2561/955` default → 537; `2560/894` → 503), `priority` | §2.2; CSS `.dl-inner-banner*`; container gutters 20/60/100; caption offsets 45% / 5% / 25px / 40px / 70px / 125px; title 26/20/29/46/52/60 |
| `DlHeading` | `src/components/dl/DlHeading.tsx` (or `variant="dl"` in `Section.tsx`) | server | `as` h1–h5, `children`, `description?`, `align` (default centre), `size?` (`default` 22→28→34→40, `factory` 37/38 desktop, `light` company h1) | §2.3; `normal-case`, no eyebrow; `mb` prop for 0/30/35/56/65 |
| `DlButton` | `src/components/dl/DlButton.tsx` + `EnquiryModal.tsx` | client | `children`, `modalTitle?`, `interestLabel?`, `href?` (links), `snapshot?`, `className`; when `modalTitle` set → opens shared modal | §2.5/§2.7; base `inline-flex h-[38px] items-center justify-center rounded-[5px] border border-[#814882] bg-[#814882] px-[15px] text-xs font-medium leading-normal text-white btn-sweep [--sweep-color:#996c9a] min-[468px]:h-[45px] min-[468px]:rounded-lg min-[468px]:px-2.5 min-[468px]:text-[13px] min-[992px]:px-5` |
| `EnquiryModal` | `src/components/dl/EnquiryModal.tsx` | client | Portal dialog: `role="dialog" aria-modal`, focus trap, ESC/backdrop close, body scroll lock; header title + `#ccc` divider; body helper line + `LeadForm variant="compact"` (existing `/api/leads` flow, Turnstile, consent; optionally add Email, City, Requirement fields to `LeadForm` compact or a new `variant="modal"`), full-width purple submit | §2.7: width 450px @1200–1440 (min(100vw−32, 450)), radius 10px; header `pt-6 pb-[18px] mx-10 border-b border-[#ccc]`, title 20/500; body `px-10 pt-6 pb-10`; inputs h-[50px] px-5; submit full width 45px 15px |
| `DesignSteps` | `src/components/dl/DesignSteps.tsx` | client | `steps: {label: ReactNode; icon}`; 5-col ≥992, snap rail `<992`; cycles active every 3000ms; pause on hover/focus/off-screen; reduced-motion static | §4.2.2: 100px circles at 1200–1440 (150 ≥992–1199, 165 ≥1441, 94 <992), border `#707070`, active `#814882` + white icon, labels 15/22 fw300 centred, connector `top-[36.5px] left-[calc(100%-105px)] w-[calc(100%-75px)]` with 3s purple fill + 18px arrow |
| `CompanyStepSlider` | `src/components/dl/CompanyStepSlider.tsx` | client | `steps: {label; text}[]`; auto-advance 2500ms, click/keyboard select, swipe on mobile (3 visible, active centred), pause on hover/focus; circles with connector lines under a hairline; active circle purple + chevron + white card crossfade; `aria-live="polite"` on card | §3.2.4: strip pt 56/66/76/86/**96**/106; circles 88/100/125/145/165/**185**/205/235; label 11/14/16/18/20/23; hairline `#e2e2e2`; card max-w 455, radius 10, shadow `0 3px 30px rgba(0,0,0,.1)`, padding 28 20 42 → 34 46 → **42 50**, mt 35/44/56; text 16/24 justify |
| `MosaicTiles` | `src/components/dl/MosaicTiles.tsx` | server | `items: {title; href; image}[]` (6); desktop pinwheel 62/38 + 33/67/66/34 with 4px gutters, height 720/860/990/1160; mobile 2-col grid 146/190/240px; 58px (→80) 900 uppercase white titles; hover: img `opacity .2 scale 1.1`, title `#814882`, white bg, 0.5s | §5.2.2 |
| `DlSplitRow` | `src/components/dl/DlSplitRow.tsx` | server | `{title, points: string[], cta: {label, modalTitle?}, image, reverse?, tone?: 'sand' \| 'white', kicker?}`; 50/50 flush columns inside container; h3 34/400; li 19/32 with 6px purple dot; CTA `DlButton`; mobile image full-bleed first + `38px 20px` text | §4.2.3 |
| `DlValueRow` | `src/components/dl/DlValueRow.tsx` | server | `{title, body: {type:'bullets'; items} \| {type:'paragraph'; text}, cta, image, reverse?, tone?: 'sand' \| 'white'}`; paddings 95/90 sand, 90/100 white; h2 32/400 mb 28; li 18/30 gap 10, 7px dot; p 16/26 justify; mobile full-bleed image above text | §5.2.3 |
| `FactoryPhotoGrid` | `src/components/dl/FactoryPhotoGrid.tsx` | server | `images: {url, alt}[]`; 1 col <768, 2 cols ≥768; gaps 6/10/16/26; heights 390→630; `object-cover`; optional `Reveal` per cell | §3.2.5 |
| `CompareBars` (optional) | `src/components/dl/CompareBars.tsx` | server | Pure CSS/SVG bar comparison ("Retail / dealer quote" vs "Gracewood factory-direct") in 640×409 box; avoids a new bitmap asset | §3.2.6 |

**Existing files to reuse as-is or lightly extend**
- `Reveal` (`src/components/ui/Reveal.tsx`) for AOS fade-up on tiles/rows.
- `SmartImage` (`src/components/ui/SmartImage.tsx`) + `Placeholder` for every photo (explicit `sizes`).
- `.btn-sweep` (`globals.css:316–338`) for the hover sweep — no new animation code needed.
- `LeadForm` (`src/components/forms/LeadForm.tsx`, compact variant, posts to `/api/leads`) inside `EnquiryModal`; consider adding optional Email/City/Requirement fields to match D'LIFE's modal inputs (keep consent, Turnstile, SLA line).
- `Reveal`, `WaLink` etc. unchanged.
- **Stop using on these five pages:** `CtaBand`, `SectionHeading` (eyebrow/uppercase), `ProcessSteps` (numeric circles), `ServiceCard`, `prose-gracewood` (about), `PageHero` with crumbs/eyebrow/description/buttons, yellow `brass` primary buttons, `whatsapp`/outline/ghost body buttons, `tone="dark"` Section, beige aside card.

### 9.2 CSS additions to `src/app/(frontend)/globals.css`

```css
/* 1) D'LIFE gutters (see §2.1) — replaces current :root --page-gutter + .container-page rules */
:root { --page-gutter: 1.25rem; }
@media (min-width: 768px)  { :root { --page-gutter: 3.75rem; } }
@media (min-width: 1441px) { :root { --page-gutter: 6.25rem; } }
.container-page { width: 100%; max-width: none; margin-inline: auto; padding-inline: var(--page-gutter); }

/* 2) Inner banner (see §2.2) */
.dl-inner-banner { position: relative; overflow: hidden; aspect-ratio: 429 / 746; background: #2b172c; }
@media (min-width: 468px) { .dl-inner-banner { aspect-ratio: 2561 / 955; } }
.dl-inner-banner--wide { aspect-ratio: 429 / 746; }
@media (min-width: 468px) { .dl-inner-banner--wide { aspect-ratio: 2560 / 894; } }
.dl-inner-banner__caption { position: absolute; inset: 0; display: flex; align-items: flex-end; padding-inline: 20px; }
.dl-inner-banner__caption > div { width: 100%; margin-bottom: 45%; }
@media (min-width: 468px)  { .dl-inner-banner__caption > div { margin-bottom: 5%; } }
@media (min-width: 576px)  { .dl-inner-banner__caption > div { margin-bottom: 25px; } }
@media (min-width: 768px)  { .dl-inner-banner__caption { padding-inline: 60px; } .dl-inner-banner__caption > div { margin-bottom: 40px; } }
@media (min-width: 992px)  { .dl-inner-banner__caption > div { margin-bottom: 70px; } }
@media (min-width: 1441px) { .dl-inner-banner__caption { padding-inline: 100px; } .dl-inner-banner__caption > div { margin-bottom: 125px; } }
.dl-inner-banner__title { width: fit-content; color: #fff; font-size: 26px; line-height: 32px; font-weight: 500; text-shadow: 0 1px 3px rgba(0, 0, 0, .5); }
.dl-inner-banner__title strong { border-bottom: 2px solid #fff; font-weight: 500; }
.dl-inner-banner__title em { display: block; font-style: normal; font-weight: 300; }
@media (min-width: 468px)  { .dl-inner-banner__title { font-size: 20px; line-height: 26px; } }
@media (min-width: 768px)  { .dl-inner-banner__title { font-size: 29px; line-height: 36px; } }
@media (min-width: 992px)  { .dl-inner-banner__title { font-size: 46px; line-height: 52px; } }
@media (min-width: 1200px) { .dl-inner-banner__title { font-size: 52px; line-height: 56px; } }
@media (min-width: 1441px) { .dl-inner-banner__title { font-size: 60px; line-height: 75px; } }

/* 3) Purple-dot list helper */
.dl-dots > li { position: relative; padding-left: 20px; }
.dl-dots > li::before { content: ''; position: absolute; left: 0; top: 14px; width: 6px; height: 6px; border-radius: 50%; background: #814882; }
.dl-dots--lg > li::before { width: 7px; height: 7px; top: 11px; }
```
(Everything else can be expressed with Tailwind arbitrary variants using D'LIFE's own breakpoints `min-[468px]:`, `min-[576px]:`, `min-[768px]:`, `min-[992px]:`, `min-[1200px]:`, `min-[1441px]:` — these work out of the box in Tailwind v4.) Keep `.dl-banner-title em` for other pages until `PageHero` is migrated globally; do not break pages outside this scope.

### 9.3 Rollout order

1. **Foundation:** gutter change + `DlButton`/`EnquiryModal` + `InnerBanner` + `DlHeading`; visual check at 1440 and 390 on one page.
2. **`/design-and-build`** (`DlSplitRow`, `DesignSteps`) — highest-visibility page; validates inner banner, heading, button, modal.
3. **`/services`** (`MosaicTiles`, `DlValueRow`).
4. **`/services/[slug]`** (composition of 2 + 3).
5. **`/about`** (`CompanyStepSlider`, `FactoryPhotoGrid`, comparison block, locations/support sections; replace `CmsPage` for about only).
6. **`/factory`** (composition of all + factory grid).
7. **Cleanup:** remove unused imports/constants; leave `CtaBand`/`ProcessSteps` in place for pages outside scope (they are still used elsewhere) or mark deprecated after a repo-wide grep.

### 9.4 Verification checklist (per page, 1440 & 390)

- [ ] Banner height ≈503 (design/services/service/factory) or ≈537 (about) at 1440; ≈679/678 at 390; no crumbs/eyebrow/description/buttons inside; line 1 has 2px white underline; title 52/56 at 1440 and 26/32 at 390; desktop title bottom sits 70px above banner bottom.
- [ ] No eyebrow text, no uppercase headings (except mosaic tile titles 900 weight), no `brass`/yellow buttons, no `whatsapp`/outline/ghost buttons inside page bodies.
- [ ] Every content CTA is a purple button 45px high / 13px, radius 8px (5px × 12px at <468), centred only on mobile or when section-centred; hover sweeps `#996c9a` left→right in 0.6s.
- [ ] Every CTA opens the enquiry modal with a context-specific title; modal is 450px wide at 1440 (radius 10), header title 20/500 + `#ccc` divider, full-width 50px inputs, full-width purple submit; ESC/backdrop close; focus returns to trigger.
- [ ] No inline forms, no purple CTA band, no bordered cards, no beige aside, no dark `#4c4c4c` sections on these pages.
- [ ] Section backgrounds alternate `#fff` / `#f8f8f8` as per the section map; content x=60 at 1440 and padding 60px at 1024 (container change), 20px at 390.
- [ ] Body copy 16/26 `#4c4c4c` justified at ≥1200 (15/22 mobile); bullet lists use 6–7px `#814882` dots (no green checks or lucide check icons) at 18–19px/30–32px.
- [ ] Row images are flush, square-cornered, full 50% column on desktop, and full-bleed above text on mobile.
- [ ] `CompanyStepSlider` auto-advances every 2.5s, circles are 185px at 1440 / 100px at 390, active is `#814882` with white label; pauses on hover; keyboard operable.
- [ ] `MosaicTiles`: 860px tall pinwheel at 1440 (62/38 with 33/67 and 66/34), 2-col 146px tiles at 390; hover invert + 1.1 zoom + purple title.
- [ ] `DesignSteps`: 100px circles at 1440, 3s purple connector fill + arrow, 5 cols ≥992, usable on mobile (not hidden).
- [ ] Photos populated from real Gracewood assets (no `Placeholder` visible in production), `alt` text present, `priority` only on banner.
- [ ] `prefers-reduced-motion`: no auto-advance steps/carousel animation, instant reveal; existing rules preserved.
- [ ] H1 present once per page; JSON-LD (breadcrumb, Service/AboutPage/HowTo) still valid; metadata unchanged.

---

## 10. Appendix — evidence & measurement notes

- **Screenshots:** `/tmp/pages/dlife-company-1440.png`, `dlife-design-build-1440.png`, `dlife-custom-made-1440.png`, `dlife-csr-1440.png`; ours `/tmp/pages/ours-company-1440.png` (`/about`), `ours-design-build-1440.png`, `ours-services-1440.png`, `ours-factory-1440.png`, `ours-service-1440.png`; mobile 390 set in `/tmp/pages390/` (`dlife-*`, `ours-*`).
- **Computed-style dumps:** `/tmp/dlife/{company,design-and-build,custom-made,csr,procedures}-1440.json`, `/tmp/dlife/{company,design-and-build,custom-made}-390.json`; ours `/tmp/dlife/ours_{about,design-and-build,services,services_cnc-cutting,factory}-{1440,390}.json`.
- **Live DOM fragments (modals stripped):** `/tmp/dlife/{company,design-and-build,custom-made,csr,procedures}-main.html`.
- **CSS queries:** `/tmp/dlife-all.css` parsed with media context via `/tmp/cssq.py` (cache `/tmp/dlife-rules-unique.json`). Key selectors used: `.container`, `#InnerBanner`, `.HeadingSec`, `.companyPage *`, `.designPage *`, `.customHomePage *`, `.procedurePage *`, `.SignaturePage *`, `.jobPopup *`, `button[type=submit], .btn, .MainBtn`, `.hoveranim`.
- **Key measured facts to remember:**
  - D'LIFE company total height 5511 @1440 vs ours 2799; design-and-build 3820 vs 4121; custom-made 4240 vs services 3068; service detail 3743; factory 3828. Mobile: 7236 vs 4410; 5511 vs 6145; 5316 vs 5309; 6021; 7172.
  - D'LIFE live-page JS gaps: `#implementThumbSplide`/`#implementMainSplide` not initialised (no `.is-initialized`), `.CompletionSteps.owl-carousel` `display:none` (0×0) — both blank in screenshots; implement the CSS-specified working widgets.
  - D'LIFE `#InteriorSec .Ritsec .infoBx` has `height:230px; overflow:auto` between 1360–1550px (inner scroll) — deliberate CSS but poor UX; ship unclipped text.
  - D'LIFE `#FactorySection .imgListing` is empty on the live company page (section 399px tall); CSS defines a 2-col tall photo grid (560px cells at 1200–1440, 10px gaps) — populate on Gracewood.
  - Ours `/about` is CMS-driven (`pages` slug `about`, Lexical content) via `CmsPage`; `/services` and `/services/[slug]` are data-driven via `getServices()`/`getServiceBySlug()`; `/factory` has `MACHINES` + `factoryAlbum`.
  - Gracewood font weights loaded: Roboto 300/400/500/700/900 (`src/app/(frontend)/layout.tsx:14–20`) — covers all D'LIFE weights (300, 500, 700, 900).



