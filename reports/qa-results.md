# Private demo QA · 15 December 2026

macOS 27.2.1, Node 22.23.2, npm 10.9.8, Playwright 1.66.0, headless Chromium 160.0.8195.19 and Playwright WebKit 27.2. Production bundle served locally at http://127.0.0.1:4173/. Screenshots and results refer to the React app.

## Execution

| Check | Result | Evidence |
| --- | --- | --- |
| npm install, browser install, npm run dev | PASS | Pinned package-lock, loopback dev server and initial visual review |
| npm run build | PASS | [Snapshot validation and Vite sizes](build.log) |
| npm run lint | PASS | [ESLint](lint.log) |
| npm test | 12 passed | [Node test output](unit.log) |
| npm run preview, npm run e2e | 24 passed, 0 skipped | [Playwright output](e2e.log) |
| npm run capture | 50 captures | [Images](screenshots/) · [review sheets](overview/) |
| npm run perf | 6 cold navigations | [Timing records and frame samples](performance.json) |

Browser coverage includes initial LV, EN and return, synchronized feature text, prices, counters and images, wrapping, keyboard, rapid input, delayed decode, motion reduction, synthetic touch, rotation, missing initial and subsequent images, missing GSAP, filtering, active links, navigation dismissal, header locale controls, static fallback, indexing and contact URLs. The ordinary paths recorded no browser console errors, page errors, failed or unexpected external requests. Deliberate failure injection is excluded from that baseline. The logs include a Node color-output environment warning. Link checks inspected href values without placing calls, sending messages or contacting social services.

## Visual review

Opened the brief HTML in Chromium at 1440 and 390 and inspected the supplied full and hero references. Compared actual renders at 320×740, 375×812, 390×844, 430×932, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080 and 2560×1080. Both engines passed the width matrix, active anchors, CTA visibility, filters, scene bounds and document width checks. Chromium captures cover every width. WebKit captures cover 390 and 1440. Phone captures use touch emulation with DPR 2 at 390 and screenshot output in CSS pixels. Other widths use DPR 1.

Full and hero captures were inspected using review sheets and full-size spot checks. The italic line, compact labels and dark food edges read clearly against the paper. The plate stays centered through all four states. Wide screens cap the composition and phones put the controls below the food. On the smallest screens the image disclaimer continues below the fold in normal flow. The initial narrow mosaic overflow and deferred mosaic rendering were repaired and recaptured. The active feature detail height remained stable across all four selections at the eight spot-checked widths from 320 to 1440.

| Reviewer judgment | Score | Basis |
| --- | --- | --- |
| Composition | 5/5 | Clear headline and plate balance, aligned ruled sections |
| Typography | 4/5 | Distinct upright and italic hierarchy with Latvian glyphs, small notices require care |
| Authenticity | 4/5 | Printed menu and oven motif carry through, photography and name treatment remain provisional |
| Motion | 4/5 | Controlled handoff, stable plate and reduced motion, initial decode delay under throttling |
| Usability | 4/5 | Direct menu, contact and navigation with accurate qualifications, more scrolling on phones |

Subjective implementation review only. No owner or guest evaluation has taken place.

## Accessibility

Axe 4.14.1 with WCAG 2 A/AA, 2.1 A/AA and 2.2 AA tags reported zero violations across eight scans spanning LV/EN, both engines and 390/1440. EN included the second feature and an expanded menu at 390. Initial findings about the wordmark and toggle contrast were fixed. A keyboard walkthrough via Playwright in Chromium traversed 21 stops including skip, language, nav, feature buttons, category filters, phone, directions and socials. Space changed locale, selection and filter. The 3 px ring remained visible. Separate tests exercised Escape, arrows, Enter, skip and return focus. See [keyboard and contrast log](keyboard.log) and [focus capture](focus.png).

Manual checks of the CSS colors using sRGB relative luminance gave ink/paper 12.29, secondary/paper 6.25, terracotta/paper 5.36, cream/terracotta 6.11, olive focus/paper 6.73 and control outline/paper 3.47. Checked Chromium at actual 200% page zoom in a temporary test profile. The 1280 window reflowed to a 640 CSS pixel viewport and scroll width of 640. See [zoom capture](zoom.png) and [geometry](zoom.log).

**NOT VERIFIED** on physical phones, native Safari, with a screen reader or by a formal accessibility audit. WebKit and synthetic swipes are browser tests. Native-speaker review remains pending.

## Performance

Cold-cache production preview, Chromium DevTools Protocol network and CPU throttling, three runs per profile. Browser PerformanceObserver recorded the image as LCP. The reported layout shift is the sum of shifts without recent input during the short load window. Values are local lab results.

| Profile | LCP runs in ms | Median LCP | Median layout shift |
| --- | --- | --- | --- |
| 1440×900, 10 Mbps, 20 ms, 1× CPU | 280, 276, 276 | 276 ms | 0.00070 |
| 390×844, 1.6 Mbps, 150 ms, 4× CPU slowdown | 1508, 1508, 1520 | 1508 ms | 0.00050 |

Initial JS 77.15 kB gzip, CSS 3.78 kB gzip, dynamic GSAP 27.57 kB gzip, hero WebP 110.60 kB. Observed initial navigation plus resource transfer was 288,716 bytes, including three local WOFF2 files and one WebP. The first interaction fetches the next image and GSAP together. Cold selection through reveal took about 0.64 s desktop and 1.37 s throttled mobile including network and decode. The animation itself is 480 ms. Frame sample gaps peaked around 16.8 ms and the exchange windows recorded no long tasks. The throttled initial loads each recorded one 54–59 ms task. Frame sampling does not measure compositor drops directly.

**NOT VERIFIED** field p75 LCP, CLS or INP. There is no field traffic or tracking. Browser lab checks were used instead of Lighthouse. TBT was not measured or substituted for INP.
