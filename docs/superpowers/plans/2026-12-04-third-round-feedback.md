# Third Round Feedback — Implementation Plan

**Date:** 2026-12-04
**Source:** UI designer review of the live build (Greek comments), relayed by the committee.
**Scope:** The designer's points are all valid except the landing-page logo size, which the committee has excluded. Implemented natively in this session, on `site-build`.

## What was asked

| # | Feedback | Decision |
|---|---|---|
| 1 | Dark mode uses pure black; use a dark grey such as `#121212` or `#161616` for readability and depth. | Paper becomes `#121212`; ink, muted and plate values keep their contrast relationships. |
| 2 | Use the supplied half-disc contrast icon for the dark-mode toggle and make it larger. | Inline SVG half-disc, 20 px drawn size in a 44 px control. No image asset needed. |
| 3 | The hamburger should be mobile-only on **every** page; desktop should show the menu in one row on every page, including the landing page. | One responsive header: desktop row at ≥ 900 px; hamburger + panel below 900 px, on home and inner pages. A no-JS fallback keeps the mobile nav reachable. |
| 4 | Projects: show images at full size, or keep the expansion as a pop-up with an X and tap-away. | Keep the INDEX/NAME/YEAR accordion (the committee approved that IA) and make the expanded cover full-column width. Every project cover and gallery image opens a native `<dialog>` lightbox with an X, Escape and backdrop tap. Detail pages stay for the 2009–2019 archive. |
| 5 | Landing logo is too large. | **Excluded by the committee.** No change. |
| 6 | The logo appears to shift between Projects and News. | The header is already pixel-identical across those routes; the remaining cause is the scrollbar changing the viewport width. Reserve the gutter (`scrollbar-gutter: stable`). |
| 7 | The top three contact columns are too large; make them like the projects list. | Compact labelled columns with 1 px top rules and note-size values, above the form. |
| 8 | An empty news page looks broken; show “There is no news”. | Add an empty state in both languages. |
| 9 | Add text-reveal animation to text. | Extend the existing `data-reveal` fade/rise to news and project rows, with the same reduced-motion and no-JS safety. |
| 10 | The bottom rule does not reach the edges on a laptop; side margins feel wrong. | The content frame stays at the 1514 px design maximum, but the footer rule becomes full-bleed. |

**Not in this round:** the designer's offer to supply an intro motion/video or hand-written reveal CSS. Neither is required for the points above; the build already has the motion system and uses it.

## Global constraints

- Geologica 400 only; monochrome print palette; 1 px rules; pill radius 34 px.
- No shadows, gradients, rounded cards, Tailwind, or new client frameworks.
- `prefers-reduced-motion` removes every animation; no-JS leaves all content visible and reachable.
- WCAG 2.2 AA: 44 px touch targets, visible focus, one `nav` landmark per page.
- Static Astro output; e2e runs on the dev server with `CONTENT_SOURCE=fixtures`.
- English and Greek copy stay in `site/src/lib/i18n/ui.ts`; no hard-coded English in components.

## Tasks

### Task 1 — Dark surface and theme control

**Files:** `site/src/styles/tokens.css`, `site/src/components/layout/ThemeToggle.astro`, `site/src/components/layout/BaseLayout.astro`, `site/tests/e2e/theme.spec.ts`, `docs/design-deviations.md`

- [x] Set `--paper: #121212` in the dark theme (was `#0b0b0b`); keep `--plate: #fff`.
- [x] Update the `theme-color` meta written by `ThemeToggle` to `#121212`.
- [x] Replace the square glyph with a 20 px half-disc SVG (circle outline + left half filled) in a 44 px button; keep `aria-pressed` and the existing label.
- [x] Update the theme e2e assertions and add a check that the icon is at least 18 px and the control at least 44 px.
- [x] Record the new value and icon in `docs/design-deviations.md`.

**Verify:** `npx playwright test tests/e2e/theme.spec.ts` passes; dark `/about` screenshot shows `#121212`.

### Task 2 — Responsive header and navigation

**Files:** `site/src/components/layout/Header.astro`, `site/src/components/layout/ThemeToggle.astro` (spacing only), `site/public/scripts/header-menu.js`, `site/tests/e2e/helpers.ts`, `site/tests/e2e/layout.spec.ts`, `site/tests/e2e/hero.spec.ts`, `docs/design-deviations.md`

- [x] Render one `<nav id="primary-nav" class="nav">` on every page, containing the five primary links and the language switcher.
- [x] Desktop (≥ 900 px): the nav sits in a single row on home and inner pages; the brand shows on inner pages only; the theme toggle stays at the far right; the hamburger is hidden.
- [x] Mobile (< 900 px): the brand (inner pages) and theme toggle stay in the top row; the hamburger opens the nav as a full-width panel below. On home the hamburger stays left.
- [x] The nav starts `hidden` on mobile; desktop CSS shows it. A `<noscript>` rule shows the nav and hides the hamburger so navigation works without JS.
- [x] Update `openHomeMenu` to no-op when the toggle is not visible; update menu-order and left-position tests to use a mobile viewport; add desktop/mobile header tests.

