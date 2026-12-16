# Baseline review · 16 December 2026

Checkpoint 3551c36. The workspace came without a Git repository. The snapshot includes the existing source, tests, reports and supplied pack, excluding previously ignored build products and dependencies.

![Desktop before](before/1440-hero.png)
![Phone before](before/390-hero.png)

Chromium against npm run dev. Opened the supplied [desktop mockup](before/1440-pack.png) and [phone mockup](before/390-pack.png) as well. Inspected both [desktop](before/1440-full.png) and [phone](before/390-full.png) pages, advanced the feature, opened mobile navigation, followed the menu anchor, switched to pasta and English, scrolled through story and contact. No external actions.

| Area | Observation and decision |
|---|---|
| First screen | The implementation closely follows the old wireframe. Equal-weight columns separate the pizza from its price. At 390×844 the name is below the fold. Center the dish, bring its caption underneath and replace the split promotional hierarchy. |
| [Feature](before/1440-selected.png) | One actual carousel. Its two arrows and count conceal all choices. A further drawn arrow and repeated diagonal link arrows compete. Keep the decode guard and replace stepped browsing with four named visual choices. Current exchange barely moves and leaves its shadow behind. |
| [Navigation](before/390-nav.png) | Keep native anchors, locale and Escape. Improve the mark, mobile scroll handling and use recognizable phone and menu symbols. |
| [Menu](before/1440-menu.png) | Readable but inert beyond categories, with identical rows and lots of visual travel between item and price. Keep prices and ingredients visible. Let diners follow one ingredient across the list. |
| [Story](before/390-story.png) | The empty tile diagram could belong anywhere. Replace with an original wood oven illustration using the mosaic motif. There is no separate gallery or authorized venue photography. |
| [Visit](before/1440-visit.png) | Preserve telephone, Maps, social links and uncertain Tuesday. Add a useful address-copy action. No verified ordering destination. |
| Engineering | One Vite document and four section anchors. No running API or CMS. Keep the JSON projections, OFL fonts, noindex header, focus and failure paths. Replace stage, counter, arrow, grid and section rules at source. Avoid loading all four full products to show previews. |

## Asset inspection

Reviewed the pack mockups, [alpha comparison](../Buono_Buono_Development_Pack/design/mockups/product-asset-qa.png), contact sheet and four square references. The 600px overhead alphas share warm upper-left light and nearly equal framing. Preserve their irregular crusts, cap display size and align contact shading. No large opaque rectangles or obvious white fringes. The 627px scenes contain baked backgrounds and remain reference-only. Paper and mosaic are local vectors. Fraunces upright/italic and Manrope are already local with OFL texts. No model, original restaurant photography, official logo, standalone ingredient photos or approved delivery links were supplied. No third-party reference URL belongs in the runtime.
