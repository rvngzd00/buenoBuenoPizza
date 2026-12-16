# Persistent implementation ledger

Private React walkthrough · 15 December 2026. Paths relative to workspace root. PASS covers only the local demo. No Git metadata at intake, so commit ID is N/A. No owner approval is recorded.

| ID | Requirement | Evidence and remaining work | Status |
|---|---|---|---|
| R01 | React, Vite, JS and CSS | package.json, package-lock.json, src/, reports/build.log and reports/lint.log | PASS |
| R02 | At our table visual direction | reports/screenshots/chromium-1440-lv-hero.png and chromium-390-lv-full.png, reports/qa-results.md rubric | PASS |
| R03 | All 15 items and bilingual data | scripts/validate.js, src/data/validate.js, reports/unit.log and reports/e2e.log | PASS |
| R04 | Four features with synchronized state | src/hooks/selection.js, useProductTransition.js, motion, wrap, rapid input, stale decode and error tests | PASS |
| R05 | Accessible motion and fixed stage | reduced motion tests, reports/overview/pizzas1440.png and pizzas390.png | PASS |
| R06 | LV default, EN switch | LocaleProvider.jsx, parity and filter preservation tests, reports/overview/english.png | PASS |
| R07 | Truthful contact and hours | scripts/snapshot.js, Visit.jsx and link checks in tests/site.spec.js. Tuesday remains unconfirmed | PASS |
| R08 | Width matrix and mobile navigation | scripts/matrix.js, reports/screenshots/, reports/zoom.log and two-engine tests. Physical devices NOT VERIFIED | PASS |
| R09 | Performance | reports/build.log, reports/performance.json. Lab budgets met. Field p75 INP, LCP and CLS NOT VERIFIED | PARTIAL |
| R10 | WCAG 2.2 AA target | Eight axe scans, keyboard.log, focus.png and zoom.png under reports/. Screen reader and formal audit NOT VERIFIED | PARTIAL |
| R11 | Index and privacy controls | index.html, vite.config.js, noindex tests, local loopback only. Auth required for any remote demo | PASS |
| R12 | Production gates respected | No external release. See development/release-checklist.md and reports/implementation-status.md. Written approvals pending | PASS |
| R13 | Persistent handoff | This file, README.md, reports/implementation-status.md and reports/qa-results.md | PASS |
| R14 | Claims and asset review | Original pack images and mosaic checked. AI, menu and independent concept notices retained. No order, review or delivery claims | PASS |

## Session log
- 2026-12-15: research/design pack assembled; concept assets and static design prototype only. No React production implementation claimed.
- Intake 2026-12-15. Clean workspace with development pack only, no Git metadata. Plan
  1. R01/03/06/11/12/14 — scaffold pinned Vite app, local fonts, validated public data and private defaults.
  2. R02/04/05/07/08 — build hero, controlled exchange, responsive navigation and menu, story and contact.
  3. R09/10/13 and regression of R01–08/11–14 — inspect captures, fix defects, measure production preview and record evidence.
- Implementation phase. npm install and browser installs completed, Vite dev opened at 127.0.0.1:5173. R01/03/06/11 snapshot checks and initial build pass. R02/04/05/07/08 implemented in src, first hero review corrected mobile mosaic overflow, contact shadow and type spacing. Production browser regression, lint, metrics and release review pending.
- Browser review. First regression exposed wordmark naming, WebKit keyboard focus and bottom-of-page active navigation. Changes in Header and useActiveSection. A second pass exposed transient toggle contrast. Removed opposing color fades. Reviewed ten-width captures, replaced deferred rendering of the inline mosaic and restored two decimals for fractional prices. R09 lab measurements under review.
- Final local review. npm run build, lint, test and e2e succeeded. 12 unit tests and 24 browser tests passed. 50 browser images captured, reviewed and corrections verified. Lab medians and unverified checks recorded in reports/qa-results.md. Production remains blocked on owner-confirmed full menu, allergens, hours, operational channels, logo, actual photos, rights, native copy review, domain and written release approval.
