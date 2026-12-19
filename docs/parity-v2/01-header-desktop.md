# 01 — Desktop Header Parity Audit v2 (D'LIFE vs Gracewood)

**Date:** 2026-12-19
**Sites:** D'LIFE — https://dlifeinteriors.com/ (live, Nitro CSS rev `da8ad17`, live CSS diffed against `/tmp/dlife-all.css`: only 35 unrelated rule diffs, no header diffs) · Gracewood — http://localhost:3000 (live dev server).
**Viewports:** 1440×900, 1280×900, 1024×900; inner pages at 1440; sanity check at 800 (mobile drawer).
**Method:** Live Playwright (Chromium, `node_modules/playwright`), DOM + computed styles + real mouse/keyboard interactions; raw data in `/tmp/audit2/dlife-{1440,1280,1024}.json`, `/tmp/audit2/ours-{1440,1280,1024}.json`, `/tmp/audit2/dlife-inner.json`, `/tmp/audit2/ours-inner.json`; scripts `/tmp/audit2/{dlife-audit,ours-audit,dlife-inner,ours-inner,ours-probe2,ours-probe3,ours-probe4,dlife-probe2,dlife-probe3}.mjs`. Screenshots: `/tmp/audit2/dlife/*.png`, `/tmp/audit2/ours/*.png`.

> **Important snapshot note:** During this audit `src/components/layout/HeaderClient.tsx` was modified on disk at **08:08** (by another session/agent). The earlier version (which opened the purple slide drawer from the desktop hamburger) is **no longer what is live**. This report audits the **current** state: `HeaderClient.tsx` mtime 08:08, size 27,113 bytes, md5 `07bd4cca45a37a714f713aa105210c38` (snapshot archived at `/tmp/audit2/HeaderClient.snapshot-0808.tsx`); live `localhost:3000` matches that snapshot (verified via DOM + md5 re-check at end of audit). Line references below are to this snapshot. The originally-reported P0 (desktop hamburger → purple drawer) is **already resolved**; remaining gaps are listed below.

---

## 0. TL;DR verdict

| Area | State |
|---|---|
| Desktop hamburger trigger + white utility panel | **Mostly fixed** in current snapshot: 225px white panel, right-aligned under hamburger, 6 exact labels, 14/500 uppercase rows, purple hover. Remaining: row height 50.3 vs 46, shadow + missing 6px bottom radius, **clicking trigger a 2nd time / Esc / navigating a link leaves the panel visibly open** (focus-within bug), aria-label static. |
| Top strip ticker + Call Now | Call Now trigger geometry matches exactly at 1440. Panel is **250px/4 rows/11px/overlapping city label** vs D'LIFE **195px/13 rows/10px**; missing border+radius, extra shadow; wrong hover style; no aria-expanded/Esc. Ticker shows only 2 cities vs 13, is truncated/fixed 41px strip → at 1280/1024 D'LIFE header is **125/118px tall**, ours stays 101px. |
| Logo block | 1440 matches (160×101 purple block at x=40). White mark is square 74×74 (64 at 1024) and **shrinks to 56/52 on sticky**; D'LIFE white wordmark is 130×52 (110×52 at 1024) and **does not change size**. |
| Nav items / ladder / chevrons | 1440 font size/padding positions closely match. Differences: Company is a 12-link dropdown (D'LIFE = plain link, no chevron), chevron gap 6px vs 10px, letter-spacing 0.01em vs normal, **hover underline broken on all 4 dropdown triggers** (CSS selector bug), persistent active underline (D'LIFE has none, ours double-underlines on /contact, /blog, /careers, /faq), 1024 uses 12px/8px vs 13px/7px and pl 8 vs 20. |
| Dropdown panels | Panel geometry/animation/left alignment match. Row height 50.3 vs 46 (`leading-snug`); shadow extra; WWD has 4 links vs 2; Products has 7 links in different order + purple "All Products"; Locations is 600×201 2-col mixed-case "Interiors in X" + footer link vs 600×280 4-col uppercase city links, no footer; Company panel 602px tall (D'LIFE none). No aria-expanded/aria-controls anywhere; Esc doesn't close; panels stay open after clicking a link (SPA focus-within). |
| Sticky @ ≥400 | Threshold 400 exact on both, white 60px, purple logo persists, strip hidden, shadow/animation identical at 1440. At 1280/1024 D'LIFE sticky is 58/52px, ours 60. Inner pages verify (D'LIFE works after its delayed JS attaches `window.onscroll`). z-index header 60 vs D'LIFE 4/5 (ours covers FixedRail z-40; D'LIFE rail z-99 covers header). |

**Severity summary**
- **P0:** none remaining in the current snapshot (the old "desktop hamburger opens purple drawer" P0 was fixed by the 08:08 edit — verify regression test).
- **P1:** (1) dropdown panels cannot be dismissed reliably (2nd click / Esc / after link navigation) + aria-expanded desync; (2) nav hover underline missing on all dropdown triggers; (3) Call Now panel layout/overflow/hover/border mismatches + overlapping "THIRUVANANTHAPURAM"; (4) ticker + responsive header geometry at 1280/1024 (header 101 vs 125/118, nav 12px vs 13px, sticky 60 vs 58/52); (5) dropdown panel content/row-height mismatches (WWD/Products/Locations/Company) and missing aria-expanded/controls; (6) products/locations/utility link targets & data gaps (CSR/Annual Returns → /about, duplicate phones, 2-city ticker, 4-city locations).
- **P2:** shadow/radius, chevron gap, letter-spacing, logo shrink, active underline parity, gradient stop, inset header shadow, white-header hamburger color, 992–1023 breakpoint, aria-label toggle, z-index vs rail.

---

## 1. D'LIFE desktop hamburger + utility dropdown (live spec)

### 1.1 DOM / CSS source (live)

```html
<div class="accordion-item deskCatDropdown">
  <div class="accordion-header">
    <button class="accordion-button HoverMenuBtn" type="button"
            data-bs-toggle="collapse" data-bs-target="#Cat0" aria-expanded="false"
            aria-controls="collapseOne">           <!-- desktop only (>=992) -->
      <div class="IconWrp"><span></span><span></span><span></span></div>
    </button>
  </div>
  <div id="Cat0" class="accordion-collapse collapse" data-bs-parent="#MenuAccord">
    <div class="accordion-body"><ul>
      <li><a href="/platinum-membership/">Platinum Membership</a></li>
      <li><a href="/silver-envoy/">Silver Envoy Programme</a></li>
      <li><a href="/faq/">FAQ's</a></li>
      <li><a href="/careers/">Careers</a></li>
      <li><a href="/csr/">CSR</a></li>
      <li><a href="/annual-return/">Annual Returns</a></li>
    </ul></div>
  </div>
</div>
```

