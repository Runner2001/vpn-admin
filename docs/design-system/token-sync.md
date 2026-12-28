# Design Token Synchronization

## Current status

Figma Variables and text styles exist, but an automated export/synchronization method has not been established. Do not create or manually maintain duplicate token sets.

## Current Figma sources

From `02-foundations-and-tokens.md` and `03-typography.md`:

- `Primitives — Color` — mode `Value`.
- `Semantic — Color` — mode `Light`; semantic variables alias primitive variables.
- `Dimensions` — mode `Value`; 69 variables covering spacing, radius, border widths, controls, icons, containers, layout, breakpoints, and grid values.
- `03 — Typography` page — 18 text styles (nine English Roboto and nine Myanmar). The nine Myanmar styles still use `Myanmar Sans Pro` and must be corrected to `Noto Sans Myanmar`; vertical trim remains unverified.

## Planned code target

- `src/styles/tokens.css` — generated/synchronized CSS custom properties (not created yet).
- `tailwind.config.js` — Tailwind CSS v3 mapping to token-backed CSS custom properties.
- Shared React components — consume semantic tokens rather than arbitrary values.
- Breakpoints: keep breakpoint values as literal media-query values or use a build-time approach; never emit invalid `@media (min-width: var(...))`.

## Record after synchronization is established

- Figma Variables collection(s):
- Export/synchronization method:
- Generated code file(s):
- Token naming transformation, if any:
- Which files are generated and must not be edited manually:
- Validation method to detect drift:
- Owner of synchronization:

## Rule

Approved design values originate in Figma. The code representation should be generated or synchronized from those values where practical. Any intentional exception must be documented and approved.
