# Agent 10 — Product Strategy: "How Gracewood beats D'LIFE in v1"

> Research report received 2026-12-18. Source: sub-agent benchmark of dlifeinteriors.com + Indian competitors.

## 1. Scan: D'LIFE baseline and openings
- **D'LIFE baseline (home, offers, contacts, FAQ, careers + linked sections):** 3 packages — Essential ₹6.37L (2BHK), Eleganza ₹11.41L (3BHK), Eleganza Plus ₹16.82L (3BHK) — with MRP strike-through, room-by-room inclusions, accessories, videos and FAQs; products by room; completed projects, gallery, client testimonials, blog; 29–30 showrooms across 13 regions (address, phone, Maps); FAQ, careers, CSR, Annual Return, Platinum Membership; Free Estimate, Callback, Contact, call, WhatsApp, email and sticky bars.
- **Openings:** Offers end at "Contact Us" — no estimator, comparison, add/remove or EMI. Home is ~368 KB HTML with 54 script tags; city/showroom lists repeat everywhere. No visible slot booking, response-time promise, language switch or post-sale portal.
- **Competitor steals:** Livspace calculators, design-idea library and video hub; HomeLane estimate flow, VastuSense, Google review proof, issue portal and payment transparency; DesignCafe calculators, customer dashboard, sample EMIs and "what's inside" experience-centre pages.

## 2. Idea scoring (19 ideas)

| # | Idea (area) | Impact | Effort | Ops dep | Phase |
|---|---|---|---|---|---|
| 1 | Instant estimate + Build-My-Package + EMI (Pricing) | H | Med | Low–Med | v1 |
| 2 | Contextual WhatsApp handoff + estimate PDF/link (Lead) | H | Low | Low | v1 |
| 3 | 5-min response promise + auto-ack + SLA routing (Lead) | H | Low–Med | High | v1* |
| 4 | Real-slot consultation booking (Lead) | H | Med | Med | v1.1 |
| 5 | Style quiz → shareable lookbook (Design) | M | Low–Med | Low | v1 |
| 6 | Material/finish explorer (Design) | M | Med | Med | v1.1 |
| 7 | 3D visualizer / photo AI redesign (Design) | H | High | High | Later |
| 8 | Verified project-tagged reviews + quality tour (Trust) | H | Low–Med | Med | v1 |
| 9 | Warranty registration + service tickets (Trust) | M | Low–Med | High | v1.1 |
| 10 | Client project tracker (Service) | M–H | High | High | Later |
| 11 | Showroom/service-area locator + routing (Service) | M–H | Low–Med | Low | v1 |
| 12 | Vastu check mini-tool (Lead magnet) | M | Low–Med | Low–Med | v1.1 |
| 13 | City × service programmatic pages (SEO) | H | Med | Low–Med | v1 |
| 14 | Cost guides + embedded estimator (SEO) | H | Low–Med | Low | v1 |
| 15 | Video home tours + transcripts (Content) | M–H | Low–Med | Med | v1.1 |
| 16 | EN + Malayalam/Tamil/Hindi toggle (Access) | M–H | Med | Med | v1.1 |
| 17 | Mobile performance + WCAG AA budgets (Eng) | H | Low–Med | Low | v1 |
| 18 | Refer & Earn / lookbook sharing loop (Growth) | M | Low–Med | Med | v1.1 |
| 19 | AI WhatsApp concierge (Lead) | M | Med | High | Later |

*\*`v1*` ships only if the sales owner, WhatsApp Business API provider and SLA rota are signed off.*

## 3. Final v1 checklist

### Parity — match/exceed every D'LIFE feature
- **Company/pages:** Home; Company; Design 'N' Build + Custom Made; Platinum Membership (static); CSR; Annual Return; Careers + apply; FAQ; Sitemap; privacy/terms; 404.
- **Offers/products:** three tiers with MRP/offer price, room-by-room inclusions, accessories, videos, FAQs, customisation note, CTAs; Products by room (Kitchen, Bedroom, Living, Dining, etc.) with detail pages.
- **Proof/content:** Projects (list/detail); Gallery (filters); Testimonials + client pages; Blog; social links.
- **Locations:** city landing pages + city/keyword pages (Kochi, Trivandrum, etc.); Contact directory grouped by state with address, phone, Maps link, head office; direct-showroom/no-franchise proof.
- **Conversion:** Free Estimate, Callback, Contact, consultation/package CTAs, click-to-call, WhatsApp click-to-chat, email, sticky Call/WhatsApp/Estimate bar, top city/phone strip. Every lead stored in Payload with source, page, city, UTM; sales notified; consent logged.
- **Substantiated claims only:** 10-year warranty, 40-day completion, lifetime support, own factory, direct showrooms, real project/customer counts.

### Upgrades — 7 chosen differentiators (v1 = scored rows 1–3, 5, 8, 11, 13–14, 17)
- **U1 Instant Estimate + Build-My-Package + EMI.** City → BHK/rooms → tier in three steps → itemised range, live add/remove, tier comparison, "EMI from ₹X/mo", save/share link; ends in WhatsApp handoff or consultation request. Rate cards in Payload; "subject to site measurement".
- **U2 WhatsApp-first response engine.** Every CTA prefills city, BHK, package, estimate and page URL; auto-ack <60s; "reply in ≤5 minutes, 9am–9pm"; round-robin by city/showroom; SLA timer and escalation.
- **U3 Style quiz → lookbook.** 6–8 visual questions → style mix + curated projects/products; save/share without login; attached to lead and WhatsApp-shareable.
- **U4 Proof-tagged trust stack.** Reviews tied to delivered projects (photos, city, BHK, package, video, verified handover) + 360° factory/quality tour + warranty/40-day explainers.
- **U5 SEO engine.** Seeded city × service pages + cost guides with embedded "Estimate this home" widget, local proof, FAQs, schema; no thin doorway pages.
- **U6 Showroom/service-area locator.** City/area → nearest showroom, "what's inside", directions, local call/WhatsApp, visit request; routes lead to the local team.
- **U7 Performance & accessibility budget.** SSG/ISR, AVIF/WebP, Cloudflare edge cache, ≤100 KB JS on lead pages; mobile p75 LCP ≤2.5s, INP ≤200ms, CLS ≤0.1; WCAG 2.1 AA, 48px targets; CI-enforced.

### Not in v1
3D visualizer / AI room redesign; client project/payment tracker; warranty registration + service-ticket SLAs; real-slot booking (v1 captures preferred slot, confirms on WhatsApp); material/finish explorer, Vastu tool, video hub, Refer & Earn, regional languages (v1.1); e-commerce, online payments, native apps, AI chatbot, partner portals (later).

## 4. Three KPIs to beat D'LIFE

| KPI | v1 target | v1 measurement |
|---|---|---|
| **Lead conversion** | ≥3.0% qualified leads/session; ≥25% estimator starts complete; calls+WhatsApps per 100 sessions tracked | Payload + GA4/Umami events (`estimate_start/complete`, `lead_submit`, `call_click`, `wa_click`) with UTM/page/city; weekly funnel |
| **Time-to-first-response** | Auto-ack <60s; median human reply ≤5 min (9am–9pm); zero unowned leads >15 min | Payload `created_at` vs WhatsApp API/call-log first reply; SLA dashboard; monthly 3-lead mystery shop of D'LIFE forms/callbacks |
| **Mobile speed** | p75 mobile LCP ≤2.5s, INP ≤200ms, CLS ≤0.1; Lighthouse mobile ≥90 | Cloudflare RUM/CrUX + `web-vitals` beacon; Lighthouse CI budget; quarterly side-by-side test vs D'LIFE |
