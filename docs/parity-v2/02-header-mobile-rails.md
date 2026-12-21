# 02 - Mobile/Tablet Chrome Parity Audit v2 (Header, Drawer, Fixed Rail, Bottom Bar)

**Date:** 2026-12-19 (~08:10–08:45 IST)
**Sites:** D'LIFE - https://dlifeinteriors.com/ (live, Nitro CSS rev `da8ad17`; full CSS archived `/tmp/audit2/dlife-all.css`) · Gracewood - http://localhost:3000 (live dev server).
**Viewports:** 390×844, 430×932, 768×1024, 844×390 landscape, 991×900, 1024×900 (+ 469/575/576/767/769 and 1000/1200/1340/1440/1441 spot checks on D'LIFE for breakpoint edges).
**Method:** Independent live Playwright (Chromium, `node_modules/playwright/index.mjs`): DOM geometry, computed styles, real mouse/wheel/keyboard interactions, screenshots. Raw data `*.json`, scripts `probe*.mjs`, screenshots in `/tmp/audit2/` (key files listed at the end).

> **Snapshot note:** another session was editing during this audit. Findings match the live server at the hashes below; re-verify diffs after concurrent edits.
> - `HeaderClient.tsx` mtime **08:08**, md5 `07bd4cca45a37a714f713aa105210c38` (matches `docs/parity-v2/01-header-desktop.md` snapshot; now includes the desktop utility dropdown).
> - `FixedRail.tsx` mtime **08:09**, md5 `dd90fc8a0b4b0c04c0cc75a54fd1e648`.
> - `MobileBottomNav.tsx` mtime 06:29 (md5 `77247c1d3a6c1e17a1ec868275f3730d`).
> - `globals.css` mtime 07:24 (md5 `008212ea51ed665f2bd56e6db497ce47`).
> - `Footer.tsx` mtime **08:41** (md5 `c42f1f5e42bd89cff4b1af7e83d1d880`) - bottom-bar padding unchanged.
> Note: `localhost:3000` was slow to hydrate during concurrent dev edits; interaction probes waited for hydration before measuring.
> **D'LIFE live quirks discovered (differ from `docs/parity/01-home.md`):** at 1024 D'LIFE's header is **118px** (TopMenu 67 with 2-line ticker + nav 51), not 101; at ≤468 a scrolled D'LIFE header collapses to **height 0** (logo `display:none`); the `fixedRit` mobile geometry is shifted ~100px lower than its CSS `bottom` value because of `translateY(-50%)` + inner `top` offsets (see §3).

---

## 0. TL;DR verdict

| Area | State | Headline gaps |
|---|---|---|
| 1. Mobile top header | **Partial** | <468 scrolled header should be **hidden** (ours shows 70px purple bar + 140×70 card); gradient should be off <468; 576–768 sticky logo 170×80/80px vs **160×75/75px**; hamburger sits **20px left of right edge** (469–991); sticky animation missing 469–991; 1024 header 101 vs **118**, TopMenu 41 vs 67, nav 60 vs 51, sticky 60 vs 52. |
| 2. Slide-in drawer | **Broken interactions / structural gaps** | **P0:** panel does not slide at all (Tailwind v4 `translate` vs `transition: transform`), closes instantly; **P0:** body scroll lock fails (page scrolls 0→300→600 with drawer open). **P1:** panel capped at 390px (D'LIFE 708@768, 931@991); missing Testimonials + More; Company/Offers should be plain links; overflow clipping in landscape. |
| 3. Fixed right rail | **Major geometry mismatch** | **P0/P1:** `backdrop-filter: blur(30px)` is missing from compiled CSS (computed `none`); mobile rail sits **97–108px too high** at all widths; wrong sizes per band (49 wide vs 39/45/54, 40×96 glass vs 39×104 / 45×112 / 54×174, tab 49×117 vs 39×129 / 43×125 / 54×142); missing **Send Mail** and 3rd item at 576–991; 1024 rail 57×144@y391 vs 69.4×166@y412; ≥1200 glass+button 27–37px too high & glass 144 vs 154. |
| 4. Bottom bar / footer | **Close at 390, off at 430** | 390 matches size 72; 430 bar should be **78px** with 78px logo; icons 23 at 390 vs **26** (D'LIFE switches at 370); missing **white hump silhouette** (`btm.svg`), ours uses flat white + shadow; footer bottom pad 125 matches at 390/430. |

**Severity summary**
- **P0 (broken interaction):** drawer panel does not animate open/close; drawer scroll-lock does not lock the page.
- **P1:** missing glass blur; mobile rail vertical offset/size/third-item; drawer width cap on tablet; drawer overflow unreachable in landscape; <468 sticky header shown vs hidden; hamburger 20px offset; sticky logo size 576–768; 1024 header/rail geometry; bottom bar 430 height/logo; bottom-bar silhouette; drawer nav structure (Company/Offers/Testimonials/More); missing focus trap/initial focus.
- **P2:** gradient <468, sticky entrance animation 469–991, drawer hover colors/chevron/close-icon inset/backdrop dim/shadow, rail label size/padding, button sweep/hover and modal-vs-page CTA, hero/call CTA modal difference, footer bar height at tablet, safe-area handling.

---

## 1. Header (top + scrolled) and PageHero overlap

### 1.1 D'LIFE live spec (measured)

| Width | Top header | Logo block | Strip / hamburger | Gradient `#Header::before` | Scrolled (`.sticky`, trigger `scrollY ≥ 400`) |
|---|---|---|---|---|---|
| **390 / 430** (<468) | 84px | 152×84 white at x=22; purple svg 120×52 at (38,16) | **none** (`.MenuIcon display:none` ≤468; `MenuSecWrp` width 0) | **none** (`display:inline`, no bg) | `position:fixed`, bg `#814882`, **height 0** (logo `display:none`; menu strip 0 wide) → effectively no sticky header; `fadeInDown .5s`; shadow `0 0 25px rgba(0,0,0,.1)` |
| **469–575** | 84px | 152×84 | **60×84** purple strip flush right; 22px 3-bar icon (2px bars, 4px gaps), centered in 60px; middle bar 50%→100% on hover | 234px block | fixed, bg `#814882`, **75px**; logo **160×75** (svg 115), strip 60×75; `fadeInDown .5s`; TopMenu/gradient hidden |
| **576–768** (incl. 768) | 95px | 175×95 at x=42; svg 135×52 at (62,12) | 60×95 flush right | 234px | fixed **75px**; logo **160×75** (svg 115); strip 60×75 (`max-width:768px` rule) |
| **769–991** | 95px | 175×95 | 60×95 flush right (e.g. @991 strip x=931…991, bars x=950…972) | 234px | fixed **80px**; logo **170×80** (svg 125); strip 60×80 |
| **1024** (992–1199) | **118px** | 130×118 `#814882` at x=40; white svg 110×52 at (50,33) | Desktop nav | 234px | fixed, **white**, **52px**; logo 130×52 purple; nav 13px links |
| 1000 / 1200–1280 / 1340–1440 / 1441–1550 / 1551+ (spot) | 133 / **125** / 101 / 119 / 102px | width 130 / 160 / 160 / 200 / 200 | - | 234px | 52 / 58 / 60 / 78 / 61px |

1024 extras: `.TopMenu` **67px** tall (ticker wraps 2 lines: `<p>` rect 52px, 14px/26px, padding 7px 0, border-bottom white/20); nav row **51px** at y=67; accordion items 51px, links **13px/400**, padding **18px 7px**; hamburger item 50×51 at x=891.2…941.2 (`.HoverMenuBtn` 40px wide, 1px bars, 6px gaps). For ≥1200 desktop details see `01-header-desktop.md`; D'LIFE also steps at 1340 and 1441.
Trigger check (D'LIFE): sticky none at scrollY≤399, on at 400. Rail tint `.show`: none at 10, on by 15.

### 1.2 Gracewood live (current snapshot)

| Width | Top | Scrolled (≥400) | vs D'LIFE |
|---|---|---|---|
| **390 / 430** | 84px ✓; logo 152×84 @22 ✓ (img 70×70); gradient 234px **opacity 1** ✗ | fixed `#814882`, **70px**, logo **140×70** white card + 228/268px empty purple strip, no hamburger | ✗ shows a 70px sticky bar + logo; D'LIFE collapses to 0. Gradient should be absent <468. |
| **469–575** | 84px ✓; strip `pr-5` → 60px burger ends at x=W−20 | 75px, logo 160×75 ✓ sizes; burger 20px from right | ✗ 20px right gap on burger/strip (both top & scrolled). |
| **576–768** | 95px ✓, logo 175×95 ✓; burger @768 x=688…748 (spans 707…729) | **80px**, logo **170×80**; burger x=688…748 | ✗ D'LIFE is 75px / 160×75; burger should be x=708…768. |
| **769–991** | 95px ✓; @991 burger x=911…971 (spans 930…952) | 80px, logo 170×80 ✓; burger 911…971 | ✗ burger should be x=931…991 (spans 950…972). |
| **1024** | **101px**; logo 130×101 purple + white circular badge (64px); TopMenu **41px** (ticker truncated single line, `<p>` 182.6px wide at x=672.6; Call Now 103.8 wide); nav **60px** @y41, links **12px**, padding **8px**; burger button 50×60 @x=873.4…923.4 | fixed white **60px**; logo 130×60; `header-sticky-in` ✓ | ✗ 101 vs 118; 41 vs 67 (D'LIFE ticker wraps 2 lines); nav 60 vs 51, 12px vs 13px, pad 8 vs 18/7; burger x 873.4 vs 891.2; sticky 60 vs 52. (Ticker/nav details cross-ref `01-header-desktop.md`.) |
| All | `header-sticky-in` animation enabled only ≥1024 (`globals.css:446`) | 469–991 pops in instantly | ✗ D'LIFE animates `fadeInDown .5s` at all widths. |

Top-state extras:
- Gradient wrapper in `HeaderClient.tsx:247` is `h-[234px] … from-black/60 via-black/25 to-transparent`, shown whenever `onHero` at **every** width (confirmed opacity 1 at 390/430). D'LIFE only has it at ≥468.
- Desktop utility dropdown (new, 08:08): opens on click and hover; panel 225×300.5 at (698.4, 101), radius 0, shadow, 6 links identical copy/type (14px/500, padding 15px 20px, purple hover) ✓. D'LIFE panel 225×281 at (716.2, 118), radius `0 0 6px 6px`, **no shadow**; same 6 links. Geometry will self-correct if header height/nav metrics at 1024 are fixed; drop shadow/radius is P2.
- D'LIFE `#HeaderMain` has `box-shadow: inset 0 3px 20px rgba(0,0,0,.06)`; ours none (P2).

### 1.3 PageHero overlap
- Top state ✓ both: hero begins at y=0 under the absolute transparent header (`main` padding-top `--header-h` cancelled by `.hero-under-header { margin-top: calc(var(--header-h) * -1) }`). Verified on Gracewood `/gallery`: hero 0…540 @390 with header 84 overlaying; caption block y=403…500 clears header. D'LIFE inner `/company/` banner also starts at 0 with header overlaying.
- Scrolled state: both fixed headers overlay content. Ours overlays **70px** at <468 where D'LIFE overlays 0; **80 vs 75px** at 576–768; **60 vs 52px** at 1024.
- Header variables `--header-h`: 68 (<380) / 84 (≥380) / 95 (≥576) / 101 (≥1024) - matches top header only; if D'LIFE 992–1339 header heights are adopted, `--header-h` (and PageHero caption padding) should follow (118 at 1024–1339, 125 at 1200–1339 per D'LIFE).

### 1.4 Fixes - header
1. **P1 <468 sticky** (`HeaderClient.tsx:240,258,283`): make scrolled header 0-height at ≤467: e.g. logo block `max-[467px]:hidden`, scrolled mobile strip `max-[467px]:hidden`, and header `max-[467px]:h-0 max-[467px]:overflow-hidden` (keep `fixed`/shadow or drop shadow as D'LIFE does).
2. **P1 sticky logo steps** (`HeaderClient.tsx:258`): replace `h-[70px] w-[140px] min-[469px]:h-[75px] … min-[576px]:h-[80px]` with `h-[75px] w-[160px] min-[769px]:h-[80px] min-[769px]:w-[170px]` (hidden ≤467). Strip: `h-[75px] min-[769px]:h-[80px]`.
3. **P1 hamburger alignment** (`HeaderClient.tsx:277,283`): remove `pr-5`; make strip a 60px column at the right edge: `justify-center w-[60px] ml-auto` (or `justify-end` with no padding), so the 60×H button spans x=W−60…W (768: 708…768; 991: 931…991).
4. **P2 gradient** (`HeaderClient.tsx:245–250`): add `max-[467px]:opacity-0` (D'LIFE hides at <468).
5. **P2 sticky animation** (`globals.css:446`): move `.header-sticky-in` out of `@media (min-width:1024px)` so 469–991 animate `fadeInDown .5s` like D'LIFE.
6. **P1 1024 header** (shared with `01-header-desktop.md`): let ticker wrap at 992–1339 without `truncate`, so TopMenu = 67px; set header 118px, logo 130×118, nav 51px with 13px links, padding 18px 7px, sticky 52px; add 1200–1339 (125/160×125/58), 1340–1440 (101/41/60), 1441+ steps. Dropdown panel `rounded-b-[6px]`, `shadow-none` for exact parity.

---

## 2. Slide-in drawer (`#HeaderMenu`)

### 2.1 D'LIFE live spec

| Property | 390×844 | 768×1024 | 991×900 | 844×390 landscape |
|---|---|---|---|---|
| Panel width × height | 330×844 (`calc(100vw − 60px)`) bg `#814882`, no radius/shadow | **708**×1024 | **931**×900 | 784×390 |
| Backdrop | `.modal-backdrop` exists `rgba(54,54,54,.8)` but computed **opacity 0** → page strip visible undimmed; click strip closes | same | same | same |
| Close control | `.ModalHeader` 30×30 at top 8 / right 8; inner `<button>` **22×30** @ (292,8); glyph 15.6px bbox, centre ≈ (303,22) | 50×50 at top 0 / right 0; button **22×50** @ x=658…680 (left edge of header); glyph 17px, centre ≈ 39px from panel right edge, y=25 | header 50×50 @ x=881…903 button; same inset | same as 768 |
| Close hit area | Only the 22×30 button closes; click at (318,12) inside header outside button does **not** close | Only x=658…680,y=0…50 closes; click (695,25) does **not** close | Only button closes | - |
| Items (order, 20px/400 uppercase white, padding 12px 40px, height **48px**) | Home · Company (plain link) · What We Do⌄ · Products⌄ · Offers (plain) · Gallery (plain) · **Testimonials** (`.mobileonly`) · Locations⌄ · **More**⌄ · Blogs · Contact = 11 items, 528px, y=143…671 | same 11 items, y=233…761 | **Testimonials hidden** (`.mobileonly` hidden ≥991): 10 items, 480px, y=195…675 | 11 items centered → first item y=−84 (clipped, unreachable) |
| Chevron | 12×12 white solid V, `margin-left:auto` (40px inset); **does not rotate** on mobile expand (transform none; rotation rules only ≥992) | same | same | - |
| Hover | Top-level items: **no change** (white, transparent). Sub-links: `background #814882; color #fff` (invisible vs panel) | same | same | - |
| Expanded submenu | What We Do: 2 links, 14px/400 uppercase white, padding 5px 50px, height 26px (`normal` line-height). Locations: state heads 16px/600 uppercase, padding 5px 50px, height 29px; cities 14px, height 26px; `.item` margin-bottom 10px | same | same | - |
| Overflow | `.modal-body { display:flex; align-items:center; max-height:100vh; padding:0 0 30px; overflow-y:auto }`. When content exceeds viewport (390 + Locations open = 1123px vs 844) first item y=**−279**, scrollTop 0 cannot reveal it (centering bug). Landscape base menu already clips top | 1024 high: fits | 900 high: fits base | first item y=−84 unreachable |
| Open animation | `.modal-dialog`: `translateX(-100%) → 0`, **transition transform .3s ease-out**; modal opacity fade (Bootstrap .3s); stable ≈0.45–0.6s after tap | same | same | same |
| Close | X closes (display none, backdrop removed, body class cleared); **Esc closes**; **strip click closes**; wheel while open does not scroll page (y 0→0) | same | same | - |
| Focus/a11y | `document.activeElement` = `.modal` (tabindex −1); Tab cycles inside only: close button → Home → Company → What We Do → Products → Offers → Gallery → Testimonials → Locations → Karnataka sublink…; background not inert/aria-hidden; no `role=dialog` on modal | same | same | - |
| Header in background | Drawer is inside `#Header`; `body.modal-open .fixedBottom { z-index:3 }` | - | - | - |

### 2.2 Gracewood live (current snapshot)

| Property | Measured | Verdict |
|---|---|---|
| Panel | `w-[calc(100vw-60px)] max-w-[390px]` → 330@390 ✓, 370@430 ✓, **390@768/844/991** ✗; `shadow-2xl`; bg `#814882` ✓ | P1 width cap; P2 shadow |
| Backdrop | `bg-black/55` opacity 0→1 (300ms) - visibly dims the strip; click closes ✓ | ✗ D'LIFE has no dim (P2; keep click-to-close) |
| **Open/close animation** | Panel **snaps**: computed `translate` goes `-100% → 0px` in one frame while `transform: none`; compiled `.dl-drawer-panel { transition: transform .32s cubic-bezier(.22,1,.36,1) }` transitions the wrong property (Tailwind v4 `-translate-x-full` uses `translate`). Backdrop opacity animates 0→1 (~330ms). On close wrapper becomes `visibility:hidden` immediately → panel jumps off, only backdrop fades. | **P0** |
| **Scroll lock** | `body.style.overflow='hidden'` applied, but `html { overflow-x: clip }` blocks body→viewport propagation: wheel with drawer open scrolls page **y 0→300→600** (over drawer and over backdrop). | **P0** |
| Close button | 50×50 at right 0 / top 0 at all widths; 2 spans 22×2 rotated ±45 → 17px bbox; glyph centre (panelRight−25, 25). @390 visual ≈ D'LIFE (2.5px lower/1.5px right) but hit area 50×50 vs D'LIFE 22×30 @ (292,8); ≥468 glyph sits 25px from right edge vs D'LIFE ≈39px. | P2 visual; larger hit area is an accessibility plus |
| Items | 9 top-level: Home · Company⌄(12 sublinks) · What We Do⌄(4) · Products⌄(7) · Offers⌄(5+) · Gallery · Locations⌄(n) · Blogs · Contact. 20px/400 uppercase, padding 12px 40px, height **49px** (`leading-tight` 25px) vs 48. | Structure P1; height P2 |
| Chevron | Lucide 14px stroke, 40px inset, **rotates 180** on open (`group-open:rotate-180`); D'LIFE 12px solid V, no rotation <992 | P2 |
| Hover | Top-level → `#fcc524` yellow; sub-links → yellow; D'LIFE top-level none, sub-links bg `#814882` | P2 |
| Sublinks | 14px, padding 5px 50px, `leading-snug` → height **29.3px** vs D'LIFE 26px | P2 |
| Overflow | `nav` flex-col `justify-center overflow-y-auto py-[60px]`: @844×390 base items y=−25.5…415.5, `scrollHeight 476 / client 390`, first item clipped & unreachable; with all `<details>` open @390 first child y=**−296** (Home/Company etc. unreachable), same class of bug as D'LIFE. | P1 (fix properly) |
| Focus | Opener keeps focus (outside drawer); Tab order after opener walks background: Free Estimate → Call → WhatsApp → JSON-LD → BODY → Skip link → logo → Close menu (no initial focus, no trap, no inert/aria-hidden). | P1/P2 a11y |
| Open/close controls | Esc closes ✓; backdrop click closes ✓; Menu in bottom bar dispatches `gw:open-menu` ✓; body overflow set (but see P0). | ✓ |
| 1024 | Drawer remains in DOM but is no longer reachable (desktop hamburger now opens utility dropdown), matching D'LIFE's desktop pattern. | ✓ |

### 2.3 Fixes - drawer
1. **P0 animation** (`globals.css:463`, `HeaderClient.tsx:87,495`): transition the actual property. Simplest: `.dl-drawer-panel { transition: transform .3s ease-out; }` and switch the Tailwind `translate-x-*` classes to `[transform:translateX(-100%)]` / `[transform:translateX(0)]` (or `transition: translate .3s ease-out, transform .3s ease-out`). Keep the overlay mounted through the close transition: don't toggle `invisible` instantly - e.g. always render `visible` panel with `pointer-events-none` when closed, or delay visibility toggle ~300ms (transitionend), add `aria-hidden`/`inert` when closed so focus can't enter.
2. **P0 scroll lock** (`HeaderClient.tsx:196–204`): also lock `document.documentElement.style.overflow = 'hidden'` (restore previous value on close/unmount), or use the `position: fixed` body technique. Verify wheel/touch doesn't scroll.
3. **P1 width** (`HeaderClient.tsx:495`): drop `max-w-[390px]` (or set `max-w-[calc(100vw-60px)]`) so 768 → 708, 844 → 784, 991 → 931.
4. **P1 structure** (`HeaderClient.tsx:512–551`): match D'LIFE drawer order - Home, Company → `/about` (plain MobileLink), What We Do ⌄, Products ⌄, Offers → `/offers` (plain MobileLink), Gallery, **Testimonials** (plain, visible <991), Locations ⌄, **More** ⌄ (6 links: Platinum Membership, Silver Envoy Programme, FAQ's, Careers, CSR, Annual Returns - reuse `DESKTOP_UTILITY_LINKS`), Blogs, Contact.
5. **P1 overflow** (`HeaderClient.tsx:512`): remove `justify-center` from the scroll container; wrap items in an inner `<div className="my-auto">` (or `flex-1 flex flex-col` with `margin-block:auto` sentinel) so content centers when it fits and stays fully scrollable when it doesn't; reduce `py-[60px]` on short viewports; add `overscroll-contain`. Test 844×390 and 390 with Locations open.
6. **P1/P2 focus**: on open focus the panel/close button, trap Tab (`inert` on siblings or keydown loop), restore focus to opener on close; add `aria-hidden`/`inert` to background.
7. **P2 typography/hover**: item line-height 24px (`leading-6`) → 48px; sub-links `leading-normal` → 26px; top-level hover none (or keep yellow as brand); sub-links hover `hover:bg-[#814882]`; chevron `size-3` solid V, no rotate <992. Remove `shadow-2xl`; backdrop `bg-transparent` (or very light) if strict parity.
8. **P2 close control**: if matching D'LIFE hit-zone at <468, place a 30×30 visual at right 8/top 8 and icon centre ≈(panelW−27, 22); at ≥468 shift glyph centre ≈39px from right edge. Keeping a ≥44px tap target is recommended (document deviation if kept).

---

## 3. Fixed right rail (`.fixedRit` / `FixedRail.tsx`)

### 3.1 D'LIFE live spec per band (measured)

D'LIFE source geometry trick: `.fixedRit { position:fixed; right:0; transition:.2s all }`; ≥993px `top:55%`, ≤992px `top:inherit; bottom:190px` (≤467 `bottom:265px`); base `transform: translateY(-50%)`; children are offset inside (`ul { position:relative; top:152/164/184px }`, `::before` glass inset shifted by same top). Visual positions therefore differ from the CSS `bottom` value.

| Band | `ul` glass card (right edge) visual box | Items (icon / label) | Free Estimate | Glass/tint/hover |
|---|---|---|---|---|
| **≤467** (390, 430) | **39×104**; visual bottom = **V−165** (390×844: y 575…679; 430×932: y 663…767); padding 16px 4.5px; radius 8 | 30px icons, 12px between; 2 items: **Call Back** (white 30 circle, purple phone 18px, opens `#cntactModal`), **WhatsApp** (transparent 30, green glyph 26px). Send Mail hidden; labels hidden | Vertical tab **39×129.4** (390: x351…390, y438.6…568; 6.4px gap above pill): `writing-mode: vertical-lr; rotate(180deg)` (reads bottom→top), padding 18px 12px, 13px/600, ls 1px, radius 8, bg `#814882`; opens `#freeestimate` modal | Glass only under `ul` (`::before` h=104): `rgba(255,255,255,.15)`, **backdrop-filter blur(30px)**, radius 8, transition `.5s all`; `.show` → `rgba(154,109,155,.8)`. No border/shadow |
| **468–575** | **45×112**; visual bottom = **V−82**; padding 16px 5.5px | 34px icons, 12px gap; still 2 items (Send Mail hidden ≤575) | Tab **43×125.4**, padding 16px 14px, 13px/600, ls 1px, gap ≈11px above pill | same |
| **576–991** (768, 844L, 991) | **54×174**; visual bottom = **V−93** (768×1024: y757…931; 991×900: y633…807; 844×390: y123…297); padding 16px 10px | **3 items** 34px icons, 20px gap: Call Back (white circle purple phone), WhatsApp (green glyph 28px), **Send Mail** (white circle, purple envelope 19px) | Tab **54×141.7**: padding 18px, **15px/600**, ls 1px; gap 10px; at 844×390 tab y=−28.7…113 **overlaps the header hamburger** (rail z99 > header z4; Playwright click intercepted → D'LIFE quirk, do not copy) | same (`::before` h=174) |
| **992–1199 (1024)** | **69.4×166**; **top 55% translateY(−50%)** → y=412…578 at 900h; padding 16px 10px; radius 8 | 2 items (Call Back hidden ≥992): WhatsApp + Send Mail, icons **34px**, li 57 high (icon + 10px + label), 20px gap; labels **11px** white visible | Horizontal **165×47** at y=599…646 (21px below glass), right 0, padding 14px 18px, **16px/700**, radius 8 | same; overlap in screenshot shows button offset left `left:-95.6` |
| **≥1200** (1200, 1440) | **57×154** at y=418…572 @900h; padding 10px 6px | 2 items, icons 36px, labels 10px, 20px gap (li 57 high) | **165×46** at y=590…636 (18px below glass), padding 14px 20px, **15px/700** | same; (≥1441: 69.4×178, icons 40, labels 11, est 165×51 16px pad 16 20) |

Shared: `.fixedRit.show` toggles at scrollY ≈15 (none at 10, on at 15); tint transition `.5s`. No hover effect on rail items; estimate button has **no visible sweep** on live D'LIFE (`estimateBtn` has no `hoveranim` class; its `::before` has `content:none`; only `.show …::before` background rule exists unused). Links: Call Back → `#cntactModal`, WhatsApp → `api.whatsapp.com`, Send Mail → `mailto:`, Free Estimate → `#freeestimate` modal.

### 3.2 Gracewood live (current snapshot) vs D'LIFE

| Band | Ours measured | Gap |
|---|---|---|
| ≤467 | Container 49×220.4 (x=341, y=358.6…579 @390×844; 430×932: y=446.6…667); glass **40×96** at y483…579, padding 12px 5px, gap 12, radius 8 0 0 8; 2×30px icons (Call `tel:` + WhatsApp 26); tab **49×117.4**, padding 12px 18px, `writing-mode: vertical-rl` (no rotate), gap 7; bottom 265 | Visual bottom **579 vs 679 → 100px too high**. Tab 49×117.4 vs 39×129.4; glass 40×96 vs 39×104. Wrong orientation (vertical-rl vs vertical-lr+rotate 180). Call is `tel:` not Call Back modal. |
| 468–575 | Same 49×220.4, bottom **190** → very bottom = V−190 | Visual bottom **V−190 vs V−82 → 108px too high**; width 49 vs 45; glass 40×96 vs 45×112; tab 49×117 vs 43×125; icons 30 vs 34. |
| 576–991 | Same 49×220.4, bottom 190 (768: y613.6…834; 991: y489.6…710) | Visual bottom **V−190 vs V−93 → 97px too high**; width 49 vs 54; glass **40×96 vs 54×174**; only 2 items - **missing Send Mail**; icons 30 vs 34; tab 49×117 vs 54×142. At 844×390 tab top clipped at −20.4 (ours) vs −28.7 (D'LIFE). |
| 1024 | Desktop rail: glass **57×144** at x967…1024, y391…535, padding **10px 0** (px-0!), icons 36, labels 10px, gap 12; button 165×46 at y553…599 (gap 18); container 165×208 centered at 55% | vs glass **69.4×166** y412…578 (pad 16px 10px, labels 11px, 20px gaps), button **165×47** y599…646 (16px/700, 21px gap). Glass 21px too high & 22px short; button 46px too high. |
| ≥1200 (1200×900) | glass **57×144** y391…535; button 165×46 y553…599 | vs glass 57×154 y418…572; button 165×46 y590…636. Glass 27px too high, 10px short (our item 56+gap12 vs D'LIFE 57+gap20); button 37px too high (container centers glass+gap+button instead of glass only). |
| All | **`backdrop-filter: none`** (compiled CSS lacks blur) | **Missing `blur(30px)`** - P0/P1. |
| Tint | threshold `>10px` ✓; bg `rgba(154,109,155,.8)` ✓ transition .5s ✓ (verified settled at 390, 991, 1024) | ✓ |
| Shadow/border | none ✓; radius mobile `8px 0 0 8px` (`rounded-r-none`) vs 8px all; desktop 8px ✓ | P2 radius |
| Estimate CTA | `<Link href="/estimate">` (`btn-sweep`, hover sweeps `#996c9a` 0.6s, measured beforeTr matrix(1…) on hover) | D'LIFE opens `#freeestimate` modal, no visible hover sweep. P2 (decide CTA) |
| Desktop items | WhatsApp (green glyph 36 in 36 box, hover scale-105), Send Mail (white 36 circle, purple mail icon 19, hover scale-105); labels 10px white nowrap | geometry above; label 10px correct ≥1200 (11px at 1024). |

### 3.3 Fixes - fixed rail
1. **P0/P1 blur** (`globals.css:365`, `FixedRail.tsx`): add Tailwind `backdrop-blur-[30px]` class to both `.dl-rail-glass` elements (Tailwind emits the prefixed/unprefixed pair; the hand-written rule is being dropped at build) and verify `getComputedStyle(el).backdropFilter === 'blur(30px)'`.
2. **P1 mobile geometry** (`FixedRail.tsx:75–100`): replicate D'LIFE per band, pinned to visual bottom offsets:
   - ≤467: wrapper `bottom-[165px] gap-[6px]`; tab `w-[39px] px-3 py-[18px] text-[13px] font-semibold tracking-[1px] leading-normal [writing-mode:vertical-lr] [transform:rotate(180deg)]`; glass `w-[39px] px-[4.5px] py-4 gap-3 rounded-[8px]` with two 30px items.
   - 468–575: wrapper `bottom-[82px] gap-[11px]`; tab `w-[43px] px-[14px] py-4 text-[13px]`; glass `w-[45px] px-[5.5px] py-4` two 34px icons (12px gap).
   - 576–1023: wrapper `bottom-[93px] gap-[10px]`; tab `w-[54px] p-[18px] text-[15px] font-semibold`; glass `w-[54px] px-2.5 py-4 gap-5` three 34px items: Call Back (white circle, purple phone, opens callback modal), WhatsApp, **Send Mail** (white circle, purple `Mail` 19px).
   - Icons 30px <468, 34px ≥468.
3. **P1 desktop geometry** (`FixedRail.tsx:45–72`): center only the glass at `top-[55%] -translate-y-1/2`; position the estimate button below it (e.g. wrapper `top-[55%] -translate-y-1/2` containing glass, button `absolute top-full right-0 mt-[21px]` at 992–1199 and `mt-[18px]` ≥1200). Per-band glass: 1024 (992–1199): `w-[69px] px-2.5 py-4 gap-5` (16px 10px), labels `text-[11px]`, icons 34px (`icon mb-2.5`), items 57 high; button `h-[47px] px-[18px] text-[16px] font-bold`, top offset 21px. ≥1200: `w-[57px] px-1.5 py-2.5 gap-5`, icons 36, labels 10px, glass 154px; button 165×46, 15px/700, 18px below. ≥1441: 69.4×178, icons 40, labels 11, est 165×51 16px.
4. **P2**: remove `rounded-r-none` (radius 8 all corners); decide CTA target (modal `#freeestimate` vs `/estimate` route); optionally keep sweep (deviation); keep Call direct `tel:` or wire `#cntactModal`-style callback at <992 for parity.

---

## 4. Mobile bottom bar (`.fixedBottom` / `MobileBottomNav.tsx`) + footer bottom

### 4.1 D'LIFE spec vs ours

| Property | D'LIFE (live) | Gracewood (live) | Gap |
|---|---|---|---|
| Visibility | `display:none` at ≥468 (CSS `min-width:468px`); block <468 | `min-[468px]:hidden` ✓ | ✓ |
| Height | **65px** <370; **72px** 370–399; **78px** ≥400 → 72@390, **78@430** | always **72px** (grid `h-[72px]`) | ✗ @430 72 vs 78 (P1/P2) |
| Shell | `.fixedBottom { position:fixed; bottom:0; left:0; width:100%; z-index:99; padding:0 15px }` bg transparent, **no border, no shadow** | fixed, z-50, bg white, `shadow-[0_-4px_18px_rgba(0,0,0,0.08)]`, px-15 | ✗ flat white + shadow vs silhouette |
| Silhouette | `::before`: white **`btm.svg`** (raised hump centered behind logo), `background-size:cover; background-position:bottom center; pointer-events:none` | `::before` content none; flat white rectangle | ✗ **P1** visual identity |
| Center logo | 72×72 @390 (78 @430; 65 <370), `position:absolute; top:0; left:50%; transform:translate(-50%,-50%)` (centre on bar’s top edge); white circle, shadow `0 0 20px rgba(0,0,0,.2)`; wordmark svg 58×19.2 purple | 72×72 @ all sizes, `-top-[34px]` (2px below bar top edge), shadow `0 0 20px rgba(0,0,0,.22)`, Logo `size-[56px]` | P2 2px + 430 size; logo art is brand |
| Columns | 5 × 20% inside full width minus 15px padding: 72@390, 80@430; order **Company · Offers · [logo] · Gallery · Menu** | grid 5 cols in 360/400px (px-15): 72@390, 80@430 ✓ order ✓; Menu dispatches `gw:open-menu` ✓ | ✓ |
| Icons | **26×26** at 370+ (23×23 <370), filled silhouette, `#000` | Lucide **23px** <400, 26px ≥400, stroke 1.35 | ✗ @390 23 vs 26 (P2) |
| Labels | 11px (<400) / **12px** (≥400), uppercase, `#000`; margin-top **10px** (6 <370); li content 49px tall @390 | 11px / 12px ✓; flex-col `gap-[7px]` (icon→label 7px) | ✗ 7 vs 10px gap (P2) |
| Hover | icon + label both `#814882`, transition `.5s` | `hover:text-[#814882]` (icon inherits currentColor), `duration-300` | ✓ ~ |
| z-index | 99 (dropped to 3 while `body.modal-open`) | 50 (overlay z-80 covers it while drawer open) | ✓ functionally |
| Footer dark bar | `footer .bottomFooter { background:#4c4c4c; padding:15px 0 110px; }` ≥390 `15px 0 125px`; ≥468 `20px 0`; no spacer; bar extends behind fixed bar | `bg-[#4c4c4c]`; inner `pb-[110px] pt-[15px] min-[390px]:pb-[125px] min-[468px]:pb-5 min-[468px]:pt-5` ✓ (390: padding-bottom **125px** measured; 768: 20px top/bottom, min-height 78 vs D'LIFE 66) | ✓ bottom padding; minor tablet height (P2). No white strip under footer (verified, layout has no spacer) ✓ |
| Safe area | none | `pb-[env(safe-area-inset-bottom)]` inside fixed `h-[72px]` → shrinks content, bar doesn’t grow | P2: use `h-[calc(72px+env(safe-area-inset-bottom))]` if supporting notched devices |

Measured @390: D'LIFE bar y772…844; logo y736…808; li y783.5…832.5 (72×49); svg 26 at y783.5; label y819.5 h13 (11px). Ours bar y772…844; logo circle y738…810 (img 56 at y746); li 72×72; svg 23 at y787.5; label y817.5 h11.
Measured @430: D'LIFE bar 78px; logo 78; li 80×50; svg 26; label 14px tall (12px). Ours bar 72; logo 72; li 80×72; svg 26 ✓; label 12px ✓ (gap 7 vs 10).

### 4.2 Fixes - bottom bar
1. **P1 silhouette**: export D'LIFE’s `btm.svg` concept as our own white-hump SVG (e.g. `public/images/btm-hump.svg`: 390×72 rounded hump ~radius 46px centered behind logo + flat bar) and render via `::before` (`bg-[url(...)] bg-[length:100%_100%] bg-bottom bg-no-repeat pointer-events-none`); drop the bar’s `shadow-*` (silhouette can carry a subtle drop-shadow filter). Remove flat shadow.
2. **P1/P2 responsive sizes** (`MobileBottomNav.tsx:9–34`): `h-[65px] min-[370px]:h-[72px] min-[400px]:h-[78px]`; logo circle `size-[65px] min-[370px]:size-[72px] min-[400px]:size-[78px]`, top `-top-[32.5px] min-[370px]:-top-[36px] min-[400px]:-top-[39px]` (centre on edge); icons `size-[23px] min-[370px]:size-[26px]`; label gap `gap-[6px] min-[370px]:gap-[10px]`; label 11px → 12px at ≥400 ✓.
3. **P2** safe-area aware height (`calc(72px + env(safe-area-inset-bottom))`) if desired; trim tablet footer bar min-height to 66px.

---

## 5. Interaction verification log (clicked/hovered/measured live)

| Test | D'LIFE | Gracewood | Notes |
|---|---|---|---|
| Header sticky trigger | none ≤399, on at 400 | on at ≥400 | ✓ same threshold |
| Header after wheel scroll @390 | header height 0 (no visible bar) | 70px purple bar | P1 |
| Rail tint `.show` threshold | none at 10, on at 15 | on at >10 | ✓ close |
| Rail glass `backdrop-filter` | `blur(30px)` | **`none`** | P0/P1 |
| Drawer open via bottom Menu @390 | works; panel x −330→0 in .3s ease-out; modal opacity fades | works; panel x jumps to 0 in 1 frame; backdrop fades .3s | **P0** |
| Drawer open via strip burger @768 | works; width 708 | works; width **390** | P1 width |
| Body scroll while drawer open (wheel 300×2) | scrollY 0→0 | scrollY **0→300→600** | **P0** |
| Esc with drawer open | closes | closes | ✓ |
| Click outside panel (x=W−30) | closes (strip) | closes (backdrop) | ✓ |
| Close-button hit area | 22×30 @390 (header corner outside button dead); 22×50 @768/991 | 50×50 @ all | P2 |
| Focus on open / Tab order | focus moves into modal; Tab trapped inside | focus stays on opener; Tab walks background first | P1/P2 a11y |
| Drawer expand What We Do | 2 links 14px/26px high; chevron doesn't rotate | 4 links 14px/29.3px; chevron rotates | P2 |
| Drawer expand Locations @390 | content 1123px → first item y=−279 unreachable | all-open → first child y=−296 unreachable | P1 shared bug |
| Drawer @844×390 landscape | base menu first item y=−84 (clipped, unreachable) | base first item y=−25.5 (clipped, unreachable) | P1 |
| Drawer hover Home / sub-link | none / bg `#814882` white | yellow `#fcc524` / yellow | P2 |
| Estimate button hover (desktop) | no visual change (no `hoveranim` class) | sweep scaleX(1) `.6s`, color `#996c9a` | P2 |
| Estimate click | opens `#freeestimate` modal | navigates `/estimate` | P2 behavior |
| Rail Call / Call Back | opens `#cntactModal` | `tel:` link | P2 |
| Bottom bar hover Company @390 | icon + label → `#814882` (.5s) | `#814882` (.3s) | ✓ ~ |
| Utility dropdown @1024 hover/click | hover opens 225×281 panel at y=118, radius 0 0 6 6, no shadow | hover/click opens 225×300.5 at y=101, radius 0, shadow | P2 |

---

## 6. Prioritized fix list (by area, do in this order)

**P0**
1. Drawer panel slide open/close broken (`HeaderClient.tsx:87,495`, `globals.css:462`) - transition `translate` (or use `transform`), keep overlay mounted until close transition ends.
2. Drawer background scroll lock fails (`HeaderClient.tsx:196–204`, `globals.css:94`) - lock `document.documentElement` too.

**P1**
3. Restore `backdrop-filter: blur(30px)` on `.dl-rail-glass` (use Tailwind `backdrop-blur-[30px]`); verify compiled CSS.
4. FixedRail mobile geometry per band (≤467 bottom 165 / 39×104 / tab 39×129.4; 468–575 bottom 82 / 45×112 / tab 43×125.4; 576–1023 bottom 93 / 54×174 / tab 54×141.7; icons 30→34; 3 items incl. Send Mail at 576–1023; vertical-lr + rotate 180).
5. FixedRail desktop: 1024 → 69.4×166 glass, 16px 10px pad, 11px labels, button 165×47 16px/700 21px below; ≥1200 → 57×154 glass (20px gaps), center **glass only** at 55%, button 18px below, 10px 6px pad.
6. Drawer width on tablet: remove `max-w-[390px]` → 708/784/931 at 768/844/991.
7. Drawer structure: Company/Offers plain links; add Testimonials (hidden ≥991) and More (6 utility links) per D'LIFE order.
8. Drawer overflow: inner `my-auto` wrapper instead of `justify-center` on scroll container; fix landscape 844×390 and expanded-groups clipping.
9. Header <468 scrolled: hide header (0 height, logo/strip hidden); gradient off <468.
10. Header sticky logo steps: 160×75 through 768, 170×80 from 769; strip heights 75/80.
11. Hamburger strip flush right (drop `pr-5`; 60px column at right edge) at 469–991.
12. 1024 header metrics: 118px (TopMenu 67 2-line ticker, nav 51, links 13px pad 18/7, sticky 52) - coordinate with `01-header-desktop.md`.
13. Bottom bar responsive heights 65/72/78 + matching logo (65/72/78) + icon size 26 from 370px + gap 10; add white hump silhouette and remove flat shadow.
14. Drawer focus management: initial focus inside panel, trap Tab, restore focus, inert background.

**P2**
15. Drawer polish: item height 48 (`leading-6`), sublinks 26 (`leading-normal`), chevron 12px solid V/no rotate, hover palette, close-icon inset/hotspot, remove shadow-2xl, backdrop dim removal.
16. Header polish: `header-sticky-in` at 469–991; `#HeaderMain` inset shadow; dropdown radius/shadow; 1024 dropdown offset.
17. Rail polish: full 8px radius, label size 11px at 1024, CTA target/hover decision; bottom-bar safe-area height; tablet footer bottom-bar min-height 66.

---

## 7. Evidence (all under `/tmp/audit2/`)

**Scripts:** `probe-dlife.mjs`, `probe-ours.mjs`, `probe3-dlife-scroll.mjs`, `probe4-dlife-scroll.mjs`, `probe5-dlife-drawer.mjs`, `probe6-dlife-drawer.mjs`, `probe7-ours-header.mjs`, `probe8-dlife-breakpoints.mjs`, `probe9-dlife-rail.mjs`, `probe10-ours-rail.mjs`, `probe11-dlife-drawer-inter.mjs`, `probe12-css.mjs`, `probe13-dlife-css.mjs`, `probe14-dlife-cssfetch.mjs`, `probe15-ours-drawer.mjs`, `probe16-dlife-small.mjs`, `probe16b.mjs`, `probe17-ours-drawer-anim.mjs`, `probe18-dlife-wide.mjs`, `probe19-final-check.mjs`, `probe20-ours-final.mjs`, `probe21-ours-settled.mjs`, `probe22-tab.mjs`, `probe23-hero.mjs`, `probe24-pagehero.mjs`, `parse-dlife-css.mjs`.

**Data:** `ours-header.json`, `dlife-breakpoints.json`, `dlife-rail.json`, `drawer-dlife.json`, `dlife-drawer-inter.json`, `ours-drawer.json`, `ours-rail.json`, `dlife-all.css`, `dlife-wide.out`, plus `*-summary.txt`.

**Screenshots:**
- Top/scrolled headers: `probe-dlife-390.png`, `probe-ours-390.png`, `dlife-scrolled-390x844.png`, `dlife-scrolled-768x1024.png`, `dlife-top-1024b.png`, `dlife-scrolled-1024.png`, `dlife-desktop-1440-scrolled.png`, `ours-top-1024x900.png`, `ours-1024-utility.png`, `dlife-1024-utility.png`, `ours2-top-*.png`, `ours3-scrolled-390x844.png`, `ours-top-390x844.png`, `ours-scrolled-*`.
- Drawers: `dlife-drawer-390.png`, `dlife-drawer-768.png`, `dlife-drawer-991.png`, `dlife-drawer-390-wwd.png`, `dlife-drawer-390-wwd-loc.png`, `dlife-drawer-844-wwd-loc.png`, `ours-drawer-390-open1.png`, `ours-drawer-430-open1.png`, `ours-drawer-768-open1.png`, `ours-drawer-844-allopen.png`, `ours-drawer-390-allopen.png`.
- Rails: `dlife-rail-390x844.png`, `dlife-rail-430x932.png`, `dlife-rail-768x1024.png`, `dlife-rail-844x390.png`, `dlife-rail-991x900.png`, `dlife-rail-1024x900.png`, `ours-rail-390x844.png`, `ours-rail-430x932.png`, `ours-rail-768x1024.png`, `ours-rail-844x390.png`, `ours-rail-991x900.png`, `ours-rail-1024x900.png`, `ours-rail-1200x900.png`.
- Inner-page PageHero: `ours-gallery-390.png`, `ours-gallery-768.png`, `dlife-company-390.png`, `dlife-company-768.png`, `dlife-company-1024.png`.
