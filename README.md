# Buono Buono Pizza · At our table

A private, independent Latvian, English and Russian concept for a Riga pizzeria. The default language is Latvian. The menu is a partial snapshot and all 15 food images, tabletop and oven print are clearly labelled concept art. No restaurant endorsement or public release is implied.

## The Buono Table

Drag the pizza or pasta left and right with a mouse or finger. You can also choose by name or use the arrow keys on a choice. Click a menu thumbnail to enlarge a dish, then close with Escape. Open the menu to filter, search, save dishes in memory and find other dishes that list an ingredient. On phones, tap the dish name to expand the index. Review the [baseline](reports/redesign-audit.md), [art direction](reports/redesign-art-direction.md), [rendering decision](reports/rendering-strategy.md) and [implementation ledger](reports/redesign-implementation-ledger.md). The local pre-redesign checkpoint is 3551c36.

## Local review

Use Node 22.23.2 and npm 10.9.8 as tested. Keep the supplied `Buono_Buono_Development_Pack/` folder beside `src/`. All commands run from the project root.

```sh
npm ci
npm run dev
```

Open [the development server](http://127.0.0.1:5173/). For a sales walkthrough, use the built preview instead.

```sh
npm run build
npm run preview
```

Open [the private preview](http://127.0.0.1:4173/). Both commands bind to loopback with fixed ports. Stop a running server with Ctrl+C. A build writes only the guest-facing app to `dist/`. Always rebuild after changes before testing the preview.

## Verification

```sh
npx playwright install chromium firefox webkit
npm run lint
npm test
npm run build
npm run e2e
```

Playwright starts the preview if needed. With `npm run preview` running in another terminal, use `npm run capture` to recreate 116 PNGs and `npm run perf` for six cold Chromium runs. The latter uses DevTools throttling and writes `reports/performance.json`. Use `node scripts/touch.js` for Chromium touch input and scroll checks. No external destination is opened by the tests.

- [QA results](reports/qa-results.md) and [implementation status](reports/implementation-status.md)
- [Requirement ledger](brief/development/requirement-ledger.md) links to the original development pack ledger.
- [Desktop](reports/screenshots/chromium-1440-lv-hero.png), [phone](reports/screenshots/chromium-390-lv-full.png), [English](reports/screenshots/chromium-1440-en-full.png) and [navigation](reports/screenshots/webkit-390-lv-nav.png)
- [Screenshot directory](reports/screenshots/) and [visual review sheets](reports/overview/)

## Project map

- `src/data/localRepository.js` joins the supplied JSON by stable ID. `scripts/snapshot.js` selects guest-facing contact fields at build time. `src/data/extra.js` adds supporting labels. Keep source records intact until verified replacements are supplied.
- `scripts/validate.js` checks the pack, localized text, source IDs, snapshot constraints, manifest files and copied assets before Vite builds.
- `src/sections/` holds the page sections. `src/hooks/` contains the selection reducer, motion lifecycle and active section handling. CSS lives in `src/styles/`.
- GSAP loads for the first animated request. All product art is local. The table surfaces, 128px previews and illustrated oven are in src/assets/table. The 11 additional illustrations are in src/assets/dishes. Russian translations in src/data/russian.js follow the original ingredient order. A Cyrillic Manrope subset accompanies the Latin fonts. See [asset notes](reports/asset-production.md). The paper grain and oven icon are original vectors.
- Local WOFF2 subsets come from the Google Fonts repositories for [Fraunces](https://github.com/google/fonts/tree/main/ofl/fraunces) and [Manrope](https://github.com/google/fonts/tree/main/ofl/manrope). SIL OFL files accompany the fonts in `public/fonts/`. Fraunces uses optical size 72, softness 20, WONK 0, upright weights 400–700 and italic 400. Manrope covers 400–800. Latin, Latin Extended-A, combining marks, punctuation and euro coverage were subset with FontTools and Brotli. Latvian upper and lower case characters were checked in each output.

## Release boundary

Keep this demo private. Never serve the project root, research, reports or reference pack to a client. Use authenticated, restricted hosting for any authorized remote review. Indexing directives do not provide authentication. No credentials, tracker, CMS, payment or booking service is required. Production work and owner approvals remain open in the [release checklist](Buono_Buono_Development_Pack/development/release-checklist.md).