Key CSS (live bundle, verified computed in Chromium):
- Item: `position:relative; display:flex; align-items:center; justify-content:center`; `.accordion > *:last-child { padding-left:10px }` → item **50×H** (60/58/51 at 1440/1280/1024); button `.HoverMenuBtn` **40px wide × 15px tall**, padding 0, font-size 0, background none, outline none. (Hover target for opening is the whole 50px-wide item because `:hover` is on `.accordion-item`.)
- Bars: 3 spans, **width 100% (40px), height 1px, background #fff (black `#000` when `.sticky`), `span~span { margin-top:6px }`**, transition all .3s. With `#Header.sticky` bars are `#000`; with `body.whiteHeader` bars are `#814882`.
- Panel `#Cat0`: `position:absolute; top:100%; left:auto; right:0; min-width:225px; width:225px; padding:0; background:#fff; opacity:0; pointer-events:none; transform:translateY(13px); transition:all .3s; height:auto!important; border-radius:0 0 6px 6px` (the 6px bottom radius comes from Bootstrap `.accordion-item:last-of-type .accordion-collapse`). **No border, no box-shadow.** `top:100%` = y 101 at 1440 / 125 at 1280 / 118 at 1024.
- Open trigger: **hover OR click**
  - Hover: `#HeaderMenu .accordion-item:hover .accordion-collapse { opacity:1; pointer-events:all; transform:translateY(0); display:block }` — **does not change aria-expanded** (stays `"false"`) and class stays `accordion-collapse collapse`.
  - Click: Bootstrap collapse toggles `.show` (**`accordion-collapse collapse show`**, `aria-expanded="true"`) and **pins it open after the mouse leaves**. Second click closes. Opening another accordion item closes it (`data-bs-parent`). **Outside click does NOT close. Escape does NOT close.** Body scroll is not locked; no modal opens.
  - Keyboard: focus alone does **not** open (opacity 0); `Enter` toggles `.show` + `aria-expanded`; focus outline is `none` (Bootstrap `.accordion-button` resets `box-shadow`/outline).
- Rows: `<a>` `display:block; font-weight:500; font-size:14px; text-transform:uppercase; color:#000; padding:15px 20px` (**computed line-height `normal` → each link is 46px tall; li pitch 47px; panel height 281px**); `li:not(:last-of-type) { border-bottom:1px solid #e3e3e3 }`; hover `background:#814882; color:#fff`. Panel background #fff.

### 1.2 Measured (1440 / 1280 / 1024)

| Property | D'LIFE 1440 | D'LIFE 1280 | D'LIFE 1024 |
|---|---|---|---|
| Header height (top) | 101 | 125 | 118 |
| Item box (x,w,h) | 1180.4, 50, 60 | 1065.8, 50, 58 | 891.2, 50, 51 |
| Button box (x,y,w,h) | 1190.4, 63.5, 40, 15 | 1075.8, 88.5, 40, 15 | 901.2, 85, 40, 15 |
| Bars (w×h, gap) | 40×1, 6px, y 63.5/70.5/77.5 | 40×1, 6px | 40×1, 6px |
| Panel when hovered (x,y,w,h,right) | 1005.4, 101, 225, 281, 1230.4 | 890.8, 125, 225, 281, 1115.8 | 716.2, 118, 225, 281, 941.2 |
| Panel radius / shadow / border | `0 0 6px 6px` / none / none | same | same |
| Link row boxes | 225×46, y 101,148,195,242,289,336 | same | same |
| Link style | 14px / 500 / normal lh / uppercase / 15px 20px / #000 | same | same |
| Hover row | bg rgb(129,72,130), color #fff | same | same |
| Scrolled sticky panel | y 60, 1005.4→1230.4 (black bars) | y 58 | y 52 |

Screenshot: `/tmp/audit2/dlife/1440-burger-hover.png` (identical layout to the user-supplied screenshot), `1280-burger-hover.png`, `1024-burger-hover.png`, `1440-burger-click-left.png` (pinned open), `1440-sticky-burger-hover.png`.

### 1.3 What Gracewood does now (snapshot 08:08)

Implementation: `DESKTOP_UTILITY_LINKS` (HeaderClient.tsx:50–58), `utilityOpen`/`utilityRef` (:143–145), close effect (:173–187), wrapper + panel (:453–478), `HeaderHamburger` `expanded` prop (:74–90, :453–460).

