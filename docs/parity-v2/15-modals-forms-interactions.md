# 15 · Modals, Forms & Interactive States - Deep Audit (v2)

**Date:** 2026-12-19 · **Scope:** every modal, dialog, inline form and hover/focus/active/cursor/reduced-motion state on Gracewood (`http://localhost:3000`) vs D'LIFE (`https://dlifeinteriors.com`).
**Method:** live computed-style + behaviour measurements with Playwright at 390 / 768 / 992 / 1200 / 1440 / 1600 px (Chromium, Roboto loaded), CSS extraction from D'LIFE `app.min.css`, and full source read of all implementations. Analysis only - no code changed.
**Artefacts:** screenshots under `/tmp/audit2/` (`dlife-freeestimate-*`, `dlife-jobmodal-*`, `gw-dl-enquiry-*`, `gw-service-enquiry-*`, `gw-product-enquiry-*`, `gw-job-apply-*`, `gw-leadform-*`, `gw-ctaband-offers-*`, `gw-applyform-*`, `gw-estimate-*`, `gw-stylequiz-*`, `gw-overlap-*`, `*-error-*`, `*-success-*`). Scripts: `/tmp/audit2/dlife_audit*.mjs`, `gw_modal_metrics.mjs`, `gw_modal_interactions.mjs`, `gw_leadform_audit.mjs`, `gw_forms2.mjs`, `gw_forms3.mjs`, `gw_cursor_audit.mjs`, `gw_states*.mjs`, `gw_rm.mjs`.
**Caveat:** D'LIFE's Nitro-deferred Bootstrap JS did not initialise in headless Chromium, so D'LIFE modal geometry/typography below are measured live from computed CSS, while open/close/focus behaviour is derived from its Bootstrap 5 markup (`data-bs-toggle`, `data-bs-dismiss`, `tabindex="-1"`, `.modal-open`) and CSS rather than a live click run.

---

## 1. Executive summary

1. **Site-wide cursor regression (P0).** Because Tailwind v4 preflight leaves `<button>` at `cursor: default` and `globals.css` has no button cursor rule, **275 of 293 visible buttons (94 %) across 19 sampled desktop pages show an arrow cursor** (`Continue`, `Request callback`, `Apply Now`, filter chips, nav triggers, carousel dots, hero CTA, `BeforeAfter` handle, etc.). D'LIFE sets `button { cursor: pointer }` globally. Only `.dl-btn-main`, `.dl-load-btn`, `summary` and the 16 `cursor-pointer` usages in `src` are correct.
2. **Fixed rail covers forms (P0).** The desktop `FixedRail` "Free Estimate" button (`z-40`, `pointer-events-auto`) overlaps the content column by **105 × 46 px at 1440 px**: it sits on top of the `/offers` CtaBand callback card (hiding the privacy/consent text region) and the sticky `ApplyForm` on `/careers/[slug]` (covering the right 67 px of every input and part of the submit row while scrolling). Measured: `gw-overlap-OFFERS_CTABAND.png`, `gw-overlap-JOB_APPLYFORM.png`.
3. **Focus management breaks in secondary dialogs (P0/P1).** The mobile header drawer (`HeaderClient.tsx`), `Lightbox.tsx` and the three video lightboxes (`HomeVideoBand`, `VideoGallery`, `VideoTestimonials`) have **no focus trap and no initial focus** - Tab moves to hidden page links behind the overlay (drawer Tab sequence went to `Free Estimate`/`Skip to content` behind the panel; Lightbox Tab left to page header links). The three enquiry modals also **lose focus to `<body>` when closed via backdrop click** (restore runs before the browser blurs the removed overlay; only `JobApplyModal` defers restore with `requestAnimationFrame`).
4. **Four divergent enquiry/modal implementations instead of one D'LIFE pattern.** `dl/EnquiryModal.tsx` and `services/Enquiry.tsx` are near-duplicates (~930 lines) that disagree on widths, required fields, success actions (no "Close"/"Submit another enquiry" parity) and subtitle defaults; `ProductEnquiryModal.tsx` is a third style; `JobApplyModal.tsx` is the only one that faithfully matches D'LIFE's `.jobPopup` scale.
5. **Modal width breakpoints are wrong in 3 of 4 modals.** D'LIFE: `<576` = 100vw − 16px, `576–1199` = 500, `1200–1550` = 450, `≥1551` = 600. Ours: EnquiryModal is **500 at 1200–1550** and **full-bleed 390 at mobile**; Service Enquiry is **450 at 768–1199** and 500 at 1200–1550; ProductEnquiryModal is **450 at 1600** (the `min-[1551px]:w-[600px]` rule is overridden by `sm:w-[450px]`/`xl:w-[450px]`, it never reaches 600) and 360 at mobile (15 px gutter). Only JobApplyModal matches.
6. **Header/typography scale only partially ported in the enquiry modals.** Measured width, header padding, title size and close icon of D'LIFE `.jobPopup` step at every breakpoint. `EnquiryModal`/`services/Enquiry` miss the `576–991` step (title 20 instead of 22, header 24/18 instead of 35/25) and the `≥1551` step (title 20 instead of 24, pad 24/18 instead of 45/30); `ProductEnquiryModal` title is a `<div>` (not a heading) and has no `aria-describedby`.
7. **Form tokens are fragmented across 4 input styles and 4 submit styles** (details §4). D'LIFE has one field token (50 px, radius 5, `#707070` border, `padding 10px 20px`, 15 px `#263948` text, `#263948` placeholder, focus = border `#814882` only) and one full-width purple `.MainBtn` submit. Our inline `LeadForm`/CtaBand/Estimator/StyleQuiz submits are **yellow `brass` 13 px buttons**, while `ProductEnquiryForm` is a **small centred 140 px purple button (38 px tall on mobile)**, and the other modals are full-width 15 px purple.
8. **Backdrop, errors, success, and consent are inconsistent** across modals: backdrop is `rgba(0,0,0,.7)` in the 3 enquiry modals vs `rgba(54,54,54,.8)` in JobApplyModal and D'LIFE; four different error banners; four different success layouts; `JobApplyModal` uses native browser validation (no custom `role="alert"` for empty fields); `ApplyForm` has `noValidate` but validates nothing client-side except consent; `EnquiryModal`/`Service Enquiry` let Esc close while submitting.
9. **`prefers-reduced-motion` works** for CSS animations, Reveal, hero slider, about slider and the step carousels that were testable (auto-advance halts under `reduce`); JS `scrollIntoView({behavior:'smooth'})` calls in `LeadForm.next()` and `Estimator` are not gated by reduced-motion.

