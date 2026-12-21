# 04 - Footer Parity Audit (v2)

**Date:** 2026-12-19
**Scope:** Footer across D'LIFE (`https://dlifeinteriors.com`) and Gracewood (`http://localhost:3000`). Analysis only; no source files were modified.
**Pages checked:** D'LIFE home + inner (`/company/`, plus footer HTML compared on `/contacts/`, `/location/nagercoil/`, `/faq/`, `/custom-made/`, `/design-and-build/`, `/completed-projects/`, `/gallery/`); Gracewood `/` + `/about/`.
**Viewports:** 390, 468, 768, 1024, 1440 (Playwright Chromium 153, headless).
**Evidence:** screenshots and raw metrics in `/tmp/audit2/` (`clean-*`, `footer-gw-*`, `dlife-*`, `clean-dlife-*`, JSON dumps).

---

## Verdict

The desktop **1440 anatomy is close**: `#ececec` background, 60px gutters, 50/25/25 column x-positions (60 / 720 / 1050; content x 60 / 750 / 1120), 65px top / 50px bottom padding, bottom bar `#4c4c4c`, and `#814882` hover all match. Everything else needs work before the footer reads as D'LIFE parity.

The biggest problems are **responsive structure** and **vertical rhythm**:

1. D'LIFE switches from mobile accordion to an expanded, multi-column layout at **576px** (with a special 768 layout: Showrooms 75% + Quick Links 25%, Useful Links full-width below). Gracewood stays a one-column accordion until **1024px**.
2. On **390/468**, D'LIFE keeps the showroom directory in **two columns** at 11–14px; Gracewood renders one column at 15–16px.
3. Useful/Quick link lists in Gracewood are **~40–70% taller per row** than D'LIFE at every width because of inherited `line-height: 1.6` + `leading-normal` (1.5) instead of D'LIFE's `line-height: normal`; links are `inline` instead of full-width flex rows, and the last `li` keeps a bottom margin.
4. Mobile accordion headers, bottom-bar sizing/copyright type, the bottom logo, and social icons all diverge measurably (details below).

No broken internal links were found (all 27 unique internal footer URLs returned 200). Main link issues are duplicate destinations and four missing social icons.

---

## 1. D'LIFE baseline (measured)

### 1.1 Desktop 1440

| Item | D'LIFE measured value |
|---|---|
| Footer | `position: static`, bg `#ececec` (rgb 236,236,236), Roboto, text `#4c4c4c` |
| Top wrapper | padding `65px 0 50px`; `.container` padding-x `60px` (content 1320px) |
| Columns | Bootstrap 12-col, 50/25/25 = **660 / 330 / 330** at x = 60 / 720 / 1050 |
| Column padding | Showrooms (`phoneLinks`) `padding-right: 25px` → content 635px x=60; Useful `padding-left: 30px` → content 300px x=750; Quick `padding-left: 70px` → content 260px x=1120 |
| Column heading | 20px, Roboto 300, uppercase, `#4c4c4c`, `line-height: normal` (computed box 24px), `margin-bottom: 24px` |
| Showroom subtitle | Follows heading on next line (after `<br>`): 16px, weight 300, **uppercase** (inherited), `rgba(76,76,76,.5)`, `line-height: normal` (box 19px). Combined heading block 48px high. |
| Showroom grid | Two equal `col-6` columns, each 317.5px wide; no column gap. `.numsLft` has `padding-right: 15px` at 1200–1440 → content 302.5px (col 1 text right edge x=362.5; col 2 starts x=377.5). `padding-right: 20px` at 1024. |
| Showroom entry | City link: 16px, 500, uppercase, `#4c4c4c`, `line-height: normal`, `margin-bottom: 10px`, block. Row: 15px, flex `space-between`, each row 18px high. Area span width `calc(100% - 135px)`; phone span width 135px (no nowrap rule). Item bottom margin 20px (15px <576). |
| City links | 17 cities; real hrefs (`/mumbai/`, `/location/nagercoil/`, etc.); “MARKETING OFFICE” is placeholder `#` on D'LIFE. City links do **not** change colour on hover. |
| Useful / Quick lists | 19 / 15 links. `ul` no padding/margin (heading `margin-bottom: 24px` creates 48px top offset from column top). Link: 15px, weight 400, `line-height: normal` (18px box), `display: flex; width: 100%`, `#4c4c4c`, transition 0.3s all, hover `#814882`. `li:not(:last-of-type)` margin-bottom 10px → **28px row pitch**. |
| Bottom bar | bg `#4c4c4c`, padding `20px 0`, height **77.6px** (content 37.6px; no min-height). Container padding-x 60. Logo left (115px wide, 37.6px high, white wordmark SVG) + copyright x=175, `padding-left: 12px`, 15px / 26px, white. Social ul flex-end, 6 icons at 34px, `li` padding `0 6px` → 12px gap, 46px center pitch. |
| Total footer height | **1024.6px** (top 947 + bottom 77.6); top grid height 832px. |

### 1.2 D'LIFE breakpoint rules (computed values)