**Verify:** `npx playwright test tests/e2e/layout.spec.ts tests/e2e/hero.spec.ts` passes.

### Task 3 — Full-bleed footer and stable gutter

**Files:** `site/src/components/layout/Footer.astro`, `site/src/styles/base.css`, `site/tests/e2e/layout.spec.ts`, `docs/design-deviations.md`

- [x] Move the footer content into an inner `.shell` so the 1 px top rule spans the viewport at every width.
- [x] Add `scrollbar-gutter: stable` to `html`.
- [x] Add a 1728 px viewport test: the footer rule starts at 0 and spans the full inner width.

**Verify:** footer left/width equals viewport at 1728 px; no horizontal overflow at 390/1024/1440/1728.

### Task 4 — Contact density

**Files:** `site/src/components/pages/ContactView.astro`, `site/src/lib/i18n/ui.ts`, `site/tests/e2e/contact.spec.ts`

- [x] Keep the opening note but set it at body size with a 34 em measure.
- [x] Replace the three oversized columns with three labelled columns (Visit / Hours / Write), each with a 1 px top rule, a `t-label` heading and `t-note` values.
- [x] Keep the map link, telephone and email as real links; keep the form unchanged.
- [x] Add a test that the contact values render at ≤ 20 px and the columns keep their top rules.

**Verify:** `npx playwright test tests/e2e/contact.spec.ts` passes; screenshot at 1440 px.

### Task 5 — Project images and lightbox

**Files:** `site/src/components/pages/ProjectsView.astro`, `site/src/components/pages/ProjectView.astro`, `site/src/components/ui/Lightbox.astro` (new), `site/public/scripts/lightbox.js` (new), `site/src/lib/i18n/ui.ts`, `site/tests/e2e/projects.spec.ts`

- [x] Expanded project body uses the full row width; the cover is not capped at 420 px.
- [x] Wrap cover and gallery figures in `a[data-lightbox]` links. With JS, the link opens a native `<dialog>` showing the image; without JS, it opens the image URL.
- [x] The dialog has a 44 px close button, closes on X, Escape and backdrop tap, and returns focus to the trigger.
- [x] Keep the “Full project” permalink and the project detail pages.
- [x] Add e2e coverage for the full-width body and the dialog open/close paths.

**Verify:** `npx playwright test tests/e2e/projects.spec.ts` passes.

### Task 6 — News empty state

**Files:** `site/src/components/pages/NewsView.astro`, `site/src/lib/i18n/ui.ts`, `site/tests/e2e/news.spec.ts`

- [x] When there are no posts, render a single `t('news.empty', lang)` message under the heading and no empty list or pagination.
- [x] English: “There is no news yet.” Greek: “Δεν υπάρχουν νέα ακόμη.”
- [x] Verify by temporarily emptying the news fixture in the dev server, then restore it.

**Verify:** normal news e2e still passes; manual empty-state screenshot.

### Task 7 — Text reveal on list pages

**Files:** `site/src/components/pages/NewsView.astro`, `site/src/components/pages/ProjectsView.astro`

- [x] Mark the news heading/items and project head/rows with `data-reveal`; stagger list items by 60 ms up to six items.
- [x] Content stays visible with no JS; reduced motion disables the transition (already handled by `page-motion.js` and `base.css`).

**Verify:** `npx playwright test tests/e2e/motion.spec.ts tests/e2e/news.spec.ts` passes.

### Task 8 — Verification, docs and commit

- [x] Update `docs/design-deviations.md` for dark paper, icon, desktop nav, mobile nav, footer bleed, contact density, project lightbox, news empty state and reveal extension.
- [x] Run `npm run test`, `npm run check`, `npm run build:fixtures`.
- [x] Run the full Playwright suite; if a pre-existing unrelated failure appears, record it rather than papering over it.
- [x] Commit on `site-build` with a message describing the designer round.

## Acceptance summary

- Dark mode is `#121212` with the half-disc icon, ≥ 44 px control.
- Desktop shows a one-row menu on every page; mobile uses the hamburger on every page, with a no-JS fallback.
- Project images are large and open in a closable lightbox; archive detail pages remain.
- Contact values are note-size, in labelled ruled columns.
- Empty news says so in both languages.
- The footer rule spans the viewport; no page shifts when a scrollbar appears.
- No regression in bilingual routing, SEO, forms, accessibility or reduced motion.
