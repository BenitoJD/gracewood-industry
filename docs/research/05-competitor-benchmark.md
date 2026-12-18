# Agent 5 — Competitor Benchmark: D'LIFE vs India's Leading Home-Interior Brands

> Research report received 2026-12-18. Sites inspected Dec 18, 2026.

## 1. Benchmark table

| Brand | URL | Standout features worth copying | Notes |
|---|---|---|---|
| **Livspace** | livspace.com/in | Full Home Price Calculator (BHK, size, rooms, package) + Kitchen/Wardrobe calculators (`/in/interiors/home-interior-price-calculator`); Delivered Projects filters by scope/BHK/budget with "Get This Design" (`/in/livspace-portfolio/delivered-projects`); Livspace TV; wishlist; lifetime warranty; 45-day guarantee. | 136 cities; strongest design-tech/SEO; premium pricing, but delay/after-sales complaints expose a trust gap. |
| **HomeLane** | homelane.com | 30-second estimate flow (BHK, purpose; `/quotes/estimate-flow`); kitchen calculator; SpaceCraft Pro 3D + virtual meeting; VastuSense (`/vastu`); HomeLane Care issue tracking (`/help`); Google 4.5/5; 45-day delivery, 10-year warranty, EMIs. | 60 cities, 93 studios; strongest mid-funnel and service UX. |
| **DesignCafe** | designcafe.com | Estimate flow (type + city → Essential/Premium/Signature with kitchen/wardrobe/other breakdown + specs; `/get-free-estimate`); progress-saving form; Customer Dashboard (`customer.designcafe.com`); filtered Recent Projects with brief/solution/feedback; DC Home Tours. | 30-year warranty (select lines), 36-month EMI after 20%, 51-step QC; HomeLane-owned. |
| **Bonito Designs** | bonito.in | 10-question style quiz; 60-second Cost Calculator (theme, 2–4 BHK, carpet area, package → email → estimate; `/cost-calculator`); project cards with area/location/budget; Bonito App tracking; 90-day delivery. | Mumbai/Bengaluru/Hyderabad; Gauri Khan positioning; premium (₹8L+). |
| **Interior Company** | interiorcompany.com | Free AI Interior Design Generator (upload photo + style → before/after; kitchen, living, bedroom, TV unit, ceiling, kids; `/ai-interior-design`); Blocks real-time 3D + live pricing; calculators; public before/after feed; shop + app. | Square Yards-backed; AI tool doubles as lead magnet and social-proof feed. |
| **Beautiful Homes** | beautifulhomes.asianpaints.com | 6-step appointment flow (need, new/reno, possession, room counts, ₹4L+ budget, live slot); Interior/Kitchen/Wardrobe calculators; Kitchen Configurator; Vastu quiz; 70+ store locator; warranty/complaint registration. | Asian Paints ecosystem (kitchens, wardrobes, windows, bath, furnishings); no civil work. |

## 2. D'LIFE: strengths vs gaps

**D'LIFE does well**
- Scale/trust: 22+ years, 30+ direct showrooms, 16,000+ customers, own factory, 40-working-day handover, 10-year warranty, lifetime service; referral up to ₹25,000.
- Published packages: Essential ₹6.37L (2BHK), Eleganza ₹11.41L, Eleganza Plus ₹16.82L (3BHK), with inclusions/videos; "buy direct" 30% discount.

**Where it is behind**
- No calculator/EMI view; "Free Estimate" asks only name, phone, email, location, not BHK, budget, possession or timeline.
- No live consultation booking; no context passed to WhatsApp; phone/callback dominates.
- Gallery is an unfiltered image dump; Projects show only client/location/carousel, with no budget, BHK, style, timeline, before/after, filters or "get this look".
- 3D/360 is a back-end deliverable, not an online visualizer; no style quiz, AI tool, package configurator or Vastu check.
- No client portal/app, milestone tracking, self-serve service ticket, warranty registration or showroom map/inventory; no Google rating or on-time guarantee displayed.

## 3. Top 10 differentiators Gracewood should ship in v1

| # | Differentiator | Why it wins leads | Rough build in Next.js + Payload |
|---|---|---|---|
| 1 | **Estimate + EMI calculator**: BHK, city, carpet area, rooms, finish tier → itemised range, per-sq-ft, monthly EMI; show result before contact gate, then "email/WhatsApp estimate". | Owns "interior cost" intent; D'LIFE captures no project inputs. | **Med**: `RateCards`/`Cities`; server-action calc; lead saved with snapshot. |
| 2 | **Style quiz → moodboard + estimate**: 6–8 image questions → style, 3 matching homes, budget range. | Low-effort entry for early buyers; shareable; segments by taste. | **Low**: `QuizQuestions`/`Styles`; client wizard. |
| 3 | **AI "See My Room"**: upload photo, pick room/style, instant makeover; save via email/WhatsApp. | Proven top-funnel magnet (Interior Company); emotional buy-in + remarketing assets. | **High**: image-gen API, cost caps, R2 uploads, rate limits, `AiJobs`. |
| 4 | **Live consult scheduler**: city, property type, possession, need, online/showroom, live slots; WhatsApp confirm/reminder. | Converts high intent instantly; removes call-centre lag; city routing. | **Med**: `Showrooms`/`Slots`; Cal.com; WhatsApp Cloud API. |
| 5 | **Transparent package builder**: Essential/Grace/Signature; add/remove rooms/upgrades with live total; "Lock estimate". | Kills hidden-cost fear; D'LIFE packages are static. | **Med**: extend rate-card engine; `PackageItems` + versioned pricing. |
| 6 | **Case-study portfolio + "Get this look"**: filters (city, BHK, budget, style, room), before/after, video/360, budget/scope/timeline; CTA pre-fills estimate. | Turns browsing into intent; D'LIFE gallery is unfiltered. | **Med**: `Projects`/`Media`; ISR pages; query filters. |
| 7 | **On-time + warranty promise + service tracker**: 45-day/rent-back-style guarantee, warranty registration, self-serve ticket status. | Answers the industry's biggest fear (delays/after-sales); justifies premium. | **Low–Med**: `ServiceRequests`; ticket lookup; policy pages. |
| 8 | **Client project portal**: OTP login; milestones, photos, drawings, approvals, payments, invoices; shareable milestone page. | De-risks booking; cuts WhatsApp chaos; fuels referrals. | **High**: `Projects`/`Milestones`/`Documents`; Payload auth; R2. |
| 9 | **Showroom locator + contextual WhatsApp**: map, city pages, "what's on display"; WhatsApp prefilled with estimate/quiz context, city-routed. | Local SEO + faster response; D'LIFE lists numbers only. | **Low–Med**: `Showrooms`; map; signed `wa.me` links. |
| 10 | **Vastu Fit Check**: room-wise quiz/floor-plan tips → report → designer review. | High-intent cultural magnet run by HomeLane, Interior Company, Beautiful Homes. | **Low–Med**: `VastuTips`; rules engine; consult CTA. |

**Ship first:** 1, 2, 4, 5, 6, 7, 9; **next** 3, 10, 8. City pages, blog and reviews are table stakes.
