# Agent 2 — D'LIFE Lead Capture & Conversion Audit

> Research report received 2026-12-18. Live HTML/JS inspected Dec 18, 2026.

## A. Findings

### 1. Forms & modals
All forms use Contact Form 7 6.1.7 (AJAX). **No public form has city/BHK/budget dropdowns, a consent checkbox, or visible labels** (placeholders only).

- **38856 "GET FREE ESTIMATE":** `YourName`* (Name), `ContactNumber1`* (tel), `ContactNumber2` (tel, optional), `EmailAddress`* (email), `ProjectLocation`* (free text). Triggered only by floating-rail "Free Estimate" (hidden <576px) and Bangalore "Get a Quick Estimate" (`#Estimate`).
- **40457 / 41981 (4 fields):** `YourName`*, `ContactNumber1`*, `EmailAddress`*, `ProjectLocation`*. Triggers: home `#Consultant` ("Talk to Our Design Consultant"), `#Book_a_Free_Consultation`, `#pop` ("Contact for Customized Home Interiors"); contacts `#Planning`; Bangalore `#Discount`, `#free_consultation`, `#Talk`; product `#Design-Consultant`. Others use 40457.
- **45065 "One Minute Estimate"** (`/one-minute-estimate/`, noindex, unlinked, duplicated): `Name`*, `phone`*, `Place`*, `Email`*, optional `package` radio 2BHK/3BHK/4BHK; hidden `pdf_attachment` JS-mapped to PDF price guides (2BHK ₹3.3L/₹6.1L; 3BHK ₹4.1L/₹7.3L/₹11.4L; 4BHK ₹5L/₹8.7L/₹12.8L).
- **42488 "Walk-In Enquiry"** (`/walk-in-enquiry-form/`, noindex internal): name prefix; required Name, Phone, Email, Address, City/Town, Enter Branch, Client Manager Email; radios ProjectType (Flat/Villa/House/Commercial/Others), ProjectStatus (Structure/Plastering/Hand Over/Flooring/Not Yet Started), Budget (3-6/6-8/8-12/12-14/14-18/25+), LeadSource (Facebook/Instagram/Google/Youtube/Linkedin/Referral/Others), notes.

**Mechanics:** reCAPTCHA v3 + Akismet honeypot; intl-tel-input; `wpcf7mailsent` redirects to `/thank-you/`; one-minute → `/one-minute-estimate-thank-you/`; landing pages → `/thank-you-2/`. **Gaps:** `/offers/` has only floating Free Estimate; package buttons link "Contact Us for More Details" → `/contacts/` (no on-card form or 30% CTA); empty `#free_consultation` modals; duplicate IDs on Bangalore page.

### 2. WhatsApp, calls, sticky UI, popups, offers, trust
- **WhatsApp:** rail `api.whatsapp.com/send?phone=+917306335132`; footer `+917558991111`; both generic prefills, no page/city context; Zoho SalesIQ chat sitewide.
- **Click-to-call:** header "CALL NOW" lists 13 regions (+91): Bengaluru 97447 56666 · Kerala/Pune 938 345 3333 · Chennai 755 900 33 33 · Coimbatore 949 747 66 66 · Mangaluru 949 606 22 22 · Hyderabad 949 508 77 77 · Navi Mumbai 830 493 5555 · Mumbai 90722 45555 · UAE +971 56 665 64 14 · Ahmedabad 8111925555 · Gurgaon 8111968888 · Noida 8111978888. "Call Back" opens `#cntactModal`, a 20-city tel list (not a callback form), giving Bengaluru 999 551 77 77. Thank-you pages: 974 475 6666 or 999 551 77 77.
- **Sticky/floating:** fixed rail = Call Back (hidden desktop), WhatsApp, Send Mail (`enquiry@dlifeinteriors.com`), Free Estimate (hidden <576px); mobile bottom bar (<468px) = logo, COMPANY, offers, Gallery, Menu (no call/WhatsApp/enquire). No exit-intent/timed popup (commented out).
- **Offers/trust:** 30% Discount/Buy Direct; Essential 2BHK ₹8.85L→₹6.37L, Eleganza 3BHK ₹15.84L→₹11.41L, Eleganza Plus 3BHK ₹24.03L→₹16.82L; no deadline/urgency, unexplained asterisks; modals lack response time/privacy/warranty/rating reassurance; thank-you pages promise contact in 7 minutes (`/thank-you/`) or 8 minutes (`/thank-you-2/`); hours 8am–10pm Mon–Sat, 9am–9pm Sun.

### 3. Contact page & non-CTA content
- **Showrooms (30, no embedded maps—Google Maps links only):** Karnataka 5; Kerala 9; Tamil Nadu 7 (incl. Nagercoil); Telangana 2; Maharashtra 4; Gujarat/Haryana/UP 1 each. Head Office: Karimpanal Chambers, NH Bypass, Maradu, Kochi 682304; CIN U74999KL2009PTC02637.
- **Contact:** `enquiry@dlifeinteriors.com`; no inline form (CTA opens `#Planning`). Socials: Facebook `/dlifehome`, Instagram/Pinterest `/dlifeinteriors`, YouTube, LinkedIn.
- **Claims:** since 2004, 30 showrooms, 1,800+ employees, 350,000 sq ft factories, 300 projects/month, 16,000+ customers, 40 working days*, 10-year warranty, lifetime service, Hettich 15-year; 5-step process; testimonials. One-minute page contradicts (26 showrooms, 20 years, 10,000+ projects, 1,25,000 sq ft factory).

## B. 10 improvements for Gracewood v1
1. **Multi-step estimate form** (location → BHK/scope/budget → contact, save partials).
2. **City/BHK/budget/timeline dropdowns or chips** — enables instant showroom routing and price bands.
3. **Contextual WhatsApp handoff** (prefilled page/product/offer/city text, tracked taps, post-submit fallback).
4. **Showroom-aware sticky mobile bar** (Call, WhatsApp, Enquire) — D'LIFE's bar has none of these and hides Free Estimate <576px.
5. **One canonical number per showroom/city** across header, modal, thank-you and WhatsApp.
6. **Response SLA + instant WhatsApp/SMS confirmation + slot booking** (preferred slot in v1).
7. **Promote the "1-Minute Estimate" PDF lead magnet** — D'LIFE hides it on a noindex page.
8. **On-card offers CTAs** ("Get this package" / "Book free consultation") with explained T&C and real deadline only.
9. **Trust + consent strip inside every form** (warranty, 40-day delivery, rating/count, "no spam" line, consent checkbox).
10. **Attribution + anti-spam stack** (Turnstile + honeypot; UTM/gclid/fbclid; GA4/Ads/Meta thank-you events; call/WhatsApp click tracking; lead source + showroom in Payload/Postgres with SLA timer).