---

## 2. D'LIFE baseline (measured live)

### 2.1 `.jobPopup` modal shell (`#freeestimate`, `#Planning`, `#jobModal`)

| Property | <576 | 576–767 | 768–991 | 992–1199 | 1200–1550 | ≥1551 |
|---|---|---|---|---|---|---|
| `.modal-dialog` width | vw − 16 px (374 @390) | 500 (max-w) | 500 (min-w) | 500 (min-w) | **450** fixed | **600** fixed |
| backdrop | `rgba(54,54,54,.8)`, opacity 1 | same | same | same | same | same |
| `.modal-content` | radius 10, border 0, **shadow none**, white | same | same | same | same | same |
| modal-header padding / margin | 25/20, mx 25 | 35/25, mx 35 | 35/25, mx 35 | **24/18, mx 40** | 24/18, mx 40 | **45/30, mx 65** |
| border-bottom | 1px solid #ccc | same | same | same | same | same |
| `.modal-title` | 19 / 500 | 22 / 500 | 22 / 500 | **24 / 500** | **20 / 500** | **24 / 500** |
| close icon (`.btn-close`) | 18×18 (bare SVG, no circle) | 22×22 | 22×22 | 27×27 | 20×20 | 27×27 |
| modal-body padding | 25/25/40 | 30/35/65 | 30/35/65 | **35/65/85** | **25/40/40** | 35/65/85 |

Title: Roboto 500, colour #000, `text-transform: none` (D'LIFE source text is already uppercase: "GET FREE ESTIMATE", "CONTACT TO DISCUSS"). No box-shadow on panel; dialog vertically centred (`modal-dialog-centered`, scroll lock on `.modal`).

### 2.2 D'LIFE form inside modal

| Element | <576 | 576–991 | 992–1199 | 1200–1550 | ≥1551 |
|---|---|---|---|---|---|
| Subtitle `.textcenter p` | 15/22, #000, `text-align: justify`, mb 30 | 15/26 | 16/26 | 16/26 | 16/26 |
| `.form-group` gap | 12 | 15 | 15 | 10 | 15 |
| Input `.form-control` | h 50, pad 5px 10px, 13px | h 54, pad 5px 10px, 14px | h 58, pad 10px 30px, 15px | **h 50, pad 10px 20px, 15px** | h 58, pad 10px 30px, 15px |
| Input chrome | border `1px #707070`, radius **5**, bg #fff, colour **#263948**, placeholder **#263948**, focus border **#814882** only (no ring, bg transparent), transition `all .3s` | | | | |
| Submit `.MainBtn` (inside form) | w 100%, h 38, fs 12, radius 5, mt 20 | h 45, fs 13, radius 8, mt 28 | h 45, fs 13, mt 35 | **h 45, fs 15, mt 12** | h 45, fs 13, mt 35 |
| Submit colours | bg `#814882`, border `1px #814882`, text #fff, hover sweep `.hoveranim` (`#996c9a`), cursor pointer | | | | |
| Success | CF7 AJAX → `wpcf7mailsent` listener redirects to `/thank-you/` (no in-modal success view) |
| Job modal extras | `+91` intl-tel flag dropdown (`iti`), select2 job selector (50 px), upload row height 42/35, `.btmSec` contact footer mt 25/32/40/15, 14–15 px, purple "Email :"/"Tel :" + bold black links | | | | |

### 2.3 D'LIFE modal behaviour (from markup / Bootstrap 5)
- `tabindex="-1"` on `.modal`, `aria-labelledby="exampleModalLabel"`, `aria-hidden` toggled, close `button.btn-close[data-bs-dismiss=modal][aria-label=Close]`.
- **No `role="dialog"`, no `aria-modal="true"` in D'LIFE's markup** (Bootstrap docs add them; Gracewood already does - keep ours).
- Bootstrap defaults: backdrop click + Esc close, body gets `.modal-open` (`overflow:hidden` + scrollbar padding-right), focus moves to the `.modal` container (not the first input), focus trap + focus restore to trigger are provided by Bootstrap's `FocusTrap`; fields are placeholder-only, no labels beyond placeholders, no consent checkbox.

### 2.4 D'LIFE inline form fields
Same `.form-control` token outside modals at desktop: h 58, pad 10px 30px, 15 px, border `#707070`, radius 5, placeholder `#263948`; submit `.MainBtn` 45 px / 13–15 px purple, cursor pointer. (The 4 inline home-page forms live inside collapsed tabs, same styling.)

---

## 3. Gracewood inventory

| # | Implementation | Used on | Type |
|---|---|---|---|
| M1 | `src/components/dl/EnquiryModal.tsx` + `dl/EnquiryButton.tsx` | `/about` (3 buttons), `DesignRows`, `EditorialRow`, `ValueRow` (home/design pages) | Modal |
| M2 | `src/components/services/Enquiry.tsx` (separate `EnquiryModal` + `EnquiryButton`) | `/factory` | Modal |
| M3 | `src/components/products/ProductEnquiryModal.tsx` + `ProductEnquiryForm.tsx` (`ProductCtaButton.tsx`) | `/products`, `/products/[room]`, `/products/[room]/[type]`, `/products/[room]/[type]/[model]` | Modal |
| M4 | `src/components/forms/JobApplyModal.tsx` (`CareersList.tsx`) | `/careers` "Apply Now" | Modal |
| F1 | `src/components/forms/LeadForm.tsx` (`variant="full"`, 3 steps) | `/contact`, `/offers/[slug]`, `/locations/[city]`, `/locations/[city]/services/[service]`, `/showrooms/[slug]`, `/estimate` (after CTA), CmsPage | Inline card |
| F2 | `LeadForm` (`variant="compact"`, name+phone) | `CtaBand` (used on `/offers`, `/estimate`, `/style-quiz`, `/search`, CmsPage), `StyleQuiz` result, `/showrooms/[slug]` | Inline card |
| F3 | `src/components/forms/ApplyForm.tsx` | `/careers/[slug]` sticky sidebar | Inline card |
| F4 | `src/components/products/ProductEnquiryForm.tsx` | only inside M3 | Modal form |
| - | Search forms (`/search` page hero, `BlogSidebar`) | search only | Inline, no modal |
| - | Newsletter | **none exists** in the codebase (grep `newsletter|subscribe` = 0) | N/A |
| D1 | Header drawer (`HeaderClient.tsx`) | mobile/desktop "Open menu" | Drawer dialog |
| D2 | `gallery/Lightbox.tsx` | `/gallery` | Fullscreen dialog |
| D3 | `HomeVideoBand.tsx`, `videos/VideoGallery.tsx`, `testimonials/VideoTestimonials.tsx` | `/`, `/videos`, `/testimonials` | Video dialog |

