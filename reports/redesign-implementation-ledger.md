# Redesign ledger · 16 December 2026

- PASS · Discovery and checkpoint 3551c36. Read the pack, implementation and Astra guidance. Ran npm run dev and captured both sizes with Playwright. See redesign-audit.md and before/.
- PASS · Target in redesign-art-direction.md and cost/asset comparison in rendering-strategy.md.
- Next · Build the table and discovery menu, illustrate the oven, revise contact, inspect renders and run browser regression. Keep source records intact and the demo private.

## Completion record

| Scope | Status | Change and evidence |
|---|---|---|
| Table and typography | PASS | Hero, SignatureStage, Header, Icon and base/header/hero CSS. One named selector replaces the count, directional navigation and repeated link arrows. Original oven icon and provisional typesetting. [Desktop](screenshots/chromium-1440-lv-hero.png) |
| State and motion | PASS | App owns useProductTransition. selection.js accepts direct IDs and swipe steps. Predecode, guarded commit, reversible departure, completed arrival and static fallbacks. [Motion and failure tests](e2e.log) |
| Data and discovery | PASS | Menu.jsx, menu.css, extra.js and localRepository.js. Search across LV/EN with diacritic folding, ingredient matching by normalized English snapshot value, inline and sticky variants, in-memory favourites. Counts describe the 15-item snapshot. No dietary inference. [Ingredient filter](screenshots/chromium-1440-en-match.png) |
| Story and visit | PASS | Story.jsx, Visit.jsx, Footer.jsx and sections.css. Two short topics from pack S04/S06, concept illustration, copy control and verified contact projections. [Story](screenshots/chromium-390-en-story.png), [visit](screenshots/chromium-1440-en-visit.png) |
| Asset management | PASS | [Manifest](../Buono_Buono_Development_Pack/assets/asset-manifest.csv) now lists responsive surfaces, artwork, 128px previews, icons and local fonts. Paths relative to the pack, with runtime files in ../src and ../public. scripts/validate.js checks paths and sizes. Supplied product alphas and data are byte unchanged. |
| Review and regression | PASS | [QA report](qa-results.md) covers the matrix, motion frames, two correction rounds, test commands, lab measurements and unresolved scope. |
| Production | PARTIAL | Static private demo only. [Release gates](implementation-status.md) remain open. No credentials, publishing or third-party calls needed for local review. |

## Iteration log

1. Captured the original and the pack at 1440 and 390. Initial redesign [desktop](pass1/1440.png) and [phone](pass1/390.png) showed the caption below the desktop fold, stretched props and a nearly invisible mobile menu action. At 320 the brand wrapped. Added a portrait surface, adjusted fixed artwork limits, spacing and the small header.
2. Reviewed [desktop](pass2/1440.png), [320](pass2/320.png), [menu](pass2/1440menu.png) and [story](pass2/390story.png). Preserved room for longer recipes, tightened small widths, corrected the pin near the peppercorns, reduced thumbnail crowding and added a short landscape composition. Fixed English wrapping in landscape and an overly wide CTA at 900px.
3. Replaced an obsolete last-filter assertion after Favourites was added. Gave macOS Firefox a temporary Playwright home and used a touch-enabled context for swipe. All three engines exposed a persistent GSAP transform after the interruption refactor. Cleared owned inline transforms and GSAP cache at rest. Added final centre, size, transform and interruption assertions, then ran full regression.
4. Captured 88 new browser screenshots and reviewed the matrix and state sheets. Verified keyboard access from each desktop dish to its ingredient index. Next work depends on the owner-approved materials and release gates.

Commands executed from the project root included git init, git add -A, a local checkpoint commit, npm run dev, npm run lint, npm test, npm run build, npm run preview, npm run e2e -- --reporter=list, npm run capture and npm run perf. Node modules and Playwright engines were already installed.

## Follow-up · 16 December 2026 · after 691b1a6

**PASS for private review.** Retained the four-pizza hero and added a seven-pasta table immediately below. Both accept horizontal mouse and touch gestures while preserving vertical scrolling. All 15 menu entries now have previews and a keyboard-accessible detail dialog. Russian joins Latvian and English. Original names and source records are unchanged.

Reviewed [pasta layouts](overview/pasta.jpg), [Russian screens](overview/ru.jpg) and [dish images](overview/dish-index.jpg). Corrected Russian headline wrapping and the 320px ingredient layout. Deferred offscreen food images and measured the final build. See [QA](qa-results.md) and [touch gestures](touch.log).

Ran npm run lint, npm test (14 passed), npm run build, npm run e2e -- --reporter=list (57 passed in three engines), node scripts/touch.js, npm run capture (116 screenshots) and npm run perf (six cold loads). Verified both loopback servers returned HTTP 200 with noindex headers. Physical devices and native-language review are pending. The 11 new matching illustrations are AI concepts. Product photography, brand rights and [other launch approvals](implementation-status.md) remain outstanding.
