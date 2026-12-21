# 01 · Home & shared chrome parity audit - D'LIFE Interiors vs Gracewood Industry

**Date:** 2026-12-19
**Scope:** D'LIFE Interiors home `/` + site chrome vs Gracewood Industry home `/` + shared chrome.
**Gracewood files in scope (analysis only - no source files modified):**
`src/app/(frontend)/page.tsx`, `src/app/(frontend)/layout.tsx`, `src/app/(frontend)/globals.css`,
`src/components/home/{HeroSlider,AutoRail,StatCircles,CompletionSteps,TestimonialCarousel,HomeVideoBand}.tsx`,
`src/components/layout/{Header,HeaderClient,Footer,FooterAccordion,FixedRail,MobileBottomNav,Logo}.tsx`,
`src/components/ui/{Button,Reveal}.tsx`, `src/lib/home.ts`, `src/lib/format.ts`,
`src/globals/HomePage.ts`, `src/scripts/seed-home-page.ts`.

**Method / evidence**
- Live computed styles at **1440×900** and **390×844** via Playwright (D'LIFE + `http://localhost:3000`), plus element bounding boxes.
- Reference tiles: `/tmp/shots/dlife-home-s-0..7.png`, `/tmp/shots/our-home-s-0..6.png`; mobile full-page captures `/tmp/pages/dlife-home-390.png`, `/tmp/pages/ours-home-390.png` (tiles in `/tmp/shots/*-home-390-t*.png`).
- D'LIFE bundled CSS `/tmp/dlife-all.css`; rendered HTML `/tmp/dlife-home.html` (398 KB, includes the inline theme JS that configures the carousels); full CSS rules quoted below are from those files and match live computed values at 1440/390 unless stated.

**Caveats you must know before reading the numbers**
1. **D'LIFE's hero title, yellow badge and T&C are baked into the banner JPEGs** (the `<picture>` slides contain no caption DOM; the theme's `.caption` CSS exists but is unused). D'LIFE's real `<h1>` is the stats heading "PROFESSIONAL HOME INTERIOR DESIGN COMPANY". Gracewood renders the headline/badge as live CMS text - keep that (better for SEO/editability) and match the visual metrics.
2. **D'LIFE's carousels (Owl Carousel) depend on jQuery**, which Nitro's delayed-JS pipeline did not execute in headless Playwright (`.owl-carousel { display:none }` until `.owl-loaded`). Static HTML + inline config + reference screenshots were used instead. Where the shipped JS config and the 1440 screenshot disagree, both are reported:
   - `blogSlider` JS config = **3 items** at ≥1200; reference 1440 screenshot shows **5 cards across**.
   - `customerSlider` JS config = **5 items** at 1200–1550, 6 at ≥1551; reference 1440 screenshot shows **6 circles across**.
3. **Corrections to brief assumptions (measured facts):** D'LIFE footer bg is **`#ececec`** (not `#f1f1f1`); bottom bar is **`#4c4c4c`** (not `#333`); blogs heading at 1440 is **40px** (not 46px); customer heading at 1440 is **40px**; default section heading (ProfessionalSec / PackageOff / WatVDo / FlxSection) is **28px** at 1440; editorial paragraph is **16px/26px justified**; standard button at 1440 is **45px tall / 13px / radius 8px** (50px/18px only at ≥1681); `.TopMenu` is **right-aligned** (`justify-content:flex-end`), not centered; desktop `fixedRit` shows only **WhatsApp + Send Mail** (Call Back is hidden at ≥992); `fixedBottom` exists only **below 468px**.
4. D'LIFE global `p` styling leaks into components: `p { color:#000; font-size:15px; line-height:22px; margin-bottom:15px; text-align:justify }` → `line-height:26px` ≥576, `margin-bottom:25px` ≥768, `16px` + `mb:30px` ≥1200, `17px` ≥1681. Many components override pieces of this.

---

## 0. Executive summary

### 0.1 Section order at 1440

| # | D'LIFE | Gracewood today | Notes |
|---|---|---|---|
| 1 | `#MainSlider` (703px) | `#MainSlider` (702px) | Same height at 1440 ✓ |
| 2 | `#ProfessionalSec` (296px) | stats section (273px) | sizes/spacing differ |
| 3 | `#PackageOff` | `#offers` | Gracewood has extra intro/CTA/meta/View Package; D'LIFE stacks cards on mobile |
| 4 | `#WatVDo` | `#what-we-do` | Gracewood mosaic is 3-col / D'LIFE 70/30; titles 64/44 vs 80 uniform |
| 5 | `#ProjCompletion` | process section | Gracewood has footnote; icons are all purple; line/arrow geometry differs |
| 6 | `#FlxSection` (2 rows, 1004px) | editorial (1165px) | D'LIFE `#f8f8f8`, edge-to-edge 50/50, no padding between rows |
| 7 | `#customerSec` | testimonials | 3 cards vs 6; 31px vs 40px heading; initials vs photos |
| 8 | `#videoSec` (750px) | HomeVideoBand (430px) | D'LIFE is a 1320×750 contained YouTube embed |
| 9 | `#factorySec` (612px) | factory (615px) | offset image + checklist + 2 full paragraphs vs clamp/Read more |
| 10 | `#blogs` | blogs | 3 cards 28px heading vs 5 cards 40px heading |
| 11 | `footer` (top 947 + bottom 78) | footer (top 610 + bottom 78) | D'LIFE dense showroom list; Gracewood has center legal links |
| - | `.fixedRit` + `.fixedBottom` (<468) | FixedRail + MobileBottomNav (<1024) + 74px spacer | Mobile rail anchor, bottom-nav breakpoint/spacer differ |
| - | Mobile order: editorial row 1 moves **before** `#WatVDo` (`FlxSectionMob`) | editorial stays after process | D'LIFE mobile sequence differs from desktop |

### 0.2 Ten highest-impact gaps (ranked)

1. **Header logo block**: D'LIFE is a solid **purple `#814882` 160×101 block** at x=40 with a white logo; Gracewood is a transparent 160×101 cell with a floating white circle containing the full-colour logo. The top-left of every page reads differently.
2. **Hero typography/controls**: Gracewood h1 = 60px/69.6px weight 600 drop-shadow, badge 50px tall; D'LIFE display = 500 weight, 60px/75px, `text-shadow:0 1px 3px rgba(0,0,0,.5)`, flat yellow badge ≈38px tall; Gracewood adds a pause button and content slide-in; D'LIFE hero height is fixed by banner aspect (702.56 at 1440) so Gracewood's `78vh` drifts on taller windows.
3. **Packages cards & mobile layout**: Gracewood overlay title 27px medium (D'LIFE 35px/900 + 26px sub), adds meta line + "View Package →" + "Compare All Packages" CTA; D'LIFE has red diagonal strike (not `line-through`), shadow only under `.CBox::before`, no image zoom on hover; **D'LIFE stacks package cards full-width below 768 / 2-up 769–992**, Gracewood uses a horizontal auto-rail on mobile.
4. **What We Do mosaic**: D'LIFE = left 70% column (kitchen full-width 922×320, bedroom/living 458×320 each) + right 30% dining 392×646, all titles **80px/900, no tracking, no drop shadow**; Gracewood = equal 3-col grid 700px tall, titles 64/44/44/64 with `tracking-[0.03em]` and drop shadow.
5. **Editorial rows**: D'LIFE `#f8f8f8`, no section padding, two touching 502px rows, 50/50 (image 660×502), row 1 text-left/image-right with **no button**, row 2 image-left/text-right with clamped 130px scrollable paragraph + button; Gracewood white bg, 48px padding + 64px gap, 594/670 split, caption overlay "OWN FACTORY. OWN TEAM.", quota of buttons on both rows.
6. **Testimonials**: D'LIFE 40px heading, 6 purple-photo circles 174px, 20px regular purple name, 15px `#4c4c4c` message, no quotation marks, owl dots; Gracewood 31px heading, 3 pink-initial circles (no photos seeded), 16px medium name, 13.5px quoted clamp, still 2-up on tablet and 5-up on desktop.
7. **Mobile bottom nav & rail**: Gracewood's fixed bottom nav shows up to 1023px (D'LIFE only `<468px`), leaves a 74px white spacer below the dark footer bar on phones; mobile rail is vertically centred (D'LIFE anchored at `bottom:190px` / `265px` under 468); D'LIFE has no hamburger `<468` but has a purple strip + 60px hamburger for 469–991 (Gracewood has neither).
8. **Mobile sticky header**: Gracewood hides the whole header with `-translate-y-full` once scrolled; D'LIFE keeps a fixed compact header (purple bar on mobile, white on desktop).
9. **Blogs**: D'LIFE at 1440 shows 5 cards, heading 40px, date 16px `#814882`, title 20px regular with 24/18px margins, 255px image; Gracewood shows 3 cards, heading 28px, date 12.5px grey + read-time, title 19px, 16/10 image.
10. **Global container & heading system**: D'LIFE `.container` is fluid with `20px` (mobile) / `60px` (≥768) / `100px` (≥1441) gutters; Gracewood `.container-page` max-width 1380 + 15–30px gutters (coincides only at 1440). D'LIFE section headings live outside `.container` so the hairline runs full viewport width, with 40px text padding; Gracewood's hairline is inset 60px and padded 28px. D'LIFE heading font sizes vary per section (28 / 33 / 40) vs Gracewood `dl-heading-left` always clamp(1.35rem,2.2vw,1.75rem)=28px.

---

## 1. D'LIFE global design system (from `/tmp/dlife-all.css` + computed)

### 1.1 Tokens

| Token | Value | Usage |
|---|---|---|
| Purple | `#814882` | logo block, buttons, active states, links, underline, mobile drawer & bars |
| Purple hover sweep | `#996c9a` | `.hoveranim::before` left→right 0.6s ease |
| Light purple tint | `rgba(154,109,155,.8)` | scrolled `.fixedRit.show::before` |
| Yellow | `#fcc524` | hero offer badge, footer link hover |
| Light gray | `#f8f8f8` | FlxSection bg, factorySec bg, whiteHeader bg |
| Footer gray | `#ececec` | `footer` bg |
| Charcoal | `#4c4c4c` | bottom footer bg, body copy, footer text |
| Spinner gray | `#707070` | inactive `.Step .Round` border (1px) |
| Circle border | `#e2e2e2` | `.ProList .Round` 1px border |
| Hairline | `rgba(112,112,112,.2)` | `.MainHead.center::before` 1px rule |
| Rule gray | `#e6e6e6`, `#e3e3e3` | blog meta top border, dropdown separators |
| Strike red | `#d80f0f` | `.APrice::after` 2px line, rotate(10deg) |
| Dots gray | `#dbdbdb` | owl dots inactive |
| Outline btn border | `#bbb` (2px) | `.blogBtn` |
| Dark text | `#000` / `#1c1c1c` | headings / blog titles |
| Radii | buttons `8px` (≥468; `5px` below), circles `50%`, drawer tabs `8px` | |
| Shadows | `.CBox::before { box-shadow:0 3px 25px rgba(0,0,0,.1) }`, `.Round { box-shadow:0 3px 20px rgba(0,0,0,.1) }`, sticky header `0 0 25px rgba(0,0,0,.1)` | |

### 1.2 Typography
- `html, body { font-family:"Roboto",sans-serif; font-weight:400; line-height:normal }`. **Source Sans Pro only** for the `₹` sign in `.APrice .Sign`.
- Global `a { text-decoration:none; transition:all .3s }`; global `ul { margin:0; padding:0; list-style:none }`.
- Global `p` (above): 15px/22px justified `#000`; 26px line-height ≥576; mb 25 ≥768; 16px + mb 30 ≥1200; 17px ≥1681.
- Global `h1..h6`: weight 500, `color:inherit`, line-height 1.2; only used on inner pages.
- Gracewood: body `16px/1.6`, `p { text-wrap: pretty }`, headings `font-weight:500`, `text-wrap: balance`; uses next/font Roboto 300/400/500/700/900 (good), but paragraph defaults differ in every home section (mostly `15px/26.7` left-aligned vs D'LIFE 16/26 justified).

### 1.3 Container & header container
```css
.container { width:100%; max-width:100%; padding-right:20px; padding-left:20px; margin-inline:auto }
@media (min-width:768px){ .container { padding-right:60px; padding-left:60px } }
@media (min-width:1441px){ .container { padding-right:100px; padding-left:100px } }
```
| Width | D'LIFE content box | Gracewood `.container-page` today |
|---|---|---|
| 390 | x 20…370 (350) | x 15…375 (360) |
| 768 | x 60…708 (648) | max-w 1380, gutter 24.6 → x 24.6…743 (718) |
| 1024 | x 60…964 (904) | gutter 30 → 964 |
| 1440 | x 60…1380 (1320) | max-w 1380 + 30 gutter → x 60…1380 (1320) ✓ |
| 1600 | x 100…1500 (1400) | x 140…1460 (1320) |

Header container (`#Header #HeaderMain .container`): `max-width:100%; padding-left:22px` base; 32px ≥576; 42px ≥768; **40px ≥992**; 70px ≥1441; right padding 0 until ≥992 (then 40/70).
Gracewood header: `pl-[22px] lg:px-10` (40px at ≥1024, never 70 at ≥1441) - at 1440 exact ✓.

### 1.4 Buttons & hover sweep
```css
button[type=submit], .btn, .MainBtn {
  cursor:pointer; overflow:hidden; color:#fff; transition:all .3s; display:flex;
  align-items:center; justify-content:center; border:1px solid #814882; background:#814882;
  font-size:12px; width:fit-content; margin:auto; padding:9px 15px; height:38px; font-weight:500; border-radius:5px;
}
@media (min-width:468px){ .btn,.MainBtn { padding:9px 10px; border-radius:8px; font-size:13px; height:45px } }
@media (min-width:992px){ .btn,.MainBtn { padding:9px 20px } }
@media (min-width:1681px){ .btn,.MainBtn { font-size:18px; height:50px } }
.hoveranim { display:flex; align-items:center; justify-content:center; position:relative; overflow:hidden }
.hoveranim::before { content:""; position:absolute; inset:0 auto 0 0; width:100%; background:#996c9a;
  transform:scaleX(0); transform-origin:right; transition:transform .6s ease }
.hoveranim:hover::before { transform:scaleX(1); transform-origin:left }
.hoveranim span { position:relative; z-index:1 }
```
At 1440 every primary button = **height 45px, font 13px/500, padding 9px 20px, radius 8px, no shadow**, centred by `margin:auto` unless overridden (`#FlxSection`/`#factorySec` `margin-left:0`). Mobile (`<468`) = 38px tall, 12px, radius 5px. `ComnBtn { margin-top:25px }` → 35px ≥468 → **55px ≥992** (`#WatVDo .ComnBtn` 15 / 35; `#factorySec` and `#FlxSection` override 55px). `.readBtn { font-size:15px; color:#814882; transition:.4s all }` (click toggles `.mOres` on parent + text "Read less"/"Read more.."; hidden ≥576 except `#factorySec` where `display:block`).
Gracewood `ButtonLink` primary: `min-h-11 (44px) px-5 py-2 text-[14px] rounded-control (8px) font-medium shadow-[0_2px_10px_rgba(129,72,130,0.25)] active:scale-[.98]`, `btn-sweep` #996c9a ✓ sweep but wrong font size (14 vs 13), shadow that D'LIFE lacks, and home CTAs hard-code `h-[42px] text-[13px]` (2–3px short, shadow still present).

### 1.5 Section heading system (`.MainHead`)
```css
.MainHead { width:100%; position:relative; margin-bottom:25px }        /* 35px >=768 */
.MainHead.center { text-align:center }
.MainHead.center::before { content:""; position:absolute; left:0; right:0; margin:auto; top:50%;
  transform:translateY(-50%); height:1px; width:100%; background:rgba(112,112,112,.2); z-index:0 }
.MainHead .Head { font-weight:400; color:#000; font-size:26px; text-transform:uppercase;
  width:fit-content; padding:0 20px; background:#fff; position:relative; z-index:1; margin:auto; line-height:28px }
/* 468: 28px / lh normal; 576: 30px / padding 30px; 1200: 28px / padding 40px; 1700: 32px / padding 40px */
.MainHead .Head span { color:#814882; display:block; font-weight:600 }
@media (min-width:576px){ .MainHead .Head span { font-weight:400; display:inline-block } }
```
`.MainHead` is placed **outside `.container`** in ProfessionalSec / PackageOff / WatVDo / ProjCompletion / customerSec, so the rule is full-viewport width. In FlxSection / factorySec / blogs the heading is inside the container and left-aligned with `padding:0; background:none; margin:0`.

| Section | Heading @1440 | Weight / colour | Margin-bottom @1440 | Rule |
|---|---|---|---|---|
| ProfessionalSec | 28px | 400 / #000 (span forced `#000`, 28px, inline-block, 400) | 35px (no rule) | none |
| PackageOff | 28px | 400 / #000 | **45px** (20px base) | full-bleed hairline |
| WatVDo | 28px | 400 / #000 | **70px** (≥768) | full-bleed hairline |
| ProjCompletion | **40px** (≥1200; 22px ≤468) | 400 / #000; `span` #814882, 400, 40px | 35px | full-bleed hairline |
| customerSec | **40px** (≥1200; 36 ≥992, 32 ≥768, 28 ≥575, 25 ≥468, 22 base) | 400 / #000; `span` #814882, 400, 40px; padding 0 | 35px | hairline (center) |
| FlxSection (editorial) | 28px | 400 / #000; no padding/bg, left aligned, width = column | 35px | none; mobile variant `.MainHead.Mob .Head { font-size:12px }` + span 22px `#4c4c4c` |
| factorySec | **33px** (≥1200; 29 ≥992, 27 ≥575, 24 base; 37 ≥1681) | 400 / #000; left; centered ≤576 | 30px (≥1200; 22 ≥992, 15 ≥575, 10 base) | none |
| blogs `.headingSec .Head` | **40px** (≥1200; 36 ≥992, 32 ≥575, 28 ≥468, 24 base) | 400 / #000; left; flex row with button | 30px (headingSec mb: 16 / 22 ≥575 / 30 ≥992) | none |

Gracewood heading system today (`.dl-heading`):
- `.dl-heading::before` `#e2e2e2`, `::before` inside `.container-page` → hairline **x 60…1380** at 1440 (D'LIFE 0…1440); span padding `0 1.75rem` (28px) vs D'LIFE 40px; font-size clamp(1.3rem,2.2vw,1.75rem) = 28px at 1440 for PackageOff/WatVDo ✓; margin-bottom 1.75rem = 28px (D'LIFE 45 / 70 / 35).
- `.dl-heading-lg > span` = clamp(1.35rem,3vw,2.5rem) → **40px at 1440** ✓ for ProjCompletion; `.dl-heading-left` = clamp(1.35rem,2.2vw,1.75rem) → **28px always** → wrong for factory (33px) and blogs (40px), right for editorial (28px).
- Weight: D'LIFE headings 400; Gracewood `.dl-heading > span` 400 ✓ but `.dl-heading .accent` 500 (D'LIFE 400) and h2 base rule is 500 (overridden where classes apply).
- Ours puts headings inside `container-page` and uses h2 class `dl-heading`, with `text-wrap: balance` (can change D'LIFE's natural wrapping like the editorial 2-line break).

### 1.6 D'LIFE carousel / JS inventory (inline theme script)
```js
// Owl Carousel
$(".PackageOffSlide").owlCarousel({loop:false,lazyLoad:true,rewind:false,autoplay:true,smartSpeed:500,
  autoplayTimeout:3500,autoplayHoverPause:true,responsiveClass:true,nav:false,dots:false,items:1.2,margin:5,
  responsive:{576:{items:2,margin:10},768:{items:2,margin:25},992:{items:3,margin:12},
              1200:{items:3,margin:12},1551:{items:3,margin:15}}});
function owlInitialize(){ if($(window).width()>992){ $(".PackageOffSlide").owlCarousel() }
  else { $(".PackageOffSlide").owlCarousel("destroy"); $(".PackageOffSlide").css({display:"block"}) } }
// CSS at <=992: .PackageOffSlide{display:flex!important;flex-wrap:wrap!important}
//   >*{padding:10px;width:50%}  and at <=768 >*{width:100%;padding:10px 0}

$(".blogSlider").owlCarousel({loop:true,autoplay:true,smartSpeed:500,autoplayTimeout:3500,autoplayHoverPause:true,
  nav:false,dots:false,items:1,margin:10,
  responsive:{576:{items:2,margin:15},768:{items:2,margin:20},992:{items:3,margin:25},
              1200:{items:3,margin:35},1551:{items:3,margin:50}}});

$(".customerSlider").owlCarousel({loop:true,autoplay:true,smartSpeed:500,autoplayTimeout:3500,autoplayHoverPause:true,
  nav:false,dots:true,items:2,margin:10,
  responsive:{575:{items:3,margin:15},992:{items:4},1200:{items:5,margin:20},1551:{items:6,margin:20}}});

// ScrollMagic enter #ProjCompletion (triggerHook .6) → init CompletionSteps owl:
// {loop:false,rewind:true,autoplay:true,smartSpeed:1000,autoplayTimeout:6000,autoplayHoverPause:false,
//  nav:false,dots:false,mouseDrag:false,touchDrag:false,items:3,
//  responsive:{400:{items:3},768:{items:3},992:{items:4},1200:{items:5},1551:{items:5}}}
// plus setInterval(3s): t = (active index === last) ? 0 : t+1; $(Step).eq(t).addClass("active") (cumulative)

// ProList: setInterval 3s rotates .active across li:not(.MobHide).panel
// readBtn click: $(this).parent().toggleClass("mOres"); label Read less / Read more..
// video: window load → inject YouTube iframe (#myIframe 1920x929, lazy, autoplay=1&controls=1&modestbranding=1&rel=0)
//   into #videoBx after 1s; .videoBx click adds .vdoSec to #videoSec
```
Bootstrap carousel `#carouselExampleFade` = `slide carousel-fade` with `data-bs-ride="carousel" data-bs-interval="2500"`, 4 slides, indicator buttons. AOS attributes: `data-aos="fade-up"` on package items, mosaic tiles, editorial columns, customer items, factory images, blog cards; `data-aos="fade-right"`/`fade-left` on blogs heading / View All Blog and customer heading.

---

## 2. D'LIFE shared chrome

### 2.1 Header DOM (desktop + mobile are the same markup)
```html
<header id="Header">                                   <!-- absolute top:0, z-index:4 -->
  <section id="HeaderMain">                            <!-- box-shadow: inset 0 3px 20px rgba(0,0,0,.06) -->
    <div class="container">                            <!-- max-width:100%; padding-left:22/32/42/40/70px; right 0 (<992) / 40 / 70 -->
      <div class="FRow">                               <!-- flex, wrap, justify-between, position:relative, z-index:1 -->
        <div class="LogoSec"><a href="/" aria-label="logo"><svg/></a></div>
        <div class="MenuSecWrp">                       <!-- desktop: width calc(100% - 160px); <=992: flex, centered, bg #814882 -->
          <div class="TopMenu"><p><span>CITY</span> - …</p>
            <div class="CallNow dropdown">
              <button class="dropdown-toggle"><div class="Icon"><svg/></div><div class="Txt">CALL NOW</div></button>
              <ul class="dropdown-menu"><li><span>CITY</span><a class="dropdown-item" href="tel:…">+91 …</a></li>…</ul>
            </div>
          </div>
          <div class="modal fade" id="HeaderMenu">     <!-- the menu; on ≥992 CSS renders it inline as the nav bar -->
            <div class="modal-dialog"><div class="modal-content">
              <div class="ModalHeader"><div class="MenuIcon"><button data-bs-target="#HeaderPOP">…3 spans…</button></div></div>
              <div class="modal-body"><div class="accordion" id="MenuAccord">
                <div class="accordion-item"><div class="accordion-header"><a class="accordion-button" href="/">Home</a></div></div>
                <div class="accordion-item"><div class="accordion-header"><a class="accordion-button" href="/company/">Company</a></div></div>
                <div class="accordion-item"><div class="accordion-header hasAccord">
                  <button class="accordion-button" data-bs-toggle="collapse">What We Do</button></div>
                  <div id="Cat3" class="accordion-collapse collapse"><div class="accordion-body"><ul><li><a>Customized Interiors</a></li>…</ul></div></div>
                </div>
                <!-- Products (6 rooms), Offers, Gallery, [.mobileonly Testimonials], Locations (.locMenu, 3 state groups),
                     Blogs, Contact, then: -->
                <div class="accordion-item deskCatDropdown"><div class="accordion-header">
                  <button class="accordion-button HoverMenuBtn"><div class="IconWrp"><span/><span/><span/></div></button></div>
                  <div id="Cat0" class="accordion-collapse collapse"><div class="accordion-body"><ul>
                    <li><a>Platinum Membership</a></li>…</ul></div></div>
                </div>
              </div></div>
            </div></div>
          </div>
          <div class="MenuIcon"><button data-bs-target="#HeaderMenu"><span/><span/><span/></button></div>   <!-- mobile hamburger -->
        </div>
      </div>
    </div>
  </section>
</header>
```

### 2.2 Logo block `.LogoSec`
| Breakpoint | D'LIFE | Gracewood (HeaderClient.tsx:177–195) |
|---|---|---|
| base (<576) | `152×84`, bg `#fff`, svg width 120 fill `#814882` | `w-[152px] h-[68px] min-[380px]:h-[84px]` white card, logo `size-[62px] min-[380px]:size-[70px]` ✓ concept |
| 576–991 | `175×95`, svg 135 purple | same 152×84 (no 576 step) |
| ≥992 | `width:130px; height:auto; bg:#814882`; svg fill `#fff` width 110 | `lg:w-[160px] lg:bg-transparent`, floating white circular badge `size-[78px] p-[9px] rounded-full bg-white shadow ring-1` with full-colour logo |
| ≥1200 | **`width:160px`**, `height:auto` → **101px** (TopMenu 41 + nav 60), bg **`#814882`**, svg width **130px** (x 55…185, y 25…77) | 160×101 transparent cell + 78px white circle |
| ≥1441 | width **200px**, svg 155px | stays 160px (no 1441 step) |
| scrolled (`.sticky`) | bg `#814882` retained; block shrinks to 60px tall (TopMenu hidden); mobile `170×80` (≤768 `160×75`, ≤468 `140×70` + `display:none`), svg 125/115/105, block bg white | `h-[60px] lg:h-[60px]`, logo `size-[54px]` white circle; mobile header hidden entirely |

**Gap:** On desktop D'LIFE's logo area is an unmistakable solid purple rectangle flush to the top/bottom of the 101px header, with a white wordmark. Gracewood renders a gold/purple GW mark on a white circle floating on a transparent (over hero) or white (on scroll) header. To reach parity Gracewood needs a **white monochrome version of the GW mark/wordmark** inside `bg-[#814882]` (160×101 at 1200–1440, 200×101 at ≥1441; 160×60 sticky) and the mobile white/violet counterpart in the 152×84 white block (already close on mobile top state).

### 2.3 Utility top strip `.TopMenu`
Measured @1440: `height:41px`, `padding:7px 0`, `border-bottom:1px solid hsla(0,0%,100%,.2)`, `display:flex; justify-content:flex-end; align-items:center`, `margin-left:0`; sits inside `MenuSecWrp` x=200…1400.
- Ticker `<p>`: **right aligned**, x=302…1272; `font-size:14px` (15px ≥1551); `color:#fff`; `font-weight:400`; `line-height:26px`; content = city names wrapped in `<span>` separated by `" - "` (BENGALURU - KERALA - CHENNAI - … - NOIDA). No icons, no separators, no map pin/clock/mail.
- `.CallNow`: `margin-left:25px`; button `display:flex; align-items:center; color:#fff; background:none; border:0`; `.Icon` **25×25px circle bg `#814882`, margin-right 10px, svg width 11px**; `.Txt` 14px (15px ≥1551) "CALL NOW"; **no chevron**. Hover opens `.dropdown-menu` positioned right (`inset:0 0 auto auto; transform:translate(0,25px)`), `padding:12px 15px`, rows `display:flex; font-size:10px` (city span `min-width:80px; padding-right:5px`), gap 5px between rows. Bootstrap `.dropdown-menu` default white panel, no custom radius.
- Hidden ≤992 and whenever `#Header.sticky` (`.sticky .TopMenu { display:none }`).

Gracewood (HeaderClient.tsx:198–278): 41px, border white/20, 12.5px/13.5px - height/border match; but it's a two-cluster bar: **left** locality (MapPin + "CHETTIKULAM, NAGERCOIL"), hours (Clock, `hidden xl`), email (Mail, only ≥1500px), separated by vertical rules; **right** service-area text, `Call Now` (25px purple circle ✓ + ChevronDown that rotates, panel w-260 with 13px rows), and an extra **Search** icon link. Font sizes 12.5/13.5 vs D'LIFE 14/15. The strip is therefore visually busier and split across the full width instead of a single right-aligned ticker + Call Now. (Search also exists inside Gracewood's drawer, so the header icon is redundant.)

### 2.4 Desktop navigation, dropdowns and desktop hamburger
Measured @1440 (browser 1440 falls in D'LIFE's `1340–1440` band!):
- `.modal-body { padding:0 20px }` inside `MenuSecWrp` (starts x=200) → nav starts **x=220**; `#MenuAccord { display:flex }`; each `.accordion-item { position:relative; display:flex; align-items:center }`.
- Item button: **font-size 17px** (13px 992–1199, 15px 1200–1339, **17px 1340–1440**, 16px 1441–1550 override, 18px 1441+, 19px ≥1681, 20px ≥1760); `padding:20px 12px`; `height:60px`; `font-weight:400`; `text-transform:uppercase`; `color:#fff` (non-sticky over hero) / `#000` (`.sticky`, `whiteHeader` uses `#4c4c4c`); `::after` chevron = 12×12 white SVG (black sticky), `margin-left:6px` (10px ≥1200), `transform:rotate(180deg)` when open/hover; **only on `hasAccord` items** (What We Do, Products, Locations - Company is a plain link, no chevron).
- Measured item boxes @1440: HOME 72 (x220), COMPANY 104 (x292), WHAT WE DO 149 (x397), PRODUCTS 132 (x546), OFFERS 85 (x678), GALLERY 95 (x763), LOCATIONS 136 (x858), BLOGS 77 (x994), CONTACT 110 (x1070), hamburger item 50 (x1180…1230).
- Hover: `::before` underline `position:absolute; bottom:0; left:10%; width:80%; height:2px; background:#814882; opacity:0; transition:.4s all` → opacity 1 on `:hover`, `[aria-expanded=true]`, `.active`; text stays white; chevron rotates.
- Dropdown (`.accordion-collapse`): desktop `position:absolute; left:0; top:100%; min-width:225px; background:#fff; opacity:0; pointer-events:none; transform:translateY(13px); transition:.3s; display:block; z-index via bootstrap modal stacking`. `.accordion-item:hover .accordion-collapse` (and `.show`) → `opacity:1; pointer-events:all; transform:translateY(0)`.
  - Links: `display:block; padding:15px 20px; font-size:14px; font-weight:500; color:#000; text-transform:uppercase; border-bottom:1px solid #e3e3e3` (last: none); hover `background:#814882; color:#fff`.
  - Locations `.locMenu`: `min-width:600px; padding:20px; left:auto; right:0`; `.locListing` flex wrap; groups `width:25%` (4 columns); `.item .head` 16px/700 `#555` uppercase mb 6px; city links 13px/400 `#000` `padding:6px 0`, hover `#814882` (no purple bg).
  - Desktop hamburger `.deskCatDropdown`: item **50px** wide, 60px tall; button `.HoverMenuBtn` **width 40px**, 3 spans **height 1px, width 100%, margin-top 6px, background #fff** (black sticky); its dropdown panel (`#Cat0`, 225px) opens right-aligned and contains utility links (Platinum Membership, Silver Envoy, FAQ's, Careers, CSR, Annual Returns).
- Gracewood nav (HeaderClient.tsx:280–426): `h-[60px] pl-2 xl:pl-3` inside x=200 container, font `12.5px` lg / `15px` xl (≥1280) / **`17px` 3xl (≥1440)** with `tracking-[0.015em]`; triggers `px-1.5 xl:px-2.5 3xl:px-3` ≈ 10–12px padding; all 4 dropdown labels (Company, What We Do, Products, Locations) render a `ChevronDown size-3.5` (14px) rotating 180 on group hover; extra hover `transition-colors` only (no underline only? underline exists `.dl-nav-underline` 80% 2px #814882, opacity 0→1 0.4s ✓ and `data-active` persists - good). Dropdown panel `invisible opacity-0 translate-y-[13px] border #e6e6e6 shadow 0 10px 30px rgba(0,0,0,.14) transition 300ms` ✓ close. Company panel 225px with **12 links** (D'LIFE Company is a direct link - no panel). What We Do 225px with 4 links ✓ close. **Products panel is a 560px 2-col mega-grid with taglines and footer links** (D'LIFE 225px single-column list of 6 rooms, uppercase 14/500, 15×20 padding, purple hover bg). Locations panel 600px, `grid-cols-2 gap-x-8 gap-y-4`, state head 16px bold `#555` (✓), links "Interiors in {city}" 13px `p-6px`, hover `text-[#814882]` ✓. Gracewood hamburger: button `w-[60px]`, icon 22px wide, spans **2px high, gap 4px, middle 50% → 100% on hover**; x=1192…1252; no dropdown under it (opens the left drawer).

**Gap summary (desktop nav):** remove the chevron on Company (or make Company a direct link panel-free) if strict parity; reduce Products to a 225px list style (or restyle links to 14/500 uppercase 15px 20px with purple hover fill); hamburger item 50px / button 40px / **1px lines, 6px gaps**; under 1340px step font-size to 17px at 1340+ (Gracewood only reaches 17px at 1440); support 1441+ 18px; panel border/shadow is an acceptable Gracewood enhancement but D'LIFE's panel has no border/shadow (white on white with elevation implicit).

### 2.5 Sticky header (`#Header.sticky`)
```css
#Header.sticky { position:fixed; width:100%; top:0; z-index:5; animation:fadeInDown .5s both;
  box-shadow:0 0 25px rgba(0,0,0,.1); background:#814882; }
@media (min-width:992px){ #Header.sticky { background:#fff } }
#Header.sticky::before { display:none }                 /* removes the 234px gradient */
#Header.sticky #TopHeader, #Header.sticky .TopMenu { display:none }
/* desktop nav text #000, chevron black, HoverMenuBtn spans black; LogoSec stays purple */
/* mobile <=992: LogoSec white 170x80 (<=768 160x75; <=468 140x70 display:none), svg 125/115/105 */
```
- Desktop sticky height = 60px (nav row); logo block is still `#814882` 160×60 (purple column persists on white bar). Top gradient hidden.
- Mobile sticky: **purple `#814882` bar**, white logo block shrinks (see table), hamburger stays for 469–991; it is fixed and animates in `fadeInDown .5s`.
- Gracewood (HeaderClient.tsx:90–96, 158–174): switches at `scrollY >= 400` (comment asserts D'LIFE threshold 400) → `fixed`, `bg-white`, `shadow 0 0 25px rgba(0,0,0,.1)`, `header-sticky-in` fadeInDown .5s ✓ desktop; height 60px ✓; but `max-lg:-translate-y-full` **slides the header off-screen on mobile** instead of showing a compact sticky bar. The logo block on scroll is `lg:bg-transparent` with a 54px white circle (purple header column disappears). `--header-h` remains 101 so there is no content jump ✓.

### 2.6 Mobile header + hamburger drawer
**D'LIFE mobile top state:** at 390 the header is 84px tall: `.LogoSec` `152×84` white at x=22…174 with purple wordmark (120px wide); `.MenuSecWrp` has `background:#814882; display:flex; justify-content:center` at ≤992 but collapses to **width 0** because its only flow child is the hidden modal, and `.MenuIcon` is `display:none` at `≤468px` (and `display:flex` with `width:60px; height:100%` for **469–991**, placing the 60px hamburger at the right of a purple strip filling the remaining header width). `.MenuIcon button` = 22px wide, 3 spans 2px white, middle 50%→100% on hover; `.open` state morphs to X. So at 390 there is no hamburger in the top bar - **Menu lives in the fixed bottom bar** (`fixedBottom`, shown only <468). At 469–991 there is a purple strip + hamburger (no bottom bar).

**D'LIFE drawer `#HeaderMenu`:** Bootstrap modal sliding from left; `.modal-dialog { transform:translateX(-100%); margin:0; height:100%; background:#814882; width:100%; max-width:calc(100vw - 60px); transition:transform .3s }` → 330px wide at 390, full height, no backdrop colour override (Bootstrap dark backdrop).
- `.ModalHeader`: absolute `right:0; top:0; width:50px; height:50px`; 3-bar 22px white icon rotated into an X (`span1 rotate(45deg)`, `span2 rotate(-45deg) translate(2px,-2px)`, `span3 display:none`). **No logo header, no search field, no promo card, no call/WhatsApp footer.**
- `.modal-body { display:flex; align-items:center; max-height:100vh; padding:0 0 30px; overflow-y:auto }`; scrollbar track `#814882`, thumb `#000`.
- Items: `.accordion-item` full-width column; direct links `.accordion-button { color:#fff; font-weight:400; text-transform:uppercase; font-size:20px; padding:12px 40px; justify-content:start }`; accordion buttons show `::after` white 12px chevron, rotated 180 when `aria-expanded=true`; submenu `.accordion-body` links `padding:5px 50px; font-size:14px; text-transform:uppercase; color:#fff; display:block`; location group `.item .head { font-size:16px; font-weight:600; text-transform:uppercase; padding:5px 50px; color:#fff }` + items `margin-bottom:10px`.
- `.mobileonly` Testimonials item only visible in the drawer; desktop shows the same accordion inline.

**Gracewood mobile/drawer (HeaderClient.tsx:428–534, 539–596):**
- Top state at 390: logo card `x=22…174, 152×84`, white, GW logo 70px - matches D'LIFE's geometry; **no hamburger at any width <1024** (the `nav` is `hidden lg:flex`; only bottom-nav "Menu" dispatches `gw:open-menu`).
- Drawer: fixed overlay `bg-black/55`, panel `w-[min(88vw,390px)]` (343px at 390 vs D'LIFE 330), `bg-[#814882]`, `dl-drawer-panel` translate transition 0.32s cubic-bezier; header 84px with 52px logo + "GRACEWOOD INDUSTRY" text + round 40px X button; search link row; direct items `text-[18px] py-3.5 uppercase` with "→" arrow; groups are native `<details>` with ChevronDown 16px rotating, "View all {title} →" in yellow `#fcc524` 14px + sub-links 15px; bottom promo card (`border-white/20 bg-white/10 p-5`, yellow eyebrow "Free Estimate", 19px heading, 13px copy, yellow ButtonLink) and 2-col footer with "Call now" outline + WhatsApp green buttons. So Gracewood's drawer is richer (lead-gen CTA + contact buttons) but structurally differs in width, item typography/padding, close control, and the presence of header/search/CTA blocks. Keep the CTA if desired for conversions; align geometry/type (panel `w-[calc(100vw-60px)]`, items 20px/400 `px-10 py-3`, sub-links 14px uppercase `pl-[50px] py-[5px]`).

### 2.7 Fixed right rail (`.fixedRit`)
DOM:
```html
<div class="fixedRit">
  <ul>
    <li><a class="Call" href="#" data-bs-toggle="modal" data-bs-target="#cntactModal"><div class="icon"><svg/></div><span>Call Back</span></a></li>
    <li><a href="https://api.whatsapp.com/send?phone=…"><div class="icon"><svg/></div><span>Whatsapp</span></a></li>
    <li><a href="mailto:…"><div class="icon"><svg/></div><span>Send Mail</span></a></li>
  </ul>
  <a href="#" class="estimateBtn" data-bs-toggle="modal" data-bs-target="#freeestimate"><span>Free Estimate</span></a>
</div>
```
Base: `.fixedRit { position:fixed; right:0; top:72%; transform:translateY(-50%); border-radius:8px; transition:.2s all; z-index:99 }`; `.fixedRit::before { content:""; position:absolute; inset:0; background:rgba(255,255,255,.15); backdrop-filter:blur(30px); z-index:-1; border-radius:8px; transition:.5s all }`; `.fixedRit.show::before { background:rgba(154,109,155,.8) }` (scrolled/tinted state); `.fixedRit.show .estimateBtn::before { background:rgba(154,109,155,.459) }` (button has hoveranim sweep overlay).

Measured desktop @1440:
- `.fixedRit` `x=1383, y=418, w=57, h=154`, `top:55%`, translateY(-50%).
- `ul { padding:10px 6px }` (16px 10px ≥1441; 16px 10px 576–1199; 16px 4.5px <468); **li 1 (Call Back) `display:none` ≥992**; only WhatsApp + Send Mail; li margin-bottom 12px (<576) / 20px (≥576; desktop measured 12px between icon and label blocks: item height 57px each → 36px icon + 10px margin + 11px label, second item starts 77px later).
- `.icon { width:36px; height:36px; border-radius:50%; margin:auto; margin-bottom:10px; display:flex; center }` (40px ≥1441, 34 ≥468, 30 base). `li:nth-child(2) .icon { background-color:transparent }` - WhatsApp item is the standalone green logo glyph (36px, no purple/white circle); `li:nth-child(3) .icon { background:#fff }` with purple mail glyph.
- labels `span { display:block; margin:auto; color:#fff; font-size:10px }` (11px ≥1441; hidden ≤992).
- `.estimateBtn` desktop: absolute below the card, `right:0; bottom:-64px` (−68 ≥1441), `min-width:165px`, `padding:14px 20px` @1200–1440 (`padding:14px 18px; font-size:16px; bottom:-68px` 1441 trace, measured **165×46, 15px/700, radius 8px, bg #814882, white**, x=1275…1440, y=590…636, i.e. 18px gap under the glass card). Hover `background:#814882; color:#fff` sweep.
- 1440 screenshot confirms: two stacked white-glass items (WhatsApp / Send Mail) inside a translucent blurred 57px card, plus purple Free Estimate bar.

Measured mobile @390:
- `.fixedRit { top:inherit; bottom:190px; }` (≤992), `bottom:265px` (≤467); measured box `x=351, y=423 (fixed), w=39, h=104`, translateY(-50%) stays; `::before { top:152px }` at ≤468 (164px ≤576, 184px ≤992) so the glass only covers the call/WhatsApp pill.
- `ul { padding:16px 4.5px; top:152px; position:relative; border-radius:8px }`; items: Call Back (white 30px circle + purple phone icon → `tel:`), WhatsApp (transparent 30px wrapper, green logo), **Send Mail hidden ≤575**; labels `display:none ≤992`; 34px icons ≥468.
- `.estimateBtn` mobile: `writing-mode:vertical-lr; transform:rotate(180deg); position:absolute; top:-165px; left:0; padding:18px 12px; font-size:13px; font-weight:600; letter-spacing:1px; background:#814882; color:#fff; border-radius:8px`; measured 39×129 above the 39×104 glass pill (y 439…568 vs glass 575…679), fixed 265px from bottom at 390.

Gracewood (FixedRail.tsx + globals.css:299–313):
- Desktop: container `fixed right-0 top-[55%] -translate-y-1/2 z-40 flex flex-col items-end gap-3` (x1275…1440, y352…638); glass card `dl-rail-glass` = `rgba(255,255,255,.28)`, blur 30px ✓, **plus `border:1px solid rgba(255,255,255,.35); border-right:0` and `shadow 0 4px 20px rgba(0,0,0,.16)`** (D'LIFE has no border/shadow); measured **73×228, padding 14px 8px, gap 12px** vs D'LIFE **57×154, padding 10px 6px, gap 12px**; **3 items** including Call Back (D'LIFE hides it ≥992); icon circles 42px (D'LIFE 36px); WhatsApp is a green `#25d366` circle with white glyph (D'LIFE transparent wrapper with green glyph); labels 10px toggle `#212529` → white via `is-scrolled` (`rgba(154,109,155,.82)` ✓ close to D'LIFE `.show` .8); tint triggers at `scrollY > 10`. Estimate button `165×46`, 15px bold, radius left only `rounded-l-[8px]` (D'LIFE all corners 8px, same visual since flush right), hover `hover:-translate-y-0.5 hover:bg-[#996c9a]` (D'LIFE no lift; hoveranim sweep). Ours sits at y352…580 because of 3 items + 17px gap.
- Mobile: `fixed right-0 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-2` (vertical centre, not bottom-anchored); vertical purple tab `px-2.5 py-6 rounded-l-[8px] text-[13px] font-semibold tracking-[.02em]`; glass pill `px-1.5 py-2 gap-2`, two 38px circles (white phone, green WhatsApp), plus shadow. D'LIFE anchors at bottom 265px (≤467), tab 39×129 with 18×12 padding / 13px 600 letter-spacing 1px, glass pill 39×104, icons 30px, `::before` only under the pill (top 152px). Ours glass wraps both circles in one rounded rect and sits mid-screen.

### 2.8 Mobile bottom bar (`.fixedBottom`)
```html
<div class="fixedBottom">
  <a class="logoBx"><svg/></a>
  <ul>
    <li><a href="/company/"><svg/><span>Company</span></a></li>
    <li><a href="/offers/"><svg/><span>Offers</span></a></li>
    <li class="logo?"><!-- centre spacer --></li>
    <li><a href="/gallery/"><svg/><span>Gallery</span></a></li>
    <li><a href="#" data-bs-toggle="modal" data-bs-target="#HeaderMenu"><svg/><span>Menu</span></a></li>
  </ul>
</div>
```
- Visible **only <468px** (`@media (min-width:468px){ .fixedBottom { display:none } }`); `position:fixed; bottom:0; left:0; width:100%; z-index:99; padding:0 15px`; height **65px** (<370) / **72px** (370–399) / **78px** (≥400) - 72px at 390; background via `::before` = `btm.svg` white silhouette with a raised centre hump (`background-size:cover; background-position:bottom center`) - **no border-top or drop shadow on the bar itself**.
- `.logoBx`: `position:absolute; top:0; left:50%; transform:translate(-50%,-50%); width:72px; height:72px` (65 <370, 78 ≥400, translateY -54% ≥440); `border-radius:50%; background:#fff; box-shadow:0 0 20px rgba(0,0,0,.2)`; logo svg width 58px (48 <370), fill `#814882`.
- `ul { height:100%; display:flex; flex-wrap:wrap }`; `li { width:20%; text-align:center }`; link `display:flex; flex-wrap:wrap; font-size:11px` (10 <370, 12 ≥400), uppercase, `#000`; svg `23×23` (26 at ≥370) fill `#000`, `margin:auto`; span `width:100%; margin-top:10px` (6 <370), relative z1; hover fills `#814882` (icon + text, transition .5s). Order: Company, Offers, [raised logo], Gallery, Menu. Measured @390: 72px bar; each li 72px wide at x 15/87/159/231/303; labels 12px; logo 72×72 at y 736 (center hump).
- **Body/footer compensation**: D'LIFE adds `footer .bottomFooter { padding:15px 0 110px }` → `15px 0 125px` at ≥390px so the dark footer sits behind the fixed bar; no spacer element.

Gracewood (MobileBottomNav.tsx + layout.tsx:72–74):
- `fixed inset-x-0 bottom-0 z-50 border-t border-[#ececec] bg-white shadow-[0_-4px_20px_rgba(0,0,0,0.1)] lg:hidden` → visible **up to 1023px** (not 467px); inner `mx-auto grid h-[72px] max-w-lg grid-cols-5 px-3 pb-[env(safe-area-inset-bottom)]` → at 390 items 73px wide inside 12px inset (D'LIFE items touch 15px padding full width, 20% each); items: Company→`/about`, Offers→`/offers`, centre logo 72px raised (`-top-[34px] size-[72px] rounded-full border-[3px] border-white bg-white shadow-[0_0_20px_rgba(0,0,0,.22)]`, `<Logo size="mark">` 54px), Gallery, Menu button dispatches `gw:open-menu`; labels 11px uppercase `#111`, icons lucide 25px stroke 1.3, gap 7px; hover purple.
- `layout.tsx:72–73` adds `<div className="h-[74px] lg:hidden" />` after `<Footer/>` - visible as a **white strip beneath the dark footer** on phones (verified in `/tmp/shots/ours-home-390-t6.png`); D'LIFE has none (footer bar extends dark behind the nav). Footer bottom bar has no extra bottom padding for mobile (`py-4` only).
- At 390 top screenshot ours looks very close to D'LIFE aside from the white silhouette, border shadow, and the centre logo mark.

### 2.9 Footer
D'LIFE DOM (home footer):
```html
<footer>
  <div class="topFooter">                                   <!-- padding:65px 0 50px (>=576); bg #ececec on footer -->
    <div class="container">
      <div class="accordion" id="accordionFootLinks"><div class="row">
        <div class="col-lg-6 col-md-9 order-lg-1 order-md-1">   <!-- 660px; .phoneLinks pr 25px @1200 -->
          <div class="phoneLinks">
            <div class="accordion-item accordion-item1">
              <div class="headLink">COMPANY DIRECT SHOWROOMS <br/><span>(*WE DON'T HAVE ANY FRANCHISE IN INDIA)</span></div>
              <div class="accordion-header" id="headingFootLink1"><button class="accordion-button" data-bs-toggle="collapse" data-bs-target="#collapseFootLink1">…</button></div>
              <div id="collapseFootLink1" class="accordion-collapse collapse show"><div class="numbersListing"><div class="row">
                <div class="col-6"><div class="numsLft">
                  <div class="item"><a class="subHead" href="/mumbai/">MUMBAI</a><ul>
                    <li><a href="tel:…"><span>Andheri East</span><span>+91 907 224 55 55</span></a></li>…</ul></div>… (12 cities)
                </div></div>
                <div class="col-6 SecndRow"><div class="numsLft">… (KERALA, CHENNAI, COIMBATORE, MADURAI, NAGERCOIL, TIRUNELVELI, MARKETING OFFICE, GURGAON)</div></div>
                <div class="mailSec"><a href="mailto:…">[email protected]</a><div class="franchise">(*We Don't have any Franchise in India)</div></div>
              </div></div></div>
            </div>
          </div>
        </div>
        <div class="col-lg-3 col-md-12 col-6 order-lg-2 order-md-3"><div class="useLinks">
          <div class="accordion-item accordion-item2">
            <div class="headLink">USEFUL LINKS</div>
            <div class="accordion-header" id="headingFootLink2"><button class="accordion-button" data-bs-toggle="collapse" data-bs-target="#collapseFootLink2">USEFUL LINKS</button></div>
            <div id="collapseFootLink2" class="accordion-collapse collapse show"><div class="…"><ul>… 19 anchor links (Interior Designers in …) …</ul></div></div>
          </div>
        </div></div>
        <div class="col-lg-3 col-md-3 col-6 order-lg-3 order-md-2"><div class="quickLinks">
          <div class="accordion-item accordion-item3">
            <div class="headLink">QUICK LINKS</div>
            <div class="accordion-header" id="headingFootLink3"><button class="accordion-button" data-bs-toggle="collapse" data-bs-target="#collapseFootLink3">QUICK LINKS</button></div>
            <div id="collapseFootLink3" class="accordion-collapse collapse show"><div class="…"><ul>Home, Company, Custom Made, Design 'N' Build, Products, Offers, Projects, Gallery, Contact Us, FAQ's, Careers, Platinum Membership, CSR, Annual Return, Sitemap</ul></div></div>
          </div>
        </div></div>
      </div></div>
    </div>
  </div>
  <div class="bottomFooter">
    <div class="container"><div class="row">
      <div class="col-xl-7 col-lg-7 col-md-7"><div class="logoSec">
        <a class="logo"><img src="logo.svg" width="131" height="43"/></a>
        <p>Copyright © 2026 DLIFE Interiors. All Rights Reserved.</p>
      </div></div>
      <div class="col-xl-5 col-lg-5 col-md-5"><div class="social"><ul>
        <li><a aria-label="facebook">svg</a></li><li>pinterest</li><li>youtube</li><li>linkedin</li><li>instagram</li><li>whatsapp</li>
      </ul></div></div>
    </div></div>
  </div>
</footer>
```
Measured desktop @1440:
- `footer`: bg **`#ececec`**; total height 1025px (topFooter 947 + bottomFooter 78).
- `.topFooter`: padding **65px 0 50px**; `.container` padding 0 60 → x 60…1380; columns `.row > div`: col1 x60 w660, col2 x720 w330 (`useLinks padding-left:30px` → content x750 w300), col3 x1050 w330 (`quickLinks padding-left:70px` → content x1120 w260). (Bootstrap `col-lg-6/3/3` = 50% / 25% / 25% of 1320.)
- `.headLink`: 20px @1200–1440 (22px ≥1441), weight 300, uppercase, `#4c4c4c`, `margin-bottom:24px` (30px ≥1441); subtitle `span`: 16px (14px base), weight 300, `rgba(76,76,76,.5)` on the next line via `<br/>` (D'LIFE renders the "no franchise" note in normal case, not tracked uppercase).
- Showrooms: `.numsLft { padding-right:15px }` (1200–1440; 20px ≥768), `.item { margin-bottom:15px }` (20px ≥576); `.subHead`: 16px, weight 500, `#4c4c4c`, uppercase, `margin-bottom:10px`; each row `<a>` `display:flex; flex-wrap:wrap; justify-content:space-between; font-size:15px` (1200–1440; 16px ≥1441; 14px ≥768) color `#4c4c4c`; first span `width:calc(100% - 135px); padding-right:15px; word-break:break-all`; phone span `width:135px`. Only area + phone (no street address, no address lines). Rows sit in **2 sub-columns of 6** (`col-6`).
- Useful/Quick lists: links 15px @1200–1440 (16px ≥1441; 14px ≥768; 13px base), color `#4c4c4c`, `display:flex`, hover `#814882`; `li:not(:last-of-type) { margin-bottom:10px }` (12px ≥1441; 8px ≥768; 5px base).
- Mobile (<576): `.headLink` hidden; each column is an **accordion** (button 18px, weight 300, uppercase, `#4c4c4c`, `padding:15px 0`, at ≥400 `padding:22px 0`, chevron replaced by a text pseudo `::after { content:"+" }` / `"-"` when open, `right:0`); the Showrooms accordion is **open by default** (`.collapse.show`), Useful/Quick closed; on mobile Useful & Quick become side-by-side `col-6` halves at md? CSS `@media (max-width:575px) .accordion .row .col-6{width:100%}` - actual 390 screenshot shows all three stacked full-width (showrooms list keeps 2 sub-columns at 50%). `.phoneLinks .mailSec` centered email + italic franchise note shown <468. `.topFooter { padding:10px 0 0 }` base; 25px 0 0 ≥468.
- `.bottomFooter`: **bg `#4c4c4c`**, `padding:20px 0` (≥468; base/390 `15px 0 125px` to clear the fixed bar; 110px <390); height **78px** at 1440; container padding 0 60; row align center justify-between.
  - Left col-7: `.logoSec` flex align center; white logo width **115px** @1200–1440 (95px 992–1199; **`display:none` <992**), height 38px; copyright `p` **15px** @1200–1440 (16px ≥1441, 14px ≥992, 13px base), color `#fff`, line-height 26px, `padding-left:12px`, `width:calc(100% - 115px)`.
  - Right col-5: `.social ul` flex justify-end, `margin:0 -6px` (li padding 0 6px); each `a` **34×34** @1200–1440 (30px ≥992, 38px ≥1441, 26px base) - coloured round brand icons (Facebook `#1877f2`, Pinterest `#e60023`, YouTube `#ff0000`, LinkedIn `#0a66c2`, Instagram gradient, WhatsApp `#25d366`) in the reference screenshot.
  - No legal/RSS links in the bar. Mobile: logo hidden, copyright centred 13px white, socials 26px centred; dark bar 192px tall at 390 (15 + 22 + 8 + 26 + 125 ≈ 192).

Gracewood footer today (Footer.tsx + FooterAccordion.tsx):
- bg `#ececec` ✓; top wrapper `container-page grid gap-10 py-10 lg:grid-cols-12 lg:gap-8 lg:pb-[65px] lg:pt-[65px]` → 6/3/3 with 32px gap, x=60…1380 at 1440; measured top height 610 vs D'LIFE 947 (ours has 4 showrooms, 10 useful, 16 quick links); top padding-bottom 65px vs D'LIFE 50px; inner content 1320 ✓.
- Heading h2 "Company Direct Showrooms": 21px → `md:text-[23px]` (D'LIFE 20px at 1440; 22px ≥1441), weight 300 ✓, color `#4c4c4c` ✓; subtitle 11/12px with `tracking-[.08em]` uppercase gray `#818285` (D'LIFE 16px weight 300 `rgba(76,76,76,.5)`, not tracked, normal case). Useful/Quick headings via FooterAccordion `text-[20px] md:text-[22px]` (D'LIFE 20px at 1440, 22px only ≥1441; borderline) with list `mt-4 md:mt-6 space-y-2 text-[13.5px] md:text-[14px]` (D'LIFE 15px at 1440, 10px item gap, 24px below heading - ours 24px mt + 8px gaps ≈ close).
- Showrooms: grid `sm:grid-cols-2 gap-x-10 gap-y-5` of 4 entries (Nagercoil, Kanyakumari, Tirunelveli, Thiruvananthapuram); city `text-[14px] md:text-[15px] font-semibold uppercase text-[#212529]` (D'LIFE 16px/500 `#4c4c4c`); area+phone row 13/14px with phone `font-light text-[#212529]` (D'LIFE 15px uniform `#4c4c4c` with fixed 135px phone column); extra address line 12px gray `#818285` (D'LIFE none); phone hover purple (ours) vs D'LIFE plain.
- Useful Links column has 10 brand links (`Interior Designers in {city}`, `{Room} in Nagercoil`, services). Quick Links has 16 entries including extra Testimonials, Refer a Friend, Careers etc. Content brand-owned; okay.
- `FooterAccordion`: `useState(false)` closed by default for Useful/Quick on mobile, button `flex items-center justify-between` with ChevronDown 20px (D'LIFE uses text `+`/`-` pseudo, 18px weight 300 heading button with padding 15/22px, all three columns accordions incl. showrooms open by default). Showrooms section is not an accordion on mobile (always open, no toggle); useful/quick `hidden lg:block` closed until toggled.
- Bottom bar: `bg-[#4c4c4c]` ✓, inner `container-page flex flex-col items-center justify-between gap-4 py-4 md:min-h-[78px] md:flex-row md:gap-6` - height 78 ✓, bg ✓; x 30…1410 (container-page 1380 max with 30px pad) vs D'LIFE x 60…1380; left group 44px round logo + copyright `12/13px text-white/85` (D'LIFE 115px wide white logo + 15px white p, padding-left 12, 13px at mobile); **middle legal links** Privacy Policy / Terms of Service / RSS 12px white/75 (not in D'LIFE); socials 30px round coloured (only 2 configured in DB: Instagram + WhatsApp; D'LIFE 34px and 6 icons). Mobile bottom measured 189px + **74px white spacer** from layout.tsx (D'LIFE 192px dark incl. 125px bottom padding, no spacer). Social icons in screenshot have colored backgrounds ✓ (FB blue, IG gradient, etc.), good match.

---

## 3. D'LIFE home sections - exact construction & values

### 3.1 Hero `#MainSlider`
```html
<section id="MainSlider">
  <div id="carouselExampleFade" class="carousel slide carousel-fade" data-bs-ride="carousel" data-bs-interval="2500">
    <div class="carousel-inner">
      <div class="carousel-item active"><picture>
        <source media="(min-width:468px)" srcset="…Web-Banner-1-3.jpg 2x">
        <img …></picture></div>
      <!-- 3 more slides: Web-Banner-2-2, Web-Banner-3-2, Web-Banner-4 -->
    </div>
    <div class="carousel-indicators">
      <button data-bs-slide-to="0" class="active" aria-current="true" aria-label="Slide 1"></button> ×4
    </div>
  </div>
</section>
```
- **Height**: image-driven, `2560×1249` desktop banner → **702.56px at 1440** (48.79vw; scales with viewport width on desktop). Mobile `<picture>` swaps to a tall crop → **728px at 390**. No `vh` sizing, no max-height.
- **Slides**: 4, Bootstrap fade, interval 2500ms; 600ms fade transition (`.carousel-fade`), no Ken Burns zoom, no caption slide-in (except CSS `.caption` system available: abs inset 0, flex align-end, `transform: translate(0,-45%)` base, `-5%` ≥468, `-55px` ≥576, `-75px` ≥992, `-125px` ≥1200, `-165px` ≥1441).
- **Title (from baked images; CSS `.caption h1`)**: 60px/75px at ≥1441, **52px/56px at 1200–1440**, 46/52 ≥992, 29/36 base, weight 500, white, `text-shadow:0 1px 3px rgba(0,0,0,.5)`; `span` child weight 300 full width. Reference 1440 screenshot: title at x≈160, y≈345–466 (two lines "India's Most Trusted / Interior Company"), left aligned.
- **Yellow badge (baked)**: `#fcc524`, radius 8px, black text ≈24px, box ≈192×38 at x≈158, y≈484 (≈6px vertical padding, 14px horizontal), flat (no shadow/translate). Note below: `*T&C Apply` ≈12px white at y≈541.
- **Scrim**: none from CSS beyond `#Header::before` (234px, `linear-gradient(180deg, rgba(0,0,0,.6), rgba(0,0,0,0))`); darkness is baked in the banner art.
- **Indicators**: `margin-bottom:50px` (dots y 643…653 on 703 hero), `display:none` ≤576; each **10×10**, radius 50%, active `#814882`, inactive `#fff`, spacing **22px** (`margin-right:22px`); centered (4 dots at x=667/699/731/763 @1440). Bootstrap `.carousel-indicators` `position:absolute; right:0; bottom:0; left:0; z-index:2; display:flex; justify-content:center`.
- **Controls**: no prev/next arrows, **no pause button**.
- Gracewood (HeroSlider.tsx + page.tsx:99–135):
  - `h-[728px] max-h-[88svh] min-h-[500px] lg:h-[78vh] lg:max-h-[760px] lg:min-h-[560px]`: at 1440×900 = 702px ✓, at 390 = 728 ✓; but on 1440×1080 = 760 max (D'LIFE 702.56) and on short screens `88svh` shrinks below D'LIFE's fixed aspect. Target: `lg:aspect-[2560/1249] lg:h-auto lg:min-h-0 lg:max-h-none` (or `height:48.79vw`) + keep `h-[728px]` mobile.
  - h1: `text-[34px] sm:text-[44px] lg:text-[56px] xl:text-[60px] font-semibold leading-[1.12] xl:leading-[1.16] drop-shadow-[0_2px_8px_rgba(0,0,0,.45)]` → measured 60px/69.6px weight 600, 3 lines at 1440 with the long seeded title, y321…460, x150…950. D'LIFE: weight 500, 60px/75px, `text-shadow:0 1px 3px rgba(0,0,0,.5)`, container max-w 1140 with x=150 ✓ left edge matches.
  - Badge Link: `rounded-[8px] bg-[#fcc524] px-4 py-2 text-[17px] sm:px-5 sm:py-2.5 sm:text-[21px] lg:text-[24px] font-medium shadow-[0_4px_16px_rgba(0,0,0,0.18)] hover:-translate-y-0.5 hover:bg-[#ffd449]` → measured 274×50 at y480 (text 24px, padding 10px 20px). Target: ~38–40px tall, padding 6px 14px, text 24px, flat, no lift/hover color change, font-weight 500, text-shadow none.
  - Note: `mt-2 text-[11px] sm:text-[12px] text-white/85` ✓ close (D'LIFE ~12px white).
  - Extra overlays: scrim `from-black/65 via-black/25 to-black/5` + bottom gradient; `hero-content-in` 0.7s slide-in; **pause/play button** bottom-right (36px circle black/30) visible ≥576; 3 slides default (D'LIFE 4). These are deliberate Gracewood accessibility/legibility extras - acceptable but they do differ visually; at minimum restyle title/badge weights, and consider removing badge shadow/translate and pause control (or keep pause as tiny subtle control; D'LIFE has none).
  - Dots ✓ 10px, gap 22px, active purple / white inactive, bottom 50px (`bottom-[50px]`), hidden <576 ✓ exact. Ours has 3 dots due to 3 slides; adding a 4th CMS slide brings 4.

### 3.2 ProfessionalSec (trust stats circles)
```html
<section id="ProfessionalSec">
  <div class="MainHead center">
    <h1 class="Head"><span>PROFESSIONAL</span> HOME INTERIOR DESIGN COMPANY</h1>
  </div>
  <div class="container">
    <ul class="ProList">
      <li class="panel"><div class="Round"><div class="Cntr">
        <div class="Title">SINCE</div><div class="Sub">2004</div>
      </div></div></li>
      … 6 total (SINCE/2004, PREMIUM/Materials, 10 YEARS/Warranty, COMPLETION/40 Working Days, PROJECTS/300 Per Month, LIFELONG/Service Support)
    </ul>
  </div>
</section>
```
- Section: **`padding:55px 0 35px`** @1440 (40px 0 14px base; 55/35 ≥576); height 296.
- Heading: 28px, weight 400, uppercase, `#000` (span **"PROFESSIONAL" also `#000`**, 28px, inline-block, 400 - *not purple*), line-height normal (33px), `margin:0 0 35px`; no hairline rule (`#ProfessionalSec .MainHead.center::before { display:none }`). Mobile ≤576: Head 18px, span 22px (white-space wraps 2 lines).
- `.ProList`: `display:flex; flex-wrap:wrap; justify-content:center; margin:0 -14px; padding:0 110px` (≥1200; 0 180px ≥1681; 0 235px ≥1700; base margin -5px, no padding). Panel **width 16.6667%** (188px) `padding:0 14px` → each Round **138×138** centered at x=181…319, 367…505, 553…691, 739…877, 925…1063, 1111…1249 (centre-to-centre 186px, gap 48px). Base panel width 33.33% (3-up), 25% ≥576, 20% ≥768, 16.67% ≥992; Round 104 base → 110 ≥360 → 118 ≥390 → 134 ≥576 → **138 ≥1390**.
- `.Round`: `background:#fff; border:1px solid #e2e2e2; border-radius:50%; padding:8px; text-align:center; transition:all .3s; display:flex; align-items:center; justify-content:center`; `.Title { font-weight:500; color:#814882; margin-bottom:4px; font-size:18px }` (14 base → 15 ≥390 → 17 ≥576 → **18 ≥1390**); `.Sub { color:#000; font-size:14px }` (12 base → 13 ≥390 → **14 ≥1390**); line-height normal.
- Active: JS rotates `.active` every **3000ms** across `li:not(.MobHide).panel`; `.panel.active .Round { background:#814882 }`; `.panel.active .Title, .Sub { color:#fff }`. **No border-color change, no shadow, no translate.** Border remains `#e2e2e2` even when active.
- Gracewood (StatCircles.tsx + page.tsx:192–207): section `bg-white pb-4 pt-9 md:pb-5 md:pt-12` → 36/48px top, 20px bottom (D'LIFE 55/35 at desktop, 40/14 mobile); heading 21/25/28px ✓ desktop 28, uppercase, #000, weight 400 ✓ (`font-display`), margin 0 (D'LIFE 35px below, ours list mt-9 = 36px ✓ equivalent); list `mx-auto mt-6 grid max-w-[1180px] grid-cols-2 gap-x-3 gap-y-5 min-[480px]:grid-cols-3 lg:mt-9 lg:flex lg:justify-between lg:gap-2` - measured 1180 wide x130…1310, circles 134px (xl), so gap = (1180−6×134)/5 = 75px?? measured x=130…264 then next at 339 → 75px gap vs D'LIFE 48–50px; **2 columns at 390** (D'LIFE 3 columns at all widths); circles 108px at 390 (D'LIFE 118), 134 at 1440 (D'LIFE 138).
- Circle styles: `border` (active `border-[#814882] bg-[#814882] text-white shadow-[0_10px_28px_rgba(129,72,130,0.25)]`; inactive `border-[#e2e2e2] bg-white text-[#212529] hover:-translate-y-0.5 hover:border-[#814882]/40`). Gap: active gains a purple shadow + border-radius/shadow transition not in D'LIFE; Title 15/17/20px weight 500 uppercase (D'LIFE 18px, **not uppercase transform**, weight 500, purple/white); Sub 11/12/13px (D'LIFE 14px), color black/white ✓. Hover activates + pauses (D'LIFE only advances every 3s, no hover interaction) - fine to keep as enhancement.
- Content: Gracewood shows 6 stats from site settings + extras: "5+ Years of experience", "500+ Projects delivered", "0.1 MM CNC precision", "100% Factory-direct", "40 DAYS Project completion", "LIFELONG Service support" (uppercase via CSS). D'LIFE: SINCE 2004 / PREMIUM Materials / 10 YEARS Warranty / COMPLETION 40 Working Days / PROJECTS 300 Per Month / LIFELONG Service Support - brand content may differ, but note the D'LIFE pattern is **Title = short uppercase word, Sub = value/descriptor** (no "5+" style values in title).

### 3.3 PackageOff (package offer cards)
```html
<section id="PackageOff">
  <div class="MainHead center"><div class="Head">PACKAGE OFFERS</div></div>
  <div class="container">
    <div class="PackageOffSlide owl-carousel">
      <div class="item" data-aos="fade-up">
        <a href="/offers/#essential" class="PackgBox">
          <div class="ImgBox">
            <img width="371" height="280" …>
            <div class="TitleBox"><div class="Align">
              <div class="Sub">Everything</div>
              <div class="Main">ESSENTIAL</div>
            </div></div>
          </div>
          <div class="CBox">
            <div class="PriceBox">
              <div class="label">Offer</div>
              <div class="PriceWrp">
                <div class="APrice"><span class="Sign">₹</span><span class="Amnt">8.85</span><span class="Unit">Lac</span></div>
                <div class="CPrice"><span class="Sign">₹</span><span class="Amnt">6.37</span><span class="Unit">Lac*</span></div>
              </div>
            </div>
            <div class="Txt">Essential woodwork for a 2BHK</div>
          </div>
        </a>
      </div> ×3
    </div>
  </div>
</section>
```
- Section `padding:35px 0 40px`; MainHead outside container → **full-bleed hairline**, `margin-bottom:45px` (≥768; 20 base); heading 28px, box padding 0 40px. **No intro paragraph, no bottom CTA, no "View package" link, no meta line.**
- Carousel: see §1.6; at >992 = 3-up with **margin 12px** (`(1320−24)/3 = 432px` items), loop false, autoplay 3500 / smartSpeed 500, hover pause, no dots/nav, `.owl-stage-outer { overflow:visible }`, inactive `.owl-item { opacity:0; transition:.3s }`, `.active { opacity:1 }`. At ≤992 JS destroys the carousel: 769–992 = 2-up wrap (50% width, padding 10px), **≤768 = 1-up stacked** (100% width, padding 10px 0). Reference 1440 screenshot: 3 cards each ≈420px wide spanning x 60…1320 (gap ≈15px).
- `.PackgBox { display:block; text-align:center; background:#fff; position:relative; color:#000 }` - **no border-radius, no card shadow, no transform on hover**.
- `.ImgBox`: `height:258px` base → 266 ≥576 → **280px ≥992** → 335 ≥1441 → 355 ≥1600; `overflow:hidden; position:relative`; img `100%/100% object-fit:cover`. Hover shine `::after`: `content:""; position:absolute; top:0; left:-100%; width:50%; height:100%; z-index:2; opacity:0; background:linear-gradient(to right, rgba(255,255,255,0) 0%, rgba(255,255,255,.5) 100%); transform:skewX(-25deg)`; `.PackgBox:hover .ImgBox::after { opacity:.7; animation:shine .95s }` (left −100% → 125%). **Image itself does not zoom.**
- `.TitleBox`: `position:absolute; bottom:0; left:0; right:0; margin:auto; width:fit-content; background:rgba(255,255,255,.65); color:#000; text-transform:uppercase; display:flex; align-items:center; justify-content:center; padding:18px 13px 10px; min-width:192px; min-height:80px` → ≥576 min-width 235/min-height 100 → **≥992 min-width 265 / min-height 110**. `>* { padding:4px 0 }`. **`.Sub { font-size:17px }` → 20 ≥576 → 23 ≥992 → 26px ≥1200** (weight 400). **`.Main { font-size:23px; font-weight:900 }` → 26 ≥576 → 30 ≥992 → 35px ≥1200**. (Weight 900 = Roboto Black, requires loading weight 900; D'LIFE loads it.)
- `.CBox`: `padding:22px 15px 28px` → `25px 15px 35px` ≥992; `position:relative`; `::before { content:""; position:absolute; left:0; bottom:0; width:100%; height:225px; box-shadow:0 3px 25px rgba(0,0,0,.1); pointer-events:none }` - the soft shadow sits **behind the lower part of the card only** (image stays shadowless).
- `.PriceBox { display:flex; align-items:center; justify-content:center; margin-bottom:5px }`; `.label { font-size:14px → 17 ≥576 → 15px @1200–1440; color:#4c4c4c; margin-right:15px; text-transform:uppercase }`; `.PriceWrp { display:flex; align-items:center }`; children `display:flex; align-items:baseline`; gap `margin-right:17px` on APrice.
  - `.APrice { color:#4c4c4c; position:relative; font-size:17 → 20 ≥576 → 23 ≥992 → 26 ≥1200, overridden to **22px @1200–1440**; }`; `::after { content:""; position:absolute; left:0; top:50%; width:100%; height:2px; background:#d80f0f; transform:rotate(10deg) translateY(-50%) }` (**red diagonal strike**, not text-decoration); `.Unit { font-size:11 → 13 → 15 → 17px; margin-left:8px }`.
  - `.CPrice { color:#814882; font-weight:600; font-size:21 → 24 ≥576 → 27 ≥992 → 31 ≥1200, overridden to **25px @1200–1440**; }`; `.Unit { font-weight:400; font-size:14 → 16 → 19 → 21px; margin-left:8px }`.
  - `.Sign` = Source Sans Pro.
- `.Txt { font-size:12 → 13 ≥576 → 14 ≥992 (@1200 14, @1441 16); color:#000; text-transform:uppercase }` (no margin override; follows PriceBox).
- Gracewood (page.tsx:209–279 + globals.css `.pack-shine`): section `pb-8 pt-8 md:pb-11 md:pt-10` = 40/44px vs D'LIFE 35/40; heading `dl-heading` margin 28 (D'LIFE 45) and hairline inset; AutoRail at lg = `grid-cols-3 gap:28px` (D'LIFE 12px) → cards 421px wide; anchor `flex h-full flex-col bg-white shadow-[0_3px_25px_rgba(0,0,0,0.1)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.16)] transition-shadow` (D'LIFE no whole-card shadow, shadow only `.CBox::before`, no hover lift); image wrapper `aspect-[536/358]` → 281px tall @421 wide (✓ ≈280), child scales `group-hover:scale-[1.06] duration-700` (D'LIFE doesn't zoom, only shine), plus `bg-gradient-to-t from-black/35` scrim (D'LIFE none); TitleBox `min-h-[84px] min-w-[210px] max-w-[84%] bg-white/70 px-5 py-2.5` (D'LIFE `rgba(255,255,255,.65)`, min 265×110, `padding:18px 13px 10px`, items `display:block`); eyebrow `text-[13px] sm:text-[15px] font-light` (D'LIFE Sub 17→26px regular), title `text-[23px] sm:text-[27px] font-medium` (D'LIFE 23→35px weight 900); CBox `px-4 pb-6 pt-5` (D'LIFE 25px 15px 35px); Offer row: "Offer" 13/15 uppercase grey (D'LIFE 14/15/17 uppercase), APrice `text-[18px] xl:text-[21px] line-through decoration-1` (D'LIFE 22px @1440 + red 2px diagonal, same-size unit), CPrice `text-[22px] xl:text-[25px] font-semibold` ✓ size 25/600 but unit not smaller (D'LIFE unit 21px); extra tagline `mt-2 text-[13.5px]` (D'LIFE `.Txt` 14px uppercase black; ours tagline normal-case gray), extra meta `text-[12px] text-[#818285]` (BHK · Ideal for… · Save 28%) not in D'LIFE, extra `View Package →` uppercase purple 12px medium with arrow not in D'LIFE. Bottom `Compare All Packages` outline button 44px (not in D'LIFE, no hairline divider).
- **Mobile:** D'LIFE full-width stacked vertical cards with 10px vertical padding (audit 390: PackageOff section 1190px high, cards ~370 tall: image 258 + CBox ~100; TitleBox min 192×80, Sub 17, Main 23; label 14, APrice 17, CPrice 21, Txt 12). Gracewood `.snap-rail` = horizontal scroll rail with 302px cards (84% width) auto-advancing every 3.5s, showing a peeking second card.

### 3.4 WatVDo (room mosaic)
```html
<section id="WatVDo">
  <div class="MainHead center"><div class="Head">WHAT WE DO</div></div>
  <div class="container">
    <div class="GridFlx">                          <!-- flex wrap; margin:-3px; >* padding:3px -->
      <div class="GridItm lSide">                  <!-- width:70% (>=1200) -->
        <div class="GridFlx">
          <div class="GridItm" data-aos="fade-up"><a class="Box"><div class="ImgBox"><picture>…</picture><div class="Title">KITCHEN</div></div></a></div>
          <div class="GridItm" data-aos="fade-up"><a class="Box">… BEDROOM …</a></div>
          <div class="GridItm" data-aos="fade-up"><a class="Box">… LIVING …</a></div>
        </div>
      </div>
      <div class="GridItm RSide">                  <!-- width:30% (>=1200) -->
        <div class="GridItm" data-aos="fade-up"><a class="Box">… DINING …</a></div>
      </div>
    </div>
    <a href="#" class="btn ComnBtn hoveranim" data-bs-toggle="modal" data-bs-target="#Consultant"><span>Talk to Our Design Consultant</span></a>
  </div>
</section>
```
- Section `padding:45px 0 30px` (25px 0 20px base; 45/30 ≥576); MainHead outside container (full-bleed rule) margin-bottom **70px** (≥768); heading 28px.
- Container x60…1380; `.GridFlx` negative margins −3px (≥576; −1.5px base), children padding 3px → **6px gaps**. Measured tiles @1440:
  - left column `x57…985` (w 928 incl. padding; 70% of 1320 = 924 + margins), right column `x985…1383` (w 398; 30%).
  - KITCHEN `x60 y1400 w922 h320` (title box 922×320, parent width 100%); BEDROOM `x60 y1726 w458 h320`; LIVING `x524 y1726 w458 h320`; DINING `x988 y1400 w392 h646` (from y1400 to 2046, full column height).
  - Heights by CSS: lSide nested boxes 195px base → **320px ≥768** → **380px ≥1681**; first-of-type full width; siblings 50% width. RSide box 195 base → 275 ≥768 → **646px ≥1200** → 766 ≥1681; `.GridItm.RSide .GridItm { height:100% }`. Total grid height = 646 + 6 = 652. Below ≥1200 lSide=70%/RSide=30%; below 1200 both 100% (stacked: left group of 3 tiles then dining full width).
- Tile markup: `.Box { display:block; height:100% }`; `.ImgBox { height:100%; position:relative; overflow:hidden }`; img `100% × 100% object-fit:cover`; `<picture><source media="(min-width:468px)" …Kitchen2x.jpg>` etc.
- **Title**: `font-weight:900; color:#fff; position:absolute; top:50%; left:50%; text-transform:uppercase; transform:translate(-50%,-50%); transform-origin:center; font-size:28px` base → 32 ≥390 → 46 ≥468 → 52 ≥576 → 64 ≥768 → **80px ≥992** → **97px ≥1700**. No letter-spacing, no drop shadow. Measured 80px 900 at 1440 for all 4 titles (line box 94px).
- **Hover** (`.Box:hover`): `.ImgBox { background:#fff }`; `img { opacity:.2; transition:all .5s; transform:scale(1.1) }`; `.Title { transition:all .5s; color:#814882 }`.
- CTA: `.btn.ComnBtn.hoveranim` centered, **margin-top 35px** (15px base; 35 ≥468; measured 214.75×45 at x613 y1981, 13px/500, padding 9px 20px, radius 8px, bg #814882, white); opens "Consultant" modal (#Consultant, WP CF7 form) rather than linking.
- Gracewood (page.tsx:149–178, 281–338):
  - Section `bg-white pb-10 pt-6 md:pb-14 md:pt-8` → 32/56 vs D'LIFE 45/30; heading `dl-heading` 28px ✓ but margin 28 vs 70, hairline inset vs full-bleed.
  - Grid: `grid grid-cols-2 gap-[6px] lg:h-[640px] lg:grid-cols-3 lg:grid-rows-2 xl:h-[700px]`; tiles config: Kitchen `lg:col-span-2 lg:row-start-1` title `34→46→54→64`; Bedroom `lg:col-start-1 row-start-2` title `24→32→36→44`; Living `col-start-2 row-start-2` title `24→32→36→44`; Dining `col-span-1 col-start-3 row-span-2` title `34→46→52→64`. Measured @1440: grid 1320×700 at y1816 (too tall by 48px), KITCHEN **878×347** (D'LIFE 922×320), BEDROOM 436×347, LIVING 436×347, DINING **436×700** (D'LIFE 392×646). Horizontal proportion 2:1:1 vs D'LIFE 70:30; title sizes 64/44/44/64 vs 80 uniform; titles add `tracking-[0.03em]`, `drop-shadow-[0_3px_12px_rgba(0,0,0,0.45)]` (D'LIFE none; ours has dark bottom gradient overlay `from-black/45` → D'LIFE none), hover matches (image scale 110 + opacity 20% + title purple) ✓ with transition 500 on inner span.
  - Mobile 390: ours `grid-cols-2`, kitchen col-span-2 h-210, bedroom/living half-width h-156, dining col-span-2 h-210 → measured grid 360×588 vs D'LIFE 350 wide: KITCHEN full width 195, BEDROOM/LIVING 50% 155 each, DINING full width 195; titles ours 34/24/dining 34 vs D'LIFE 28/32 (at 390). D'LIFE order: lSide group first (kitchen, bedroom, living) then dining; same as ours ✓.
  - CTA: `ButtonLink variant="primary" className="h-auto min-h-[42px] px-5 py-2.5 text-[13px]"` rendered 215×42 with purple shadow (D'LIFE 45px, padding 9/20, no shadow; ours margin-top 28 vs 35; wraps via `whitespace-normal`). Links to `/contact` (D'LIFE opens modal).

### 3.5 ProjCompletion (process timeline)
```html
<section id="ProjCompletion">
  <div class="MainHead center"><div class="Head">PROJECT COMPLETION IN <span>40 WORKING DAYS*</span></div></div>
  <div class="container">
    <div class="CompletionSteps owl-carousel">
      <div class="Step active">
        <div class="Round"><div class="Icon"><img src="meeting.svg" width="75" height="71"></div></div>
        <div class="Txt">Talk to our Interior Designer<br/>&amp; Get an Estimate</div>
        <div class="Progrs"><div class="line"></div><div class="Arrow"></div></div>
      </div>
      <!-- 4 more: approved.svg "Detailed Drawing<br/>and Approval", production.svg "Production at Own<br/>Factories",
           truck.svg "Material Delivery<br/>& Execution", deal.svg "On Time Project<br/>Hand Over" -->
    </div>
  </div>
</section>
```
- Section `padding:30px 0 45px` ≥576 (20px 0 25px base); heading full-bleed rule, **40px** at ≥1200, margin-bottom 35px (block 47px tall), `span` #814882 weight 400 40px. **No footnote/asterisk note row.**
- Steps layout: `CompletionSteps.owl-carousel` gets Owl on ScrollMagic enter (`items:3` base & ≥400; 4 ≥992; **5 ≥1200**; 5 ≥1551; autoplay 6000, smartSpeed 1000, rewind true, mouseDrag/touchDrag false, nav/dots false). Measured live static `.Step` (uninitialised) CSS at 1440: each `.Step { text-align:center; position:relative; flex:1 }`.
- `.Round`: `background:#fff; border:1px solid #707070; border-radius:50%; margin:auto auto 25px; transition:all .3s; width:100px; height:100px` **at 1200–1440** (94px 468–991, 150px 992–1199, **165px ≥1441**, 84px ≥370, 70px base, margin-bottom 18/25/35px). Inside `.Icon` flex center, `img { max-width:50px; height:auto }` at ≤1440 (75px at ≥1441/1200 fit-content; 40px ≤576; 36px ≤468) - detailed line-art SVGs. Hover/active: `.Round { background:#814882 }`, `img { filter:invert(1) brightness(22) }` (white icon); **border stays `#707070`**, no outer white ring/shadow.
- `.Txt`: `font-weight:300; color:#000; font-size:15px; line-height:22px` at 1200–1440 (21px/28px ≥1441; 19/26 ≥768; 14/20 ≥428; 12/18 base), `margin-top:0` (follows Round's 25px margin), two lines forced with `<br/>` (br hidden ≤468). Gracewood currently color #212529 active vs black/80 inactive, max-w 205, 15/22 ✓ size.
- `.Progrs`: `height:28px; position:absolute; z-index behind circles;` at 1200–1440 `top:36.5px; left:calc(100% - 105px); width:calc(100% - 75px)` (left calc(100% - 125px) ≥1350; top 75.5px/28px arrows ≥1441). `::before` full-width 1px black line (top 50%); `.line { height:1px; background:#814882; position:absolute; top:50%; width:0%; transition:all 3s }` → `.Step.active .line { width:100% }`; `.Arrow { position:absolute; top:50%; transform:translateY(-50%) rotate(45deg); border-right:1px solid #000; border-top:1px solid #000; width:18px; height:18px; right:4px }` (10px base → 14 ≥400 → 18 ≥576 → 22 ≥768 → 28 ≥992 → 18 ≥1200 → 28 ≥1681) → `.Step.active .Arrow { border-color:#814882; transition-delay:3s }`. Last step's `.Progrs` hidden (`.owl-item:last-of-type .Step .Progrs { display:none }`). Because `.Progrs` is z-index below the circles and starts/ends at circle-centre offsets, the line appears to run **edge-to-edge between circles** with a small chevron arrow at the right end. Measured screenshot: only first circle purple at rest, 4 remaining white with grey border, black 1px connectors and black chevrons.
- Active JS: steps become active cumulatively (one new step every 3s → its line fills over 3s, arrow turns purple after the 3s delay); all 5 steps remain active once filled.
- Gracewood (CompletionSteps.tsx + page.tsx:340–362):
  - Section `pb-10 pt-6 md:pb-14 md:pt-8` (32/56 vs 30/45); heading `dl-heading dl-heading-lg` 40px ✓ (but padding 28 vs 40; margin 28 vs 35), `.accent` weight 500 vs 400; optional footnote `<p class="mt-6 text-center text-[11px] text-[#818285]">` rendered from seeded block (D'LIFE has none; hide/clear default in seed).
  - `ol` `flex` at lg with each li `flex-1` max-w 1280 (8px inset vs D'LIFE 1320); measured rounds 100px at 1440 ✓ with `border 1px` active purple bg/white icon; **inactive `border-[#707070] bg-white text-[#212529]` ✓**; but `shadow-[0_0_0_7px_#fff]` white ring added (D'LIFE none), icons are Lucide line icons `size-7 → lg:size-8 → xl:size-9` (28/32/36px, stroke 1.3) - smaller than D'LIFE's ~50px bespoke SVGs; label `mt-5 lg:mt-4` 15px/22px weight 300 ✓ size; active color #212529 vs black/80. No 165px step at ≥1441.
  - Connector: absolute span `left-[calc(50%+58px)] top-[47px] h-px w-[calc(100%-116px)] bg-black/70 xl:left-[calc(50%+62px)] xl:top-[50px] xl:w-[calc(100%-124px)]` with inner purple fill `scale-x-0 → scale-x-100 duration-[3000ms]` + arrow `size-[7px] rotate-45 border-r border-t` at `-right-[3px] top-1/2`. Measured: line x270…402 (y2816), gap 12px from circle1 (ends 258) and 12px before circle2 (starts 414); arrow is only 7px; black 70% opacity vs D'LIFE solid #000 1px full line between edges; **all five circles render purple simultaneously** in our reference screenshot once cycle passes (expected), then after last step `count` wraps to 0 clearing everything for 3s and restarting (D'LIFE cumulative stays filled; no reset). Initial count=1 ✓ first step active.
  - Icons: all purple circles use white lucide icons; D'LIFE uses custom detailed SVGs (two-line style) that invert on active. Recommend importing D'LIFE-like inline SVG line-art (or custom SVGs) at `max-w-[50px]` and circle 100px, optionally 165px at ≥1441.
  - Mobile 390: ours grid-cols-2 gap-x-4 gap-y-8, 84px circles, 13px labels with 5th centred across both cols, plus footnote (section 671px tall); D'LIFE is a 3-up horizontal Owl carousel (`items:3` at ≥400) auto-advancing every 6s (`rewind`), labels 12–14px, no footnote.

### 3.6 FlxSection (editorial rows)
There are **two** `#FlxSection` sections in D'LIFE's DOM:
1. `<section id="FlxSection" class="FlxSectionMob">` placed **between PackageOff and WatVDo** - contains row 1 only ("Contemporary Home Interior Designers And Contractors In India" + mobile heading variant "HOME INTERIOR DESIGNERS IN INDIA" + single paragraph + Read more button + image). It is **`display:none` ≥468px**; visible only ≤467px, where it supplies the mobile-only first editorial row (text block first via `.Flx { flex-direction:column-reverse }`, image underneath).
2. `<section id="FlxSection">` placed **after ProjCompletion** - contains both rows; on ≤468 the regular section's first `.Sec` and `.lftSec` rules hide the first row / image, leaving only row 2's text block (mobile screenshot shows "CUSTOM-MADE HOME INTERIORS" text, paragraph + Read more + button, no second image).
Desktop DOM (visible one):
```html
<section id="FlxSection">                                <!-- background:#f8f8f8 -->
  <div class="Sec">                                       <!-- row 1: no padding; 502px tall -->
    <div class="container">                               <!-- padding 0 60px at 1440 -->
      <div class="Flx">                                   <!-- display:flex; flex-wrap:wrap; >* width:50% (>=1200) -->
        <div class="lftSec" data-aos="fade-up"><img width="895" height="680" …></div>  <!-- IMAGE: row-reverse puts it RIGHT -->
        <div class="RitSec" data-aos="fade-up">           <!-- TEXT LEFT: padding 25px 60px 25px 0 (odd) -->
          <div class="MainHead Desk"><div class="Head">Contemporary Home Interior Designers And Contractors In India</div></div>
          <div class="MainHead center Mob"><div class="Head"><span>HOME INTERIOR DESIGNERS IN <br/><br/>INDIA</span></div></div>
          <div class="infoBx"><div class="CntntBox comnContentBox">
            <p>D’LIFE is the largest home interior designers in India with experience centres in …</p>
            <button class="readBtn">Read more..</button>
          </div></div>
        </div>
      </div>
    </div>
  </div>
  <div class="Sec">                                       <!-- row 2: image LEFT, text RIGHT -->
    <div class="container"><div class="Flx">
      <div class="lftSec" data-aos="fade-up"><img width="895" height="680" …></div>
      <div class="RitSec" data-aos="fade-up">             <!-- padding 25px 0 25px 60px (even) -->
        <div class="MainHead"><div class="Head">CUSTOM-MADE HOME INTERIORS</div></div>
        <div class="infoBx"><div class="CntntBox comnContentBox">
          <p>Since 2004, we have been transforming … <a href="/location/ahmedabad/">Ahmedabad</a>, … </p>
          <button class="readBtn">Read more..</button>
        </div></div>
        <a href="#" class="btn ComnBtn hoveranim" data-bs-toggle="modal" data-bs-target="#Book_a_Free_Consultation"><span>Book a Free Consultation</span></a>
      </div>
    </div></div>
  </div>
</section>
```
Measured @1440:
- `#FlxSection` bg **`#f8f8f8`**, rect `y 2213…3217`, **height 1004px**, no top/bottom padding. Each `.Sec` 502px tall (they touch: row1 2213–2715, row2 2714–3216).
- `.Flx` children width 50% = 660px. **Row 1**: image right `x720…1380, y2313…2815` (660×501.8 = 895/680 ratio, vertically centered in 502 row = exact fit); text left `x60…720` with `padding:25px 60px 25px 0`, `justify-content:center`, inner content 600px wide at x60; heading at y2357 (h 66 = 2 lines of normal line-height ≈33), 28px uppercase #000 weight 400, margin-bottom 35px; paragraph 16px/26px `#4c4c4c`, **text-align justify**, `margin:0`, all ~10 lines visible (no clamp on row 1: `.Sec:nth-child(odd) .CntntBox { max-height:100% }`); `Read more..` hidden on desktop (`display:none ≥576`); **no CTA button in row 1**.
- **Row 2**: image left `x60…720, y2814…3316`; text right inner `x780…1380` (RitSec x720…1380 padding 25px 0 25px 60px), heading at y2916 33px tall (1 line "CUSTOM-MADE HOME INTERIORS", 28px), margin-bottom 35px; paragraph wrapper `max-height:130px; overflow:auto; padding-right:12px` (visible height exactly 130px; body cut off mid-sentence = scrollable box; `@media ≥1800 max-height:100%`), 16px/26px #4c4c4c justified; **inline city links purple `#814882`, underlined** (`a { color:#814882; text-decoration:underline; transition:.3s }`); button at y3169 `188×45` (13px/500, padding 9px 20px, radius 8px, bg #814882, white, hoveranim sweep), `margin-top:55px` (left aligned x780). No image caption/overlay on either image. Images have no border radius, no shadow, `max-height:none` ≥1200 (450px at 992–1199; 260px below 992; `object-fit:cover; width:100%; height:100%`).
- Text vertical centring: the whole `.RitSec` column (`padding-block:25px`, `display:flex; align-items:center; align-content:center; flex-wrap:wrap`) centers its children; `infoBx` full width.
- Between 468–1199 (no `.FlxSectionMob`): rows stack full-width 100%, images `max-height:450px` (≥992) or 260px, text padded `45px 0` (≥468) and at ≤576 headings centered; Read more hidden ≥576; second row paragraph still max-height 130px only ≥1200 (below 1200 no max-height).
- ≤467 mobile (`FlxSectionMob` + row1): section bg `#f8f8f8`; text block first (`column-reverse`), padding bottom 20px; heading `.MainHead.Mob`: font-size 12px centered, `span` 22px `#4c4c4c`, margin-bottom 10px, content "HOME INTERIOR DESIGNERS IN / INDIA" (brand adaptation: Gracewood's local heading); paragraph clamped **6 lines** with ellipsis (`.comnContentBox p` line-clamp 6; only first p shown), `readBtn` visible 15px purple; image full container width (350px) below text, padding bottom 30px on lftSec; row 2 (after process): text only, heading "CUSTOM-MADE HOME INTERIORS" in 2 lines (24–26px centered black), paragraph line-clamp 6, Read more purple 15px, button centered full `.btn` at 390 = 38px tall, 12px, radius 5px (`ComnBtn` margin-top 35px/15px), no image, padding `40px 0 45px`. Tapping Read more toggles `.mOres` on the content box → clamp removed, label becomes "Read less".
- Gracewood (page.tsx:364–436):
  - One `bg-white py-8 md:py-12` section (`space-y-10 md:space-y-16` between rows), measured height 1165px (y2967…4132) vs D'LIFE 1004, white bg vs `#f8f8f8`; rows are CSS grid `items-center gap-7 lg:gap-14`, columns `lg:grid-cols-[1.06fr_0.94fr]` / `[0.94fr_1.06fr]` → measured text 594 / image 670, gap 56px. Image wrapper `aspect-[4/3]` (670×502) ✓ height ≈502, but uses caption overlay logic: row 2 caption "Own Factory. Own Team." rendered as 27px white bold uppercase gradient overlay ("OWN FACTORY. OWN TEAM." in screenshot) - not in D'LIFE; image has rounded none, hover zoom 1.04.
  - Text: h2 `dl-heading-left` 28px/36.4 `#000` uppercase 400; body paragraphs 15px/26.7 `#4c4c4c` left-aligned, `space-y-4` (16px gaps), **both paragraphs fully shown** (no clamp/Read more, no scroll box, no purple inline links - body is plain paragraph split by blank lines); CTA shown on **both rows** (`mt-6 h-[42px] px-6 text-[13px]` ButtonLink with purple shadow, 44px measured) - D'LIFE has only row 2 CTA and none in row 1.
  - Row 1 order: text left, image right ✓; row 2 image left, text right ✓ (matches D'LIFE desktop). Mobile: both rows show full image + caption + full paragraphs + CTA; no Read more clamp; heading/section white; order stays text→image (row1), image→text (row2) vs D'LIFE mobile's moved row 1 before WatVDo and text-only row 2.
  - Editorial images: ours use `interiorImage = projects[0].heroImage ?? kitchen` and `editorialFactoryImage = factoryImages[0]`; D'LIFE uses two dedicated lifestyle/factory photos per row (desktop Web-side-image & FlxSection1; mobile crops). Content can stay Gracewood; sizes should switch to 50% of 1320 = 660 with exact 502 height (container edge to edge; no 60px gap? Actually D'LIFE images sit at container edges: row1 image x720…1380 flush right edge of 1380 content, text content x60…660; gap between text box end 660 and image start 720 = 60px from text-side padding).

### 3.7 customerSec (testimonials)
```html
<section id="customerSec">
  <div class="container">
    <div class="MainHead" data-aos="fade-up"><div class="Head"><span>16000+ </span> SATISFIED CUSTOMERS</div></div>
    <div class="owl-carousel owl-theme customerSlider">
      <div class="item" data-aos="fade-up">
        <a href="/testimonials/client/honey-rose/" class="customerBx">
          <div class="roundBx"><div class="imgBx"><img width="160" height="160" …></div></div>
          <div class="cntBx"><div class="name">Ms. Honey Rose</div><div class="msg">Finding a passionate professional to craft my… </div></div>
        </a>
      </div> ×6
    </div>
  </div>
</section>
```
- Section `padding:90px 0 100px` ≥992 (65px 0 ≥575; 45px 0 base); container 1320.
- Heading: 40px ≥1200, weight 400 uppercase `#000`, `span` purple `#814882` weight 400 40px, **text-align:center, padding:0**, 47px tall, margin-bottom 35px (MainHead); hairline `.MainHead.center::before` 1px `rgba(112,112,112,.2)` through centre (visible in screenshot to the right of heading? In s-3 heading y855 it spans; yes). No dot after title.
- `.customerSlider` Owl: loop true, autoplay 3500, smartSpeed 500, hover pause, **dots:true**, items 2 → 3 ≥575 → 4 ≥992 → 5 ≥1200 → 6 ≥1551 (margin 10/15/20). Reference 1440 screenshot shows **6 circles across** (circle centres ≈ x168, 374, 580, 786, 992, 1198 → 206px pitch, circle 174px, gap ≈32px). `.owl-dots { display:flex; margin-top:30px }` → 40px ≥575 → 50px ≥992; `.owl-dot { background-color:#dbdbdb }` (round, active purple; no pause button in D'LIFE).
- `.customerBx`: block link, centered.
  - `.roundBx`: `width:132px; height:132px` base → 145 ≥768 → **174px ≥992**; `border:7px solid #fff; border-radius:50%; background:#fff; box-shadow:0 3px 20px 0 rgba(0,0,0,.1); margin:auto auto 20px; position:relative`.
  - `.roundBx::before`: quote badge `position:absolute; bottom:0; right:0; width:28px; height:28px; border-radius:50%; background-color:#814882; z-index:3; background-image:url(quote.svg); background-repeat:no-repeat; background-position:center; background-size:14px` → 32 ≥575 → 36 ≥768 → **40px × 40px, bg-size 20px ≥992**. (No white border ring around the badge; sits on bottom-right of circle.)
  - `.imgBx { width:100%; height:100%; border-radius:50%; overflow:hidden; position:relative; z-index:2 }`; img `100% × 100%; object-fit:cover; transition:.5s all`; `.customerBx:hover .imgBx img { transform:scale(1.08) }`.
  - `.cntBx { text-align:center }`; `.name { font-size:16px →17 ≥575 →18 ≥768 →20px ≥992; color:#814882; margin-bottom:5px → 6 → 7 → 8px; font-weight:400; line-height:normal }`; `.msg { font-size:13px → 14 ≥575 → 15px ≥992; color:#4c4c4c; line-height:normal }` - short excerpt ends with ellipsis `…` in plain text, **no surrounding quote marks**, no line-clamp CSS (strings pre-truncated server-side).
- Full testimonial entries are real client photos (not initials), each links to `/testimonials/client/{slug}/`.
- Gracewood (TestimonialCarousel.tsx + page.tsx:137–147, 438–456):
  - Section `bg-white py-8 md:py-14` → 32/56px vs D'LIFE 90/100; heading 24→28→31px at lg (D'LIFE 40px), span `font-medium` weight 500 (D'LIFE 400), uses `countLabel || projectsStat` ('500+'); extra `Satisfied Customers` uppercase; heading y4238 x centered ✓.
  - Only **3 items** rendered (DB has 3 testimonials, all without photos → initials in pink circles). `testimonialItemsFor(limit)` slices featured to 6; fetch `getTestimonials()` returns whatever DB holds; card shows initials when `photoUrl` missing (initial letters "DL"/"AR"/"P&") - D'LIFE never shows initials; needs 6 seeded testimonials with photos (CMS: Testimonials collection `photo` upload field exists).
  - perView: 5 ≥1200, 4 ≥992, 3 ≥575, 2 below (matches D'LIFE's shipped JS config, but reference screenshot shows 6 at 1440). Our component also auto-advances groups of perView; with 6 items and perView 5 it would slide 2 positions; with perView 6 (desktop) it becomes static 6-up (no dots), matching screenshot; with fewer items falls back to flex wrap centered.
  - Cards: anchor `group flex h-full flex-col items-center text-center`; round `size-[128px] sm:size-[140px] lg:size-[160px] xl:size-[170px] rounded-full border-[7px] border-white bg-[#f3e7f3] shadow-[0_3px_20px_rgba(0,0,0,0.12)]` (D'LIFE 132/145/174, no 170 step; bg white not pink - pink only visible because initials fallback has no photo); photo img hover scale 1.08 ✓; initials span 32px `font-display font-medium text-[#814882]` (D'LIFE has none). Quote badge `absolute bottom-1.5 right-1.5 size-[36px] lg:size-[40px] rounded-full border-[3px] border-white bg-[#814882] shadow` with `“` glyph 26px (D'LIFE 40px, no border, SVG quote icon 20px). Name `mt-4 text-[15px] lg:text-[16px] font-medium text-[#814882]` (D'LIFE 20px weight 400, mb 8px). Msg `mt-1.5 line-clamp-2 max-w-[300px] text-[13.5px] leading-relaxed text-[#4c4c4c]` wrapped in literal curly quotes `“{t.quote}”` (D'LIFE 15px regular, no quotes, line-height normal, pre-ellipsed).
  - Controls: dots 10px purple/gray + a 28px circular pause/play button (D'LIFE only owl dots; pause button is our a11y extra). Dots centered `mt-7`, gap 2.5 (10px) and gap 4 (16px) to pause button; D'LIFE dots margin-top 50px, no pause.
  - Mobile 390: perView 2; cards 128px circles; ours screenshot shows "AR" & "P&" circle 128px with quote badge, 2-line quote; D'LIFE 2-up (audit CSS: items 2 margin 10, circles 132, names 16, msgs 13).

### 3.8 videoSec (corporate video band)
```html
<section id="videoSec">                       <!-- position:relative -->
  <div class="container">                     <!-- padding 0 20 / 60 / 100 -->
    <div id="videoBx" class="videoBx">        <!-- width:100%; height:285px; position:relative -->
      <!-- JS on window load (+1s): injects
           <iframe id="myIframe" width="1920" height="929" loading="lazy" frameborder="0"
             src="https://www.youtube.com/embed/HohSXHPC5-c?autoplay=1&mute=0&controls=1&modestbranding=1&rel=0&showinfo=0"
             allow="autoplay; encrypted-media" allowfullscreen title="The Most Reliable Home Interior Furnishing Company in South India - DLIFE"> -->
    </div>
  </div>
</section>
```
- Heights: `.videoBx { height:285px }` base; 350 ≥575; 450 ≥768; 550 ≥992; **650px ≥1200**; **750px ≥1390** (iframe `width:100%; height:100%`). Measured at 1440: `#videoSec` 750px tall, `.videoBx` x60…1380 (1320×750). Measured at 390: section 285px, `.videoBx` x20…370 (350×285). **Inset inside `.container`, not full-bleed.**
- Active page: no overlay DOM (theme markup for overlay is commented out: `.contentBx` absolute inset 0 flex center, `.playBtn` 77px white circle @1390 with `triangle.svg` 19px, `animation:animatePlayBtn 2s linear infinite`, shadow 0 0 6px rgba(0,0,0,.2); `.Title` 54px @1390 bold uppercase white; `.watchBtn` 24px light white with 2px white underline ::after 10px below, hover text/underline purple; video plays in-place via YouTube iframe after 1s).
- Section sits directly between customerSec and factorySec with no extra padding (customerSec pb 100, factorySec pt 105).
- Gracewood HomeVideoBand.tsx + page.tsx:458–473:
  - `<section aria-label="Gracewood videos" className="relative isolate h-[300px] overflow-hidden bg-[#2b172c] text-white md:h-[430px]">` → **full-bleed** 300px mobile / 430px desktop vs D'LIFE **contained** 1320×750 at 1440 (285px at 390 close; 450 ≥768, 550 ≥992, 650 ≥1200, 750 ≥1390 target heights missing).
  - Uses latest landscape MP4 poster/frame; overlay gradient `from-black/80 via-black/45 to-black/35`; centered round play button `size-[74px] md:size-[88px] bg-white/95 text-[#814882] rounded-full shadow` with lucide Play 28/32, hover scale 110 + bg yellow `#fcc524` + text dark; label "Watch Our Story" 13/14px medium `tracking-[.22em]`; extra title line 13/14px white/75 under label (hidden <sm); bottom-left chips: IG handle link, duration pill, "All videos ↗" (all `rounded-full bg-black/40 backdrop-blur px-3 py-1.5 text-white/90 hover:bg-[#814882]`). Modal dialog on click `fixed inset-0 z-[85] bg-[#170d18]/95 backdrop-blur-sm`, close button round 44px, `<video controls autoPlay playsInline class="max-h-[76vh] w-full max-w-5xl rounded-[6px] bg-black">`, title/description/links below; Escape/body scroll lock handled ✓.
  - Parity recommendation: keep the accessible click-to-open modal (better than autoplay YouTube), but restyle the section to D'LIFE proportions: contained `.container-page` video frame `h-[285px] min-[575px]:h-[350px] md:h-[450px] lg:h-[550px] xl:h-[650px] min-[1390px]:h-[750px]` with poster/iframe filling it (rounded 0), play control 77px white circle with subtle pulse, optional 54px bold uppercase title + 24px light underlined "Watch Video" action, drop or de-emphasise the bottom meta pills (keep one unobtrusive IG link if brand wants). On mobile 285px height (currently 300) within 20px gutters.

### 3.9 factorySec (factory feature)
```html
<section id="factorySec">                               <!-- background:#f8f8f8; padding:105px 0 120px (>=1200) -->
  <div class="container">                               <!-- 60px gutters -> 1320 -->
    <div class="row">                                   <!-- align-items:center; bootstrap 12-col, margins -8px, cols padding 8px -->
      <div class="col-lg-5 col-md-12">                  <!-- 5/12 = 550px (+ gutters) -->
        <div class="factorySecLft" data-aos="fade-up">
          <div class="MainHead"><div class="Head">LARGE MODULAR FURNITURE FACTORIES</div></div>
          <div class="infoBx">
            <div class="textBx comnContentBox"><p>At D’LIFE, we believe …</p><button class="readBtn">Read more..</button></div>
          </div>
          <a href="#" class="btn ComnBtn hoveranim" data-bs-toggle="modal" data-bs-target="#pop"><span>Contact for Customized Home Interiors</span></a>
        </div>
      </div>
      <div class="col-lg-7 col-md-12">                  <!-- 7/12 = 770; .factorySecRit padding-left:42px @>=1200 -->
        <div class="factorySecRit"><div class="imgListing">     <!-- flex wrap; margin:-10px; children width:50%; padding:10px -->
          <div class="item"><div class="imgBx" data-aos="fade-up"><img width="631" height="631" src="unit-1-scaled.jpg" alt="dlife interiors factory"></div></div>
          <div class="item"><div class="imgBx" data-aos="fade-up"><img width="631" height="631" src="unit-2-scaled.jpg" alt=""></div></div>
        </div></div>
      </div>
    </div>
  </div>
</section>
```
Measured @1440:
- Section height 612px at y4238…4850; **padding 105px 0 120px** (95px 0 ≥992; 65px 0 ≥575; 45px 0 base); bg `#f8f8f8` ✓.
- Container content 1320; `.row` margins −8 → x52…1388; left col x52 w556.7 pad 8 → content **x60…601 (541px)**; right col x609 w779 pad 8 → factorySecRit padded left 42 → images list x649 (w741 incl. −10 margins). Row vertically centered (row 403px tall; left 403, right 367 at y4353).
- Heading: 33px @1200–1680 (29 ≥992, 27 ≥575, 24 base, 37 ≥1681), weight 400, uppercase, `#000`, left, margin-bottom 30px at ≥1200 (block 78px = 2 lines), no rule (MainHead not center).
- Body: `.textBx` = **line-clamp 6** (`overflow:hidden; display:-webkit-box; -webkit-line-clamp:6; -webkit-box-orient:vertical; margin-bottom:10px` ≤1680), only the first `<p>` shown, 16px/26px `#4c4c4c`, **justify**, margin-bottom 5px; measured paragraph box 179px tall (6 lines = 156px + …) y4551…4730; `.readBtn` **display:block** (visible even on desktop; 15px `#814882`, measured 80×18 at x60 y4712); click toggles `.mOres` → clamp removed + label "Read less".
- Button: `.btn.ComnBtn.hoveranim` left, `margin-top:55px` (well, after text box + readBtn; measured 270×45 at x60 y4785, 13px/500 padding 9px 20px, radius 8px, bg #814882, white, sweep on hover). No checklist, no second paragraph visible until Read more.
- Images: two `.item` columns width 50% (of 741) = 370.7 with padding 10px → **`.imgBx` 351×351** (x659 y4461 & x1029 y4461, **aligned tops, no vertical offset**; gap between images 20px); `.imgBx { display:flex; overflow:hidden }`; img `width:100%; height:100%; object-fit:cover; object-position:bottom; transition:.5s all`; hover `transform:scale(1.08)`. Reference images already contain the white caption text "Production Unit - 1"/"Production Unit - 2" bottom-right (≈14px) baked into the photos - no HTML caption, no gradient overlay, no shadow/border radius. Square (631×631 source).
- Responsive: ≤768 left column `margin-bottom:10px`; ≤576 heading centered; images stack 100% width at ≤576 (padding 1.5px), 2-up ≥576 (padding 5px <992); ≤576 `imgBx { height:auto }`; section padding 45px 0 at 390; text still clamp 6 + Read more; button 38px at 390 (measured); heading 24px/28px centered, 2 lines.
- Gracewood (page.tsx:497–573):
  - Section `bg-[#f8f8f8] py-11 md:py-20` = 80px top/bottom at ≥768 vs D'LIFE 105/120; height 615px measured (close by coincidence, y5018…5633).
  - Grid `container-page grid items-center gap-9 lg:grid-cols-12 lg:gap-10`; left `lg:col-span-5` (527px wide) right `lg:col-span-7` (752px incl gap), right inner `grid grid-cols-2 gap-4 sm:gap-5` (16/20px) → images 367×367, second image **`mt-6 lg:mt-10` = 40px lower** (offset) and whole card white bg + `shadow-[0_6px_24px_rgba(0,0,0,0.08)]` + hover zoom 1.05 (vs D'LIFE flush, no shadow, no offset, hover 1.08). Captions rendered as HTML overlay: bottom gradient `from-black/45 via-transparent`, tiny `text-[10px] md:text-[12px] font-medium uppercase tracking-[0.16em]` bottom-right ("UNIT 1 · CNC", "UNIT 2 · ASSEMBLY"). D'LIFE has no overlay/caption markup (image or optional 14px plain text).
  - Heading `dl-heading-left` 28px/36.4 (D'LIFE **33px** at 1440, normal line-height ≈78px box for 2 lines); body **both paragraphs rendered fully** (`text-[14px] md:text-[15px] leading-[1.78]`, left aligned, 16px gaps) - no clamp, no Read more button; extra **3-item checklist** (`ul mt-5 space-y-2.5 text-[14px]` with purple Check icons 16px) not in D'LIFE; CTA `mt-6 h-auto min-h-[42px] px-5 py-2.5 text-[13px]` measured 42px with shadow (D'LIFE 45px at left, no shadow, margin-top 55px).
  - Mobile 390: ours heading left 2 lines 28px? (`dl-heading-left` at 390 = clamp 1.35rem.. = 21.6px? measured screenshot ~22px) vs D'LIFE 24px centered; ours checklist visible; images 2-up with second offset 24px + captions tiny; D'LIFE images stacked full-width 350px squares (1-up ≤576), no offset, caption baked ~12px bottom-right; body clamp 6 + Read more.

### 3.10 blogs (Latest Blogs)
```html
<section id="blogs">
  <div class="container">
    <div class="headingSec MainHead">
      <div class="Head" data-aos="fade-right">LATEST BLOGS</div>
      <a href="/blog/" class="blogBtn hoveranim" data-aos="fade-left"><span>View All Blog</span></a>
    </div>
    <div class="owl-carousel owl-theme blogSlider">
      <div class="item" data-aos="fade-up">
        <a href="/blog/interior-designers-in-mumbai-cost/" class="blogBx">
          <div class="imgBx"><img width="513" height="255" …></div>
          <div class="contentBx">
            <div class="title">Interior Designers in Mumbai (2026): 2BHK and 3BHK Interior Cost, Experience Centres and Real D’LIFE Homes</div>
            <div class="dflx"><div class="date">December 08, 2026 </div></div>
          </div>
        </a>
      </div> ×5
    </div>
  </div>
</section>
```
Measured / CSS @1440:
- Section `padding:75px 0 90px` (60px 0 ≥575; 45px 0 base).
- `.headingSec.MainHead`: flex, justify-between, align center, margin-bottom **30px** (16 base, 22 ≥575, 30 ≥992); heading `.Head` 40px at 1200–1440 (36 ≥992, 32 ≥575, 28 ≥468, 24 base), weight 400, `#000`, uppercase, `padding:0; margin:0; width:fit-content; background:none` (left aligned, no hairline).
- `.blogBtn.hoveranim`: `min-width:148px; height:45px; border:2px solid #bbb; background:transparent; color:#000; font-size:16px; display:flex; center` at ≥992 (128×38 → 14px ≥575; 104×30 → 12px base); hover border `#814882` and span color `#814882` + `.hoveranim` light-purple sweep (`#996c9a`) behind.
- Carousel: `.blogSlider` Owl loop true, autoplay 3500, smartSpeed 500, hover pause, nav/dots false; shipped JS config `items:1,margin:10` base → 2 items m15 ≥576 → 2 m20 ≥768 → 3 m25 ≥992 → 3 m35 ≥1200 → 3 m50 ≥1551. **Reference 1440 screenshot shows 5 cards across** (x≈60…345, 352…540, 560…750, 868…1060, 1088…1380 with dates at x60, 385, 560, 868, 1088) - treat 5-up at desktop as the visual target.
- `.blogBx`: block, no bg/shadow/radius. `.imgBx { height:180px; overflow:hidden }` → 210 ≥768 → **255px ≥1200**; img `width:100%; height:100%; object-fit:cover; transition:.6s all`; `.blogBx:hover .imgBx img { transform:scale(1.08) }`.
- `.contentBx .title`: `padding:0; margin:12px 0 8px; font-size:16px; font-weight:400 (inherited); color:#1c1c1c; line-height:normal; overflow:hidden; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical` → 18px @768–1199 (margin 16/12) → **20px, margin 24px 0 18px @1200–1440** → 22px, 34/26 ≥1441 → 24px, 42/32 ≥1681. Title does **not** change colour on hover.
- `.dflx`: `display:flex; flex-wrap:wrap; justify-content:space-between; padding-top:8px; border-top:1px solid #e6e6e6` → padding-top 10 ≥768 → **15px ≥1200** → 20px ≥1441. `.date { font-size:13px; color:#814882 }` → 14 ≥768 → **16px @1200–1440** → 17 ≥1441 → 18 ≥1681; date format "December 08, 2026" (month day, year). **No read-time / category / separate footer outside `.dflx`**; date alone under hairline.
- Mobile: Owl 1-up slider at <576 (card width 330, image 180px, title 16px, date 13px purple, loop autoplay 3500). Reference 390 tiles: our mobile screenshot? D'LIFE blog cards in mobile screenshot tile5/6 not captured with images but CSS gives the values.
- Gracewood (page.tsx:575–621 + lib/home.ts + fetch line 57):
  - Section `bg-white py-11 md:py-20` (80/80 vs 75/90); header row `mb-7 md:mb-9` (28/36 vs 30); heading `dl-heading-left` = **28px** (D'LIFE 40px); button `dl-outline-btn` 148×45 border 2 #bbb 16px ✓ size/typography, hover border/color purple but **no `.hoveranim` sweep**; no fade-right/left reveal on heading row (uses Reveal right/left distance 80 ✓).
  - Data: `getBlogPosts({ limit: 4 })` in page.tsx:57; block default `limit: 3` in HomePage.ts/blogs normalize/home.ts seed → renders **3 cards** (DB likely 3–4 posts). Must fetch ≥5 (e.g. `limit: Math.max(5, block.limit)`) and set default `limit: 5` (max 6).
  - Grid `AutoRail` `.snap-rail`: at ≥1024 = 3-column grid gap 24px → cards 421px wide; at mobile = horizontal snap rail (84% card) auto-advancing every 3.5s ✓ concept vs D'LIFE loop 1-up slider.
  - Card: image wrapper `aspect-[16/10]` → 421×263 at 3-col (target fixed `h-[255px]` at ≥1200 in 5-up ≈244px wide cards); hover image scale 1.08 duration 500 (D'LIFE .6s) ✓; title `mt-4 text-[16px] leading-snug text-[#1c1c1c] font-normal group-hover:text-[#814882] lg:text-[19px]` → 19px (D'LIFE **20px**, margins 24/18, no hover color); meta row `mt-3 flex items-center justify-between border-t border-[#e6e6e6] pt-3 text-[12.5px] text-[#4c4c4c]` with `<span>{formatDate(post.publishedAt)}</span>` (date "18 December 2026", **grey 12.5px** vs D'LIFE purple 16px "December 08, 2026") and `{readTimeMinutes} min read` right (D'LIFE none).
  - So target: 5 cards at desktop (acceptable: 5-up grid ≥1200; autoplay loop slider when more than 5), card image 255px, title 20px regular #1c1c1c margin 24px 0 18px, rule #e6e6e6 pt-15px, date 16px #814882 only, heading 40px, button sweep, section py 75/90.

---

## 4. Cross-cutting comparison matrix (Gracewood today → D'LIFE target @1440 unless noted)

| Area | Gracewood today (measured / code) | D'LIFE target | File(s) |
|---|---|---|---|
| Container | max-w 1380 + 15–30px gutter | fluid; 20px gutter <768, 60px ≥768, 100px ≥1441 | `globals.css:151` |
| Section headings | `.dl-heading` 28px, hairline inset 60px, pad 28px; left always 28px | 28 default / 40 process+customers+blogs / 33 factory; hairline full-bleed; pad 40px; accent 400 | `globals.css:188–259`, `page.tsx` |
| Primary buttons | 42–44px, 14px, purple shadow | 45px, 13px/500, pad 9px 20px, radius 8px (5px <468), no shadow; sweep #996c9a .6s | `Button.tsx:8–31`, `page.tsx` |
| Header desktop | 101px; purple-less transparent logo cell w/ white circle; 17px nav; 4 chevrons; hamburger 60px 2px lines | purple 160×101 logo block white logo; 17px @1340–1440; chevrons only on 3 dropdowns (12px); hamburger 50px item/40px btn, 1px lines | `HeaderClient.tsx:158–432`, `Logo.tsx` |
| Utility strip | 12.5/13.5px, left meta cluster + right ticker + Call Now w/ chevron + search | right-aligned 14px ticker + Call Now (25px circle, 14px, no chevron/search); dropdown 10px rows | `HeaderClient.tsx:198–278` |
| Sticky header | desktop ✓ white 60px; **mobile hidden -100%**; logo circle 54px | desktop white 60px w/ purple 160×60 logo block; mobile fixed purple bar w/ shrunk white logo block | `HeaderClient.tsx:90–96,158–174` |
| Mobile header/menu | logo card 152×84 ✓; no hamburger <1024; drawer 343px with header/search/CTA | logo card 152×84; purple strip + 60px hamburger @469–991; drawer 330px (`100vw−60px`), items 20px `12px 40px`, sublinks 14px `5px 50px`, X 50px | `HeaderClient.tsx:428–596` |
| Desktop rail | 73×228 card, 3 items (42px), border+shadow, 10px labels; btn 165×46 | 57×154 card, 2 items (36px; Call Back hidden), no border, 10px labels; btn 165×46, bottom −64px | `FixedRail.tsx:46–80`, `globals.css:299–313` |
| Mobile rail | centred vertically; 38px icons; tab py-6 | anchored bottom 190px (265px <468); icons 30px; tab pt 18/12, 13px/600/ls1px | `FixedRail.tsx:82–108` |
| Bottom nav | fixed 72px visible <1024; border+shadow; centred logo 72; spacer 74px white | visible **only <468**; 72px at 390 (65/72/78); white curved silhouette; logo 72; dark footer behind it (pb 125px) | `MobileBottomNav.tsx`, `layout.tsx:72–74`, `Footer.tsx` |
| Hero | 702 / 728 ✓; h1 600 60/69.6 drop-shadow, 3 lines; badge 274×50 shadow + lift; pause btn; 3 slides | aspect 2560/1249 (702.56); 500 60/75 1px shadow; badge ≈192×38 flat; 4 slides; dots ✓ 10px gap22 bottom50; no pause | `HeroSlider.tsx`, `page.tsx:99–135` |
| Stats | 273h; pt48/pb20; circles 134 gap≈75; 2-col@390 108px; active purple + shadow; title 20px | 296h; 55/35; 138px, 188 panels (48px gaps); 3-col@390 118px; active bg only; title 18px/500, sub 14px | `StatCircles.tsx`, `page.tsx:192–207` |
| Packages | 3-col gap 28, shadowed cards + lift + zoom; TitleBox 27px; meta + View Package + Compare CTA; mobile auto-rail | 3-up gap 12, no card shadow/zoom, shine only; TitleBox 35px/900 + 26px sub, 265×110; red diagonal strike; CPrice 25/unit 21; mobile stacked full-width | `page.tsx:209–279`, `globals.css:339` |
| Mosaic | 3-col 700h, 64/44 titles + tracking + drop-shadow, gradient; 36px button? 42 | 70/30 columns, 320/320/646, 80px titles, no tracking/shadow; 45px button | `page.tsx:149–178,281–338` |
| Process | 100px circles with 7px white ring; 32px lucide icons; 3-step arrow 7px, gaps; reset cycle; footnote; mobile 2-col grid | 100px (165 ≥1441) no ring; ~50px line-art svg; 18px chevron, line behind circles; cumulative; no footnote; mobile 3-up owl carousel | `CompletionSteps.tsx`, `page.tsx:340–362` |
| Editorial | white bg, 48px pad + 64 gap, 594/670 cols, caption overlay, 2 paragraphs, buttons both rows, left aligned 15/26.7 | #f8f8f8, 0 pad/gap, 660/660 (600 text) rows 502px, row1 no btn & no clamp, row2 130px scroll + btn, 16/26 justified, purple inline links, Read more mobile, row1 before mosaic on mobile | `page.tsx:364–436` |
| Testimonials | 456h py56; heading 31/500; 3 initials cards; perView 5; 170px pink circle; name 16/500; msg 13.5 quoted clamp; pause | 90/100 pad; heading 40/400; 6 photo cards; 6-up@1440 (2 mobile); 174px white-border circle; 40px badge no ring; name 20/400 mb8; msg 15 no quotes; dots | `TestimonialCarousel.tsx`, `page.tsx:137–147,438–456` |
| Video | full-bleed 430h / 300h; play 88px; chips; modal | contained 1320×750 @1440 (285→750 ladder); 77px play; title 54 + 24 underlined action (legacy overlay) / iframe | `HomeVideoBand.tsx`, `page.tsx:458–495` |
| Factory | py80; 28px h2; 2 full paragraphs + checklist; button 42 shadow; images 367 offset +40, shadow, tiny captions | 105/120; 33px h2; clamp 6 + Read more; no checklist; button 45 mt55; images 351 flush aligned, no shadow/offset, caption baked or 14px plain | `page.tsx:497–573` |
| Blogs | 3 cards, heading 28, date grey 12.5 + read time, title 19, card 421, aspect 16/10, py80, no sweep btn | 5 cards, heading 40, image 255h, title 20 regular (24/18 margins), date 16px purple only, pt15 rule, py75/90, sweep outline btn | `page.tsx:575–621`, `lib/home.ts`, `HomePage.ts` |
| Footer top | 610h; 23px h2; 11/12 tracked subtitle; address lines; 14px links; 6/3/3 no extra padding; accordions down-chevron, useful/quick closed | 947h; 20px h2/300, 16px subtitle rgba .5; 2-subcol showroom list 16px/500 city + 15px row; links 15px gap 10; col padding 30/70; plus/minus pseudo, showroom open | `Footer.tsx:123–184`, `FooterAccordion.tsx` |
| Footer bottom | bg #4c4c4c 78px ✓; logo 44 circle; text 13 white/85; center legal links; social 30px (2 icons); mobile white spacer | bg #4c4c4c 78px; logo 115×38 + 15px white text x60; no center links; social 34px (6 icons); mobile 192 dark pb125; logo hidden <992 | `Footer.tsx:186–222`, `layout.tsx:72–74` |

---

## 5. Prioritized fix list

Each item lists exact files/lines, target values, and CMS constraints. **P0 = first-viewport/shared-shell parity; P1 = high-visibility home sections; P2 = interaction/typography polish; P3 = mobile/detail refinements.**

### P0 - Shared chrome & first viewport

**P0-1 · Header logo block → solid purple 160×101 column (desktop) / white 152×84 (mobile)**
- Files: `src/components/layout/HeaderClient.tsx:177–195`, `src/components/layout/Logo.tsx`, `globals.css` (add `.dl-logo-*` helpers if useful), `src/components/layout/Footer.tsx` (reuse white logo), assets in `public/logo/`.
- Target: wrapper `w-[152px] min-[576px]:w-[175px] lg:w-[130px] xl:w-[160px] min-[1441px]:w-[200px] h-[84px] min-[576px]:h-[95px] lg:h-auto lg:self-stretch shrink-0 flex items-center justify-center bg-white lg:bg-[#814882]`; logo inside: mobile white-bg purple version width 120px (135 ≥576); desktop **white logo width 110px (lg) / 130px (xl) / 155px (≥1441)**; remove the white circular badge, `rounded-full bg-white shadow ring-1` wrapper and `p-[9px]` padding. On scroll (`scrolled && lg`): block height naturally 60px (`self-stretch`, TopMenu removed) and logo width stays 130px (or scale to 110px); mobile sticky keeps white block with width 160/140 per CSS (see P0-4).
- Needs asset: a **white monochrome GW logo SVG/mark** (public/logo/gracewood-logo-white.svg) and a purple-tinted mobile wordmark or reuse current GW mark if brand allows; do not tint the gold logo with CSS filters. This is brand-dependent - if a white lockup is unavailable, use the existing GW mark in white circle but fill the column with `#814882` so the block geometry/colour parity is still achieved.
- CMS: none.

**P0-2 · Utility top strip → right-aligned 14px ticker + Call Now (no left meta cluster, no search)**
- File: `HeaderClient.tsx:198–278`; optional CMS: `SiteSettings.tickerCities` already drives the ticker.
- Target: keep `hidden lg:flex h-[41px] items-center justify-end gap-0 border-b border-white/20 text-[14px] min-[1551px]:text-[15px] text-white`; ticker `<p class="m-0 leading-[26px] text-white">{citiesText with " - " separators, no uppercase overrides or keep CMS text}</p>`; Call Now button `ml-[25px] flex h-[25px] items-center text-white` with `25px` `#814882` circle + 11px phone SVG + `ml-2.5 text-[14px] min-[1551px]:text-[15px] uppercase` label, remove the ChevronDown (or keep with opacity 70 + smaller 12px) and remove the Search link (search already lives in drawer; optionally add to footer/Quick Links or keep a tiny icon if product insists, but parity = remove). Dropdown: white, `right-0`, translate-y 25px on hover, `px-[15px] py-3`, rows `text-[11px] leading-[15px] py-[2.5px]` (D'LIFE uses 10px; 11px is safer for readability) with city span `min-w-[80px] pr-[5px]` and phone. Remove locality/clock/email cluster (locality appears in footer/contact; if needed move into Call Now/contact). When scrolled the strip already unmounts ✓.
- Note: our top strip is currently driven by `hours`, `email`, `addressLines`, `citiesText`; keep those props for other pages but stop rendering the left cluster here. `Header.tsx` unaffected.

**P0-3 · Hero typography, badge, height and controls**
- Files: `src/components/home/HeroSlider.tsx:56–135`, `src/app/(frontend)/page.tsx:99–135`, `globals.css` (`.hero-content-in`).
- Target:
  - Section: `h-[728px] w-full overflow-hidden lg:h-auto lg:aspect-[2560/1249] lg:min-h-0 lg:max-h-none` (remove `lg:h-[78vh] lg:max-h-[760px] lg:min-h-[560px]`); keep `bg-[#2b172c] text-white`. At 1440 → 702.56px; at 390 → 728px.
  - h1: `text-[34px] font-medium leading-[1.25] sm:text-[44px] lg:text-[52px] lg:leading-[56px] xl:text-[60px] xl:leading-[75px] text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.5)]`; remove `font-semibold` and `drop-shadow-[...]`. Keep max-w ~800px and container `max-w-[1140px]` with left edge x=150 at 1440 (current `pt-[205px]` mobile matches D'LIFE's baked title y≈205 at 390; desktop `lg:pb-[145px]` keeps block bottom ≈558 → close to D'LIFE caption bottom 578; adjust `lg:pb-[135px]` if needed).
  - Badge Link: `inline-flex items-center justify-center rounded-[8px] bg-[#fcc524] px-[14px] py-[6px] text-[21px] lg:text-[24px] font-medium leading-[1.25] text-black shadow-none transition-colors duration-300 hover:bg-[#fcc524]` (remove shadow, translate hover, `hover:bg-[#ffd449]`; target box ≈38–40px tall); note `mt-2 text-[12px] text-white/90`.
  - Scrim: keep a *lighter* legibility scrim than current (e.g. `from-black/45 via-black/15 to-transparent` + bottom `from-black/35`) or none when CMS photos are pre-graded; D'LIFE has none beyond the header gradient.
  - Remove pause/play button (lines 125–132) and `hero-content-in` key/class on content (or make it a simple 300ms fade matching Bootstrap fade, no translate). Keep dots exactly as-is (`size-[10px] gap-[22px] bottom-[50px]`, active `#814882`, inactive white, hidden <576 ✓). Autoplay interval 2500 ✓.
- CMS: seed/DB currently has 3 slides. Add a 4th slide (or accept 3) by updating `src/scripts/seed-home-page.ts` (slides array) or editing Admin → Content → Home Page → Hero slider (the schema already supports `maxRows: 6`, `title/badge/note/href`). `applyTokens('{lowestPrice}')` still works for the badge (`Starting at {lowestPrice}*` → "Starting at ₹5.65 Lac*"). Existing DB content needs an admin edit or re-running `npm run seed:home` (destructive to edited content - prefer manual admin edit or a one-off migration).

**P0-4 · Mobile header/sticky behaviour + header container at 1441+**
- File: `HeaderClient.tsx:158–174, 280–432`; `globals.css` `--header-h` fine.
- Target:
  - Desktop container right/left padding at ≥1441: `min-[1441px]:px-[70px]` (currently `lg:px-10` only; 1440 unaffected). Logo width 200px at ≥1441 (see P0-1).
  - Remove `max-lg:-translate-y-full` from the scrolled header (line 164). When `scrolled` on `<lg`: render fixed `bg-[#814882]` bar `h-[75px] min-[469px]:h-[80px]` with the white logo card (`w-[140px] h-[70px]` ≤468, `w-[160px] min-[576px]:w-[170px] h-[75px] min-[576px]:h-[80px]`), logo width 105/115/125px, and the hamburger button (22px lines, 2px, middle 50%→100%, 60px hit area) at the right for `min-[469px]:flex lg:hidden`; at ≤468 keep logo visible in sticky (better usability than D'LIFE's hidden logo) or match D'LIFE exactly by hiding it (recommend keeping logo for brand).
  - Top (not scrolled) mobile for 469–1023: add a `flex-1 h-[84px] min-[576px]:h-[95px] bg-[#814882] min-[992px]:max-lg:h-[95px] items-center justify-end pr-5` strip containing the hamburger button (`min-[469px]:flex lg:hidden`), hidden at `max-[468px]:hidden` so at 390 the top bar remains just the white logo card (matching D'LIFE and the existing bottom-nav Menu trigger). Wire it to the same `setOpen(true)`.
  - Desktop sticky: keep purple logo block visible at 60px height via self-stretch (P0-1), nav text black; remove `lg:bg-transparent` on the logo cell.
- CMS: none. Ensure the mobile drawer remains reachable at 469–1023 via the new hamburger and at <468 via bottom-nav Menu.

**P0-5 · Footer bottom bar, mobile spacer, and mobile bottom-nav breakpoint**
- Files: `src/app/(frontend)/layout.tsx:71–74`, `src/components/layout/Footer.tsx:123–225`, `src/components/layout/MobileBottomNav.tsx`, `src/components/layout/FixedRail.tsx:82–108`.
- Target:
  - Delete `<div className="h-[74px] lg:hidden" />` from `layout.tsx`.
  - Hide `MobileBottomNav` at `min-[468px]:hidden` (replace `lg:hidden`), make inner `grid h-[72px] grid-cols-5 px-[15px] max-w-none` (items 20% full-width), remove `max-w-lg px-3`; keep white `bg-white` or add the D'LIFE curved silhouette (optional CSS `::before` with inline SVG data-URI); drop `border-t`/noise shadow or keep subtle `shadow-[0_-4px_20px_rgba(0,0,0,.08)]`. At ≥468 offer the header hamburger (P0-4) so navigation remains available.
  - Footer bottom: desktop container `px-0` inside container (x 60…1380 at 1440); logo `hidden lg:flex w-[95px] xl:w-[115px] min-[1441px]:w-[131px]` (white wordmark/mark SVG; if only mark available keep 44px but make white) + copyright `text-[15px] text-white` (16px ≥1441) `pl-3`; **remove the middle Privacy/Terms/RSS group** from the bar (optionally add `Privacy Policy` and `Terms` links to Quick Links list if needed for legal discoverability); social icons `size-[34px]` at 1200–1440 (`size-[30px]` lg, `size-[38px]` ≥1441) with 6 networks when configured in Site Settings (`facebook`, `instagram`, `youtube`, `linkedin`, plus Pinterest & WhatsApp - add `pinterest` field to SiteSettings if brand has one, or keep available 4 + WhatsApp; ensure all existing non-null socials render, DB currently has only IG & WA set); copyright `text-white` not `text-white/85`; bottom bar mobile `pb-[110px] min-[390px]:pb-[125px] pt-[15px]` so the dark background sits under the fixed nav and **no white spacer**.
  - FooterAccordion: switch chevron to `+`/`−` pseudo text at right (`after:content-['+']`, open `after:content-['−']`), heading button `text-[18px] font-light uppercase py-[22px] text-[#4c4c4c]`; set Useful Links & Quick Links closed by default ✓; wrap Showrooms in a client accordion that is **open by default** on mobile with the same `+`/`−` treatment (or keep always-open with `−` indicator). On mobile show Useful/Quick columns full-width stacked (current) - matches 390 reference.
  - FixedRail mobile: change wrapper to `fixed right-0 bottom-[190px] max-[467px]:bottom-[265px] top-auto translate-y-0 z-40 flex flex-col items-end lg:hidden` (no `top-1/2 -translate-y-1/2`), glass pill `px-[5px] py-3 gap-3` with 30px icon buttons (`size-[30px]`, phone 15px icon, WA glyph 22px), vertical tab `px-3 py-[18px] text-[13px] font-semibold leading-none tracking-[1px] rounded-l-[8px]`; ensure the glass `dl-rail-glass` has `border:0; box-shadow:none` on mobile (D'LIFE only translucent blur) while keeping contrast. Desktop rail: hide the Call Back item at `lg` (`hidden lg:flex` for WA + Mail only), shrink glass to `w-[57px] gap-3 px-[6px] py-[10px] min-[1441px]:px-[10px] min-[1441px]:py-4`, icon circles `size-9 min-[1441px]:size-10`, remove `border` and heavy shadow (`dl-rail-glass` in `globals.css` remove border; box-shadow optional subtle), keep `is-scrolled` tint `rgba(154,109,155,.8)`. WA icon wrapper should not force green circle bg if using the green glyph SVG (or keep green circle - minor brand call); remove `hover:-translate-y-0.5` on Free Estimate, use sweep or hover bg.

**P0-6 · Global container, heading system, primary button metrics**
- Files: `src/app/(frontend)/globals.css:150–297`, `src/components/ui/Button.tsx:8–31`, and `page.tsx` heading markup/section paddings.
- Target:
  - `.container-page { width:100%; max-width:none; margin-inline:auto; padding-inline:20px }` with `@media (min-width:768px){ padding-inline:60px }` and `@media (min-width:1441px){ padding-inline:100px }`. (This is global: verify other pages' grids at 768–1439 and ≥1441; all sibling audits assume D'LIFE gutters so it is the right system-wide move. If risk-averse, add `.container-dl` and apply to home/chrome first.)
  - `.dl-heading::before { left: calc(50% - 50vw); right: calc(50% - 50vw) }` (full-bleed hairline) with `.dl-heading` moved out of `.container-page` where feasible OR the 50vw trick; `> span { padding:0 1.5rem; }` mobile → `min-[1200px]:px-10`; base font-size 26px → 28 ≥468 → 30 ≥576 → 28 ≥1200 → 32 ≥1700; heading margin-bottom per section (`dl-heading` default 35px; packages `md:mb-[45px]`; rooms `md:mb-[70px]`; process mb-[35px]); `.dl-heading .accent { font-weight:400 }`; remove `text-wrap: balance` for `.dl-heading`/`.dl-heading-left` to preserve D'LIFE line breaks.
  - `.dl-heading-left` split: editorial stays 28px; factory add `.dl-heading-factory` `text-[24px] min-[575px]:text-[27px] lg:text-[29px] xl:text-[33px] min-[1681px]:text-[37px] leading-normal`; blogs add `.dl-heading-blogs` `text-[24px] min-[468px]:text-[28px] min-[575px]:text-[32px] lg:text-[36px] xl:text-[40px] leading-normal`.
  - `Button.tsx` primary: change size `md` to `min-h-[45px] px-5 py-2 text-[13px] gap-0 rounded-[8px]` and remove the purple shadow (`shadow-[0_2px_10px…]`) and `active:scale-[.98]` from the lining; home CTA overrides remove `h-[42px]`/`min-h-[42px]` so all are 45px; `rounded-control` handles 8px (D'LIFE 5px under 468 - optional `rounded-[5px] min-[468px]:rounded-[8px]`). Ensure `.btn-sweep` remains (`#996c9a`, 0.6s) and that button text nodes sit above `::before` (z-index handling: `.btn-sweep::before` has `z-index:-1`, parent `isolate` ✓ works).

### P1 - High-visibility home sections

**P1-1 · Packages section: card anatomy, copy cleanup, mobile stacked layout**
- Files: `src/app/(frontend)/page.tsx:209–279`, `src/app/(frontend)/globals.css:339–357`, `src/lib/format.ts` (add price parts helper), `src/lib/home.ts:76–85,202–208`, `src/globals/HomePage.ts` (packages fields), `src/scripts/seed-home-page.ts:37–43`, DB Home Page global content.
- Target:
  - Section: `pt-[35px] pb-10`; remove intro `<p>`; remove bottom CTA "Compare All Packages" block. Heading separate/outside container for full-bleed rule; margin-bottom 45px.
  - Rail: replace `<AutoRail className="lg:gap-7">` with desktop 3-col grid `lg:grid lg:grid-cols-3 lg:gap-3` (12px). For `<lg`: **stack vertically** `flex flex-col gap-0` with each card wrapped `py-[10px]`; below 769 1-up full width (`px-0`), 769–991 2-up wrap (`min-[769px]:grid min-[769px]:grid-cols-2 min-[769px]:gap-0 min-[769px]:px-[10px] min-[769px]:py-[10px]`); >992 = 3-up grid. Cards should be `h-full bg-white` no `shadow`, no `rounded`, no hover shadow/translate; keep Reveal for AOS fade-up (D'LIFE uses `data-aos="fade-up"` on each item ✓).
  - Anchor: `group flex h-full flex-col bg-white text-black`; image area: fixed height `h-[258px] min-[576px]:h-[266px] lg:h-[280px] min-[1441px]:h-[335px] min-[1600px]:h-[355px]` (replace aspect-[536/358]); remove zoom child wrapper and the dark gradient scrim; keep `.pack-shine` but adjust gradient to `linear-gradient(to right, rgba(255,255,255,0) 0%, rgba(255,255,255,0.5) 100%)` (currently transparent→0.8→transparent; D'LIFE 0→.5), width 50%, skew −25deg, animation .95s, opacity .7 ✓.
  - TitleBox: `absolute inset-x-0 bottom-0 mx-auto flex w-fit min-w-[192px] min-h-[80px] items-center justify-center bg-white/65 px-[13px] pb-[10px] pt-[18px] text-center uppercase text-black min-[576px]:min-w-[235px] min-[576px]:min-h-[100px] lg:min-w-[265px] lg:min-h-[110px]`; inside `flex flex-col items-center py-1`; eyebrow/Sub `text-[17px] min-[576px]:text-[20px] lg:text-[23px] xl:text-[26px] font-normal leading-none` (only if `pkg.eyebrow` present; alter Packages CMS field label/default if needed); title/Main `text-[23px] min-[576px]:text-[26px] lg:text-[30px] xl:text-[35px] font-black leading-none` (Roboto 900 already loaded in layout.tsx ✓; note `dl-heading` h3 default weight 500 overridden).
  - CBox: `px-[15px] pb-[28px] pt-[22px] lg:pb-[35px] lg:pt-[25px] text-center`; add bottom-only shadow via pseudo/absolute layer `before:absolute before:inset-x-0 before:bottom-0 before:h-[225px] before:shadow-[0_3px_25px_rgba(0,0,0,0.1)] before:pointer-events-none` on the CBox wrapper (with CBox `relative`; anchor shouldn't clip because wrapper must not have overflow-hidden; if needed place shadow on a wrapper div below image: D'LIFE applies to `.CBox` which is a normal block after image).
  - Price row: `mb-[5px] flex items-center justify-center`, label `mr-[15px] text-[14px] min-[576px]:text-[17px] xl:text-[15px] uppercase text-[#4c4c4c]`; build `Price` component that splits `formatLakh` output into `<span class="font-['Source_Sans_Pro',sans-serif]">₹</span><span>{amount}</span><span class="ml-2 …">{unit}</span>` (Source Sans Pro can be loaded via next/font in layout or approximate with sans-serif; optional). APrice: `relative flex items-baseline text-[#4c4c4c] text-[17px] min-[576px]:text-[20px] lg:text-[23px] xl:text-[22px]` (D'LIFE override at 1200–1440 = 22px), unit `text-[11px] min-[576px]:text-[13px] lg:text-[15px] xl:text-[17px] ml-2`; strike pseudo `after:absolute after:left-0 after:top-1/2 after:h-[2px] after:w-full after:bg-[#d80f0f] after:rotate-[10deg] after:-translate-y-1/2 after:content-['']` (remove `line-through`). CPrice: `flex items-baseline font-semibold text-[#814882] text-[21px] min-[576px]:text-[24px] lg:text-[27px] xl:text-[25px]`; unit `font-normal text-[14px] min-[576px]:text-[16px] lg:text-[19px] xl:text-[21px] ml-2`.
  - Txt: show tagline as `mt-0 text-[12px] min-[576px]:text-[13px] lg:text-[14px] min-[1441px]:text-[16px] uppercase text-black` (or keep normal-case if brand prefers; D'LIFE target uppercase). Remove meta line (`pkg.bhk`/people/save) and the "View Package" span/Arrow; the whole card is the link ✓.
- CMS constraints: `HomePage.ts` packages block currently has `intro`, `ctaLabel` (default 'Compare All Packages'), `ctaHref`. Remove the rendered CTA/intro but either (a) keep the fields (harmless, invisible) and clear defaults in `HomePage.ts` / `seed-home-page.ts` / `DEFAULT_HOME_BLOCKS` to empty strings, or (b) remove fields from the block definition with a Payload migration. Existing saved Home Page global in Postgres has `cta_label = 'Compare All Packages'` (see `src/migrations/20261218_200000_add_home_page_builder.ts:96`) - since we stop rendering it, no data migration needed for visuals; update `HomePage.ts` defaults + `src/scripts/seed-home-page.ts` + `src/lib/home.ts` (`ctaLabel: b.ctaLabel || ''`, omit button if empty) for future seeds. Package `eyebrow` lives on the Packages collection; DB has 3 packages ✓. If limit > 3 is set by admin, D'LIFE behavior at >3 items is an autoplay carousel; with 3 packages the grid is static.

**P1-2 · What We Do mosaic geometry and titles**
- Files: `src/app/(frontend)/page.tsx:149–178, 281–338`.
- Target:
  - Desktop grid: build two columns `lg:flex lg:items-stretch` with left `w-[70%]` containing `grid grid-cols-2 gap-[6px]` (kitchen `col-span-2 h-[320px] min-[1681px]:h-[380px]`, bedroom/living `h-[320px] min-[1681px]:h-[380px]`), right `w-[30%]` dining `h-[646px] min-[1681px]:h-[766px]`; outer gap 6px (`gap-[6px]`, use padding/parent gap 6px so inner gap also 6px - e.g. `lg:grid lg:grid-cols-[70%_30%] lg:gap-[6px]` with left `grid grid-cols-2 gap-[6px]`). At 1440 container 1320 → left 922 (kitchen 922×320; bed/living 458×320), right 392×646. Or CSS grid: `lg:grid-cols-[70%_30%]` wrapper with nested grid. For 1200–1439 use same 70/30 (D'LIFE does 70/30 from ≥1200); below 1200 use current stacked behaviour: left group full width (kitchen full width 320 high, bed/living 50% 320) then dining full width 275 high (D'LIFE 768–1199: lSide box 320, RSide 275; our current 2-col mobile grid is a reasonable <768 adaptation: kitchen col-span-2 h-[195px], bed/living h-[155px], dining col-span-2 h-[195px], titles 28px→32px at 390).
  - Titles: uniform `text-[28px] min-[390px]:text-[32px] min-[468px]:text-[46px] min-[576px]:text-[52px] md:text-[64px] lg:text-[80px] min-[1700px]:text-[97px] font-black uppercase leading-none tracking-normal text-white [text-shadow:none]`; hover `group-hover:text-[#814882]`; remove `tracking-[0.03em]`, `drop-shadow`, and the bottom gradient overlay (keep a very subtle scrim only if legibility fails with real photos; D'LIFE none).
  - Section: `pt-[25px] pb-5 min-[576px]:pt-[45px] min-[576px]:pb-[30px]`; heading wrapper outside container / full-bleed rule and `md:mb-[70px]`; CTA `ButtonLink` remove custom 42px class → standard 45px (13px/500, padding 9px 20px, no shadow), `mt-[15px] min-[468px]:mt-[35px]`; label "Talk to Our Design Consultant" ✓. Link to `/contact` is fine (D'LIFE opens modal; optional P3: wire to a consultation modal).
- CMS: `rooms` block resolves rooms by slug (kitchen/bedroom/living-room/dining-room) and falls back to `rooms[0..3]` if slugs missing - with the real DB rooms list verify slugs (`kitchen`, `bedroom`, `living-room`, `dining-room`); no schema change.

**P1-3 · Process timeline: heading size/margin, icons, connectors, no footnote, mobile carousel**
- Files: `src/components/home/CompletionSteps.tsx`, `src/app/(frontend)/page.tsx:340–362`, `src/globals/HomePage.ts` (process note), `src/lib/home.ts:94–105,210–216`, `src/scripts/seed-home-page.ts:45–57`.
- Target:
  - Section `pt-[20px] pb-[25px] min-[576px]:pt-[30px] min-[576px]:pb-[45px]`; heading `.dl-heading` at 40px (h2 with `dl-heading-lg` but override `.accent` weight 400; padding 40px; full-bleed rule; mb 35px).
  - Remove the rendered note paragraph (keep CMS `note` field optional but default `null`/empty; existing DB has the note string seeded - stop rendering `block.note` or only render if explicitly enabled; for parity remove from render and set default '' in `HomePage.ts`/seed/home.ts).
  - Steps desktop: container full 1320 (remove `max-w-[1280px]`), 5 equal `flex-1`; circle `size-[94px] min-[992px]:size-[100px] xl:size-[100px] min-[1441px]:size-[165px]`, remove `shadow-[0_0_0_7px_#fff]`; border `border-[#707070]`, active/hover `bg-[#814882]`; icon: custom inline SVG line-art (design/drawing/factory/delivery/handover) rendered with `currentColor` at `w-[36px] min-[576px]:w-[40px] min-[1441px]:w-[75px]` (~50px at 1440), inactive `text-[#1a1a1a]`, active `text-white`; labels `mt-[25px] text-[15px] leading-[22px] font-light text-black min-[1441px]:text-[21px] min-[1441px]:leading-[28px]` (no max-w 205 where it forces 3 lines; allow natural 2 lines; active color black not #212529; keep `<br/>`-like two-line break by CMS line? optional `text-balance` or max-w-[180px] at 1440).
  - Connector: `.Progrs` container centered at circle vertical centre (`top: 36.5px` at 1440 for 100px circle… careful: with current flex li, `top: calc(50px - 14px)` = 36px at 1440, `min-[1441px]:top-[75.5px]` for 165px): absolutely position full-width black 1px line from previous circle edge to next circle edge (left: `calc(50% + 56px + 18px)`? Simpler accurate D'LIFE geometry: `.Progrs` spans `left: calc(100% - 125px); width: calc(100% - 75px); top: 36.5px; height:28px; z-index:0` inside each li, with circles `z-index:2` and the `.Progrs` line `::before` 1px black centered at `top:50%`; measured from D'LIFE: li width = 264, `.Progrs` left = 139 → starts 15px left of li end, width 189 → ends 60px into next li; circles 100 centered in 264 (left 82..182), so line starts at x=221? relative; whichever, visually the line/arrow sits between circle edges without 12px gaps). Implement: `absolute left-[calc(50%+50px)] right-[calc(-50%+50px-18px)] top-[49px] h-px`? Cleanest parity: replicate D'LIFE's `.Stepper` with fixed flex li widths equal (each li `relative flex-1`), line `absolute top-[calc(50%-?)]` spanning from `left: calc(50% + 52px)` to `right: calc(-50% + 52px)` (i.e. `width: calc(100% - 104px); left: calc(50% + 52px)`) at circle center y = 50px − 0.5px; black `bg-black`; inner purple fill `origin-left scale-x-0 → scale-x-100 transition-transform duration-[3000ms] ease-linear`; arrow: `absolute -right-[9px] top-1/2 size-[18px] -translate-y-1/2 rotate-45 border-r border-t border-black bg-white?` D'LIFE arrow is open chevron (no bg) `border-r border-t 1px`; on active, `border-[#814882] delay-[3000ms]`; circles `relative z-[2]`. Since `.Progrs` line passes behind circle with `z-index` no white ring needed if line starts at circle edge. For ≥1441 scale offsets for 165px circle (±82.5px).
  - Behavior: keep cumulative activation, consider not resetting to 0 (match D'LIFE cumulative; but resetting gives a looping animation; D'LIFE's own JS effectively leaves all active - parity = keep all active after fill; low risk either way). Keep reduced-motion guard ✓. Keep hover state? D'LIFE hover turns circle purple + icon white ✓ add `group-hover/step` if easy.
  - Mobile (<lg): D'LIFE is a horizontal 3-up carousel (Owl items 3 at ≥400, auto 6s, rewind, 3 visible at once; labels 12–14px on ≤576 ≤468). Replace the 2-col grid + 5th centred item with a horizontal scroll-snap/auto-advance rail showing 3 steps per view (`flex overflow-x-auto snap-x`, each `w-1/3 shrink-0`, 84px circles, 13px labels) or a 3-up grid that pages 3-at-a-time with auto-advance every 6s. At minimum switch `grid-cols-2` → 3 visible per slide; no footnote.
- CMS: `steps` array supports 2–6 rows, titles + icon enum (`design|drawing|factory|delivery|handover`) - keep icon keys; replace Lucide map in `CompletionSteps.tsx` with 5 inline SVG components (`Record<HomeStepIcon, ...>`) so admin editing keeps working. Titles seeded in DB include "&" variants ("Talk to our Interior Designer & Get an Estimate") - D'LIFE breaks into two lines via `<br/>`; add optional `line1/line2` split or CSS `max-w`/`text-balance` (don't change CMS schema unless needed).

**P1-4 · Editorial rows (FlxSection) rebuild**
- Files: `src/app/(frontend)/page.tsx:364–436`, `globals.css` (new `.flx-*` classes if not Tailwind), `src/globals/HomePage.ts` (editorial rows: `imageCaption`, `ctaLabel`), `src/lib/home.ts:106–118,217–237`, `src/scripts/seed-home-page.ts:58–75`.
- Target (desktop ≥1200):
  - Wrapper `<section aria-label="About Gracewood Industry" className="bg-[#f8f8f8]">` (no vertical padding, no space between rows, no `container-page` on the section - each row uses container-page).
  - Each row: `<div className="container-page"><div className="flex flex-wrap">` with image div `w-full lg:w-1/2 min-[1200px]:w-1/2` order: row 1 (odd) image right (`flex-row-reverse` or place image second in DOM with `lg:order-2`), row 2 image left. Image: `w-full h-auto max-h-[260px] min-[992px]:max-h-[450px] min-[1200px]:max-h-none object-cover aspect-[895/680]` (`aspect-[895/680]` gives 660×501.8 at 1440 ✓; no border radius, no shadow, no zoom, no caption overlay - **remove the `imageCaption` gradient/label overlay from rendering**).
  - Text half: `w-full lg:w-1/2 flex flex-col justify-center py-[45px] min-[1200px]:py-[25px]` + row 1 `min-[1200px]:pr-[60px]` and row 2 `min-[1200px]:pl-[60px]` (so inner width 600 at 1440; content left x=60 row1 / x=780 row2 ✓). Heading: `text-[26px] min-[468px]:text-[28px] leading-normal normal-case? font-normal uppercase text-black text-left mb-[35px]` (D'LIFE 28px; keep uppercase as brand headings; for mobile row1 center heading style optional). Paragraphs: `text-[16px] leading-[26px] text-[#4c4c4c] text-justify mb-0` with prose-like inline links styled `text-[#814882] underline` (for Gracewood CMS plain-text bodies, auto-link known city/room names? optional enhancement; or add a Lexical/rich-text field - see CMS below). Combine paragraphs with `space-y-0`? D'LIFE `.RitSec p { margin:0 }`: if CMS body has 2 paragraphs, render first paragraph in the main body; for row 2 wrap body in `max-h-[130px] overflow-auto pr-3` (desktop) and add mobile `line-clamp-6` + Read more toggle (client component needed; convert editorial row to a small client component `EditorialRow` or add `ReadMore` client wrapper).
  - Buttons: **render CTA only for rows beyond index 0** (or add `showCta` CMS checkbox default false for first row); style `mt-[55px]` left, standard 45px `ButtonLink` (13px/500, px-5, no shadow, hoveranim). Row 1: no CTA.
  - Mobile (<1200): widths 100%, section bg #f8f8f8, image `max-h-[450px]` (≥992) / 260px (<992) with no caption; text `py-[40px] min-[468px]:py-[45px]`.
  - Mobile ordering parity (optional P2): add a compact mobile-only first editorial row before the mosaic (or accept that Gracewood keeps editorial after process on mobile). If matching D'LIFE strictly: implement a `FlxSectionMob` (`hidden max-[467px]:block`) placed before the rooms block in `page.tsx` render order only when an editorial block exists, showing heading + clamped paragraph (6 lines + Read more) + image, and on ≤467 hide the first row of the main editorial section; second row text only (hide image) - note this is driven by D'LIFE's markup quirk, not essential for brand UX. Recommend at least adding Read more clamp (6 lines) + toggle for mobile readability.
  - Heading mobile: D'LIFE row1 uses `.MainHead.Mob` 22px `#4c4c4c` span centered; row2 uses regular 24–26px centered; Gracewood can center heading on <576 and keep left on ≥576.
- CMS constraints: `editorial` block rows have `heading`, `body` (textarea, blank-line paragraphs), `image`, `imageCaption`, `ctaLabel` (default 'Book a Free Consultation'), `ctaHref`. For parity: `imageCaption` stops being rendered as overlay (keep field for backwards compatibility or remove from `HomePage.ts` via migration); field description "Photo (4:3 works best)" should become 895:680 ratio; default row 1 `ctaLabel` should be blank/hidden. `normalizeHomeBlocks` currently fills `ctaLabel: r.ctaLabel || 'Book a Free Consultation'` for every row - change to preserve empty/`null` and only default row index≥1 (or add `showCta`). Seeded DB content has `ctaLabel` on both rows and `imageCaption: 'Own Factory. Own Team.'`; since render ignores row-0 CTA and captions, no data migration strictly required, but update `seed-home-page.ts` and `HomePage.ts` defaults + clear the seeded row-1 caption/row-1 CTA in admin for cleanliness. Inline purple links in paragraph bodies would need either a rich-text field or a simple URL-marker convention; optional (skip if CMS effort > value).

**P1-5 · Testimonials: photo cards, 6-up, heading and typography**
- Files: `src/components/home/TestimonialCarousel.tsx`, `src/app/(frontend)/page.tsx:137–147, 438–456`, DB Testimonials collection (`photo`, `isFeatured`) + media uploads (data prerequisite), `src/globals/HomePage.ts` (testimonials block defaults), `src/lib/home.ts:119–126,238`.
- Target:
  - Section `py-[45px] min-[575px]:py-[65px] lg:py-[90px] lg:pb-[100px]`; heading `text-[22px] min-[468px]:text-[25px] min-[575px]:text-[28px] md:text-[32px] lg:text-[40px] font-normal uppercase leading-normal text-black text-center` with prefix span `text-[#814882] font-normal` (not font-medium) and countLabel copied "16000+"-style (Gracewood "500+" is fine; note D'LIFE has a space before SATISFIED CUSTOMERS; ours includes space ✓); margin-bottom 35px; ensure `countLabel` defaults non-empty (currently HomePage.ts default '500+', seed `countLabel: ''` → normalize `|| null` then page falls back to projectsStat '500+' - works; clean seed to '500+').
  - 6 items: seed 6 testimonials with real client photos (some `isFeatured: true`) in DB; page already passes `photoUrl` via `normalizeMediaUrl(one(t.photo)?.url)` ✓; remove initials fallback rendering or keep as fallback only when photo missing (pink bg should become white/neutral `#f3f3f3`; D'LIFE photo always present). Data prerequisite, not code-blocking.
  - perView: set desktop ≥1200 → **6** (match 1440 reference screenshot; alternatively 5 at 1200–1550 & 6 ≥1551 per shipped JS - choose 6-up at ≥1200 to match reference), 4 ≥992, 3 ≥575, 2 base; when `items.length <= perView`, render static 6-up flex/grid `justify-center gap` with no dots (6 cards at 1320 width → each ~206px; round 174px centered ✓; using CSS grid `grid-cols-2 min-[575px]:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 justify-items-center gap-x-5 gap-y-10` is simpler and responsive; when > perView use the sliding transform track as now with 6-up at ≥1200). Dots only when sliding; remove the pause button or keep it as a very subtle control (D'LIFE has none; recommend removing for parity unless a11y requirement - autoplay hover-pause still there and reduced-motion stops autoplay ✓).
  - Card: round `size-[132px] md:size-[145px] lg:size-[174px] rounded-full border-[7px] border-white bg-white shadow-[0_3px_20px_rgba(0,0,0,0.1)] mb-[20px]` (D'LIFE sizes 132/145/174; note ours currently 128/140/160/170); quote badge `absolute bottom-0 right-0 size-[28px] min-[575px]:size-[32px] md:size-[36px] lg:size-[40px] rounded-full bg-[#814882] shadow-none border-0` with inline white quote SVG at `w-[14px] … lg:w-[20px]` (remove white border and heavy shadow; use D'LIFE quote SVG path or keep curly quote glyph scaled to 20px but drop border). Photo img hover scale 1.08 duration 500 ✓. Name: `mt-0 mb-[8px] text-[16px] min-[575px]:text-[17px] md:text-[18px] lg:text-[20px] font-normal text-[#814882] leading-normal` (replace `mt-4 text-[15px] lg:text-[16px] font-medium`). Msg: `text-[13px] min-[575px]:text-[14px] lg:text-[15px] leading-normal text-[#4c4c4c]` line-clamp-2 (or 3), **remove the surrounding `“ ”` quotes**; strip trailing quotes from DB quotes if stored. Link to `/testimonials/{slug}` ✓.
  - Card width in slider: `style={{ flexBasis: `${100/perView}%` }}` with `px-2.5` (D'LIFE margin 20px → px-2.5 each side) at ≥1200.
- CMS: `testimonials` block `limit` default 6 ✓ max 12; `countLabel` default '500+' ✓; DB currently has only 3 testimonials with no photos → need content seeding via Admin or script (Videos/Testimonials collections not in home migration). Include in fix acceptance: `GET /api/testimonials?limit=10` or DB check `select count(*), count(photo_id) from testimonials`.

**P1-6 · Blogs: 5 cards, heading 40, card typography/date**
- Files: `src/app/(frontend)/page.tsx:57, 575–621`, `src/globals/HomePage.ts` (blogs limit default 3 → 5), `src/lib/home.ts:51,146–153,249`, `src/scripts/seed-home-page.ts:90`, DB blog posts (need ≥5), `src/lib/format.ts` (date formatting optional).
- Target:
  - Data: `getBlogPosts({ limit: Math.max(5, block.limit) })` (line 57) or simply `limit: 8`; default `limit` 5 in `HomePage.ts` field defaultValue, `normalizeHomeBlocks` (`b.limit ?? 5`), `DEFAULT_HOME_BLOCKS`, seed. Ensure DB has ≥5 published posts (currently 3 shown; screenshot shows 3; check `posts` table).
  - Section `py-[45px] min-[575px]:py-[60px] lg:pt-[75px] lg:pb-[90px]`; heading row `mb-4 min-[575px]:mb-[22px] lg:mb-[30px]`; h2 `text-[24px] min-[468px]:text-[28px] min-[575px]:text-[32px] lg:text-[36px] xl:text-[40px] font-normal leading-normal uppercase text-black` (use new `.dl-heading-blogs`); button `dl-outline-btn` keep 148×45 16px border 2 #bbb, add sweep: class `btn-sweep` or `hoveranim` with `[--sweep-color:#996c9a]` and ensure label text stays purple/above sweep (D'LIFE span #814882 on hover while sweep #996c9a paints behind); optional subtle if sweep hurts contrast.
  - Layout: replace `<AutoRail>` 3-col with `grid grid-cols-1 gap-x-[35px] gap-y-10 min-[576px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5` (5 across ≥1280; at 1200–1279 3 or 5 with smaller gaps; simplest `lg:grid-cols-5 lg:gap-x-[25px]`), i.e., 5 cards at 1440 each ~(1320−4×25)/5 = 244px; on mobile keep `AutoRail` horizontal snap rail (D'LIFE autoplay 1-up slider loop 3500; ours auto-advance works) or switch to 1-up horizontal slider; at sm 2-up grid? D'LIFE JS has 2 items at 576–991 in a loop slider; ours horizontal rail shows 84% card at sm - acceptable, or grid 2-col with autoplay not needed.
  - Card: `<Link className="group block h-full">`; image wrapper `relative h-[180px] overflow-hidden bg-sand md:h-[210px] lg:h-[255px]` (remove aspect-[16/10]); image scale hover 1.08 duration-[600ms] ✓; title `mt-3 mb-2 text-[16px] font-normal leading-normal text-[#1c1c1c] md:mt-4 md:mb-3 md:text-[18px] lg:mt-6 lg:mb-[18px] lg:text-[20px]` remove `group-hover:text-[#814882]`; footer `mt-0 flex items-center justify-between border-t border-[#e6e6e6] pt-2 md:pt-2.5 lg:pt-[15px]` (remove `mt-3`, `text-[12.5px]`); date `<span className="text-[13px] text-[#814882] md:text-[14px] lg:text-[16px]">{formatDate(post.publishedAt)}</span>`; remove read-time span. Optionally change date formatting to US-style "December 08, 2026" (`Intl.DateTimeFormat('en-US', { month:'long', day:'2-digit', year:'numeric' })`) for exact parity; brand content otherwise.
- CMS constraints: blogs block fields unchanged (`heading`, `buttonLabel`, `buttonHref`, `limit` max 6); update `defaultValue: 5` in `HomePage.ts` and `src/lib/home.ts`/seed. Existing DB global has `limit: 3` → because page renders `blog.docs.slice(0, block.limit)`, **you must also update the saved Home Page global's blogs limit to 5** (admin edit or migration `UPDATE` or re-seed; re-seed overwrites other admin edits, so prefer a targeted update/migration or admin). Ensure 5 published posts exist; if fewer, temporarily render `Math.min(5, available)`.

**P1-7 · Factory section: clamp/Read more, images alignment, heading 33px, no checklist**
- Files: `src/app/(frontend)/page.tsx:497–573`, `src/globals/HomePage.ts` (factory checklist/body), `src/lib/home.ts:135–145,240–248`, `src/scripts/seed-home-page.ts:78–90`, `src/components/ui/Button.tsx` via page CTA classes.
- Target:
  - Section: `bg-[#f8f8f8] py-[45px] min-[575px]:py-[65px] lg:py-[95px] xl:pt-[105px] xl:pb-[120px]`; inner grid 12 cols `items-center` (keep `container-page`); left `lg:col-span-5`; right `lg:col-span-7 min-[1200px]:pl-[42px]` - avoid extra gap on top of 12-col (current `gap-9 lg:gap-10` adds 40px; D'LIFE uses bootstrap row gutters 16px total+42px padding; approximate with `lg:gap-0` + right `pl-[42px]` and left/right `px-2` inside a 12-col grid or simply keep 12-col with `gap-0` and add `lg:pl-10 xl:pl-[42px]`; measured target: left content 541px, right images block 741px at 1440). Simple approach: `grid lg:grid-cols-[5fr_7fr] lg:gap-0 items-center` with left `lg:pr-[17px]` and right `lg:pl-[50px]` (or match D'LIFE bootstrap numbers: row margins −8, cols pad 8 → content widths 541/742 with 48px visual gutter? measured images start x659 while left ends 601 → 58px gap). Use `lg:grid-cols-[541fr_741fr] lg:gap-x-[58px]` at 1440-equivalent proportions via fr.
  - Heading: `text-[24px] min-[575px]:text-[27px] lg:text-[29px] xl:text-[33px] min-[1681px]:text-[37px] leading-normal font-normal uppercase text-black mb-[10px] min-[575px]:mb-[15px] lg:mb-[22px] xl:mb-[30px] text-center min-[576px]:text-left` (new `.dl-heading-factory`).
  - Body: render **first paragraph only** with 6-line clamp on ≤1680 (`line-clamp-6` + `overflow-hidden` on the wrapper, `text-[16px] leading-[26px] text-[#4c4c4c] text-justify mb-[5px]` on ≥768; base 15px/22px, ≥1200 16px/26px). Add a client `ReadMoreText` component (or a small client wrapper) that toggles clamp off and label "Read more.." ↔ "Read less", button `block text-left text-[15px] text-[#814882] transition-[letter-spacing] duration-[400ms] hover:tracking-[1px]` visible at all sizes inside factory section. On desktop default clamp 6 lines; D'LIFE hides 2nd paragraph even when expanded? toggle `.mOres` removes clamp on all p, second `<p>` `display:none` unless `.mOres` (`.comnContentBox p { display:none } p:first-of-type { display:-webkit-box }` at ≤578 only, desktop textBx clamps the box as a whole so expansion reveals everything inside `.textBx` if paragraphs rendered). Simplest: render all paragraphs inside clamped container `line-clamp-6` → expand removes clamp.
  - Remove checklist `<ul>` from render (D'LIFE none) or keep field in CMS but don't render on home; update defaults/seed (currently seeded with 3 checklist items in DB - harmless once not rendered; clear in seed for future).
  - CTA: standard `ButtonLink variant="primary"` with no custom height → 45px at ≥468 (38px/5px radius <468), `mt-[35px] min-[1200px]:mt-[55px] lg:self-start`, 13px/500, padding 9px 20px, no shadow; label ✓ "Contact for Customized Home Interiors".
  - Images: wrapper flex with negative margins `-mx-[5px] lg:-mx-[10px]`; each item `w-1/2 p-[10px]` 2-up `min-[576px]:w-1/2` and **stacked 1-up below 576** (`w-full min-[576px]:w-1/2`), **remove second-image offset `mt-6 lg:mt-10`**, remove card shadow and white bg and hover zoom 1.05 → `aspect-square overflow-hidden` with img `object-cover object-bottom transition-transform duration-500 group-hover:scale-[1.08]`; measured target 351×351 at 1440 with 20px gap. Captions: remove gradient overlay + tiny tracked text; since Gracewood factory photos likely don't have captions baked in, render optional `pic.caption` as plain white text `absolute bottom-[18px] right-[22px] text-[14px] font-normal text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]` (matches D'LIFE's "Production Unit - 1" caption visual) with no gradient (or a very faint bottom shadow for legibility).
- CMS constraints: `factory` block fields keep `heading`, `body`, `checklist` (now unrendered - optionally remove from block def with migration; existing DB has 3 items, keep field for compat and stop rendering), `ctaLabel/Href`, `images` (maxRows 2, `caption` optional). Update `HomePage.ts` descriptions/defaults and `seed-home-page.ts` (remove checklist items and shorten body or keep/update copy; re-seeding not required for render parity except note defaults).

**P1-8 · Stats circles sizing/grid/active state**
- Files: `src/components/home/StatCircles.tsx`, `page.tsx:192–207`, `src/globals/SiteSettings.ts` (`trustStats` content; optional reorder so Title/Sub pattern matches D'LIFE), `HomePage.ts` (stats heading default matches ✓).
- Target:
  - Section `pt-10 pb-[14px] min-[576px]:pt-[55px] min-[576px]:pb-[35px]`; heading `text-[18px] min-[468px]:text-[28px] font-normal uppercase leading-[28px] min-[468px]:leading-normal text-center text-black` + span color black; heading margin-bottom 25px base / 35px ≥768 (currently list `mt-6 lg:mt-9` → set wrapper mb `mb-[35px]` and list mt-0).
  - List: `flex flex-wrap justify-center mx-[-5px] min-[1200px]:mx-[-14px] min-[1200px]:px-[110px]`; each item `w-1/3 p-[5px] min-[576px]:w-1/4 min-[768px]:w-1/5 min-[992px]:w-1/6 min-[1200px]:p-[14px]` (3-up mobile, 4-up 576, 5-up 768, 6-up 992). Circle: `size-[104px] min-[360px]:size-[110px] min-[390px]:size-[118px] min-[576px]:size-[134px] min-[1390px]:size-[138px] p-2 rounded-full flex flex-col items-center justify-center border transition-all duration-300`; inactive `border-[#e2e2e2] bg-white text-black`; active `border-[#e2e2e2] bg-[#814882]` (remove `shadow-[0_10px_28px…]`, remove purple border on active, remove hover translate/border purple; optional keep hover pause/activate behavior without visual change). Values: Title `text-[14px] min-[390px]:text-[15px] min-[576px]:text-[17px] min-[1390px]:text-[18px] font-medium leading-normal mb-[4px]` purple `#814882` inactive / white active, **no uppercase transform** (CMS values may be displayed as authored); Sub `text-[12px] min-[390px]:text-[13px] min-[1390px]:text-[14px] leading-normal text-black` inactive / white active. Section heading span: `font-normal text-black`.
  - Current JS rotation every 3s ✓ matches; hover-activate is an extra (fine to keep or remove).
- CMS: `trustStats` in SiteSettings (not touched for schema; content stays). The values in DB ("5+", "500+", "0.1 MM", "100%", "40 Days", "Lifelong") render fine, though D'LIFE's Title/Sub semantics (short word + descriptor) differ; optional content edit in Admin → Site Settings → trustStats to e.g. "SINCE"/"2019" style. Extras appended in page.tsx:85–91 only fill up to 6.

**P1-9 · Video band proportions and overlay**
- Files: `src/components/home/HomeVideoBand.tsx`, `page.tsx:458–495`, optional `globals.css` keyframe for pulse.
- Target:
  - Place the player frame inside `container-page` (remove full-bleed edge-to-edge): `<section aria-label="Gracewood videos" className="relative bg-white"><div className="container-page"><div className="relative w-full overflow-hidden bg-[#2b172c] h-[285px] min-[575px]:h-[350px] md:h-[450px] lg:h-[550px] xl:h-[650px] min-[1390px]:h-[750px]">…</div></div></section>`. The poster `Image fill sizes="(min-width:1390px) 1320px, 100vw"` inside; play trigger overlay centered.
  - Restyle overlay to D'LIFE's `.contentBx` pattern: 77px (`size-[34px] min-[575px]:size-[44px] lg:size-[55px] xl:size-[66px] min-[1390px]:size-[77px] min-[1681px]:size-[88px]`) white circle with purple triangle SVG (no heavy shadow; `shadow-[0_0_6px_rgba(0,0,0,0.2)]`, subtle pulse animation `scale(1)↔scale(1.06)` 2s infinite, disabled under reduced motion), optional title `text-[24px] min-[575px]:text-[30px] md:text-[36px] lg:text-[42px] xl:text-[48px] min-[1390px]:text-[54px] font-bold uppercase text-white text-center mb-4` (use `video.title` or a generic "The Gracewood Story" - D'LIFE legacy has Title "Corporate story" + 24px "Watch Video" underlined 2px white that turns purple on hover). For brand fit, keep the existing "Watch Our Story" label but align scale: `text-[12px] min-[575px]:text-[15px] lg:text-[18px] xl:text-[22px] min-[1390px]:text-[24px] font-light text-white` with a 2px underline 10px below (`after` bar) that transitions to purple on hover; optional `video.title` caption underneath at 14px white/75 (subtle).
  - Keep the modal player logic as-is ✓ (accessible). Move the IG handle / duration / "All videos" chips out of the hero overlay; if brand wants them keep a single subtle bottom-right "Watch on Instagram ↗" pill at 12px white/80 (D'LIFE has none). Poster fallback: if no `posterUrl`, render gradient bg; if `video` is null and no `videos`, keep static poster fallback branch restyled to same heights/container.
- CMS: `video` block has `enabled`, `video` relationship, `description`; no schema changes. Height change depends on real reel aspect: poster/MP4 will be `object-cover` cropped to 16:9-ish frame (1320×750 = 1.76:1), acceptable; verify `featuredMp4` picks a landscape MP4.

### P2 - Interaction & typography polish

**P2-1 · Header desktop nav parity**
- File: `HeaderClient.tsx:145–154, 280–426`.
- Targets: remove chevron from Company label (line 296) or convert Company to a direct link with a separate "Company" dropdown if content needs sub-pages - D'LIFE marks only items with submenus; chevron size `size-3` (12px) with `ml-1.5 xl:ml-2.5`, color `currentColor` (white over hero/black scrolled) rather than `opacity-70`; move `COMPANY_LINKS` to a footer/drawer-only structure or keep panel but style links `px-5 py-[15px] text-[14px] font-medium uppercase` ✓ already matches `dropLinkCls`; Products panel: change from 560px mega-grid to `w-[225px]` single-column list of room links (`dropLinkCls` style: 14px/500 uppercase, `px-5 py-[15px]`, hover `bg-[#814882] text-white`) or if keeping mega panel, use 14px/500 uppercase link rows and no tagline/footer strip. Locations panel: grid 4 cols (`grid-cols-2 lg:grid-cols-4` or keep 2–3 cols based on groups) with `p-5`, head 16px bold `#555` uppercase mb-1.5 (already), city links continue. Hamburger: button wrapper `w-[50px]`, inner `w-[40px]`, 3 spans `h-px w-full` gap `[6px]` (remove 2px / half-width hover-expand behaviour), aria-label ✓. Nav item padding `px-[12px]` at 1340+ (current `xl:px-2.5 3xl:px-3` = 10/12) ✓ close; add `min-[1340px]:text-[17px]` so 1340–1439 is 17px; `min-[1441px]:text-[18px] min-[1441px]:px-4`, `min-[1681px]:text-[19px] min-[1681px]:px-5`, `min-[1760px]:text-[20px] min-[1760px]:px-[25px]`.
- Note on dropdown animation: current uses `group-hover:visible/opacity/translate` ✓; keep for keyboard (`group-focus-within`) ✓ - D'LIFE's hover only but ours is a11y improvement.

**P2-2 · Drawer parity/typography**
- File: `HeaderClient.tsx:434–534, 539–596`.
- Target: panel width `w-[calc(100vw-60px)] max-w-[390px]` (330px at 390); header height 50px overlay close (`absolute right-0 top-0 size-[50px]` with 3-bar→X icon, white 22px spans 2px) or keep branded 84px bar if brand prefers (then keep X ghost button); item links `text-[20px] font-normal uppercase px-10 py-3` (currently 18px py-3.5 px-5), submenu direct links `text-[14px] uppercase px-[50px] py-[5px] text-white` (currently yellow "View all" 14px + sub-links 15px normal-case; restyle to white uppercase 14px; keep the yellow "View all" only as optional first row), group summary without arrow `→` (D'LIFE mobile drawer has no arrow glyphs) or keep small arrow. Keep the search link/CTA if desired (brand lead-gen); at least align type/padding. Ensure body scroll lock & Escape ✓ already implemented.

**P2-3 · Footer top typography & accordion interaction**
- Files: `Footer.tsx:123–184`, `FooterAccordion.tsx`.
- Target: top padding `lg:pb-[50px] lg:pt-[65px]` ✓ currently 65/65 → set `lg:pb-[50px]`; h2 `text-[18px] lg:text-[20px] min-[1441px]:text-[22px] font-light uppercase tracking-normal leading-normal text-[#4c4c4c]` (remove `md:text-[23px]` and tracking .02em); subtitle `mt-0 block text-[14px] lg:text-[16px] font-light normal-case tracking-normal text-[#4c4c4c]/50` (replace 11/12px tracked uppercase; put brand note text in normal sentence case: "(*Our own factory & experience centre. No franchise in India)" or simply "(*We don't have any franchise in India)"); showroom entry city `text-[16px] font-medium uppercase text-[#4c4c4c] mb-[10px]` (link to location page if available); area/phone row `flex items-baseline justify-between text-[15px] text-[#4c4c4c]` with area `w-[calc(100%-135px)] pr-[15px]` and phone `w-[135px] font-normal text-[#4c4c4c] hover:text-[#814882]`; remove the visible address line from the home footer list (or keep only if CMS requires; D'LIFE has none); item spacing `mb-[15px] min-[576px]:mb-[20px]`; list columns `grid grid-cols-2 gap-x-[20px]` (currently `sm:grid-cols-2`; D'LIFE is 2-up even on mobile; with 4 entries 2×2 works at all widths). Useful Links column `lg:pl-[30px]` at 1200–1440 (D'LIFE padding-left 30), Quick Links `lg:pl-[70px]` at 1200–1440 (D'LIFE 70); link lists `text-[13px] md:text-[14px] xl:text-[15px] min-[1441px]:text-[16px] space-y-0` with `li mb-[5px] md:mb-[8px] xl:mb-[10px]` (replace space-y-2), link color `#4c4c4c` hover `#814882` ✓. `FooterAccordion`: heading `text-[18px] min-[992px]:text-[20px] font-light uppercase text-[#4c4c4c]`, list top margin 19px (to get total 43px below heading like D'LIFE headLink mb 24 + 18px line?) simplest `mt-4` okay; use `+`/`−` pseudo text `after:absolute after:right-0 after:top-1/2 after:-translate-y-1/2 after:content-['+'] group-open:after:content-['−']`; default open prop for showrooms accordion. Wrap the showrooms block in a new `FooterAccordion defaultOpen title="Company Direct Showrooms"` with subtitle slot or keep desktop-only static heading + mobile button. This is the largest remaining footer change; the desktop visual gain is modest compared to bottom bar.
- CMS: Footer content is a mix of Site Settings / Locations / Showrooms / Services collections; removing address lines & changing copy is presentation only. Useful links are generated from locations/rooms/services (current 4 locations, 6 rooms, 2 services) - fine.

**P2-4 · Hero support for 4 slides and image aspect art guidance**
- CMS/admin note: `HeroSlider` handles any slide count ≥2 (dots generated); default content has 3; seed 4th slide with a wide 2560×1249 (≈2.05:1) banner and a mobile crop via `<picture>` if implementing responsive art direction (currently `SmartImage` single source; optional `<picture>` source for ≥468 like D'LIFE - requires extending `HeroSlide` media/`SmartImage` or just using object-cover with center crop; a 2:1 desktop photo crops fine at 390×728? 390/728 = 0.536 portrait; object-cover center crop of 2.05:1 loses ~74% width; D'LIFE supplies a separate mobile banner. Recommend adding an optional `mobileImage` field to hero slides in `HomePage.ts` + migration OR document "upload a 1600×2000 portrait-friendly photo" - flag as CMS enhancement P2/P3).

**P2-5 · Global container adoption risk check across pages**
- If changing `.container-page` globally, run screenshot diff on key sibling pages (`/offers`, `/products`, `/gallery`, `/about`, `/contact`) at 390/768/1024/1440/1600. Because sibling parity audits already flag the same 15px-vs-20px mobile gutter and missing ≥1441 100px gutter, global adoption is recommended; alternatively add `.container-dl` and migrate page by page.

### P3 - Remaining detail polish / data

- **P3-1** Programs/AutoRail: keep AutoRail for blogs mobile (D'LIFE loop slider behaves similarly), remove AutoRail from packages below lg (done in P1-1). `AutoRail` gap currently hard-coded `const gap = 16` while `.snap-rail` uses 20px at sm → step slightly off; pass real gap or compute from computed style.
- **P3-2** Add `Pinterest` to SiteSettings socials / footer and seed remaining socials so the bottom bar shows the same 6 coloured circles where brand accounts exist (currently DB has only Instagram + WhatsApp; the code already renders any non-null facebook/youtube/linkedin fields).
- **P3-3** `formatDate` optional en-US style "December 08, 2026" for blog cards; ensure `formatLakh` outputs price parts without space issues ("₹7.85 Lac" vs D'LIFE's separate Sign/Amnt/Unit spans with 8px margin-left on unit).
- **P3-4** Editorial inline purple links: optional auto-linking of location/room names in plain-text body or migrate `editorial.rows.body` to Lexical rich text (Payload migration) so editors can insert links; otherwise plain paragraph styling matches except links.
- **P3-5** Reveal/AOS parity: D'LIFE uses AOS `fade-up` etc. with `duration` default; our `Reveal` progressive enhancement already approximates; ensure Reveal wrappers don't break full-height equal cards in grids (e.g., packages wrappers `h-full`, blogs wrappers).
- **P3-6** Section ids/aria & SEO: keep Gracewood `id="offers"`, `id="what-we-do"`, `aria-labelledby` labels (good); D'LIFE uses `#PackageOff`, `#WatVDo` etc. - external anchor links don't depend on them; keep ours.
- **P3-7** Mobile editorial row 1 before mosaic (`FlxSectionMob`) - implement only if strict mobile order parity is desired (see P1-4).
- **P3-8** `.pack-shine` uses `.group:hover .pack-shine::after`, works only with Tailwind `group` class ✓; after removing card shadow/zoom, verify `overflow` on `.ImgBox` still clips shine (`overflow-hidden`) ✓.
- **P3-9** Footer mobile: show the email/franchise note at bottom of showrooms accordion (<468) as D'LIFE does (`mailSec`), optional.

---

## 6. CMS / Payload constraints & data prerequisites (do not break admin editing)

1. **Home Page global (`src/globals/HomePage.ts`, seed `src/scripts/seed-home-page.ts`, renderer `src/app/(frontend)/page.tsx`, normalizer `src/lib/home.ts`)** is a Payload block builder. Existing DB already has a saved `home-page` global (the screenshot shows seeded values: Compare All Packages CTA, process note, 3 editorial CTA labels, factory checklist, blogs limit 3, countLabel ''). **Editing `DEFAULT_HOME_BLOCKS` or field `defaultValue`s only affects new seeds/installs, not the already-saved DB row.** For any default-value change (packages CTA removal, process note removal, editorial row-1 CTA/caption, factory checklist, blogs limit 5, testimonials countLabel '500+', 4th hero slide):
   - Update `HomePage.ts` field defaults/labels/descriptions (and remove fields only with a real Payload migration - additive/safe option is keep fields, stop rendering, set defaults empty).
   - Update `src/lib/home.ts` normalizer fallbacks (e.g. `ctaLabel: b.ctaLabel || ''` instead of `'Compare All Packages'`; `blogs limit: b.limit ?? 5`; `testimonials limit ?? 6` - note `HomePage.ts` testimonials limit default already 6; `countLabel || null` fallback fine).
   - Update `DEFAULT_HOME_BLOCKS` in `src/lib/home.ts` and `src/scripts/seed-home-page.ts` so fresh installs/CI match.
   - Apply a **targeted data update** to the existing `home_page` global / `home_page_blocks_*` tables (or edit in Admin → Content → Home Page) for rendered-content changes that come from CMS values: clear `ctaLabel`/`intro` for packages, clear process `note`, clear editorial row-0 `ctaLabel` & `imageCaption`, clear factory `checklist`, set blogs `limit = 5`, set testimonials `countLabel = '500+'`, add 4th hero slide if desired. Check migration naming/columns in `src/migrations/20261218_200000_add_home_page_builder.ts`. `src/lib/revalidate.ts` revalidates global on save ✓ (no caching issues with `dynamic = 'force-dynamic'`).
2. **Packages**: 3 docs in DB with `title`, `slug`, `bhk`, `offerPrice`, `originalPrice`, `eyebrow` (optional), `tagline`, `heroImage`. Cards remain driven by collection data; adding the `Sub`/`Main` overlay semantics uses existing `eyebrow`/`title`; no DB change needed. Price display uses `formatLakh` - if creating `Price` split parts, handle `'On request'` fallback (no ₹ sign/unit).
3. **Testimonials**: collection fields `authorName`, `slug`, `quote`, `photo` (upload), `isFeatured`, etc. DB has 3 rows and no photos → **content prerequisite: create 6 testimonials with real client photos** (at least 6 featured or 6 total; `testimonialItemsFor` filters featured if any exist, else all; ensure either ≥6 featured or none featured so the slice returns 6). Use Admin → Testimonials or a seed script; do not hard-code fake photos. `TestimonialCarousel` already handles `photoUrl`; keep initials only as fallback but ensure production data uses photos.
4. **Blogs**: `getBlogPosts({ limit: 4 })` in `page.tsx:57` and block `limit` (DB saved value 3, schema default 3, max 6). Prerequisite: at least **5 published** posts exist; verify DB. Change fetch to `limit: 8` and block default/DB limit to 5. `formatDate` formatting change is code-only.
5. **Factory images/videos**: factory falls back to gallery album `albumType === 'factory'` first two images when block.images empty - DB currently has a factory album? Screenshot shows 2 factory images (one CNC, one random worker stock) so either block images or album exist. For D'LIFE-like aligned square pair, keep fallback; if rotating captions ("UNIT 1 · CNC") stay as plain bottom-right 14px text. Video: `featuredMp4` picks latest landscape MP4; `HomeVideoBand` needs a landscape poster (1320×750 crop). If admin uploads a portrait reel by mistake, poster crops heavily - optional admin description update.
6. **Hero slides**: optional `mobileImage` field requires migration; without it document 2:1 landscape upload recommendation or accept object-cover crop. Title/badge/note/href already CMS-editable per slide; keep `{lowestPrice}` token.
7. **Site Settings (`SiteSettings.ts`)**: `tickerCities` drives the top ticker ✓; `trustStats` drives circles; social URLs (`facebook`, `instagram`, `youtube`, `linkedin`) - add `pinterest` if needed (schema change + migration) or skip; footer uses showrooms/locations/rooms/services collections.
8. **Sibling pages**: global `globals.css` changes (`.container-page`, `.dl-heading*`, `.dl-outline-btn`, `Button.tsx` sizes, `dl-rail-glass`, `.dl-nav-underline`) affect every page - coordinate with the other parity reports (`docs/parity/04-products.md`, `05-gallery-projects-videos.md`) and run typecheck + Playwright tests (`tests/` exist) after implementation. This audit changed no source files.

---

## 7. Acceptance checklist (after fixes)

- [ ] 1440 home: hero 702–703px, purple logo block 160×101 at x40, one-line nav at 17px starting x≈220 with hamburger ending ≈x1230, full-bleed hairline behind section headings.
- [ ] 390 home: hero 728px, white 152×84 logo card top-left, bottom nav 72px **only** at <468, no white strip below footer, dark footer bar continuous behind fixed nav.
- [ ] Stats: 6 circles 138px, equal 188px panels, active bg `#814882` no shadow; 3-up mobile grid 118px.
- [ ] Packages: 3 cards 3-up gap 12px desktop with 280px image, TitleBox 265×110 Sub 26/Main 35 900, red diagonal strike, no meta/View Package/CTA; mobile stacked full width ≤768; shadow visible only under lower card.
- [ ] What We Do: left 70% col kitchen 922×320 + bed/living 458×320, right dining 392×646; titles 80px/900 no tracking/shadow; hover scale 1.1 + opacity .2 + purple title.
- [ ] Process: heading 40px, 5×100px circles 1px `#707070` border, ~50px line-art icons, chevrons 18px, connector touches circles, no footnote; cumulative activation; mobile 3-visible carousel.
- [ ] Editorial: `#f8f8f8`, two touching 502px rows edge-to-edge inside container, 660px images (no captions), row1 text-only+no CTA, row2 130px clamped paragraph + 45px CTA, 16/26 justified copy, mobile 6-line clamp + Read more toggling.
- [ ] Customers: 6 photo circles 174px, 40px badge, name 20px purple regular, msg 15px no quotes, 40px heading, 6-up desktop / 2-up mobile, dots.
- [ ] Video: contained 1320×750 frame at 1440 (ladder 285→750), centered overlay, modal player works, reduced-motion safe.
- [ ] Factory: 33px heading, 6-line clamp + Read more toggle, images 351×351 aligned with 20px gap, no offset/checklist/shadow, 45px CTA, section 105/120 padding.
- [ ] Blogs: 5 cards desktop, 40px heading, 255px image, 20px title, 16px purple date only, hairline pt15, sweep outline button; 5+ posts published.
- [ ] Footer: 6/3/3 columns with D'LIFE column padding, 20px/300 heading + 16px subtitle, compact showroom rows, 78px dark bar (#4c4c4c) with white logo 115px + 15px white copyright, 34px socials, no center legal links, mobile plus/minus accordions and showrooms open.
- [ ] Typecheck/lint/build pass; no admin field removals without migration; `npm run seed:home` still works (idempotent seed updated to new defaults).
