# Implementation status · 15 December 2026

**Ready for a local private walkthrough. Public release blocked.** Development at http://127.0.0.1:5173/ and built preview at http://127.0.0.1:4173/. There was no Git repository at intake, so no branch or commit ID exists. Work lives in the supplied workspace. The original source data and mockups were preserved.

## What shipped locally

1. Scaffolded React 19, Vite 8, JavaScript and pure CSS with pinned npm dependencies. Built a paper folio layout with a provisional typeset name, local display/body fonts, original grain, ceramic shading and the supplied mosaic. The restaurant scene uses the four supplied alpha WebPs only.
2. Connected the local menu, product order, two languages and guest contact fields. The restaurant data projection omits private operator and research fields. Menu filters expose all eight pizzas and seven pastas. Phone, directions and social links use the supplied addresses. No availability signals, reservations, payment, ordering, delivery or review widgets are offered.
3. Added a 2.5D GSAP exchange with predecode, a 180 ms exit, one committed selection and a 300 ms entry. Images after the first are requested on intent to keep initial transfers low. A new request cancels obsolete animation and decode work. Reduced motion and unavailable motion code use direct updates. Horizontal swipes, region-scoped arrows and visible native buttons share the same selection logic.
4. Implemented LV-first localization, keyboard navigation, accessible labels, explicit photo and menu qualifications, Tuesday phone confirmation, and no-JavaScript contact information. The demo has noindex and nofollow in HTML and local response headers. Production build, lint, unit, browser, visual and lab results are in [QA results](qa-results.md).

## Changes made through review

- Corrected the narrow mosaic layout and aligned the visit section to the same gutters as the menu. Removed a hard disc edge below the pizza, adjusted headline tracking and tuned the stage against the 1440 and 390 references.
- Corrected active section handling where Story and Visit share the bottom of a tall screen. Opening navigation focuses the first link and Escape returns focus to the toggle. A fixed header keeps the language switch reachable across section changes.
- Used the wordmark's visible wording as its accessible name. Removed a transient low-contrast color inversion. Rendered the tiny inline mosaic immediately for reliable full-page captures. Fractional EUR amounts keep both cents digits.
- Compared tests to browser event timing. The mutation observer can see the first incoming frame after the 180 ms callback. It checks a faded layer together with the actual updated alt, ID and counter. The JavaScript-disabled test checks the rendered paragraph inside noscript.

## Pending approvals and separate scope

Obtain the dated complete menu, prices, ingredient and allergen information, availability, all weekday and holiday hours including Tuesday, address, phone, inquiry policy and verified channels. Obtain the logo, approved brand use, licensed real product and venue photographs, native Latvian and English review, domain and hosting control, privacy decisions, written scope, maintenance agreement and release approval. Replace every concept image before publication. Review rights for continued use. No restaurant outreach or deployment occurred.

After authorization, plan /lv/ and /en/ pages, localized titles and descriptions, self-canonicals, reciprocal lv/en and x-default hreflang, approved OG photography, a sitemap and verified Restaurant structured data. Include only confirmed hours and real URLs. Remove noindex only with written permission. An editable Next.js JavaScript CMS, authenticated publishing, data storage, backups and any approved provider integrations are separate future work.