| Width | Gutters | Top wrapper padding | Layout / columns | Headings | Showroom directory | Useful/Quick links | Bottom bar |
|---|---|---|---|---|---|---|---|
| **390** | 20px | `10px 0 0` | Stacked accordion; buttons visible; initial render all 3 panels open (see §1.4) | Button 18px / 25px; open padding 22px top / 10px bottom (h 57); closed padding 15/15 (h 55); subtitle hidden; `::after` `+`/`-`, 18px, 20×20 box | 2 cols, 175px each, numsLft pr 15px → 160px; city 14px normal mb 5px; rows **11px** normal (≤415), flex space-between, spans 92px phone / `calc(100% - 92px)` area; item mb 15px; `mailSec` email + italic franchise line visible | 13px normal, row box 15px, `display:flex`, li mb 5px → **20px pitch**; ul margin-bottom 15px; borders `#d3d3d3` on each accordion item | padding 15px top / **125px** bottom → **192px**; logo hidden; copyright 13px / **22px**, centered; 6 social icons 26px, 10px gap, centered. Fixed bottom nav visible (72px). Footer total with all-open bug: 1707px. |
| **468** | 20px | `25px 0 0` | Stacked accordion; buttons visible | Open h 57 (22/10); closed h **69** (22/22, from ≥400); subtitle hidden at ≤468; same 18px / 20×20 icons | 2 cols, 214px each, pr 15px → 199px; city 14px mb 5px; rows **12px**; item mb 15px; `mailSec` hidden (≥468) | 13px, 20px pitch | padding 20px 0 → **92px**; logo hidden; copyright 13/22 centered; socials 26px centered (4px gap between copy and icons). Fixed bottom nav hidden (≥468). |
| **768** | 60px | `65px 0 50px` | **Expanded**; buttons `display:none`, `.headLink` visible. Showrooms **75%** (486px x=60, pr 45px → 441px, mb 25px) + **Quick Links 25%** (162px x=546, pl 20px → content x=566, w=142px) on top row; **Useful Links 100%** directly below (x=60, w=648), order 3 | `.headLink` 18px normal (21px box), mb 18px; subtitle 14px uppercase | Inner 2 cols 220.5px, numsLft pr 20px → 200.5px; city 15px normal mb 8px; rows **14px** normal; item mb 20px | 14px normal (16px box), display flex, li mb 8px → **24px pitch** | padding 20px 0 → **66px**; logo hidden; copyright 13px / 26px centered inside left 7-col area (x≈91.5); socials 26px right-aligned, 10px gap. Footer total 1537px. |
| **1024** | 60px | `65px 0 50px` | 3 cols 50/25/25 = **452 / 226 / 226** at x=60 / 512 / 738. Showroom pr **45px** (content 407px); Useful pl **15px** (x=527, w=211px); Quick pl **40px** (x=778, w=186px) | 20px normal (24px box), mb 24px; subtitle 16px normal | 2 cols 203.5px, pr 20px → 183.5px; city 16px normal mb 10px; rows 15px; item mb 20px | 14px normal (16px box), li mb 8px → **24px pitch** | padding 20px 0 → **71px**; **logo visible 95×31px**; copyright 14px / 26px pl 12px; socials 30px, 10px gap, right aligned. Footer total 1154px. |
| **1440** | 60px | `65px 0 50px` | 3 cols 50/25/25 = **660 / 330 / 330**; pr 25 / pl 30 / pl 70 | 20px normal (24px box), mb 24px; subtitle block 48px | 2 cols 317.5px, pr 15px → 302.5px; city 16px mb 10px; rows 15px; item mb 20px | 15px normal (18px box), li mb 10px → **28px pitch** | padding 20px 0 → **77.6px**; logo visible **115×37.6px**; copyright 15px / 26px pl 12px; socials 34px, 12px gap (li 46px), right aligned. Footer total 1025px. |

Additional D'LIFE CSS rules (from `app.min.css`):
- 576–991: Useful/Quick each 50% below full-width showrooms; at 768 Bootstrap `col-md-*` overrides to the 75/25 + full-width layout above.
- ≥1441: container gutter 100px; phoneLinks pr 54px, Useful pl 78px, Quick pl 122px; headings 22px mb 30px; links 16px with 12px `li` margin; numsLft pr 60px; logo 131px; copyright 16px; socials 38px with 10px side padding (20px gap).
- Social sizes: 26px <992; 30px 992–1199; 34px 1200–1440; 38px ≥1441.
- Copyright sizes: 13px <992; 14px 992–1199; 15px 1200–1440; 16px ≥1441. Line-height computed 22px <768, 26px ≥768.

### 1.3 D'LIFE social icons

