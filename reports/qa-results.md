# Redesign QA · private build · 16 December 2026

| Check | Result | Evidence |
|---|---|---|
| npm run lint | PASS | [ESLint](lint.log) |
| npm test | PASS | [14/14](unit.log) including snapshot validation and reducer intent |
| npm run build | PASS | [Vite and manifest validation](build.log). Initial JS 84.22 kB gzip, CSS 7.54 kB gzip, optional GSAP 27.57 kB gzip. |
| npm run e2e -- --reporter=list | PASS | [57/57](e2e.log), 19 each on Chromium 160.0.8195.19, Firefox 162.0 and WebKit 27.2. Built preview on loopback. |
| npm run capture | PASS | [116 images](capture.log). See the [final PNGs](screenshots/) and sheets below. |
| Console and requests | PASS | Main test pages monitored for exceptions, console errors, failed or unexpected cross-origin requests and HTTP errors. Deliberate failure-injection tests excluded. |
| Backend, live ordering and CMS | NOT APPLICABLE | Local JSON only. No live service or verified provider supplied. |
| Actual calls, social and Maps destinations | NOT VERIFIED | Checked exact hrefs against supplied records. No outbound navigation or calls. Clipboard tests used a stub. |

## Drag, pasta and image review

[Pasta matrix](overview/pasta.jpg) · [Russian states](overview/ru.jpg) · [All 15 dishes](overview/dish-index.jpg)

- [Touch input log](touch.log) from node scripts/touch.js on Chromium at 390×844, DPR 2, using browser-level CDP touch events. Both plates moved in both directions. Vertical movement scrolled the page with no selection change. [Pizza drag](touch/home-left.png) and [pasta drag](touch/pasta-right.png).
- The horizontal action uses pointer capture, directional tilt-free translation, release thresholds and cancellation. The two tables keep separate selections. Keyboard choices and reduced-motion behavior remain available.
- [Russian desktop](screenshots/chromium-1440-ru-hero.png), [pasta](screenshots/chromium-390-ru-pasta.png), [menu](screenshots/chromium-390-ru-menu.png), [image dialog](screenshots/chromium-390-ru-photo.png). RU translations are drafts. Printed menu names and the address remain in their original spelling.
- First review revealed a stranded Russian preposition in the headline and a narrow ingredient column at 320px. Regrouped the headline and placed ingredients across the full row. Checked both changes on a second pass. Initial loads now defer the large pasta image and menu thumbnails until near their sections. See [prompt and asset history](asset-production.md).
- All images remain examples for private review. Some tiny garnish and crust details may differ. The supplied 15-item inventory is unchanged.

## Responsive and visual review

Compared [original](before/) and [mockup](before/1440-pack.png) with [first](pass1/) and [second](pass2/) review passes, then inspected final [hero](overview/hero.jpg), [menu](overview/menu.jpg) and [full pages](overview/full.jpg) as contact sheets and selected larger views. The [ledger](redesign-implementation-ledger.md) records defects and corrections. The printed selector, ceramic lines and room for the name and price materially change the first view. On a phone the layout moves controls below the plate. Longer pages reflect the 15 readable ingredient lists. A full-page screenshot freezes the left index at its starting point. It follows the reader while scrolling.

| Viewports in CSS pixels | Result | Findings |
|---|---|---|
| 320×740, 375×812, 390×844, 430×932 | PASS | Whole pizza, four direct choices, readable prices, single-column menu and inline ingredient details. The CTA sits near the bottom at 375. The adjacent concept notice can require a short scroll. |
| 768×1024, 844×390 | PASS | Portrait has a centered title and touch row. [Landscape](screenshots/chromium-390-en-landscape.png) puts choices alongside the plate. |
| 1024×768, 1280×800, 1440×900 | PASS | Name and price under the plate, sticky index and contact spread. |
| 1920×1080, 2560×1080 | PASS | Capped artwork and text measures. More peripheral stone on ultrawide. |

Chromium screenshots cover the ten requested widths. Additional interaction sheets cover [Chromium desktop](overview/chromium-1440.jpg), [Chromium mobile](overview/chromium-390.jpg), [WebKit desktop](overview/webkit-1440.jpg) and [WebKit mobile](overview/webkit-390.jpg). All three engines ran the width, anchor, filter and overflow regression. Firefox was tested functionally. Physical iPhone, Safari, Android and low-end hardware are NOT VERIFIED.