Measured live at 1440:
- Button: 50×60 (x 1187.1–1237.1), `aria-label="Open menu"`, `aria-expanded` false→true, bars 40×1 gap 6px at x 1192.1, y 63.5/70.5/77.5, white (black sticky), no X morph on open.
- Panel: **x 1012.1–1237.1 (225 wide), y 101, h 300.5** hovered (closed rect y 114 via translateY(13px)); `min-w-[225px]`; `bg #fff`; shadow `0 10px 30px rgba(0,0,0,.12)`; radius 0; transition 300ms cubic-bezier(0.4,0,0.2,1). Right edge = wrapper right edge ✓.
- Links: exact 6 labels in order **PLATINUM MEMBERSHIP, SILVER ENVOY PROGRAMME, FAQ'S, CAREERS, CSR, ANNUAL RETURNS** ✓; 14px/500/uppercase/15px 20px/#000; border-bottom 1px #e3e3e3 except last; hover bg #814882 + #fff ✓; **computed 50.3px each (line-height 19.25px from `leading-snug`), last 49.3, panel 300.5**.
- hrefs: `/referrals`, `/referrals`, `/faq`, `/careers`, `/about`, `/about`.
- Hover: opens, closes on leave (`aria-expanded` stays false) ✓. Click: opens, pins, `aria-expanded=true` ✓. Outside click: closes ✓ (D'LIFE keeps it open). Drawer stays hidden (`header + div` visibility hidden) ✓; mobile drawer at 800px still opens with body lock ✓.

**Bugs found in current implementation (verified live):**
1. **Second click on hamburger does not close the panel.** Click → `aria-expanded=true`, visible. Click again → `aria-expanded=false` but panel stays `visible, opacity 1`, even after moving mouse away (`/tmp/audit2/ours/1440-burger-click-left.png` state). Cause: `group-focus-within/desk:*` (:463) keeps it visible while the button retains focus. Only clicking outside (blur) closes.
2. **Escape does not close it.** Effect (:178–180) sets `utilityOpen=false` (`aria-expanded=false`) but focus stays on the button → `group-focus-within/desk` keeps panel visible (`vis visible, op 1, aria false`).
3. **After choosing a link the panel remains visible on the new route.** Hover burger → click **FAQ'S** → lands on `/faq` with utility panel still `visibility:visible; opacity:1; aria-expanded:false`, because Next.js keeps DOM focus on the clicked `<Link>` inside the panel (`focusInPanel: true`), so `group-focus-within/desk` wins. Evidence: `/tmp/audit2/ours/1440-after-faq-click.png`.
4. `aria-label` stays `"Open menu"` while open; no `aria-controls`.

### 1.4 Exact fixes for §1

In `src/components/layout/HeaderClient.tsx`:
- **Panel classes (:461–465):** remove `group-focus-within/desk:visible group-focus-within/desk:translate-y-0 group-focus-within/desk:opacity-100`. Keep `group-hover/desk:*` + `utilityOpen && 'visible translate-y-0 opacity-100'`. Button click/Enter/Space already toggles `utilityOpen`, so keyboard works; now 2nd click, Esc and link navigation all actually hide it.
  - Replace `min-w-[225px]` with `w-[225px]`; remove `shadow-[0_10px_30px_rgba(0,0,0,0.12)]`; add `rounded-b-[6px]` (D'LIFE bottom radius; square top).
- **Close effect (:173–187):** on Escape also blur/focus the trigger: `(document.activeElement as HTMLElement | null)?.blur()`. (Or after removing focus-within classes from the panel, set state only; keyboard focus return to the button is optional.)
- **Link class (:472):** replace `leading-snug` with `leading-[normal]` → D'LIFE computed row height 46px (pitch 47 with 1px border on the border-box anchor; panel height 5×47+46 = 281px). Keep 15px 20px, 14/500/uppercase, `border-b #e3e3e3`, `last:border-b-0`, hover purple/white.
- **Link click (:471):** `onClick={() => { setUtilityOpen(false); (document.activeElement as HTMLElement | null)?.blur() }}` (in addition to removing focus-within) so SPA navigation cannot leave the panel open.
- **aria-label (:88):** `aria-label={expanded ? 'Close menu' : 'Open menu'}` and add `aria-controls` pointing at the panel id. Also add `aria-expanded` update on hover if you want the DOM state to mirror visibility (D'LIFE itself leaves it false on hover).
- Optional parity: D'LIFE shows its 2px purple hover underline under the hamburger button as well; add `<span className="dl-nav-underline" data-active="false" />` under the hovered wrapper (D'LIFE underline 32px wide × 2px at bottom of the 40px button).
- CSR / Annual Returns currently both map to `/about` (:56–57). Acceptable graceful fallback per brief, but flag for IA (either add `/csr` + `/annual-returns` routes or keep and document). Platinum + Silver Envoy both → `/referrals` per brief.

---

## 2. Logo block, utility top strip, Call Now

### 2.1 Logo block

| | D'LIFE 1440 | Ours 1440 | D'LIFE 1280 | Ours 1280 | D'LIFE 1024 | Ours 1024 |
|---|---|---|---|---|---|---|
| Block x,y,w,h (top) | 40,0,160,101 | 40,0,160,101 | 40,0,160,125 | 40,0,160,101 | 40,0,130,118 | 40,0,130,101 |
| Block bg / position | #814882 / x=40 | #814882 / x=40 | same | same | same | same |
| Logo asset box | SVG 130×52 (fill #fff) | img 74×74 | SVG 130×52 | img 74×74 (xl applies at 1280) | SVG 110×52 | img 64×64 |
| Logo x,y (top) | 55,24.5 | 83,13.5 | 55,36.5 | 83,13.5 | 50,33 | 73,18.5 |
| Block (sticky) | 160×60 | 160×60 | 160×58 | 160×60 | 130×52 | 130×60 |
| Logo (sticky) | 130×52 @ 55,4 (unchanged) | **56×56 @ 92,2** | 130×52 @ 55,3 | **56×56 @ 92,2** | 110×52 @ 50,0 | **52×52 @ 79,4** |
| White logo line-height/size classes | — | top `64px`, xl `74px`, ≥1441 `88px`; scrolled `52px`, xl `56px` (:263–270) | | | | |

Notes:
- D'LIFE `.LogoSec a` fills the block (160×101 hit area); ours logo link is only the 74×74 image box (hit target smaller, clickable logo area is image only, not the purple block). P2.
- D'LIFE `#Header #HeaderMain { box-shadow: inset 0 3px 20px 0 rgba(0,0,0,.06) }` (always, removed only for whiteHeader). Ours has no inset shadow (only sticky drop shadow).
- Transparent-over-hero gradient: D'LIFE `#Header::before` 234px `linear-gradient(180deg, rgba(0,0,0,.6) 0%, rgba(0,0,0,0) 100%)` (2 stops, `display:none` when sticky/whiteHeader). Ours `h-[234px] bg-gradient-to-b from-black/60 via-black/25 to-transparent` (:244–250) — extra midpoint stop (fade is heavier at 50%: 25% vs D'LIFE's 30%), hidden via opacity instead of display.

### 2.2 Top utility strip (.TopMenu) + ticker

D'LIFE structure: `.TopMenu { display:flex; align-items:center; justify-content:flex-end; padding:7px 0; border-bottom:1px solid hsla(0,0%,100%,.2) }`, `p { font-size:14px; color:#fff; margin:0 }` (15px ≥1551), no uppercase/letter-spacing in CSS (markup is uppercase), **white-space normal → wraps**. `.CallNow { margin-left:25px }`; `.TopMenu` hidden with `#Header.sticky`; whiteHeader variant border `#e5e5e5`, colors `#4c4c4c`.

| | D'LIFE 1440 | Ours 1440 | D'LIFE 1280 | Ours 1280 | D'LIFE 1024 | Ours 1024 |
|---|---|---|---|---|---|---|
| Strip box / height | 200..1400, **41** | 200..1400, **41** | 200..1240, **67** | 200..1240, **41** | 170..984, **67** | 170..984, **41** |
| Strip padding / border | 7px 0 / 1px solid rgba(255,255,255,.2) | 0 / same border (`border-white/20`) | same | same | same | same |
| Ticker paragraph box | x 301.56, w 969.59, h 26 (single line) | x 1088.6, w 182.6, h 26 | x 200, w 911.16, **h 52 (wraps 2 lines)** | x 928.6, w 182.6, h 26 | x 170, w 685.16, **h 52 (2 lines)** | x 672.6, w 182.6, h 26 |
| Ticker font / lh / wrap | 14px / 26px / `white-space: normal; overflow: visible` | 14px / 26px / `nowrap; overflow:hidden; text-overflow:ellipsis` | 14/26 normal | same | same | same |
| Ticker text | **13 entries:** `BENGALURU - KERALA - CHENNAI - COIMBATORE - MANGALURU - HYDERABAD - PUNE - NAVI MUMBAI - MUMBAI - UAE - AHMEDABAD - GURGAON - NOIDA` | **2 entries:** `NAGERCOIL - KANYAKUMARI` | 13 entries | 2 entries | 13 entries | 2 entries |

Cause on our side: `citiesText` (:210–212) built from `tickerCities`; fallback seed `src/lib/data.ts:97` is `['Nagercoil', 'Kanyakumari']`. Strip has fixed `h-[41px]` and `<p className="… truncate …">` (:292–296). Consequence: header heights differ at 1280/1024 (see §4).

### 2.3 Call Now trigger + panel

Trigger (identical at 1440/1280/1024 in both — coordinates at 1440):
- D'LIFE: button 1296.16×1400, y 7.5, **103.84×25**; icon circle 25×25 `#814882`, phone SVG 11px white, margin-right 10px; text "CALL NOW" 14px (15px ≥1551) white; wrapper margin-left 25px; hover does **not** change button text color; cursor pointer; no chevron.
- Ours: **matches exactly** at 1440 (button 1296.2..1400, 103.8×25, y 7.5; icon 25px circle #814882, SVG 11×11; mr 10px; ml 25px; 14px text). Differences: on non-hero/white state ours adds `hover:text-[#814882]` (:303) — D'LIFE keeps `#4c4c4c`; ours lacks `aria-expanded`.

Panel (open state, live computed):

| Property | D'LIFE | Ours (current) |
|---|---|---|
| Open trigger | CSS `:hover .CallNow ul { display:block; inset:0 0 auto auto!important; transform:translate(0,25px) }`; click = Bootstrap dropdown toggles `.show` + `aria-expanded=true`; stays open after mouse leaves; outside click closes; **Esc closes** (aria false) | CSS hover on `div.group` (`panelCls`, :228–231, :311); click focuses button → stays open via `focus-within`; outside click closes (blur); **Esc does NOT close** (focus stays on button, `:focus-within` keeps panel visible; verified). No `aria-expanded` attribute. |
| Box (1440 hover) | **x 1205–1400, y 32.5, 195.05×229** (min-width 160) | **x 1150–1400, y 32.5, 250×104** (w-[250px]) |
| Padding / margin | 12px 15px / 0 | 12px 15px / 0 ✓ |
| Border / radius / shadow | **1px solid rgba(0,0,0,.176) / 6px / none** | **0 / 0 / `0 10px 30px rgba(0,0,0,.12)`** |
| Background / z-index | #fff / 1000 (inside header) | #fff / 50 (inside header) |
| Position / transform | absolute right 0 top 0 of trigger wrapper, translateY(25px) → panel top 32.5; clicked `.show` uses inline translateY(27px) | absolute right-0 top-full (top 25px) + translate-y 13→0; hover rect top 32.5 ✓ |
| Rows | **13 rows** (BENGALURU, KERALA, CHENNAI, COIMBATORE, MANGALURU, HYDERABAD, PUNE, NAVI MUMBAI, MUMBAI, UAE, AHMEDABAD, GURGAON, NOIDA) | **4 rows** (NAGERCOIL, KANYAKUMARI, TIRUNELVELI, THIRUVANANTHAPURAM) — and **all four show the same phone `+91 63740 43346`** |
| Row layout | `li` flex align-center, **margin-bottom 5px** (pitch 16px); span `min-width:80px; padding-right:5px`; row height **11px** | flex align-center, `padding:2.5px 0`, height **20px**, pitch 20px, gap 5px |
| Row text | **10px**, weight 400, color `#212529`, line-height normal; anchor padding 0, weight 400, 10px, nowrap, color #212529 | **11px**, line-height 15px, span weight **500**, uppercase; city span **fixed `w-[90px] shrink-0`** |
| Overflow defect | n/a | **"THIRUVANANTHAPURAM" (≈105px) overflows the 90px column and collides with the phone number** — visible in `/tmp/audit2/ours/1440-callnow-hover.png` |
| Row hover | bg `#f8f9fa` (Bootstrap .dropdown-item:hover), color stays `#212529` | color `#814882`, bg transparent |

Evidence: `/tmp/audit2/dlife/1440-callnow-hover.png`, `/tmp/audit2/ours/1440-callnow-hover.png`, `dlife/1440-callnow-clicked-left.png`.

**Exact fixes:**
- `HeaderClient.tsx:311` panel class: `right-0 w-[195px] rounded-[6px] border border-black/[0.176] px-[15px] py-3` and drop the `panelCls` shadow for this panel (use a dedicated class without shadow) — matches D'LIFE 195.05px width with 10px text.
- Rows (:312–320): make each row wrapper `li`-like: font-size `10px`, font-weight 400, leading-normal (`leading-[normal]`), color `#212529`, `mb-[5px] last:mb-0`, no vertical padding; city span `min-w-[80px] w-auto shrink-0 pr-[5px] font-normal uppercase` (remove `w-[90px]` + `font-medium`); anchor/text `whitespace-nowrap`; hover `hover:bg-[#f8f9fa] hover:text-[#212529]`; remove gap 5px (padding-right 5 on span provides spacing). Panel then computes ≈195×229 for 13 rows; for our 4 rows it will be 4×16+24-5 = ~83px tall at 195 wide.
- Trigger: add `aria-haspopup="menu"`/`aria-expanded` state if converting to controlled menu; at minimum add `onKeyDown` Escape → blur active element/close so Esc works. Keep outside-click (better than D'LIFE).
- Data: per-location phone numbers (`locations` rows all fall back to site phone via `prettyPhone(l.phone, phone)` :124–130, :319) — seed phones or at least vary label/phone; expand rows/city list to approach D'LIFE's 13-row panel if parity of contents is required.
- Non-hero state: remove `hover:text-[#814882]` on light-off trigger (:303) to keep `#4c4c4c`.

---

## 3. Desktop nav: items, font ladder, chevrons, underline, panels

### 3.1 Ladder & geometry

D'LIFE (live CSS + computed):

| Viewport | Font | Button padding | Chevron `::after` | Nav row height | Nav `pl` (modal-body) | Accordion x..right (1440/1280/1024) |
|---|---|---|---|---|---|---|
| 992–1199 | **13px** | **18px 7px** | 12×12, margin-left **6px** | **51px** | 20px (x 190 @1024) | 1024: 190..941.2 |
| 1200–1339 | **15px** | **20px 10px** | 12×12, margin-left **10px** | **58px** | 20px (x 220 @1280) | 1280: 220..1115.8 |
| 1340–1440 | **17px** | **20px 12px** | 12×12, margin-left **10px** | **60px** | 20px (x 220 @1440) | 1440: 220..1230.4 |
| 1441–1550 | 16px | 20px 16px | ml 10 | — | 30px | — |
| 1551–1680 | 18px | 20px 16px | ml 10 | — | 30 | — |
| 1681–1759 | 19px | 20px 20px | | | | |
| 1760+ | 20px | 22px 25px | | | | |

All items: font-weight 400, line-height normal, letter-spacing normal, uppercase, color #fff (over hero) / #000 (sticky) / #4c4c4c (whiteHeader). Chevron is a 12×12 **background SVG** (filled chevron, white; black in sticky) rendered via `::before`? no — `::after`; rotates 180° (`matrix(-1,0,0,-1,0,0)`) on `:hover` and `[aria-expanded=true]`; **only on `.hasAccord` items** (What We Do, Products, Locations). Company is a plain `<a href="/company/">` with **no chevron, no panel**.

Ours (live computed):

| Viewport | Font | Trigger horizontal padding | Chevron | Nav row height | Nav `pl` | Item total widths |
|---|---|---|---|---|---|---|
| 1024 | **12px** (`text-[12px]`, :336) | **8px** wrapper (`px-2`) | Lucide 12×12, flex gap 6px | **60px** fixed | **8px** (`pl-2`) | 923.4 right edge (hamburger) vs D'LIFE 941.2 |
| 1280 | 15px | 12px wrapper (`min-[1200px]:px-3`) | gap 6px | 60px | 20px | 1157.2 vs D'LIFE 1115.8 |
| 1440 | 17px | 12px wrapper | gap 6px | 60px | 20px | 1237.1 vs D'LIFE 1230.4 |
| 1441 / 1681 / 1760 | 18 / 19 / 20px | 16 / 20 / 25px | | | | |

Ours computed nav font 17px at 1440 ✓, weight 400 ✓, uppercase ✓, same Roboto family ✓. Differences:
- `letter-spacing: 0.01em` (:336) → computed **0.17px** (0.15/0.12 at 1280/1024) vs D'LIFE **normal**.
- line-height 27.2px (inherited 1.6) vs D'LIFE normal.
- 1024: font **12px vs 13px**, wrapper padding **8px vs 7px**, nav pl **8px vs 20px**.
- 1200–1339 (1280): trigger padding **12px vs 10px**; chevron gap 6px vs margin-left 10px.
- Chevron: ours is 12×12 Lucide `ChevronDown` stroke icon inside flex with gap 6px; D'LIFE 12×12 solid chevron with margin-left 10px (≥1200) / 6px (≤1199). Ours shows chevron on **Company** too.
- D'LIFE 1441–1550 16px override; ours jumps to 18px at 1441.
- D'LIFE desktop breakpoint is **992px**; ours is Tailwind `lg` = **1024px** → viewports 992–1023 get mobile strip + hamburger drawer instead of desktop nav (out of audited widths but a real gap).

### 3.2 Items, order, underline, active states

D'LIFE desktop order (1440 item boxes, x/w): **HOME 220/72.3, COMPANY 292.3/104.4 (link), WHAT WE DO 396.7/149.2, PRODUCTS 546/132, OFFERS 678/84.7, GALLERY 762.7/94.9, LOCATIONS 857.6/136.1, BLOGS 993.7/76.6, CONTACT 1070.3/110.1 (button x 1080.3 w 100.1, item has unexplained 10px left offset), hamburger 1180.4/50**. Space to the right of hamburger is empty (nav is left-packed, not right-aligned). `Testimonials` (mobileonly) and `More` (mobCatDropdown) are `display:none` on desktop.

Ours order: HOME 220/73, COMPANY 293/123.6 (button), WHAT WE DO 416.6/146.9, PRODUCTS 563.5/129.4, OFFERS 692.9/85.8, GALLERY 778.6/96.1, LOCATIONS 874.8/133.6, BLOGS 1008.4/77.4, CONTACT 1085.8/101.3, hamburger 1187.1/50. Widths close (total +7px) except Company +19.2px due to chevron.

- **Underline:** D'LIFE `::before` on every `.accordion-button`: `position:absolute; bottom:0; left:10%; width:80%; height:2px; background:#814882; opacity:0; transition:.4s`; opacity 1 on `:hover`, `[aria-expanded=true]`, `.active` (works for all items incl. plain links and the hamburger button 32px wide). D'LIFE has **no route-active underline** — verified on `/` and `/offers/`: every nav item's underline is opacity 0 at rest (no `.active` classes on current page item; only `aria-expanded` when clicked). In sticky state hover underline still `#814882`.
- **Ours underline:** `.dl-nav-underline` span, same geometry (#814882, 2px, 10%/80%, 400ms) but:
  1. **Hover does not show underline on COMPANY, WHAT WE DO, PRODUCTS, LOCATIONS.** Verified live: hovering each leaves `opacity: 0`. Cause: `globals.css:434–435` uses child combinator `.group:hover > .dl-nav-underline`, but for dropdown items the span is a child of the inner `<button>`, not of the `.group` wrapper (`HeaderClient.tsx:346–349, 361–364, 376–379, 404–407`). Direct links (Home/Offers/Gallery/Blogs/Contact) work because the `<a>` itself is the `.group`.
  2. Ours shows a **persistent active underline** via `data-active="true"` (:434–438): HOME underlined at rest on `/`; LOCATIONS on `/locations/*`; OFFERS on `/offers*`; on `/contact`, **both COMPANY and CONTACT** are underlined because `companyActive` (:203–206) includes `/contact` (same for `/blog`, `/careers`, `/faq`). D'LIFE shows none.
  3. Hamburger wrapper has no underline span (D'LIFE shows 32px underline under hamburger on hover).
- **Chevron rotate:** ours works (`rotate: 180deg` Tailwind v4 individual transform; measured on hover). D'LIFE works (`matrix(-1,0,0,-1,0,0)`).

**Fix:** `src/app/(frontend)/globals.css:434–438` change selector to `.group:hover .dl-nav-underline, .group:focus-within .dl-nav-underline, .dl-nav-underline[data-active='true']` (drop `>`), or move the span next to the button inside the wrapper. For strict parity drop persistent `data-active` styling (keep `aria-current`), or at minimum exclude `/contact`, `/blog` from `companyActive` (`HeaderClient.tsx:203–206`).

### 3.3 Dropdown panels (What We Do, Products, Locations, Company)

D'LIFE CSS (all panels): `position:absolute; top:100%; left:0; right:auto; min-width:225px; background:#fff; opacity:0; pointer-events:none; transform:translateY(13px); transition:all .3s;` (in flow of `.accordion-item` which is `position:relative`); hover on item or `.show` → `opacity:1; pointer-events:all; translateY(0)`. **No border, no shadow, no radius** except `#Cat0` bottom 6px. z-index auto (inside header stacking context). Location panel: `.locMenu { min-width:600px; width:600px; padding:20px; left:inherit; right:0 }` (right edge = trigger right edge). All other panels left edge = item left edge. Items/links: `<a>` padding **15px 20px**, font **14px/500**, uppercase, **#000**, line-height normal (height 46px); `li:not(:last-of-type) border-bottom 1px #e3e3e3`; hover `background:#814882; color:#fff`.

Ours CSS (`panelCls` :228–231): same positioning/animation values (left-0/right-0, opacity/visibility, translateY 13→0, 300ms cubic-bezier) + **`z-50` + `shadow-[0_10px_30px_rgba(0,0,0,0.12)]`**, no radius. `dropLinkCls` (:230–231): same padding/size/weight/border/hover + **`leading-snug` (19.25px)** → link height **50.3px** (last 49.3) vs D'LIFE 46px (pitch 47, panel 281 for 6 rows). Verified computed: panel open at y=101 (1440) / hover left alignment; 225 wide.

| Panel | D'LIFE live | Ours live (1440) | Verdict |
|---|---|---|---|
| **What We Do** (`#Cat3`) | 225×93 at x 396.7,y 101 (under item). **2 links**: `CUSTOMIZED INTERIORS → /custom-made/`, `DESIGN AND BUILD → /design-and-build/`; rows 46px; panel 93. | 225×200 at x 416.6,y 101. **4 links**: `CUSTOMIZED INTERIORS → /products`, `DESIGN & BUILD → /design-and-build`, `OUR FACTORY → /factory`, `OUR SERVICES → /services`; rows 50.3px (last 49.3). | Content 4 vs 2 (extra factory/services), label "&" vs "and", height 200 vs 93, row height. |
| **Products** (`#Cat4`) | 225×281 at x 546,y 101. **6 links in order**: KITCHEN, BEDROOM, **DINING ROOM, LIVING ROOM, DECORATIVE UNITS, KIDS ROOM** (→ `/custom-made/products/<slug>/`). No "All Products" row. | 225×350.8 at x 563.5,y 101. **7 links**: KITCHEN, BEDROOM, **LIVING ROOM, DINING ROOM, KIDS ROOM, DECORATIVE UNITS**, + `ALL PRODUCTS → /products` (purple text #814882, 49.3px, not in D'LIFE). | Order differs (living↔dining, kids↔decorative), extra 7th link, height 350.8 vs 281. |
| **Locations** (`#Cat8`) | 600×280, right-aligned to trigger (x 393.7..993.7 @1440; 302.2..902.2 @1280; 154.7..754.7 @1024), padding 20px. `.locListing` flex-wrap, **4 columns × 25% = 140px each**, 8 state heads (KARNATAKA, HARYANA, KERALA, TAMILNADU, UTTAR PRADESH, TELANGANA, MAHARASHTRA, GUJARAT) as `<a class="head" href="#">`: **16px/700/uppercase/#555**, margin 0 0 6px, h 19px; links **13px/400/uppercase/#000**, padding 6px 0, line-height normal → **h 27px**; hover color **#814882**, no bg; `ul:has(+.head)` margin-bottom 15px; **22 city links**, no footer link. | 600×201.4, right-aligned to trigger (x 408.4..1008.4 @1440; 343.9..943.9 @1280; 149.1..749.1 @1024), padding 20. grid-cols-2 gap-x-32 gap-y-16; 2 heads (TAMIL NADU, KERALA) as `<p>`: 16/700/uppercase/#555 mb 6px, leading-none h 16px; links **"Interiors in {city}"** 13px/400, **mixed case** (panelCls normal-case), padding 6px 0, **line-height 17.875 (leading-snug) → h 29.9px**; hover color #814882 ✓; 4 links total; footer row `All locations & showroom` 13px/500 purple with border-top #e8e8e8 mt 16 pt 12 (not in D'LIFE). | Layout 2-col grid vs 4-col 25%; mixed-case + prefix vs uppercase city only; footer link extra; 4 cities vs 22; row 29.9 vs 27; heading h 16 vs 19; 16px gap vs 15px. |
| **Company** | **Not a dropdown** — plain `<a href="/company/">COMPANY</a>`, 104.4×60, no chevron, no panel. | Dropdown: 225×**602** (12 links: About Us, Design ’N’ Build, Our Factory, Services, Projects, Testimonials, Video Gallery, Blog, Refer a Friend, Careers, FAQ, Contact Us), rows 50.3. | Structural deviation from D'LIFE; panel 602px tall. |

Hover states verified: D'LIFE first row hover = bg rgb(129,72,130), color #fff; ours identical. Locations link hover = color rgb(129,72,130), bg transparent; ours identical.

Keyboard/click/aria:
- D'LIFE: triggers are `<button aria-expanded="false" aria-controls="Cat3|Cat4|collapse8" data-bs-toggle="collapse">`; aria-expanded/`aria-controls` update/toggle on click (`.show` pins panel after mouse leaves; outside click does NOT close; Esc does NOT close; clicking a sibling trigger closes the previous one via `data-bs-parent`; clicking the trigger again closes it). Keyboard: focus alone does not open; Enter toggles; no visible focus outline (Bootstrap reset). Hover-open leaves aria-expanded false.
- Ours: triggers are plain `<button aria-haspopup="true">` with **no aria-expanded / aria-controls / click handler** (:346, :361, :376, :404). Hover opens via `group-hover`; Tab focus opens immediately via `group-focus-within` (differs from D'LIFE focus=closed); click pins open because focus stays on the button; click again does nothing (stays open); outside click closes (blur); Esc does nothing (panel stays open while focus is inside); **clicking a panel link navigates but the panel remains visible on the new page** (verified: hover What We Do → click "Customized Interiors" → URL `/products` with WWD panel `visibility: visible; opacity: 1; focusInPanel: true`; screenshot `/tmp/audit2/ours/1440-after-wwd-click.png`). Focus ring: ours shows purple 2px `:focus-visible` outline (D'LIFE none — ours is an a11y improvement, keep).
- Sibling behavior: ours hovering/clicking another trigger closes previous because :hover/:focus move; clicking outside closes all (differs from D'LIFE which leaves clicked panels pinned until toggled).

**Exact fixes for §3:**
- `HeaderClient.tsx:230–231` `dropLinkCls`: `leading-snug` → `leading-[normal]` (rows 46px, panel heights 93/281 for 2/6 rows).
- `HeaderClient.tsx:228–231` `panelCls`: remove `shadow-[0_10px_30px_rgba(0,0,0,0.12)]` for strict D'LIFE parity (D'LIFE has no shadow/border/radius; option: keep as subtle enhancement but document).
- `HeaderClient.tsx:345–358` Company: replace the dropdown with a direct link (e.g. `<Link href="/about" className={cn(triggerCls, linkCls)}>Company<span className="dl-nav-underline" …/></Link>`), removing `ChevronDown`. If the richer Company menu is required by IA, keep it as a documented intentional deviation.
- `HeaderClient.tsx:43–48` `WHAT_WE_DO_LINKS`: reduce to 2 entries `Customized Interiors → /products` (D'LIFE `/custom-made/`), `Design and Build → /design-and-build` (currently "Design & Build", plus extra Our Factory / Our Services).
- `HeaderClient.tsx:381–390` Products: reorder rooms to Kitchen, Bedroom, Dining Room, Living Room, Decorative Units, Kids Room (fix data order / explicit ordering) and drop the 7th "All Products" link (or keep as documented enhancement).
- `HeaderClient.tsx:409–440` Locations: change wrapper grid to `grid grid-cols-4 gap-0` (25% columns = 140px at 600px), headings `text-[16px] font-bold uppercase text-[#555] mb-[6px] leading-[19px]`, links `block py-[6px] text-[13px] font-normal uppercase leading-[normal] text-black hover:text-[#814882]` with text `{l.city}` (drop "Interiors in "), remove footer "All locations & showroom" block; seed/group more locations if 4 columns are to be populated. If keeping 2-col grid, at least uppercase + leading-normal + strip prefix.
- `HeaderClient.tsx:345–441`: add `aria-expanded`/`aria-controls` state and controlled open state (or `onMouseEnter/Leave` + click toggle + Escape + close on route change). Minimum robust fix for stale panels: in the `useEffect` on `pathname` (:151–154) add `(document.activeElement as HTMLElement | null)?.blur()`, and add a window keydown Escape listener that closes any open panel via `setOpenMenu(null)` and blurs; also blur trigger after click-toggle. Remove reliance on `group-focus-within` for pointer users, or restrict to `:has(:focus-visible)`.
- `globals.css:434–438`: fix underline selector (see §3.2).

---

## 4. Sticky header, transitions, inner pages, z-index

### 4.1 Sticky behavior

| | D'LIFE 1440 | Ours 1440 | D'LIFE 1280 | Ours 1280 | D'LIFE 1024 | Ours 1024 |
|---|---|---|---|---|---|---|
| Trigger (scrollY) | **≥400** (`window.onscroll`; 399 = no class, 400 = `.sticky`) | **≥400** (:160–165) | 400 | 400 | 400 | 400 |
| Pre-400 position | absolute, transparent over hero (header scrolls away; not pinned) | identical | identical | identical | identical | identical |
| Sticky height | **60** | 60 ✓ | **58** | **60** | **52** (51.97) | **60** |
| Sticky class/styles | `.sticky`: fixed, `fadeInDown .5s both`, shadow `0 0 25px rgba(0,0,0,.1)`, bg #fff (desktop), `#Header::before display:none`, `.TopMenu display:none` | fixed, `header-sticky-in` (fadeInDown .5s ease both, globals.css:445–450, 871+), `shadow-[0_0_25px_rgba(0,0,0,0.1)]`, `lg:bg-white`, overlay opacity 0, top strip unmounted | same | same | same | same |
| Logo block (sticky) | 160×60 purple #814882, SVG 130×52 at x55,y4 | 160×60 purple, logo 56×56 at x92,y2 | 160×58 purple, SVG 130×52 | 160×60 purple, logo 56×56 | 130×52 purple, SVG 110×52 at x50,y0 | 130×60 purple, logo 52×52 at x79,y4 |
| Nav (sticky) | 60px, 17px, color #000 | 60px, 17px, #000 | 58px, 15px, #000 | 60px, 15px, #000 | 51px, 13px, #000 | 60px, 12px, #000 |
| Chevron / hamburger bars | black | black ✓ | black | black | black | black |
| z-index | 5 | 60 | 5 | 60 | 5 | 60 |
| Panels when sticky | top = 60 / 58 / 52 | top = 60 | | | | |
| `--header-h` / main padding | n/a (101 top offsets) | `--header-h:101px` at ≥1024, main padding-top 101px at all 3 widths | D'LIFE content starts below 125px top header | ours content offset 101px vs D'LIFE 125px | D'LIFE 118 top | ours 101 |

Notes:
- At 1440 sticky parity is essentially exact (threshold, 60px, white, purple logo block, strip hidden, shadow, animation).
- At 1280/1024 the height difference is caused by the top strip not wrapping (41 vs 67) and nav height fixed at 60; sticky heights differ 60 vs 58/52. If fixing, make top strip `min-h-[41px] py-[7px]` (no fixed `h`, no `truncate` on `<p>`, line-height 26px, `white-space: normal`) so it grows to 67px with a long ticker, and make nav/button heights padding-driven (`py-[18px]`/`py-[20px]`, font 13/15/17) instead of `h-[60px]`.
- **Inner pages:** D'LIFE `/company/`, `/contacts/`, `/faq/` are also transparent-over-banner at top (no `whiteHeader`) and become sticky at ≥400 once Nitro's delayed JS attaches (`window.onscroll` was `null` for the first seconds after load; after interaction it attaches — verified `.sticky` fixed white, top strip none). Our inner pages (`/about`, `/offers`, `/locations/nagercoil`, `/contact`) behave the same: transparent over `.hero-under-header`, sticky at 400, white, 60px, purple logo persists, strip hidden ✓.
- **White-header (non-hero) routes:** D'LIFE only uses `body.whiteHeader` on its 404 page: header bg #fff, gradient `display:none`, inset shadow none, strip border #e5e5e5, strip/nav text **#4c4c4c**, logo block purple, **hamburger bars #814882**, chevrons #4c4c4c. Ours non-hero routes (`/thank-you`, `/offers/[slug]`) render header bg #fff, strip/nav #4c4c4c, border #e5e5e5 ✓, but hamburger bars are **#4c4c4c** (:456) instead of **#814882**. Fix: class `text-[#814882]` when `!lightText && !scrolled` for the desktop hamburger (and mobile strip if matching).
- Header top inset shadow missing on ours (see §2.1).

### 4.2 z-index vs rails / modals

| Layer | D'LIFE (live CSS) | Gracewood (current source) |
|---|---|---|
| Header | **4** top / **5** sticky | **60** (`HeaderClient.tsx:237`) |
| Dropdown panels | auto inside header (4/5) | **50** inside header stacking context (effective within 60) |
| Fixed side rail | `.fixedRit` **99** (WhatsApp / Send Mail / Free Estimate) | `FixedRail` **40** (`FixedRail.tsx:45,75`) |
| Mobile bottom nav | `.fixedBottom` **99** | `MobileBottomNav` **50** |
| Menu drawer / video modals | mobile `#HeaderMenu` z 5 (`#Header #HeaderMenu`); Bootstrap backdrop 1050, `.modal` 1055 | drawer **80** (`HeaderClient.tsx:485`), video modals **80**/home band **85**, Lightbox **70** |
| Enquiry / product / job modals | — | Enquiry **120**, ProductEnquiry **130**, JobApply **1050** |

Consequences: modals & drawer cover the header in both ✓. But ours header (60) draws **above** the fixed rail (40) and mobile bottom nav (50), whereas D'LIFE's rail/bottom (99) draw above the header (5). At normal heights they don't overlap; on short viewports the D'LIFE rail covers the sticky header while ours would be covered by the header. Optional P2: raise `FixedRail` z to ≥70 (or lower header z below rail while keeping panels/modals correct).

---

## 5. Discrepancy register (exact fixes)

### P0 — blocking
- **None remaining** in snapshot md5 `07bd4cca…` (08:08). Prior state (desktop hamburger → purple slide drawer) is fixed in the live file; keep a regression test asserting the desktop hamburger does not make the `[role="dialog"][aria-label="Menu"]` drawer visible at ≥1024.

### P1 — high-impact parity / interaction defects

| # | Discrepancy | Ours (measured) | D'LIFE (measured) | Location | Fix |
|---|---|---|---|---|---|
| P1-1 | Dropdowns cannot be dismissed reliably; aria desync; panels stay open after SPA link click | 2nd click hamburger → aria=false but visible; Esc → visible; click FAQ'S → `/faq` with panel visible; any nav panel stays visible after clicking its link; no Esc close; Call Now Esc leaves panel visible | Click trigger toggles `.show` + aria-expanded and closes on 2nd click; clicked hamburger/WWD panel closes on 2nd click; Call Now closes on Esc/outside; D'LIFE doesn't close collapse on outside/Esc but toggles cleanly and full page loads clear panels | `HeaderClient.tsx:173–187, 228–231, 453–478`; `globals.css:434–438` | Remove `group-focus-within*` from utility panel (:463) and rely on `utilityOpen` + hover; add `onClick` blur+close on panel links; add Escape handler that closes and blurs active element; blur on `pathname` change; add controlled state + `aria-expanded`/`aria-controls` for nav triggers (:346/361/376/404) and Call Now (:298) |
| P1-2 | Hover underline missing on all dropdown triggers | opacity stays 0 hovering COMPANY / WHAT WE DO / PRODUCTS / LOCATIONS | Underline 2px #814882 opacity 1 on hover/expanded/active for every item (incl. hamburger 32px) | `globals.css:434–435`; `HeaderClient.tsx:345–349, 360–364, 375–379, 403–407` | Change `.group:hover > .dl-nav-underline` to descendant `.group:hover .dl-nav-underline` (and keep focus-within); optionally add underline span to hamburger wrapper |
| P1-3 | Call Now panel layout/content/overflow | 250×104; 4 rows; 11px; row h 20px; span fixed 90px/500 → **THIRUVANANTHAPURAM overlaps phone**; all 4 phones identical; hover purple text; no border/radius; shadow; no aria-expanded; Esc broken | 195.05×229; 13 rows; 10px/400; row h 11px, pitch 16px; span min-width 80 + pr 5; 5px li margin; border 1px rgba(0,0,0,.176), radius 6, no shadow; hover bg #f8f9fa color #212529; aria-expanded; click pinned; Esc/outside close | `HeaderClient.tsx:297–328` | Set panel `w-[195px] rounded-[6px] border border-black/[0.176]` no shadow; rows 10px/400/leading-normal, no py, `mb-[5px] last:mb-0`, span `min-w-[80px] w-auto pr-[5px] font-normal`; hover bg/text; add aria-expanded/state and Esc blur; seed per-location phones + more cities (data) |
| P1-4 | Responsive header geometry 1280/1024 | Header always 101 (strip 41 fixed + nav 60 fixed); ticker 2 cities (`data.ts:97`), truncated nowrap; nav 12px/8px pl 8 @1024; sticky 60 @1280/1024 | Header 125 @1280 / 118 @1024 (ticker wraps to 2 lines → strip 67); nav 15px pad 20/10 h 58 @1280, 13px pad 18/7 h 51 @1024, pl 20; sticky 58 / 52 | `HeaderClient.tsx:292–296, 311, 333–339, :252–271`; `src/lib/data.ts:97` | Populate `tickerCities` to ~13 entries; strip `min-h-[41px] py-[7px]` (remove fixed h + `truncate`, p `leading-[26px]` normal wrap); nav `text-[13px] min-[1200px]:text-[15px] min-[1340px]:text-[17px]` and padding-driven heights (`py-[18px] min-[1200px]:py-[20px]`) so nav = 51/58/60, nav `pl-[20px]` at ≥1024 (not `pl-8`); trigger px `7/10/12px`; add `min-[1441px]:max-[1550px]:text-[16px]` |
| P1-5 | Dropdown panel row height + content/order | Rows 50.3px; WWD 4 links (height 200); Products 7 links wrong order + "All Products" (350.8); Locations 2-col mixed-case "Interiors in X" + footer (201.4); Company 12-link panel (602) | Rows 46px (pitch 47), panels 93/281; WWD 2 links; Products 6 links order K,B,Dining,Living,Decorative,Kids; Locations 4×25% cols, 22 uppercase city links no prefix/footer, 280px; Company plain link, no chevron | `HeaderClient.tsx:43–48, 230–231, 345–441` | `leading-[normal]` in dropLinkCls; trim/reorder link arrays per §3.3; Locations `grid-cols-4 gap-0`, uppercase 13px leading-normal, drop prefix/footer, heading leading 19px; make Company a direct link (or document intentional deviation) |
| P1-6 | Missing ARIA state on menu triggers | No aria-expanded/aria-controls on Company/WWD/Products/Locations/Call Now | `aria-expanded` + `aria-controls` present and toggled on click | `HeaderClient.tsx:298–300, 346, 361, 376, 404` | Add ids + aria-controls + stateful aria-expanded |

### P2 — cosmetic / detail parity

| # | Discrepancy | Ours | D'LIFE | Location | Fix |
|---|---|---|---|---|---|
| P2-1 | Panel shadow + radius | `shadow 0 10px 30px rgba(0,0,0,.12)`, radius 0 on all panels incl. utility | No shadow/border/radius on nav panels; hamburger panel `border-radius 0 0 6px 6px` | `HeaderClient.tsx:228–231, 461–477` | Remove shadow; add `rounded-b-[6px]` to utility panel; `w-[225px]` instead of `min-w-[225px]` |
| P2-2 | Chevron gap / style / label tracking | gap 6px; letter-spacing 0.01em (0.17px); line-height 27.2px; chevron on Company | `::after` margin-left 10px (≥1200) / 6px (≤1199); letter-spacing normal; line-height normal; Company no chevron | `HeaderClient.tsx:336, 348, 363, 378, 406` | Use `ml-[6px] min-[1200px]:ml-[10px]` instead of `gap-1.5`; drop `tracking-[0.01em]`; drop Company chevron |
| P2-3 | Logo size / sticky shrink | White mark 74×74 (1440/1280), 64×64 (1024); sticky 56×56 / 52×52; logo link only image box | White wordmark 130×52 (≥1200) / 110×52 (992–1199), identical top & sticky; link fills purple block | `HeaderClient.tsx:254–271`; `Logo.tsx` | Keep logo dimensions constant between top and sticky (e.g. 56×56 both, or wordmark ~130×43); make the logo `<Link>` fill the block |
| P2-4 | Active underline (extra/double) | Persistent underline on current route; on `/contact` both COMPANY and CONTACT underlined (also /blog, /careers, /faq) | No route-active underline anywhere | `HeaderClient.tsx:201–208, 340–451`; `globals.css:436–437` | Remove data-active styling for strict parity (keep aria-current), or exclude `/contact`, `/blog` from `companyActive` |
| P2-5 | Gradient overlay stops | 234px `from-black/60 via-black/25 to-transparent` (3 stops) | 234px 2-stop `rgba(0,0,0,.6) → rgba(0,0,0,0)` | `HeaderClient.tsx:244–250` | Use `bg-[linear-gradient(180deg,rgba(0,0,0,0.6)_0%,rgba(0,0,0,0)_100%)]`; hide with `hidden`/`display:none` when not hero if matching |
| P2-6 | Missing header inset shadow | none | `#HeaderMain { box-shadow: inset 0 3px 20px rgba(0,0,0,.06) }` | `HeaderClient.tsx:252` | Add inset shadow to header inner wrapper when not scrolled/white |
| P2-7 | Sticky white-header hamburger bar color | `#4c4c4c` on non-hero top (:456) | `#814882` purple in `whiteHeader` | `HeaderClient.tsx:456` | Use `text-[#814882]` when `!lightText && !scrolled` |
| P2-8 | Desktop breakpoint | Desktop nav from 1024 (`lg`) | Desktop nav from **992** (`@media min-width:992px`) | `HeaderClient.tsx:277–286, 336` | If strict, add `min-[992px]` desktop rules / move mobile strip cutoff to `max-[991px]` |
| P2-9 | Header z vs rail | header 60 > FixedRail 40, MobileBottomNav 50 | header 4/5 < fixedRit 99, fixedBottom 99 | `HeaderClient.tsx:237`; `FixedRail.tsx:45,75` | Raise FixedRail z (e.g. z-[70]) or document intentional layering; modals (70–1050) already above header ✓ |
| P2-10 | Hamburger aria-label / controls | aria-label always "Open menu"; no aria-controls | no label; aria-controls + aria-expanded | `HeaderClient.tsx:85–95` | Toggle label Open/Close menu; add aria-controls + id on panel |
| P2-11 | Locations heading/spacing details | heading h 16 (leading-none), 16px gap, link row 29.9 | heading h 19, 15px spacing, link row 27 | `HeaderClient.tsx:409–440` | Covered in P1-5 (`leading-[19px]`, heading gap 15px, `leading-[normal]` links) |
| P2-12 | Copy/links | WWD "Design & Build" + 2 extra links; Products "All Products" purple; CSR/Annual Returns → /about; ticker 2 cities; location phones all same | "Design and Build"; no All Products; /csr/, /annual-return/; 13 cities; 13 distinct phones | `HeaderClient.tsx:43–58, 387–389`; `src/lib/data.ts:97` | Align labels/links; add real routes or document fallbacks; enrich seed data |

---

## 6. Corrections to prior report (`docs/parity/01-home.md`) — verified independently

- Prior report's Gracewood nav/hamburger section is **stale**: it describes a 22px/2px/4px-gap hamburger opening the left drawer, a 560px 2-column Products mega-grid, and Company as a dropdown; the live snapshot now has a 40px/1px/6px-gap desktop burger with a 225px utility dropdown, a 225px Products panel, and a Company panel. Its "D'LIFE no border/shadow" claim is correct, but it missed the hamburger panel's 6px bottom radius.
- Prior report said D'LIFE sticky header is 60px; live at 1280 = **58px**, at 1024 = **52px** (60 only at 1340–1440). It also implied inner pages don't stick; live inner pages (`/company/`, `/contacts/`, `/faq/`) **do** stick at ≥400 once Nitro's delayed `window.onscroll` handler attaches (first seconds after load can miss it).
- Prior report claimed D'LIFE panel "no border/shadow ✓ close" for ours; current ours still adds `shadow-[0_10px_30px_rgba(0,0,0,0.12)]` to every panel (including Call Now) — not parity.
- Prior report's "desktop hamburger has no dropdown (opens left drawer)" described the pre-08:08 file; current live behavior is the utility dropdown (see §1).

---

## 7. Evidence index

- D'LIFE data: `/tmp/audit2/dlife-1440.json`, `dlife-1280.json`, `dlife-1024.json`, `dlife-inner.json`; screenshots `/tmp/audit2/dlife/{1440,1280,1024}-{top,wwd-hover,products-hover,locations-hover,callnow-hover,burger-hover,burger-click,burger-click-left,sticky,sticky-burger-hover}.png`, `404-whiteHeader.png`, `inner-*.png`.
- Ours data: `/tmp/audit2/ours-1440.json`, `ours-1280.json`, `ours-1024.json`, `ours-inner.json`; screenshots `/tmp/audit2/ours/{1440,1280,1024}-{top,hover-*,burger-hover,burger-linkhover,burger-click,burger-click-left,sticky,sticky-burger-hover,callnow-hover}.png`, `1440-after-faq-click.png`, `1440-after-wwd-click.png`, `800-mobile-drawer.png`.
- Live CSS reference: `/tmp/audit2/live-all.css` (downloaded 2026-12-19; header rules identical to `/tmp/dlife-all.css`).
- Snapshot of source audited: `/tmp/audit2/HeaderClient.snapshot-0808.tsx` (md5 `07bd4cca45a37a714f713aa105210c38`); re-verify md5 before acting if another session may still be editing `HeaderClient.tsx`.
