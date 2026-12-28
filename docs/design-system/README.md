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
3. `03-typography.md` — English/Myanmar type system and the outstanding font correction.
4. `04-layout-and-controls.md` — responsive layout, sizing, controls, and icon conventions.
5. `05-step-by-step-next-actions.md` — exact continuation sequence and completion checks.

## Supporting records

- `component-inventory.md` — planned/confirmed Figma components and their React implementations.
- `token-sync.md` — current Figma token sources and the future Figma-to-code synchronization record.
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
- Primitive and semantic color collections created and checked.
- Dimension collection created and checked.
- English and Myanmar text styles created.
- **Outstanding:** nine Myanmar text styles still use `Myanmar Sans Pro`; they must be changed to `Noto Sans Myanmar` once that font is available to the Figma editing session.
- Vertical trim was requested for both top and bottom, but has not been confirmed/applied. Do not claim it is active until verified in Figma.
- No application UI implementation has started as part of this foundation work. Establish and approve foundations first.
