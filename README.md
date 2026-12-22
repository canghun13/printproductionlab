# Print Production Lab

Source for https://printproductionlab.com — calculators, guides and reference tables for commercial print, prepress, binding and wide-format production.

- Static HTML, CSS and vanilla JavaScript. No framework, build step or database.
- Hosted on GitHub Pages from `main`; every push deploys in one to two minutes.
- Internal files (`handover.md`, `docs/`, `research/`, `tools/*.mjs`, `tools/*.md`) are excluded from the site by `_config.yml`.

## Layout

| Path | Contents |
|---|---|
| `tools/` | Calculator pages and cluster hubs; QA scripts (`*.mjs`, not published) |
| `guides/`, `reference/` | Articles |
| `assets/js/main.js` | Shared menu, Reset and Copy behaviour |
| `assets/js/calculators/` | Calculation code (`calculators.js` → `run()`, `expansion.js` → `run2()`, plus cluster modules) |
| `assets/css/` | Stylesheets; new shared rules go at the end of `layout-refinement.css` |
| `handover.md` | Current state, rules and next tasks (Korean). Read this first. |

## Checks

```bash
node tools/qa.mjs                    # links, metadata, sitemap
node tools/content-depth-qa.mjs      # worked examples, review dates, repeated boilerplate
node tools/expansion-results-qa.mjs  # single-formula calculators against their page examples
```

The full list is in `handover.md`, section 5.