Six icons in order: **Facebook, Pinterest, YouTube, LinkedIn, Instagram, WhatsApp**. Each is a 38×38-viewBox SVG circle, rendered at 26/30/34/38px per breakpoint (same size as the `<a>`), white glyph.
Circle colours (D'LIFE): Facebook `#1976d2`, Pinterest `#cb2027`, YouTube `#ff0000`, LinkedIn `#007ab9`, WhatsApp `#67d449`, Instagram gradient `#fee411 → #fedb16 → #fec125 → #fe983d → #fe5f5e → #fe2181 → #9000dc` at ~135°, not the usual orange gradient.

### 1.4 Mobile accordion - actual D'LIFE runtime behaviour

- DOM initially puts `show` on **all three** `.accordion-collapse` panels (`collapseFootLink1/2/3`); only the first button lacks `collapsed`, so Useful/Quick show **`+` while their panels are open**. At 390 the footer is 1707px tall because everything is expanded.
- Reason: initial `.show` markup + icon state derived from `.collapsed`; the click handler only enforces single-open behaviour after a first tap.
- First tap on Useful/Quick hides the tapped panel (and the other collapsed one); after that the accordion is **exclusive** (`data-bs-parent`): opening one panel closes the showrooms panel. Closed buttons lose active state (`+`), active button gets `-`.
- This is an upstream bug/quirk. Intended state is clearly “Showrooms open, Useful/Quick collapsed”; after interaction D'LIFE does one-open-at-a-time.
- Icons are `::after` text: `+` / ASCII `-`, 18px, 20×20 box, 300 weight, right:0, vertically centered. Padding: open `22px top / 10px bottom` (h 57); closed `15px top/bottom` at <400 (h 55) or `22px top/bottom` at ≥400 (h 69). Borders `#d3d3d3` under each item <576 only.
- Order at 390/468: Showrooms → Useful Links → Quick Links. Order at 768: Showrooms + Quick Links top row, Useful Links below.

### 1.5 Bottom bar / fixed / page-specific

- Footer itself is **static** on both sites; no sticky/fixed footer.
- D'LIFE `.fixedBottom` is a separate fixed bar shown only **<468px** (height 65 <370, 72 at 370–399, 78 at 400–467; z-index 99), with a cut-out white SVG backplate and raised center logo. `.fixedRit` is a fixed side rail.
- `.bottomFooter` reserves `125px` bottom padding at 390–467 (`110px` <390) so copyright/social content clears the fixed bar. D'LIFE bottom bar dark `#4c4c4c` extends behind the fixed bar.
- **Page-specific variations:** footer HTML is identical across home and all tested inner templates (only Cloudflare email ciphertext and WordPress `current-menu-item` classes differ). Sites using `body.noHeadFoot` hide footer/header/rails entirely; standard pages do not. No footer variation found on home vs company at 1440/390 (measured geometry identical apart from vertical offset).

---

## 2. Gracewood current output vs D'LIFE

### 2.1 At-a-glance comparison

| Aspect | D'LIFE | Gracewood current | Status / Priority |
|---|---|---|---|
| Background / text / gutters | `#ececec`; 20px <768, 60px 768–1440 | Same (`#ececec`; `.container-page` 20/60) | ✅ Match |
| Top padding | 10/0 (390), 25/0 (468), 65/50 (768+) | **4/30** at 390/468/768; 65/50 at 1024/1440 | ❌ P1 |
| 1440 columns | 660/330/330 at x 60/720/1050; content x 60/750/1120 | Same | ✅ Match |
| 1024 columns | 452/226/226; content offsets pr45 / pl15 / pl40 → x 60 / 527 / 778 | Widths match; padding pr25 / pl30 / pl70 → content x 60 / 542 / 808 (useful +15px, quick +30px; showroom content +20px wider) | ❌ P1 |
| 768 layout | Showrooms 75% + Quick 25% top; Useful full-width below; all expanded; 1537px tall | One-column accordion through 768; Useful/Quick collapsed; **538.5px** tall | ❌ P0 |
| 576–1023 layout | Headings/columns; accordion buttons hidden from 576 | Accordion buttons persist; lists hidden until 1024 | ❌ P0 |
| 390/468 showroom directory | 2 cols; city 14px mb5; rows 11/12px; item mb15; email+franchise line <468 | **1 col**; city 16px/20 mb10; rows 15px/22.5; grid gap 20; no email/franchise | ❌ P0 |
| Showroom 1024/768/1440 | 768: city 15, rows 14, cols within 75% col; 1024/1440: city 16, rows 15, per-col right padding 20/15 | 768: city 16, rows 15, full width; 1024/1440: city 16 rows 15 but grid gap 20 instead of per-col padding (text right edge 367.5 vs 362.5 at 1440; col2 starts 387.5 vs 377.5) | ❌ P1 |
| Heading type | 18px normal mobile / 20px normal desktop; mb 18/24; subtitle uppercase 16px normal inline after heading | 18px/27 (1.5) mobile / 20px/30 desktop; subtitle normal-case 16px/24, mt2 block | ❌ P1 |
| Accordion button box | Open 57px (22/10); closed 55px @390 (15/15), 69px @468 (22/22); icon 18px `-`/`+` in 20×20 | Always 94px (showrooms, subtitle visible) / 71px (closed); padding 22/22; icon **26px** `−` (U+2212) / `+` | ❌ P0/P1 |
| Link lists type | 13/14/15px per breakpoint; `line-height: normal`; display flex 100%; li mb 5/8/10; pitch **20 / 24 / 28px**; last li no mb; no ul padding | Same font sizes at tested widths; but `leading-normal` (1.5) + inherited li 1.6 → pitch **30.6 / 33.6 / 35.6px**; inline links; mb on last li; ul `lg:pt-19px`; closed panel `pb-4` | ❌ P1 |
| List content counts | Useful 19, Quick 15 | Useful 13, Quick 18 | ⚠️ P2 (content) |
| 1440 footer height | 1025px (top 947 + bottom 77.6) | 883px (top 805 + bottom 78) | ❌ P1 (consequence) |
| Footer height 1024 / 768 / 468 / 390 | 1154 / 1537 / 1609 / 1707 (all-open) | 847 / 538.5 / 671 / 771 | ❌ P0/P1 |
| Bottom bar padding/height | `20px 0` 468+; heights 192 / 92 / 66 / 71 / 77.6 at 390/468/768/1024/1440 | 390: 15/125 (h 208); 468: 20/20 (h 108); 768+: `md:py-0` + min-h 78 → h 78; extra 16px height at 390/468, +12px 768, +7px 1024 | ❌ P1 |
| Bottom bar inner gap | 4px stacked (<768), center-aligned | 16px (`gap-4`) stacked; mobile centered | ❌ P1 |
| Copyright | 13/22 centered <768; 13/26 at 768 centered in left col; 14/26 at 1024; 15/26 at 1440; pl 12 with logo | 13/26 <768 centered; 15/26 left at 768/1024/1440; 16 ≥1441 | ❌ P1 |
| Logo (bottom) | Hidden <992; 95×31 at 1024; 115×37.6 at 1440; white wordmark SVG | Hidden <1024; **36×36** circle at 1024; **40×40** circle at 1440; square emblem white PNG | ❌ P1 |
| Socials | 6 icons: FB, Pinterest, YT, LI, IG, WA; 26/30/34/sizes; colors per §1.3; 10px gap <1200, 12px gap 1200–1440, 20px ≥1441 | **2 icons only**: Instagram, WhatsApp; 26/30/34 sizes match at 390/468/768/1024/1440; 10px gap all widths; standard orange IG gradient / `#25d366` WA | ❌ P1 |
| Footer position | Static | Static | ✅ Match |
| Fixed bottom nav | <468; 72px at 390 (78px 400–467); footer bottom reserve 125px at 390–467 | <468; 72px at all widths; footer bottom reserve 125px at 390–467, 110 <390 | ⚠️ P2 (400–467 height) |

### 2.2 Measured breakpoint table (Gracewood)

| Width | Top pad | Grid | Cols x / width | Content x / w (showrooms · useful · quick) | Heading hover/list pitch | Bottom bar | Footer H |
|---|---|---|---|---|---|---|---|
| 390 | 4 / 30 | 1 col 350 | 20 / 350 | stacked; showroom grid 1×350 | 18/27; closed 71, open 94; list hidden (pitch would be 30.6) | h 208 (15/125); gap 16; copy 13/26; 2×26 icons; nav fixed 72 | 771 |
| 468 | 4 / 30 | 1 col 428 | 20 / 428 | 1×428 | 18/27; 71/94 | h 108 (20/20); gap 16; copy 13/26; 2×26 | 671 |
| 768 | 4 / 30 | 1 col 648 | 60 / 648 | 2×314 gap20; useful/quick closed | 18/27; 71/94; list 14/21, pitch 33.6 when opened | h 78 (0, min-h78); copy 15/26 left at x60; socials 2×26 at x646–708 | 538.5 |
| 1024 | 65 / 50 | 12-col 904 | 60/452, 512/226, 738/226 | 60/427 (grid 2×203.5 gap20); 542/196; 808/156 | 20/30; ul pt19; list 14/21, li 25.6 + mb8 → pitch 33.6 | h 78; logo 36×36 circle; copy 15/26 x96; 2×30 icons x894–924 | 846.7 |
| 1440 | 65 / 50 | 12-col 1320 | 60/660, 720/330, 1050/330 | 60/635 pr25 (grid 2×307.5 gap20); 750/300 pl30; 1120/260 pl70 | 20/30; subtitle 16/24 normal-case; ul pt19; list 15/22.5, li 25.6 + mb10 → pitch 35.6 | h 78; logo 40×40 circle; copy 15/26 x100; 2×34 icons x1302–1336 gap10 | 882.7 |

**Header overlap artifact:** Raw `footer-gw-*` element screenshots show the fixed header at top because Playwright scrolls the footer into the top of the viewport. Use `clean-gw-*` screenshots for footer-only comparison; `footer-gw-*-bottom.png` / `-top.png` show realistic fixed header/rail/mobile nav overlay.

---

## 3. Prioritized discrepancies and fixes

### P0 - must fix for structural parity

#### P0-1. Responsive layout switches at 1024px instead of 576px; 768 layout is wrong
- **Where:** `src/components/layout/Footer.tsx:134-135, 137-194`; `src/components/layout/FooterAccordion.tsx:27, 46`.
- **D'LIFE:** Accordion only <576. At 576–991 headings and all lists are visible; at 768 Showrooms is 75% (col-md-9) with Quick Links 25% (col-md-3) at top right, Useful Links 100% below; at 992+ it is 50/25/25. Showroom/Useful/Quick ordering at 768 is Showrooms → Quick Links on row 1, Useful Links below.
- **Gracewood:** `lg:` (1024) drives everything. At 768 the footer is still one-column accordion (`grid-cols-1`), Useful/Quick are hidden (`hidden lg:block`), border-bottom separators remain, and footer height is **538.5px vs 1537px**. At 576–1023 the same mismatch holds.
- **Fix:** Move the expanded breakpoint to `min-[576px]`; make accordion buttons non-interactive/static headings and panels always visible at ≥576; hide `+/-` icons at ≥576; remove borders at ≥576. Add a `md` layout for 768–991: showrooms `md:col-span-9`, Useful `md:order-3 md:col-span-12`, Quick `md:order-2 md:col-span-3`; at `lg` revert to 6/3/3 with `order` default.

#### P0-2. Mobile showroom directory is single-column and over-sized
- **Where:** `src/components/layout/Footer.tsx:143-155` (grid `grid-cols-1 gap-x-5 min-[576px]:grid-cols-2`; city `text-[16px] ... mb-[10px]`; row `text-[15px] leading-normal ... gap-3`).
- **D'LIFE:** Always two 50% columns even at 390/468; per-column right padding 15px → content 160px at 390, 199px at 468. City is 14px normal mb 5px. Rows 11px at 390, 12px at 468 with fixed spans (area `calc(100% - 92px)`, phone 92px at 390; +8px each at 400–467), so long areas/phones wrap inside their half instead of pushing one column down. Item margin-bottom 15px. At <468 D'LIFE also shows a centered email link + italic `(*We Don't Have any Franchise in INDIA)` under the two columns.
- **Gracewood:** 1 column until 576, 16px city, 15px rows, 20px column gap on desktop. At 390 the phone sits at x253–370 leaving 221px area; no wrapping. Missing `mailSec` block at <468.
- **Fix:** Grid always 2 columns (`grid-cols-2`), replace `gap-x-5` with per-column right padding from D'LIFE's map (10px base, 15px ≥390, 20px ≥469, 40px ≥576, 20px ≥768, 15px ≥1200, 60px ≥1441); set city `text-[14px] min-[576px]:text-[15px] min-[1200px]:text-[16px]` with `leading-[normal]` and `mb-[5px] min-[576px]:mb-[8px] min-[1200px]:mb-[10px]`; set row `text-[11px] min-[416px]:text-[12px] min-[469px]:text-[13px] min-[768px]:text-[14px] min-[1200px]:text-[15px] min-[1441px]:text-[16px]` (exact D'LIFE: 11 ≤415, 12 ≤468, 13 469–767, 14 768–1199, 15 1200–1440, 16 ≥1441), `leading-[normal]`, remove `gap-3`/`whitespace-nowrap` and use fixed phone width/area calc (e.g. phone `w-[92px] min-[400px]:w-[100px] min-[468px]:w-[110px] min-[575px]:w-[120px] min-[1200px]:w-[135px]`). Add `mailSec` below 468.

#### P0-3. Mobile accordion header padding, subtitle, icon, and toggle model
- **Where:** `src/components/layout/FooterAccordion.tsx:20-46` (button `py-[22px]`; title `leading-normal`; subtitle `mt-0.5 ... normal-case`; icon `text-[26px]` and `−` U+2212; independent `useState`); `src/components/layout/Footer.tsx:137-141` (subtitle string mixed case; `defaultOpen` only on showrooms).
- **D'LIFE:** At 390/468 buttons are compact: open `22px top / 10px bottom` (25px line-height → 57px high), closed 15/15 at <400 (55px) or 22/22 at ≥400 (69px). Subtitle is **hidden <576** in accordion headers (the franchise note appears in the mobile email block <468 instead). Icon is 18px ASCII `-`/`+` in a 20×20 box. After first interaction, opening one section closes the others. Initial page load has an upstream bug where all three panels are open with stale `+` icons.
- **Gracewood:** Showrooms button is **94px** (title 27px + 2px mt + subtitle 21px + 44px padding); closed Useful/Quick are **71px** with 27px line-height and 22/22 padding; subtitle is visible mixed-case at 390/468; icon is 26px `−`/`+`. Sections toggle independently, so all three can be open simultaneously (verified at 390/468/768). D'LIFE hides Useful/Quick on first load.
- **Fix:** Hide subtitle inside the mobile accordion button (<576) and show the uppercase subtitle only in static headings ≥576 / mail block at <468. Use D'LIFE padding rules: `py-[15px] min-[400px]:py-[22px]` for closed; when open `pt-[22px] pb-[10px]` (not equal padding). Set heading `leading-[25px]` (mobile button) / `leading-[normal]` (desktop). Change icon to 18px `+`/`−`-equivalent ASCII `-` in 20×20 box, weight 300. Make accordion exclusive (lift active index to parent or controlled props) with Showrooms default open. Do not replicate D'LIFE's stale `+`/all-open first-load bug unless literal defect parity is desired; note it in QA.

### P1 - visual parity and typography

#### P1-1. Useful Links / Quick Links line box, pitch, and click target
- **Where:** `src/components/layout/Footer.tsx:129-130` (`linkCls` `leading-normal`; `liCls` `mb-[5px] md:mb-[8px] xl:mb-[10px]`), `171, 184` (`ul pb-4 pt-0 lg:pb-0 lg:pt-[19px]`); `src/app/(frontend)/globals.css:111-115` (body line-height 1.6).
- **D'LIFE:** `line-height: normal`; `<a>` is `display:flex; width:100%` at 15px normal = 18px tall; `li:not(:last-of-type)` margin-bottom 10px → 28px pitch at 1440; `ul` starts 48px below column top (heading 24px + mb 24px) and has no padding. At 1024: 16px + 8px = 24px pitch; at 390/468: 15px + 5px = 20px pitch.
- **Gracewood:** `leading-normal` compiles to 1.5 (22.5px at 15px) while the `<li>` inherits 25.6px from body → **35.6px pitch** at 1440, 33.6px at 1024/768, 30.6px at 390/468. Links are inline so the hover/click target is only text width. Last `li` keeps margin; ul has `pt-[19px]` on desktop and `pb-4` on mobile. Result: 1440 Quick panel is 649.7px for 18 items vs D'LIFE 410px for 15; 1024 Quick panel 615.7px vs D'LIFE 352px; footer grid heights 690 vs 832 at 1440 (content-count driven but rhythm is clearly off).
- **Fix:** On `li`: `leading-[normal]`; apply margin only to non-last (`[&:not(:last-child)]:mb-...`); on `<a>`: `flex w-full leading-[normal]`; set explicit sizes `text-[13px] md:text-[14px] min-[1200px]:text-[15px] min-[1441px]:text-[16px]` (current `xl:` starts at 1280, so 1200–1279 is 14px instead of 15px); margins `mb-[5px] md:mb-[8px] min-[1200px]:mb-[10px] min-[1441px]:mb-[12px]`. Remove `ul` padding and supply the 24px heading gap (`lg:pt-0` + heading `mb-6` at ≥992, `mb-[18px]` at 576–991). On mobile open panels, use `ul pb-[15px]` or D'LIFE's `margin-bottom: 15px` instead of 16px `pb-4`. Transition duration 0.3s (currently 0.15s) if exact; hover color already matches `#814882`.

#### P1-2. Top padding, heading line-height, subtitle case, and desktop column padding
- **Where:** `Footer.tsx:134` (`pb-[30px] pt-1 lg:pb-[50px] lg:pt-[65px]`); `FooterAccordion.tsx:30, 34` (`leading-normal`, `normal-case`, `mt-0.5`); `Footer.tsx:141, 170, 183` (column padding classes); `Footer.tsx:143` (`lg:pt-5`).
- **D'LIFE:** top padding `10px 0 0` (<468), `25px 0 0` (468–575), `65px 0 50px` (≥576). Heading line-height normal (24px at 20px; 21px at 18px), mb 18px (<992) / 24px (≥992) / 30px (≥1441). Subtitle uppercase, 16px, normal line-height, no 2px top margin or extra block spacing; heading+subtitle block 48px at 1440. At 1024: showroom `pr-45`, useful `pl-15`, quick `pl-40`; at 1440: `pr-25`, `pl-30`, `pl-70`.
- **Gracewood:** top padding 4/30 until 1024. Heading 30px line box at 1440 (27px mobile), subtitle normal-case with mt2 + 24px line-height → 56px block; showroom grid `pt-5` adds 4px extra (first item y offset 76px vs D'LIFE 72px). At 1024 padding is stuck on 1440 values: Quick Links content starts x808 vs x778 (30px right), Useful x542 vs x527 (15px right); showroom content 427 vs 407.
- **Fix:** Use `pt-[10px] pb-0 min-[468px]:pt-[25px] min-[576px]:pt-[65px] min-[576px]:pb-[50px]`. Set title `leading-[normal]`; subtitle `uppercase leading-[normal] mt-0` and render inline/next line without 24px line box; move the 24px gap into heading `mb-6` at ≥992 and remove `lg:pt-5` from the showroom grid (mobile keeps tight flow after button). Use responsive column padding: showrooms `pr-[25px] min-[768px]:pr-[45px] min-[1200px]:pr-[25px]`; useful `min-[992px]:pl-[15px] min-[1200px]:pl-[30px]`; quick `pl-[20px] max-[575px]:pl-0 min-[992px]:pl-[40px] min-[1200px]:pl-[70px]`. Add min-[1441px] values if maintaining that tier.

#### P1-3. Showroom column gutters and desktop alignment
- **Where:** `Footer.tsx:143-155`.
- **D'LIFE:** No grid gap; each 50% column has its own right padding (15px @1440, 20px @1024); phones are right-aligned to that padded edge. At 1440 phone right edges: col1 362.5, col2 680; col2 starts 377.5.
- **Gracewood:** `gap-x-5` (20px) with no per-column padding; col widths 307.5 (vs D'LIFE 317.5) shifted 10px; col1 phone right edge 367.5, col2 starts 387.5. At 1024, `gap-3` plus nowrap phone leaves only 74.4px for area, wrapping “Factory & Experience Centre” onto 3 lines; D'LIFE area wraps too but per-column padding/width differs.
- **Fix:** Remove column gap; use two `w-1/2` columns with the per-breakpoint `pr`; set row spans matching D'LIFE (`area width: calc(100% - 135px)` at ≥1200, etc.) rather than flex gap + nowrap, so phone/area alignment and wrapping match.

#### P1-4. Bottom bar height, padding, gap, and copyright typography
- **Where:** `Footer.tsx:199-204`: outer container `gap-4 pb-[110px] pt-[15px] min-[390px]:pb-[125px] min-[468px]:pb-5 min-[468px]:pt-5 md:min-h-[78px] md:flex-row md:gap-6 md:py-0`; copyright `text-[13px] leading-[26px] ... md:text-[15px] min-[1441px]:text-[16px]`.
- **D'LIFE:** `padding: 20px 0` at ≥468; no min-height; heights 192/92/66/71/77.6 at 390/468/768/1024/1440. Stacks copyright/social with ~4px gap below 768. Copyright 13px/22px <768, 13px/26px at 768, 14px/26px at 1024, 15px/26px at 1440; centered in left column at 768 (logo hidden), left with 12px gap to logo at 1024+.
- **Gracewood:** heights 208/108/78/78/78; 16px extra at 390/468 due `gap-4` + 26px line-height; 12px extra at 768 and 7px at 1024 due `md:min-h-[78px]` + `md:py-0`. Copyright jumps to 15px at 768 (D'LIFE 13px) and stays 15px at 1024 (D'LIFE 14px); line-height stays 26px at mobile (D'LIFE 22px). At 768 copyright is left-aligned x=60 (D'LIFE centered at x≈91 in left 7-col).
- **Fix:** Remove `md:min-h-[78px]` and `md:py-0`; keep `py-5` from 468 up. Use stacked gap ~4px at <768 (`gap-0` with 2px vertical padding on children or `gap-1`). Copyright: `text-[13px] leading-[22px] md:leading-[26px] min-[992px]:text-[14px] min-[1200px]:text-[15px] min-[1441px]:text-[16px]`; center at 768 only (e.g. `md:max-lg:text-center` within left area), left from 992+.

#### P1-5. Bottom white logo: wrong mark proportions and size
- **Where:** `Footer.tsx:201` (`<Logo tone="white" size="sm" className="hidden size-9 lg:inline-flex xl:size-10 min-[1441px]:size-11" />`); `Logo.tsx:6-7, 26-37`; asset `public/logo/gracewood-logo-white.png` is a 512×512 circular G emblem.
- **D'LIFE:** hidden <992; **95×31px** at 1024 (≥992 <1200), **115×37.6px** at 1440 (≥1200 <1441), 131px at ≥1441. Wide horizontal white D'LIFE wordmark, not a square emblem.
- **Gracewood:** hidden <1024 (mismatch at 992–1023); 36×36 at 1024 (should be ~95×31); 40×40 at 1440 (should be ~115×37.6). Visible square emblem reads as a different logo size/shape in the dark bar.
- **Fix:** Supply a wide white Gracewood lockup (approx 156:51 ratio like D'LIFE, or brand-appropriate horizontal lockup) and render it at `w-[95px] h-auto` (≥992), `w-[115px] h-auto` (≥1200), `w-[131px] h-auto` (≥1441); show from 992px. Keep `tone="white"` (current tone is correctly white, only shape/size/breakpoint wrong).

#### P1-6. Social icons missing, wrong order, colors, and gap at 1440
- **Where:** `Footer.tsx:119-127` (conditional on `site.facebook/instagram/youtube/linkedin` + hard-coded WhatsApp; only Instagram & WhatsApp are configured in current data), `Footer.tsx:206-220` (ul `gap-2.5`, sizes `lg:size-[30px] xl:size-[34px]`).
- **D'LIFE:** 6 icons in order FB, Pinterest, YouTube, LinkedIn, Instagram, WhatsApp; 26/30/34/38px with breakpoint at 992/1200/1441; colors per §1.3; gap 10px <1200, 12px at 1200–1440, 20px ≥1441.
- **Gracewood:** only 2 icons (Instagram, WhatsApp), gap 10px at all widths (44px center pitch at 1440 vs D'LIFE 46px); sizes match at the tested widths but size switch is at 1024 (`lg`) instead of 992. Instagram gradient `45deg #f09433…#bc1888` and WhatsApp `#25d366` differ from D'LIFE's yellow-purple Instagram gradient and `#67d449` WhatsApp. Even the dormant FB/YT/LI classes use `#1877f2` / `#0a66c2`, not D'LIFE's `#1976d2` / `#007ab9`.
- **Fix:** Populate Facebook, YouTube, LinkedIn, Pinterest social URLs in site settings (add Pinterest field if not modelled), render in D'LIFE order; add icons only when present? Better always render WhatsApp/Instagram and configured others. Use D'LIFE breakpoints (`min-[992px]:size-[30px] min-[1200px]:size-[34px] min-[1441px]:size-[38px]`), gap `gap-[10px] min-[1200px]:gap-3 min-[1441px]:gap-5`; align colors to D'LIFE palette. If Gracewood intentionally only has 2 channels, keep 2 but align gap/size/colors; note content gap vs D'LIFE.

### P2 - polish, semantics, and content issues

#### P2-1. Desktop accordion buttons misreport ARIA state and remain focusable
- **Where:** `FooterAccordion.tsx:23-45` (`aria-expanded={open}`, `lg:pointer-events-none`); `FooterAccordion.tsx:46` (panel forced visible with `lg:block`).
- **Evidence:** At 1024/1440 Useful/Quick buttons are focusable (`tabIndex 0`), `aria-expanded="false"`, yet their panels are `display:block`. Keyboard activation toggles state with no visual change. D'LIFE removes accordion buttons from display (`display:none`) at ≥576 and uses plain `.headLink` divs.
- **Fix:** At ≥576 render non-interactive heading markup (or hide buttons from tab order and set `aria-expanded` true / `aria-hidden` correctly at desktop). The mobile button can remain a button with accurate `aria-expanded`/`aria-controls`.

#### P2-2. Border colour and boundaries
- **Where:** `Footer.tsx:141, 170, 183` (`border-b border-[#d9d9d9] ... lg:border-0`).
- **D'LIFE:** Border `#d3d3d3` 1px below each accordion item only at ≤576; none at ≥576. Gracewood uses `#d9d9d9` and keeps borders through 768 (until `lg` removes them). Folded into P0-1; when moving breakpoints change colour to `#d3d3d3`.

#### P2-3. Showroom fallback hides real landmark and phone data is duplicated
- **Where:** `Footer.tsx:71` (`s.landmark && s.landmark.length <= 22 ? s.landmark : 'Factory & Experience Centre'`); `Footer.tsx:77-86` (locations without showroom use `l.state || 'Service area'` and `l.phone` or site fallback).
- **Evidence:** Showroom API data for Nagercoil has landmark `"Rajjakamangalam Road, Chettikulam"` (32 chars) and address `"26J, Rajjakamangalam Road, Chettikulam, Nagercoil, Tamil Nadu"`; because >22 chars it is discarded for generic `"Factory & Experience Centre"`. All four entries (1 showroom + 3 service locations) display the same fallback phone `+91 63740 43346` and `tel:+916374043346`; D'LIFE shows locality + local phone per branch (e.g. “Rajas Mall” for Nagercoil). City links themselves are valid.
- **Fix:** Decide intended director copy: either keep `landmark` with wrapping/truncation (or display `Factory & Experience Centre` for the factory + landmark as subline) and expose distinct locality/phone per location if available; don't drop the only real locality into a length threshold. Note Kanyakumari/Tirunelveli/Thiruvananthapuram are service areas (state as area is reasonable if branded “Service area”, currently just state).

#### P2-4. Useful Links content/duplication and hard-coded Nagercoil
- **Where:** `Footer.tsx:89-117`.
- **Findings:** All 27 unique internal URLs return 200 - **no broken internal links**. However:
  - Useful Links product labels hard-code `in Nagercoil` for all rooms (`Kitchen in Nagercoil`, etc.) even though Useful Links also targets Kanyakumari/Tirunelveli/Thiruvananthapuram; D'LIFE handy city-labelled SEO links per location.
  - Useful Links ends with `Gallery`, `Completed Projects`, `Design ’N’ Build` which duplicate Quick Links destinations (`Gallery`, `Projects`, `Design ’N’ Build`). Quick Links also has both `Custom Made -> /products` and `Products -> /products` (same destination twice); D'LIFE separates “Custom Made” (`/custom-made/`) and “Products” (placeholder `#` on D'LIFE).
  - D'LIFE has 19 Useful / 15 Quick; Gracewood 13 / 18. D'LIFE extras not present in Gracewood Quick: Testimonials, Video Gallery, Blogs, Refer a Friend, Privacy Policy, Terms of Service (Gracewood has these and D'LIFE does not); D'LIFE has Platinum Membership, CSR, Annual Return not in Gracewood (probably intentional). Align lists only if content parity is required.
  - `key={l.href}` in Useful Links works today because destinations are unique; keep an eye if duplicate destination links are added later.
- **Fix:** Replace hard-coded `in Nagercoil` with data-driven target city or neutral label; de-duplicate Quick “Custom Made” destination or remove duplicate; avoid duplicate Useful/Quick entries if matching D'LIFE IA.

#### P2-5. Hover/transition micro-differences
- **Where:** `Footer.tsx:129, 146, 151` (`transition-colors`, city link `hover:text-[#814882]`).
- **D'LIFE:** List/phone links hover `#814882` with `transition: 0.3s all`; city `.subHead` links do **not** change colour on hover. Gracewood transitions color in 0.15s (Tailwind default) and gives city links a purple hover. Minor P2: make city link no color hover (or accept enhancement); set 0.3s transition on list links if exact.

#### P2-6. Mobile email/franchise block missing below 468
- **Where:** No equivalent of D'LIFE `.mailSec` in `Footer.tsx:143-166`.
- **D'LIFE:** <468 shows centered email link (14px, hover purple) + italic 13px `rgba(76,76,76,.5)` franchise note after showroom columns; hidden ≥468. Gracewood shows franchise note as a subtitle inside the heading at all widths and has no email block.
- **Fix:** Render `mailto:` email + franchise note below showroom directory at <468; suppress heading subtitle there. Priority tied to P0-2/P0-3; content additions depend on whether email should be exposed.

#### P2-7. Fixed rail overlap at 1024 / mobile phone clipping; mobile nav height at 400–467
- **Where:** `src/components/layout/FixedRail.tsx:45-72, 75-100`; `src/components/layout/MobileBottomNav.tsx:18-20`.
- **Evidence:** At 1024 Gracewood's desktop rail is 165px wide (Free Estimate button), fixed at right; `footer-gw-home-1024-element.png` shows it overlapping Quick Links rows near the right edge (and the rail starts at x=859 while Quick content spans x=808–964). D'LIFE's fixed rail is more compact (56.9px container at 1440; 69.4px at 1024) and its footer content is taller. At 390/468 the fixed mobile rail (`w 49px`, x341–390) overlaps the right-aligned phone number (`x253–370`) when a showroom row scrolls under it (`footer-gw-home-390-element.png` / `-bottom.png` show "+91 63740 43…" clipped). This is cross-component (FixedRail) but visibly affects the footer.
- **Nav height:** D'LIFE `.fixedBottom` is 72px at 390 and 78px at 400–467 (CSS: 65/72/78); Gracewood is 72px for all <468. Bottom padding reserve is 125px both at ≥390; at 400–467 Gracewood leaves 53px clear vs D'LIFE 47px. Minor P2.
- **Fix:** Keep rail from covering right-aligned footer text (reduce mobile rail width or add right padding/clearance at footer breakpoints; align desktop rail breakpoint/width with D'LIFE). Optionally add `min-[400px]:h-[78px]` to MobileBottomNav (separate audit).

---

## 4. What already matches / keep

- Footer is normal-flow (`position: static`) on both; no sticky footer.
- Background `#ececec`; bottom bar `#4c4c4c`; body text `#4c4c4c`; link hover `#814882`.
- Container gutters 20px (<768), 60px (768–1440) and 1440 top-level column x positions (60 / 720 / 1050) + inner x (60 / 750 / 1120).
- Heading font Roboto 300 uppercase, 18px <1024 / 20px 1024–1440; list link font sizes 13px (<768), 14px (768–1024), 15px (1440); list/phone hover colour; bottom copyright 15px/26px at 1440.
- Showroom item outer bottom margin (15px <576, 20px ≥576); city links valid; bottom-bar social icon sizes at 390/468/768/1024/1440 match (26/26/26/30/34).
- Mobile bottom-bar reserve 125px from 390px up; logo hidden on mobile; bottom bar content clears the 72px fixed nav by 53px at 390 on both sites (measured after scroll to bottom: dark bar bottom 772, socials end 719, nav top 772).
- All internal footer URLs 200 (27 unique), `tel:` href canonical (`tel:+916374043346`), social external hrefs present (see JSON).
- Home and `/about` footers are identical to each other (measured at 1440 and 390); no page-specific footer variation in RootLayout.

---

## 5. Link audit detail

**Internal URLs (all HTTP 200 at audit time):**
`/`, `/about`, `/blog`, `/careers`, `/contact`, `/design-and-build`, `/faq`, `/gallery`, `/locations/kanyakumari`, `/locations/nagercoil`, `/locations/thiruvananthapuram`, `/locations/tirunelveli`, `/offers`, `/privacy-policy`, `/products`, `/products/bedroom`, `/products/dining-room`, `/products/kitchen`, `/products/living-room`, `/projects`, `/referrals`, `/services/cnc-cutting`, `/services/panel-processing`, `/sitemap`, `/terms`, `/testimonials`, `/videos`.

**Duplicates / anomalies (not 404s):**
- Quick: `Custom Made → /products` and `Products → /products` (duplicate destination).
- Useful vs Quick: `Gallery → /gallery`, `Completed Projects → /projects` (same target as `Projects`), `Design ’N’ Build → /design-and-build` (same target).
- Useful: all four product links labeled `in Nagercoil` regardless of target location.
- Socials: only Instagram (`https://www.instagram.com/gracewood_industry`) and WhatsApp (`https://wa.me/916374043346?...`); no Facebook/Pinterest/YouTube/LinkedIn links configured (D'LIFE has 6). No RSS or Privacy/Terms links in bottom bar (D'LIFE doesn't have them there either; ours are in Quick Links, fine).
- External D'LIFE footer has a placeholder `#` on “MARKETING OFFICE” and “Products”; Gracewood is better here (all real routes). D'LIFE Useful Links are 19 city-target pages; Gracewood 13 mixed links.

---

## 6. Suggested fix order

1. **Footer.tsx structure/breakpoints:** expand layout at `min-[576px]`; add 768 75/25+full-width composition; move padding rules per §1.2; remove `md:min-h-[78px]`/`md:py-0`; fix copyright size/line-height; make showroom grid always 2-col with per-column padding; add `<468` mailSec.
2. **FooterAccordion.tsx:** make desktop static headings (non-focusable, no wrong ARIA); exclusive mobile accordion with Showrooms default open; D'LIFE padding/open-bottom, 18px/25px title, 18px ASCII icon, hide subtitle <576.
3. **List rhythm:** `li leading-[normal]`, non-last margins, full-width flex anchors, `ul` padding removal + 24px heading gap; fix 1200–1279 breakpoint.
4. **Bottom bar:** width-proportional white lockup logo (95/115/131px) with 992px visibility; social data/icons/order/colors/gap; copyright/copy spacing.
5. **Content/cleanup:** showroom landmark fallback & phone/locality data; de-duplicate Useful/Quick destinations and hard-coded Nagercoil; hover/transition polish; FixedRail overlap clearance (separate component).

**Acceptance checks (after fixes):**
- 1440: top 65/50; grid cols x 60/750/1120; heading 20px/normal + uppercase subtitle; quick list pitch 28px; bottom 77.6px with 115px wordmark; 6 socials 34px/12px gap; footer total height driven by showroom list (~1025px with 17 entries; with 4 entries list pitch stays 28px and footer top height shrinks accordingly).
- 1024: col content x 60/527/778; links 14px/24px pitch; bottom 71px with 95px logo; copyright 14px.
- 768: Showrooms 75% (x60, pr45) + Quick 25% (x546, pl20) top row; Useful full-width below; headings/lists visible; bottom 66px; copyright 13px centered left area.
- 390/468: showroom two columns with 11–12px rows and local-style wrapping; accordion heights ~57 open / 55–69 closed; showrooms default open; exclusive toggle after tap; Useful/Quick panel heights match D'LIFE (375/295 at 390 with current content counts if content matched; verify row pitch 20px); bottom dark bar 192/92px; fixed nav reserve intact.

---

## 7. Evidence index (`/tmp/audit2/`)

**Clean full-footer screenshots (fixed overlays hidden for comparison):**
- D'LIFE: `clean-dlife-home-{390,768,1024,1440}.png`, `clean-dlife-company-{390,768,1024,1440}.png`
- Gracewood: `clean-gw-home-{390,468,768,1024,1440}.png`, `clean-gw-about-{390,1440}.png`

**Live viewport screenshots (include fixed header/rail/mobile nav):**
- D'LIFE: `dlife-home-{390,468,768,1024,1440}-bottomviewport.png`, `dlife-home-390-footer.png`, `dlife-company-{390,1440}-bottomviewport.png`
- Gracewood: `footer-gw-home-{390,468,768,1024,1440}-{top,bottom}.png`, `footer-gw-about-{390,1440}-{top,bottom}.png`

**Accordion interaction:**
- D'LIFE: `dlife-accordion-390-initial.png`, `dlife-accordion-390-click-{useful-1,useful-2,quick-1,showrooms-1,showrooms-2}.png`
- Gracewood: `footer-gw-home-{390,468,768}-useful-open.png`, `footer-gw-home-{390,468,768}-allopen.png`

**Raw measurements:**
- D'LIFE: `dlife-home-{390,468,768,1024,1440}.json`, `dlife-company-{390,1440}.json`
- Gracewood: `footer-gw-home-{390,468,768,1024,1440}.json`, `footer-gw-about-{390,1440}.json`
- Scripts: `/tmp/audit2/inspect-dlife.mjs`, `/tmp/audit2/footer-gw.mjs`, `/tmp/audit2/dlife-accordion-test.mjs`, `/tmp/audit2/footer-gw-accordion2.mjs`, `/tmp/audit2/clean-shots.mjs`
