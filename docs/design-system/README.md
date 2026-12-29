# VPN Dashboard Design System — Handoff

This folder is a practical handoff for continuing the VPN Dashboard design-system work with another agent.

**Figma file:** [VPN Dashboard — Design System](https://www.figma.com/design/bmaIkylfvVZOvSIjeLE3Cj)  
**Repository:** `~/vpn-admin`  
**Frontend:** `src/`  
**Backend:** `vercel/`  
**Framework:** React + TypeScript + Vite + Tailwind CSS v3

## Read these files in order

1. `01-project-decisions.md` — agreed principles and source-of-truth rules.
2. `02-foundations-and-tokens.md` — colors, spacing, radii, borders, effect styles, and token inventory.
3. `03-typography.md` — English/Myanmar type system, verified text styles including Button styles, and generated typography metadata.
4. `04-layout-and-controls.md` — responsive layout, sizing, controls, and icon conventions.
5. `05-step-by-step-next-actions.md` — exact continuation sequence and completion checks.

## Supporting records

- `component-inventory.md` — confirmed/planned Figma components and their React implementations.
- `token-sync.md` — implemented Figma-to-code synchronization workflow, commands, generated files, and limitations.
- `token-audit.md` — historical hardcoded/palette color audit from before the Button work; kept unchanged.
- `changelog.md` — approved design-system changes and migration notes.

## Existing project structure — keep it

Do not create another skill folder or restructure the existing setup.

- `AGENTS.md` — project-wide instructions, agent workflow, and skill routing.
- `.agents/skills/vpn-dashboard-starter/SKILL.md` — task orchestrator.
- `.agents/skills/vpn-design-system/SKILL.md` — design authority, Figma, tokens, and design specs.
- `.agents/skills/vpn-dashboard-development/SKILL.md` — implementation, React UI, API, architecture, and testing.
- `docs/` — durable developer-facing documentation.

The design-system documentation belongs under `docs/design-system/`. The Figma file has seven pages (`00 — Read Me` through `06 — Documentation`); the changelog lives in this repository at `docs/design-system/changelog.md`.

## Current progress snapshot

- Figma file and seven pages created (`00 — Read Me`, `01 — Foundations`, `02 — Variables & Tokens`, `03 — Typography`, `04 — Components`, `05 — Patterns`, `06 — Documentation`).
- Primary color is **teal `#0097A9`** (`color/primitive/teal/600`) through `action/primary/*`, `focus/ring`, and `text/link`; blue is preserved for informational status.
- Primitive and semantic color collections created and checked (current export: 44 + 55 variables).
- Dimension collection created and checked (69 variables, including 4 literal breakpoints).
- Total current export: **168 variables** (`44 + 55 + 69`), **22 text styles**, and **1 `Button/Focus` effect style**.
- English and Myanmar text styles verified from `scripts/figma-export.json`: 11 English styles (`Roboto`: nine scale styles plus `English/Button` 14px SemiBold and `English/Button Large` 16px SemiBold) and 11 Myanmar styles (`Noto Sans Myanmar`: nine scale styles plus `Myanmar/Button` 13px SemiBold and `Myanmar/Button Large` 15px SemiBold); Myanmar scale sizes are 1px smaller; all use 100% line height and zero letter spacing.
- Token synchronization pipeline implemented: `npm run tokens:sync` / `npm run tokens:check` consumes `scripts/figma-export.json` and generates `src/styles/tokens.css`, `src/styles/tokens.meta.js`, and `src/styles/typography.css`. A manual Figma plugin export step is still required to refresh the snapshot; see `token-sync.md`.
- Global frontend foundation connected: `src/index.css` imports generated tokens and uses semantic background/text variables; Tailwind v3 is mapped through non-breaking `ds-*` utilities.
- First shared React component implemented: `src/components/ui/Button.tsx` (flat, GitLab-inspired 4px-radius button; `primary`/`secondary`/`tertiary`/`danger`; `sm`/`md`/`lg`; loading state) and used across auth, five pages, and eight modals. It consumes the generated semantic tokens and English/Myanmar Button text styles; details are in `component-inventory.md`.
- **Outstanding:** vertical trim is requested for both top and bottom and exported as `leadingTrim: "CAP_HEIGHT"` metadata only. It is not applied or verified in CSS; do not claim it is active until verified in Figma and browser rendering.
- **Outstanding:** broad component implementation and migration of remaining component palette/typography classes remain; see `component-inventory.md`, `token-audit.md`, and `05-step-by-step-next-actions.md`.