**PASS for tested interactions.** Four direct choices, focus and direction keys, wrap, touch taps, horizontal versus vertical gestures, interrupted exits, rapid retargets, slow decode, missing image and GSAP, reduced motion, pointer response, shadow opacity, fixed plate, final size and centering. The [outgoing](screenshots/chromium-1440-departure.png) and [incoming](screenshots/chromium-1440-arrival.png) frames show the common stage. Supplied 600px alphas measure 542–544px across at 50% coverage. The supplied AI concepts retain their original framing and toppings. Portrait art uses a dedicated composition.

Menu checks covered LV and EN ingredients and prices for all 15 dishes, categories, favourite removal and empty state, search without accents, shared ingredients, inline details, keyboard access, mobile navigation, Escape, anchors, story selection and contact targets. Additional checks cover RU, opening all 15 images and keyboard dismissal. Ingredient counts use exact normalized source entries. They cannot establish food safety or allergen absence.

## Accessibility and lab performance

**PARTIAL for WCAG 2.2 AA.** Eighteen axe scans across three languages, desktop and mobile, and three engines reported zero violations for the configured A/AA tags. The test title retains LV + EN, while the loop in tests/site.spec.js includes RU. EN phone scans included expanded navigation. Inspected [focus](focus.png), [36 Chromium Tab stops](keyboard.log) and [200% equivalent reflow](zoom.png) using 640×450 CSS pixels at DPR 2, with [no horizontal overflow](zoom.log). Calculated solid colour ratios include ink on paper 14.7 to 1, cream on red 6.59 to 1 and red on story stock 5.23 to 1. Reviewed text placement over the table visually. No exhaustive pixel contrast, hardware zoom, screen reader or formal accessibility certification.

**PASS for measured lab targets.** npm run perf measured three cold runs per profile on the built preview via Chromium DevTools throttling. [Raw waterfall, long tasks and frame samples](performance.json) and [console output](perf.log).

| Profile | LCP runs in ms | Median LCP | Median CLS | Initial transfer |
|---|---|---|---|---|
| 1440×900, 10 Mbps, 20 ms, 1× CPU | 528, 516, 516 | 516 ms | 0.00025 | 488,709 bytes |
| 390×844 DPR 2, 1.6 Mbps, 150 ms, 4× slowdown | 1968, 1948, 1956 | 1956 ms | 0.00064 | 399,943 bytes |

One mobile load recorded a 72 ms task. No long tasks appeared in the sampled first selection windows. Maximum observed animation-frame gap was about 16.8 ms. This sampling does not count compositor drops. Field LCP, CLS and INP, Lighthouse TBT and actual restaurant traffic are NOT VERIFIED.

## Internal creative review

The owner can demonstrate four featured pizzas, seven pastas and Miera iela contact paths with a provisional identity. A diner can compare both dishes listing arugula without opening modal windows. From an engineering perspective the main remaining risk is production asset replacement at higher density. These scores are judgments from the screenshots and tests, without owner or customer testing.

| Dimension | /10 | Reason |
|---|---|---|
| Brand authenticity | 7 | Apulian inspiration, menu stock and wood oven come from research. The type mark and illustration await approval. |
| Art direction | 9 | Matching table light, red dish rim, ink and oven print carry through the page. |
| Typography | 8 | Fraunces and Manrope handle Latvian well. Small selector labels have little spare space at 320. |
| Composition | 9 | The plate holds the centre between a compact headline and direct menu choices. |
| Food presentation | 8 | Convincing overhead framing and contact, limited to 600px concept art across 15 dishes. |
| Meaningful interaction | 9 | Direct selection, search, shared ingredients and shortlisting support real decisions. |
| Motion | 8 | Guarded transitions settle consistently. Cold requests still wait on image decode. |
| Originality | 8 | The paper and plate arrangement is distinctive. The room remains undocumented. |
| Mobile | 8 | Four choices fit without swiping. Short screens require scrolling to the caveat. |
| Usability | 8 | All essential menu text stays visible. The unfiltered phone menu is long. |
| Accessibility | 8 | Automated and keyboard evidence, with manual assistive technology coverage pending. |
| Performance | 9 | Local budgets met including the table photograph. No field evidence. |
| Technical quality | 9 | Stable contracts, no new dependencies and three-engine regression evidence. |
| Commercial value | 8 | Strong private presentation. Current content, owner acceptance and conversion remain unproven. |
