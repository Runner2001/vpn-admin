# VPN Dashboard Design System — Handoff

This folder is a practical handoff for continuing the VPN Dashboard design-system work with another agent.

**Figma file:** [VPN Dashboard — Design System](https://www.figma.com/design/bmaIkylfvVZOvSIjeLE3Cj)  
**Repository:** `~/vpn-admin`  
**Frontend:** `src/`  
**Backend:** `vercel/`  
**Framework:** React + TypeScript + Vite + Tailwind CSS v3

## Read these files in order

1. `01-project-decisions.md` — agreed principles and source-of-truth rules.
2. `02-foundations-and-tokens.md` — colors, spacing, radii, borders, and token inventory.
3. `03-typography.md` — English/Myanmar type system, verified live text styles, and generated typography metadata.
4. `04-layout-and-controls.md` — responsive layout, sizing, controls, and icon conventions.
5. `05-step-by-step-next-actions.md` — exact continuation sequence and completion checks.

## Supporting records

- `component-inventory.md` — planned/confirmed Figma components and their React implementations.
- `token-sync.md` — implemented Figma-to-code synchronization workflow, commands, generated files, and limitations.
- `token-audit.md` — remaining hardcoded/palette color audit after global token migration.
- `changelog.md` — approved design-system changes and migration notes.

## Existing project structure — keep it

Do not create another skill folder or restructure the existing setup.

- `AGENTS.md` — project-wide instructions and skill routing.
- `.agents/skills/vpn-dashboard-starter/SKILL.md` — task orchestrator.
- `.agents/skills/vpn-design-system/SKILL.md` — design authority, Figma, tokens, and design specs.
- `.agents/skills/vpn-dashboard-development/SKILL.md` — implementation, React UI, API, architecture, and testing.
- `docs/` — durable developer-facing documentation.

The design-system documentation belongs under `docs/design-system/`.

## Current progress snapshot

- Figma file and seven pages created.
- Primitive and semantic color collections created and checked (live export: 37 + 55 variables).
- Dimension collection created and checked (live export: 69 variables, including 4 literal breakpoints).
- English and Myanmar text styles created and verified live: 18 styles, Roboto and Noto Sans Myanmar, Myanmar sizes 1px smaller, 100% line height, 0 letter spacing.
- Token synchronization pipeline implemented: `npm run tokens:sync` / `npm run tokens:check`, generating `src/styles/tokens.css`, `src/styles/tokens.meta.js`, and `src/styles/typography.css`. A manual Figma plugin export step is still required to refresh the snapshot; see `token-sync.md`.
- Global frontend foundation connected: `src/index.css` imports generated tokens and uses semantic background/text variables; Tailwind v3 is mapped through non-breaking `ds-*` utilities.
- **Outstanding:** vertical trim was requested for both top and bottom, but has not been confirmed/applied. Do not claim it is active until verified in Figma.
- **Outstanding:** shared component implementation and broad migration of component palette classes have not started; see `token-audit.md` for remaining values.