---

## 4. Side-by-side measurements (live)

### 4.1 Modal shell vs D'LIFE (measured)

| | **D'LIFE `#freeestimate`** | M1 `dl/EnquiryModal` | M2 `services/Enquiry` | M3 `ProductEnquiryModal` | M4 `JobApplyModal` |
|---|---|---|---|---|---|
| Width @390 | 374 (8 px gutters) | **390 (full-bleed)** | **390 (full-bleed)** | 360 (15 px gutters) | 358 (16 px gutters) |
| @768 | 500 | 500 | **450** | 500 | 500 |
| @1200 | **450** | **500** | **500** | **500** | 450 |
| @1440 | **450** | **500** | **500** | 450 | 450 |
| @1600 | 600 | 600 | 600 | **450 (bug)** | 600 |
| Backdrop | `rgba(54,54,54,.8)` | **`rgba(0,0,0,.7)`** | **`rgba(0,0,0,.7)`** | **`rgba(0,0,0,.7)`** | `rgba(54,54,54,.8)` ✓ |
| Radius / shadow | 10 / none | 10 / `0 10px 40px rgba(0,0,0,.35)` | 10 / same | 10 / `shadow-overlay` 0 12px 36px rgba(0,0,0,.16) | 10 / none ✓ |
| Header pad/mx @390 → @768 → @1440 → @1600 | 25/20 mx25 → (576+)35/25 mx35 → 24/18 mx40 → 45/30 mx65 | 25/20 mx25 → 24/18 mx40 → 24/18 mx40 → **24/18 mx40** | same as M1 | 22/18 mx25 → 28/20 mx35 → 24/18 mx40 → **24/18 mx40** | 25/20 mx25 → 35/25 mx35 → 24/18 mx40 → 45/30 mx65 ✓ |
| Title size @390 / 768 / 1440 / 1600 | 19 / 22 / 20 / 24 | 19 / 20 / 20 / 20 | 19 / 20 / 20 / 20 | 19 / 22 / 20 / 20 | 19 / 22 / 20 / 24 ✓ |
| Title semantics | `div.modal-title` | `<h2>` ✓ | `<h2>` ✓ | **`<div>` ✗** | `<h2>` ✓ |
| Close control | bare icon 18→22→27→20→27, no focus ring | 32 px round button, 20 px X, hover purple | same | same | **icon-only 18/22/27/20/27 (hit area = icon)** |
| Body padding @390 / 768 / 992 / 1440 / 1600 | 25/25/40 · 30/35/65 · 35/65/85 · 25/40/40 · 35/65/85 | 25/25/40 · 25/40/40 · 25/40/40 · 25/40/40 · 25/40/40 | same as M1 | 25 25 40 / sm 30 35 55 / lg 25 40 40 / ≥1551 unchanged | 25/25/40 · 30/35/65 · 35/65/85 · 25/40/40 · 35/65/85 ✓ |
| Subtitle | 15–16 px, black, left/justify, mb 30 | 14/15 px, `#4c4c4c`, centred, mb 20 | same, copy "Please fill out the enquiry below" | 14/15 px, `#4c4c4c`, centred, "…as soon as possible." | n/a (helper 11 px #6c757d) |
| z-index | 1055 (+backdrop) | 120 | 120 | 130 | 1050 |
| Scrollbar padding lock | Bootstrap does | yes | yes | **no** | **no** |

### 4.2 Field / submit / feedback tokens (measured)

| Implementation | Input height | Radius | Border (rest → focus) | Padding | Font / colour | Placeholder | Gap | Label style | Consent checkbox | Submit button | Error banner | Success view |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **D'LIFE modal** | 50 (1200–1550) / 54 / 58 | 5 | `#707070` → `#814882` (no ring) | 10px 20px (desktop) | 15 px `#263948` | `#263948` | 10–15 | none (placeholder) | none | purple `#814882`, full width, h 45, fs 15, radius 8, mt 12, cursor pointer | CF7 inline `.wpcf7-not-valid-tip` | redirect `/thank-you/` |
| **M1 `EnquiryModal`** | 50 | **4** | `#ced4da` → `#814882` + ring-1 | 10px 20px | 15 px `#212529` | `#818285` | 10 | sr-only | 16 px, accent purple, 12/18 `#4c4c4c`, mt 16, cursor pointer | full width h 45, fs 15, radius 5 (<468)/8, bg purple, sweep `#996c9a`, mt 12 | 13 px, `#b02a37` on `#dc3545/10`, radius 4, mt 12 | purple check in `#f5eaf5` circle; WhatsApp purple full-width h45; **phone outlined purple full-width h45**; "Submit another enquiry" link |
| **M2 `services/Enquiry`** | same as M1 | 4 | same | 10px 20px | same | same | 10 | sr-only | same | same but default label "Submit" | same | **hard-coded "5 minutes"**, fixed fallback phone, WhatsApp via `dl-btn-main`; **text "Close" link instead of "Submit another enquiry"** |
| **M3 `ProductEnquiryForm`** | 50 | **4** | `#d6d6d6` → `#814882` + **ring-2 /15** | 0 20px | 15 px `#000` | **`#767676`** | **15** (grid, 4 wrapper divs) | sr-only | 16 px, accent purple, 12/18, **no `required`** | **centred `min-w-[140px]`**, h 38 @390 / fs 12, h 45 / fs 13 ≥468, no `mt` alignment (wrapper mt 20) | 14 px `#dc3545` on `/10`, radius 4, mt 16 | green check `bg-success/10`; WhatsApp `max-w-[280px]`; **inline text phone link**; muted 12 px link |
| **M4 `JobApplyModal`** | 50 all | 5 | `#707070` → `#814882` + ring-2 /15 | 20 px (px-5; phone prefix +91 px-4) | 15 px `#263948` | `#6c757d` | 10 | sr-only | **none** (text only) | full width h 45 fs 15 radius 8 purple, mt 12 (`btn-sweep`, **cursor default**) | 13 px `#dc3545` radius 5 (never shown for empty required fields - native bubbles instead) | green check; "Application received"; purple full-width Close; no phone/WhatsApp |
| **F1 `LeadForm` full** | **48** (h-12) | **8** | `#e2e2e2`, bg `#fff/60` → `#814882` + ring-2 /15, bg white | 0 16px | 15 px `#212529` | **`#818285` at 55 %** (≈2.1:1 contrast) | 20 | **visible** 14 px/500 labels, 6 px gap, required `*` brass | 16 px, accent purple, 12/19.5, mt 20, cursor pointer on label | Continue: `Button primary` purple h45 fs13 r8; Submit: **`Button brass` yellow `#fcc524`, text `#211321`, h45 fs13 r8**, cursor default | 14 px `#dc3545`, bg /10, radius 8, mt 16 | green check `bg-success/10`, font-display 24 px title; WhatsApp **green `#25d366`** h44; phone evergreen outline h44; muted link |
| **F2 `LeadForm` compact / CtaBand** | 48 | 8 | same, 2-col grid on sm+ | 0 16px | same | same | 20 | visible 14/500 | same, mt 20 | **brass** 13 px, h45 (purple on StyleQuiz? no - brass), cursor default | same | same as F1 |
| **F3 `ApplyForm`** | 50 | 5 | `#707070` → `#814882` + ring-2 /15 | 0 20px | 15 px `#263948` | `#6c757d` | 12 (`space-y-3`) | **visible** 13/500 `#4c4c4c`, stacked above input (block label) | 16 px, accent purple, 12 px, mt 16 | full width h 45 fs 15 r8 purple, **cursor default** | 13 px `#dc3545`, radius 5, mt 16 | green check 22 px; no actions; no focus target |

**Other token observations**
- Card shells: `LeadForm`/`ApplyForm` cards use `rounded-card` = **2 px radius** (contact card has extra `rounded-[2px]`) while `ApplyForm` uses 10 px; D'LIFE modal is 10 px. `LeadForm` title is Roboto 24/500; `ApplyForm` title 19–20 px uppercase; D'LIFE title is 19–24/500, uppercase source.
- Checkbox: 16×16 everywhere; label clickable except the `<input>` itself still shows `cursor: default` (computed), only the wrapping label has `cursor: pointer`.
- Consent copy differs 3 ways: M1 "…by call, WhatsApp or email, and I accept the privacy policy. *"; M3/F1 "…(call, WhatsApp or email). My details are handled as per the privacy policy. No spam."; F3 "I agree that Gracewood Industry may store and process my application and CV for recruitment purposes."; M4 has no checkbox at all, only helper copy "By submitting, you consent…".
- Phone inputs: M1/M2/F1/F2/F3 are plain `tel` without country prefix; M4 has a static "+91" prefix; D'LIFE uses an intl-tel flag dropdown (`+91`) in both modal forms.
- Required-field friction differs for the same "enquiry": M1 email+city optional; M2 city required; M3 email+city+consent required; F1 city required, email optional; F2 name+phone+consent. Validation wording differs: M1/M2 "Please enter a valid contact number" (10–13 digits); M3/F1/F2 "Please enter a valid 10-digit mobile number" (only checks `<10`, no upper bound, no Indian-format check).

### 4.3 Behaviour & accessibility matrix (tested live on Gracewood)

| Behaviour | M1 EnquiryModal | M2 Service Enquiry | M3 Product Enquiry | M4 JobApplyModal | Drawer / Lightbox / Video |
|---|---|---|---|---|---|
| Initial focus | first field `Name` ✓ | first field ✓ | **Close button** ✗ | first field ✓ | **none - stays on trigger behind overlay** ✗ |
| Focus trap | ✓ (verified Tab/Shift+Tab wrap) | ✓ | ✓ | ✓ | **✗ Tab escapes to page behind** |
| Esc closes | ✓ | ✓ | ✓ | ✓ (blocked while submitting ✓) | ✓ |
| Backdrop click closes | ✓ (`onMouseDown`) | ✓ | ✓ | ✓ | ✓ (click) |
| Focus restore after Esc | ✓ trigger | ✓ trigger | ✓ trigger | ✓ trigger | Lightbox ✓; video modals **✗** (no restore); drawer ✗ (lands on Skip link) |
| Focus restore after backdrop click | **✗ → `<body>`** | **✗ → `<body>`** | **✗ → `<body>`** | ✓ trigger (rAF deferred) | n/a |
| Focus after success | **✗ → `<body>`** | **✗ → `<body>`** | **✗ → `<body>`** | **✗ → `<body>`** | n/a |
| Scroll lock | ✓ `overflow:hidden` + padding-right compensation | ✓ same | ✓ overflow only, **no gutter comp** | ✓ overflow only, **no gutter comp** | Drawer ✓ (overflow only); Lightbox/Videos ✓ **resets to `''` not previous**, no gutter comp |
| Esc during submit | closes (request continues) | closes | closes | blocked | n/a |
| ARIA | `role=dialog aria-modal aria-labelledby tabindex=-1`; **no aria-describedby** | + `aria-describedby` ✓ | `labelledby` points to `<div>`, **no describedby** | `labelledby` `<h2>` ✓ | Drawer `role=dialog aria-modal`, hidden via `visibility` (always in DOM, `aria-hidden` on wrapper) ✓; Lightbox/video `role=dialog aria-modal aria-label` ✓ |
| Loading state | spinner + "Sending…", disabled, opacity 70, `cursor-not-allowed` | same | spinner + "Sending…", opacity 70, no cursor | spinner + "Submitting…", opacity 70, `disabled:cursor-wait` | - |
| Validation UI | single banner, no `aria-invalid`/field link | same | single banner, no field link | **native HTML validation** for empty fields; custom banner only for file size/type/network | - |
| Double-submit guard | disabled while submitting ✓ | ✓ | ✓ | ✓ | - |
| `aria-busy` on form | none | none | none | none | - |

---

## 5. Inline forms detail

- **`LeadForm` full (3-step, `/contact`, `/offers/[slug]`, `/locations/*`, `/showrooms/*`)**: step indicator `Step 1 of 3 · Your project`, gold `#fcc524` progress bar 6 px; chips 40 px pill h-10 radius-full (active purple bg/white, inactive white/60 + border `#e2e2e2`); Back ghost + Continue primary on steps 1–2; step 3 shows yellow brass submit. Empty submit shows one red banner above the action row (`Please enter your city or town` / `Please enter your name`). Step changes do **not** move focus or announce (`Step 2 of 3` text not `aria-live`; focus stays on the reused button). `scrollIntoView({behavior:'smooth'})` on step change is not gated for reduced motion; `topRef` is the whole card.
- **`LeadForm` compact (CtaBand `/offers`, `/estimate`, `/style-quiz`, `/search`; StyleQuiz result; `/showrooms/[slug]`)**: 2-col name/phone on ≥640, purple consent link, `Reply within 5 min` trust line, yellow brass submit. On `/offers` at 1440 the right 105 px of the white card is covered by FixedRail. `defaultCity` prop passed by CtaBand is not rendered in compact variant (only sent if set).
- **`ApplyForm` (`/careers/[slug]`)**: sticky sidebar card (w 450, pad 32, radius 10, `shadow 0 2px 6px rgba(0,0,0,.16)`), visible labels above fields (only form on the site that does this), file input with purple "Choose File" button and no PDF/Word client-side type/size validation (server handles), consent checkbox, purple submit. Has `noValidate` but does not validate name/phone/resume client-side; relies on the API returning an error banner. Sticky form 930 px tall + FixedRail overlap at 1440.
- **`/estimate`**: package option `<button>` cards (radius 2, border-2 purple when active, cursor default), `Continue` purple, "Get my exact quote" **yellow h 48**, "Copy estimate link" outline, then `LeadForm` full. LeadForm sits `max-w-3xl` centre → no FixedRail overlap (verified).
- **`/style-quiz`**: option buttons (radius 2, border `#e2e2e2`, bg white/50, hover border purple/50 + bg white, cursor default), result CTAs (`Share on WhatsApp` green, `Retake quiz` outline) and compact LeadForm (`Request callback` yellow in CtaBand below).
- **Search forms**: `/search` hero input h 48 with `role="search"`, submit `Search` yellow, cursor default; `BlogSidebar` search input h 53, border `#707070`, radius 0, focus border purple only, icon submit 56 px, cursor default.

---

## 6. Interactive states audit

### 6.1 Buttons / shared controls
| Control | Rest | Hover | Focus-visible | Active | Cursor |
|---|---|---|---|---|---|
| `.dl-btn-main` (EnquiryButton, ProductCtaButton, PlanningCta) | #814882, h45, r8, fs13 | sweep `::before` scaleX 1, `#996c9a` 0.6s ✓ | works: 2 px purple outline + sweep ✓ | **no `:active` rule → identical to rest** | pointer ✓ |
| `dl/EnquiryModal` submit / `EnquiryModal` submit | h45 fs15, r5→8 | sweep ✓ | global outline ✓ | none | pointer ✓ |
| `Button` component (`primary`/`brass`/`ghost`) | purple / yellow `#fcc524` / transparent | sweep ✓ / sweep `#ffd449` ✓ / bg `#f7eff7` ✓ | global outline ✓ | none | **default ✗** |
| `Button variant="outline"` | transparent, purple border/text | bg purple, white text | outline | none | pointer (anchor) |
| Careers "Apply Now", JobApply submit, ApplyForm submit, Product CTA chips, gallery filter chips, Contact state tabs, estimator controls, quiz options, search buttons | custom | hover colours mostly present | global outline | none | **default ✗** |
| OfferCtaRow outlined sweep buttons | white, 1 px purple border, 58 px | sweep fills, text white ✓ | sweep/outline ✓ | none | pointer ✓ |
| `.dl-load-btn` (ModelGrid / GalleryGrid / ProjectShowcase Load More) | #f5eaf5 purple | sweep ✓ | outline | none | pointer ✓ |
| LeadForm chips | pill h40 | inactive: hover border purple/40 + text purple ✓; active: purple bg | global outline | none | **default ✗** |
| `ReadMoreText` ("Read more..") | purple link | `hover:tracking-[1px]` 400 ms | global outline | none | **default ✗** |

### 6.2 Cards / media
- **OfferAnchorCard** ✓ `pack-shine` animation runs on hover (opacity .7, `packShine` 0.95s), focus outline 2 px purple on group link; cursor pointer.
- **ModelCard** hover scale image 1.08 / 600 ms (in code; Playwright scroll timing timed out under load, class verified), link cursor pointer, focus-visible outline in class.
- **PackageBand cards** hover shadow + image scale 1.05 / 700 ms (code).
- **Gallery tiles**: `<button>` with no hover transform/zoom difference and **cursor default**; filter chips hover works (pink bg, purple text) but cursor default and 36 px height (small target).
- **ProjectGallery arrows**: buttons 24 px wide × 70 px tall (class `w-6`), cursor default, no explicit hover/focus classes. **BeforeAfter slider**: frame cursor `auto`, inner handle span has `cursor-ew-resize` but its parent is `pointer-events-none` so the cursor never applies; keyboard works (arrows ±5, Home/End, `aria-valuenow`, ring via box-shadow).
- **Testimonial cards** link cursor pointer; avatar scales on hover.

### 6.3 Navigation
- Desktop nav links: hover underline `.dl-nav-underline` opacity 0→1 (0.4 s), active state via `data-active` ✓; drop-downs open on `group-hover` and `group-focus-within` (keyboard accessible) ✓; link cursor pointer ✓.
- Nav dropdown **buttons** (`COMPANY`, `WHAT WE DO`, `PRODUCTS`, `LOCATIONS`): correct hover underline/dropdown, **cursor default ✗**.
- Desktop utility "CALL NOW" button: `aria-haspopup="true"` **without `aria-expanded`**, no `onClick` - opens only via `group-hover` / `group-focus-within`; **touch users cannot open the phone list**. `utilityOpen` state exists but is not wired to this button.
- Hamburger: aria-label/expanded ✓; hover middle bar grows ✓; **cursor default**; drawer lacks trap/initial focus (see §4.3).
- Footer accordion buttons: `aria-expanded` ✓, `+ / −` indicator; on desktop `lg:pointer-events-none`; mobile `cursor default` (no `cursor-pointer`), no hover style.

### 6.4 Accordions / disclosures
- **`Accordion variant="dl"`** (FAQ, NumberedFaq): `summary` cursor pointer ✓, collapsed `#f5f4f5` → open transparent (0.3 s colours), +/− indicator, native `<details name>` single-open ✓; **no hover style** on summary (hover looks identical to rest).
- **`Accordion` default** (offer pages, contact FAQ, etc.): summary cursor pointer ✓, chevron rotates 300 ms; **no hover/focus-visible styling** beyond the global outline; no open/close animation.
- **`TypeDisclosure`** (product category mobile): summary cursor pointer, closed `#f2f2f2` → open `#9a6c9a` white text; chevron rotates ✓.
- **`InclusionsDisclosure`** (offers mobile): "View details" button uses `.btn-sweep` hover ✓, `aria-expanded`/`aria-controls` ✓, but cursor default (no `.dl-btn-main`/`cursor-pointer`).

### 6.5 Carousels & auto-motion
- **HeroSlider**: dots 10×10 px, cursor default, hover colour change on inactive dots (opacity/colour only); active dot `aria-current`; auto-advance 2.5 s, stops under reduced motion ✓ (`gw_rm.mjs`: no-preference 0→1, reduce 0→0).
- **TestimonialCarousel**: dots 10×10 px, hover works (`#814882/50`), cursor default; pauses on mouseenter/touchstart, stops under reduced motion ✓; no visible pause button (WCAG 2.2.2).
- **DesignSteps / CompanyStepSlider / CompletionSteps / ProcessStrip / StatCircles**: hover/focus handlers present, reduced-motion checks present (DesignSteps hover pause noted in code; About slider stops under reduce: 3→4 normal, 0→0 reduce).
- **AutoRail**: pauses on hover/touch, disabled under reduce ✓.

### 6.6 Fixed-rail overlap
Measured at 1440×900: `FixedRail` desktop "Free Estimate" Link = **x 1275–1440, y 553–599**. `/offers` CtaBand card = x 920–1380 → **overlap 105×46 px**; `/careers/cnc-machine-operator` ApplyForm = x 930–1380 → **overlap 105×46 px**. Since the rail is `z-40` and `pointer-events-auto`, it wins clicks in that region (privacy link/consent text on offers; right edge of fields on ApplyForm). Other pages with right-aligned cards/forms at 1440 should be re-checked after the fix.

---

## 7. Reduced motion
- `globals.css` `prefers-reduced-motion: reduce` block sets `scroll-behavior:auto`, kills animations/transitions to 0.01 ms, neutralises `[data-reveal]`, `.hero-content-in`, `.header-sticky-in`, `.btn-sweep::before`, `.pack-shine::after`. `Reveal`, `HeroSlider`, `TestimonialCarousel`, `AutoRail`, `DesignSteps`, `CompanyStepSlider`, `CompletionSteps`, `StatCircles`, `ProjectShowcase`, `ProcessStrip`, `HomeVideoBand` pulse all check the media query ✓.
- Gaps: JS smooth scroll in `LeadForm.next()` (`topRef.current?.scrollIntoView({behavior:'smooth'})`) and `Estimator` CTA (`scrollIntoView({behavior:'smooth'})`) ignores reduced motion; `scrollIntoView` after StyleQuiz/Estimate form reveal likewise. Add a `matchMedia` guard or use `behavior: 'auto'` when reduced.
- Modal drawer transition `.dl-drawer-panel` (0.32 s) is neutralised by the global 0.01 ms rule ✓.

---

## 8. Discrepancies & fixes

### P0 - blocking / site-wide
1. **Buttons show default cursor site-wide.** `src/app/(frontend)/globals.css` (base layer) - add:
   ```css
   button:not(:disabled), [role='button']:not([aria-disabled='true']), select, input[type='checkbox'], input[type='radio'] { cursor: pointer; }
   ```
   and `cursor: not-allowed` for `:disabled`. Fixes 275/293 buttons on sampled pages (`Button.tsx`, `LeadForm` chips, nav triggers, hero dots, quiz/estimator options, gallery filters, `Apply Now`, `Submit application`, job modal submit, etc.). Matches D'LIFE `button { cursor: pointer }`.
2. **FixedRail "Free Estimate" overlaps forms at 1440.** `src/components/layout/FixedRail.tsx` (desktop rail container). Constrain content/CTA so it never crosses the 1640/1440 content column: e.g. move the rail into the right page gutter (`right-[max(0px,calc((100vw-1320px)/2-165px))]`), hide the button below 1600 px, or reserve right padding on right-column cards (`/offers` CtaBand grid `lg:grid-cols-[1fr_460px]` → add `lg:pr-[180px]`/`xl:pr-[190px]`, and `/careers/[slug]` `lg:grid-cols-[minmax(0,1fr)_450px]`). Verify at 1280–1600.
3. **No focus trap / initial focus in drawer, Lightbox and video lightboxes.** 
   - `src/components/layout/HeaderClient.tsx` (drawer effect L189–199): focus close button on open, trap Tab inside `[role=dialog]`, restore to trigger on close.
   - `src/components/gallery/Lightbox.tsx` (effect L40–57): add Tab wrap trap; restore already done.
   - `src/components/home/HomeVideoBand.tsx`, `src/components/videos/VideoGallery.tsx`, `src/components/testimonials/VideoTestimonials.tsx`: add focus trap, initial focus to close button, focus restore to trigger, save/restore previous `body.style.overflow` (currently `''`).
   - Reuse one `useFocusTrap` / `useModal` hook across all dialogs.

### P1 - parity / consistency / accessibility
4. **Modal widths do not follow the D'LIFE `.jobPopup` scale** (`<576 = vw−16`, `576–1199 = 500`, `1200–1550 = 450`, `≥1551 = 600`):
   - `src/components/dl/EnquiryModal.tsx` L258–269: outer wrapper `p-0 min-[576px]:p-4` → `p-2 min-[576px]:p-4`; panel `w-full sm:w-[500px] min-[1200px]:w-[450px] min-[1551px]:w-[600px]`.
   - `src/components/services/Enquiry.tsx` L252–264: identical change (currently 450 at 768–1199, 500 at 1200–1550).
   - `src/components/products/ProductEnquiryModal.tsx` L104–115: wrapper `p-2 sm:p-6`, panel `w-full sm:w-[500px] min-[1200px]:w-[450px] min-[1551px]:w-[600px]` - removes the `xl:w-[450px]`/`min-w` override that kills the 600 px step at ≥1551 (measured 450 at 1600), and removes the 15 px mobile gutter (360 vs D'LIFE 374).
   - `src/components/forms/JobApplyModal.tsx` L166: outer `p-4` → `p-2 min-[576px]:p-4` so 390 width = 374.
5. **Header / title / body padding / close scale missing breakpoints.**
   - `EnquiryModal.tsx` L273–288 and `services/Enquiry.tsx` L268–283: header `mx-[25px] pt-[25px] pb-5 min-[576px]:mx-[35px] min-[576px]:pb-[25px] min-[576px]:pt-[35px] min-[992px]:mx-10 min-[992px]:pb-[18px] min-[992px]:pt-6 min-[1551px]:mx-[65px] min-[1551px]:pb-[30px] min-[1551px]:pt-[45px]`; title `text-[19px] min-[576px]:text-[22px] min-[992px]:text-[24px] min-[1200px]:text-[20px] min-[1551px]:text-[24px]`; body `px-[25px] pb-10 pt-[25px] min-[576px]:px-[35px] min-[576px]:pb-[65px] min-[576px]:pt-[30px] min-[992px]:px-[65px] min-[992px]:pb-[85px] min-[992px]:pt-[35px] min-[1200px]:px-10 min-[1200px]:pb-10 min-[1200px]:pt-[25px] min-[1551px]:px-[65px] min-[1551px]:pb-[85px] min-[1551px]:pt-[35px]`. Close icon 18/22/27/20/27 with a ≥44 px hit area.
   - `ProductEnquiryModal.tsx` L117–133: same header/body scale; change title `<div>` → `<h2>` (adds real heading semantics); add `aria-describedby` pointing to the subtitle `<p>`.
6. **Backdrop colour.** Change `bg-black/70` → `bg-[rgba(54,54,54,0.8)]` in `dl/EnquiryModal.tsx` L251, `services/Enquiry.tsx` L245, `products/ProductEnquiryModal.tsx` L98 (JobApplyModal already matches).
7. **Panel shadow / subtitle style.** Drop or soften the 40 px drop shadow in enquiry modals (`shadow-overlay` or none like D'LIFE); align modal subtitle to D'LIFE: left/justify, `#000`, 15 px (<576) / 16 px, lh 22/26, mb 30 - currently centred grey 14/15 px mb 20. (`EnquiryModal.tsx` L333, `Enquiry.tsx` L328, `ProductEnquiryModal.tsx` L131.)
8. **Form field token unification.** Standardise all forms on D'LIFE's single token: height 50 (54 at 576–991, 58 at ≥992 outside the 1200–1550 modal range), radius 5, border `1px #707070`, padding `10px 20px` (desktop) / `5px 10px` (<576), text `15px #263948`, placeholder `#263948`, focus `border-[#814882]` only (remove ring-1/ring-2 variance), plus `transition-colors duration-300`. Apply to:
   - `dl/EnquiryModal.tsx` L13–14, `services/Enquiry.tsx` L12–13 (currently `#ced4da`, r4, `#818285`)
   - `ProductEnquiryForm.tsx` L77–78 (currently `#d6d6d6`, r4, `#767676`, ring-2/15)
   - `LeadForm.tsx` L561–562 (currently h48, r8, `#e2e2e2`, bg 60 % white, placeholder muted/55 → fails contrast ≈2.1:1)
   - `ApplyForm.tsx` L7–8 (good border/radius, placeholders `#6c757d` → `#263948`)
   - `JobApplyModal.tsx` L9–10, 243–257 (good border/radius, placeholder `#6c757d` → `#263948`; add responsive 54/58 heights and 5/10/30 px paddings as D'LIFE).
9. **Submit button unification (D'LIFE `.MainBtn`).** Replace yellow `brass` submits with the purple `.dl-btn-main` pattern (full width inside forms, h 45, fs 15, radius 8, mt 12, sweep `#996c9a`) in `LeadForm.tsx` L546 (step-3/compact submit), `Estimator.tsx` L465 (`Get my exact quote`), `CtaBand`/`StyleQuiz` via LeadForm. Make `ProductEnquiryForm.tsx` L318–323 full-width h 45 fs 15 purple (remove `min-w-[140px]` centred small button; at 390 it is currently 38 px/12 px). Ensure all `<button>` submits (JobApplyModal L321–328, ApplyForm L139–146, CareersList L35–43) have `cursor-pointer` (covered by P0 #1) and consistent hover/active.
10. **Focus restore after backdrop click + initial focus + success focus.**
    - `dl/EnquiryModal.tsx` L162–171, `services/Enquiry.tsx` L156–165, `ProductEnquiryModal.tsx` L86–91: defer `restoreFocusRef.current.focus()` with `requestAnimationFrame` (as `JobApplyModal.tsx` L116–119 does) or close on `onClick` instead of `onMouseDown`; then backdrop close returns focus to the trigger.
    - `ProductEnquiryModal.tsx` L47–52: focus the first field (`input[name]`) not the header close button.
    - On success in all four modals, move focus to the success heading/container (`tabIndex={-1}` + `.focus()`), not `<body>`.
    - Add scrollbar-compensation padding-right to `ProductEnquiryModal.tsx`, `JobApplyModal.tsx`, `HeaderClient.tsx`, `Lightbox.tsx`, video modals (only M1/M2 do it today).
    - Disable closing (Esc/backdrop) while `submitting` in M1–M3 as M4 does.
11. **Consolidate the two duplicate enquiry modals.** `services/Enquiry.tsx` is a fork of `dl/EnquiryModal.tsx` with different width classes, required city, hard-coded "5 minutes" (L294) and fallback phone instead of props, default labels ("Submit" vs "Submit Enquiry"), hard-coded subtitle, and a "Close" link instead of "Submit another enquiry" (L317–323). Delete the duplicate and make `services/Enquiry.tsx` re-export the single `EnquiryModal`/`EnquiryButton` (with props for submitLabel/subtitle/city requirement/success actions), so `/factory` matches `/about` and products.
12. **Error / success / loading consistency.**
    - Use one error banner token everywhere: `role="alert"`, 13 px/1.4, `#b02a37` on `#dc3545/10`, radius 4, mt 12, and add `aria-invalid` + `aria-describedby` wiring to the offending field.
    - `JobApplyModal.tsx` L217: add `noValidate` and validate name/phone/email/resume client-side to show the same banner (currently empty submit triggers native browser bubbles and no `[role=alert]`).
    - `ApplyForm.tsx` L22–47: add `noValidate` client validation for name/phone/resume/consent before POST (currently empty form POSTs and only shows a server error).
    - Success views: standardise on one layout (purple or green check circle, 20–22 px heading, reference line, full-width WhatsApp purple button h 45, outlined phone button h 45, text link "Submit another enquiry" or "Close"). Reconcile `ProductEnquiryForm`'s 280 px WhatsApp + inline phone text and `LeadForm`'s green WhatsApp/evergreen buttons with the modal pattern (or explicitly document green = inline, purple = modal).
    - Disabled states: use `disabled:opacity-70 disabled:cursor-not-allowed` uniformly and add `aria-busy={submitting}` on the form.
13. **Consent & validation parity.** Align consent copy across M1/M3/F1/F3; add a consent checkbox (or explicit submit-implies-consent text) consistently between `JobApplyModal` and `ApplyForm`; unify phone rules (10-digit Indian mobile + optional +91 prefix across all forms) and required-field policy (same fields optional/required for every "enquiry"); use identical error strings.
14. **Header drawer + desktop CALL NOW.**
    - `HeaderClient.tsx` L298–312: add `aria-expanded={utilityOpen}`/`aria-controls`, wire `onClick` to toggle for touch/keyboard, add `Escape` focus return (state exists but is unused here).
    - Drawer: `aria-hidden` on wrapper is fine but also set `inert` on page root or trap focus; return focus to the hamburger on close (currently lands on "Skip to content").
    - Drawer close button: keep 50×50 ✓.

### P2 - polish / smaller gaps
15. **Active states.** `.dl-btn-main`, `.btn-sweep` buttons, `Button` variants, chips and dots have no `:active` feedback (D'LIFE also maps `:active` to the same purple, but adding `active:scale-[0.98]` or darken keeps touch feedback); add `active` state consistently in `globals.css` / `Button.tsx`.
16. **Hover/focus gaps in accordions & disclosures.** `Accordion.tsx` default summary (L71–82) and `dl` summary (L43–57) have no hover background/colour change; add e.g. `hover:text-[#814882]` or subtle bg transition (0.2 s) and keep `cursor-pointer`; `FooterAccordion.tsx` L30–39 button has no `cursor-pointer` and no hover feedback; `InclusionsDisclosure.tsx` toggle lacks `cursor-pointer`; `ReadMoreText`/"Read less" lacks `cursor-pointer`.
17. **BeforeAfter slider cursor** (`src/components/projects/BeforeAfter.tsx` L35–80): put `cursor-ew-resize` (and `touch-none`) on the `role="slider"` frame or make the handle `pointer-events-auto`; currently frame cursor is `auto` and the handle's `cursor-ew-resize` is inside a `pointer-events-none` parent.
18. **Carousel/dot target sizes & pause.** Hero/testimonial dots 10×10 px (`HeroSlider.tsx` L108–122, `TestimonialCarousel.tsx` L150–165) - expand clickable area to ≥24–44 px via padding/pseudo-element; add a visible pause/play control (or pause-on-focus) for auto-advancing `TestimonialCarousel` / `CompletionSteps` / `DesignSteps` / `CompanyStepSlider` (WCAG 2.2.2).
19. **Gallery tiles & chips.** `GalleryGrid.tsx` tiles lack hover affordance (no zoom/overlay change) and chips are 36 px tall (`h-9`); add hover scale/overlay like `ModelCard` and raise touch height to 44 px on mobile; add `aria-pressed` styling consistency with `LeadForm` chips (currently two different chip styles: gallery `h-9 rounded-[3px]`, LeadForm `h-10 rounded-full`).
20. **ProductEnquiryModal extras.** Add spacing scale (`gap 10/15` instead of constant 15), `aria-describedby` on subtitle, success view parity (full-width outlined phone button, link text), and `required` on its consent checkbox (`ProductEnquiryForm.tsx` L296–302).
21. **Modal chrome nitpicks.** `JobApplyModal` close button has icon-only hit area (18–27 px) - wrap in `grid size-11 place-items-center` while keeping icon size; JobApplyModal title fixed `leading-[30px]` at all breakpoints (D'LIFE ~1.5 line-height → 33 px at 22 px, 36 px at 24 px); modal z-index values 70/80/85/1050/120/130 → one token scale (e.g. header 80, lightbox 90, video 95, enquiry 100); `EnquiryModal` shadow removal (see #7).
22. **LeadForm step UX.** Move focus to the step heading/container on step change and add `aria-live="polite"` to the step/progress label; gate `scrollIntoView({behavior:'smooth'})` with `prefers-reduced-motion`; remove unused `defaultCity` effect in compact variant or render a city field; make `topRef` scroll target the card top; `aria-describedby` + `aria-invalid` on inputs for the single error banner.
23. **LeadForm title/scale consistency.** Inline cards use `rounded-card` 2 px, title 24 px Roboto 500; `ApplyForm` uses 10 px radius, 32 px padding, visible labels, uppercase 19/20 px title. Pick one inline-form card spec (suggest radius 10, 32 px padding, 20 px title, labels above fields or consistently hidden) and apply to both.
24. **Other forms** - `/search` hero and `BlogSidebar` search buttons need `cursor-pointer`; sidebar search input radius 0/border `#707070` should use the unified 5 px radius token; `Estimator` package option cards need visible hover/active state (currently active border only) and `cursor-pointer`.
25. **`scrollbar` gutter.** M1/M2 compensate `padding-right`; others don't (see #10). Consider a single shared scroll-lock util that stores both values and locks `<html>` too.

---

## 9. Screenshot index (my captures)
- D'LIFE: `dlife-freeestimate-390.png`, `dlife-freeestimate-1440.png`, `dlife-freeestimate-1440-open.png`, `dlife-freeestimate-1440-hover-submit.png`, `dlife-freeestimate-1600.png`, `dlife-jobmodal-390/768/992/1200/1440/1600.png`.
- Gracewood modals: `gw-dl-enquiry-390/1440/1600.png`, `gw-service-enquiry-390/1440/1600.png`, `gw-product-enquiry-390/1440/1600.png`, `gw-job-apply-390/1440/1600.png`; error/success: `gw-dl_enquiry-error-1440.png`, `gw-dl_enquiry-success-1440.png`, `gw-product_enquiry-error-1440.png`, `gw-product_enquiry-success-1440.png`, `gw-service_enquiry-error-1440.png`, `gw-service_enquiry-success-1440.png`, `gw-job_apply-error-1440.png`, `gw-job_apply-success-1440.png`.
- Inline forms: `gw-leadform-CONTACT_FULL.png`, `gw-leadform-CONTACT_FULL_MOBILE.png`, `gw-leadform-OFFER_CRAFT.png`, `gw-leadform-LOCATION.png`, `gw-leadform-contact-step0-error.png`, `gw-leadform-contact-step2.png`, `gw-leadform-contact-step3.png`, `gw-leadform-contact-success.png`, `gw-ctaband-offers-1440.png`, `gw-ctaband-offers-390.png`, `gw-ctaband-offers-error-1440.png`, `gw-ctaband-offers-success-1440.png`, `gw-applyform-1440.png`, `gw-applyform-390.png`, `gw-applyform-success.png`, `gw-estimate-1.png`, `gw-estimate-2.png`, `gw-estimate-3-form.png`, `gw-stylequiz-1.png`, `gw-stylequiz-result.png`.
- Overlap proof: `gw-overlap-OFFERS_CTABAND.png`, `gw-overlap-JOB_APPLYFORM.png`.
