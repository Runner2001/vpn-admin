# 01 — Project Decisions and Working Rules

## Purpose

Create a consistent, maintainable design system for the VPN Dashboard. The system should guide Figma design, developer documentation, design tokens, and React/Tailwind implementation.

## Source-of-truth model

Use this flow:

1. **Figma** is the canonical source for approved design intent and visual token values.
2. **The machine-generated Figma export** at `scripts/figma-export.json` is the checked-in snapshot input (currently 168 variables, 22 text styles, and 1 effect style).
3. **Generated or synchronized CSS custom properties** are the code representation of approved token values, generated into `src/styles/tokens.css` and `src/styles/typography.css`.
4. **Tailwind CSS v3 theme mapping** exposes those tokens to utility classes and components.
5. **React components** consume the token-backed styles.
6. **Documentation** explains the system and must stay aligned with Figma and code.
7. **Agent skills** define the workflow and rules; do not duplicate every token value inside skill files.

Agent roles, single-editor rule, Figma-before-code order, and the required handoff note are defined in `AGENTS.md`.

Figma and code have different responsibilities: Figma defines approved intent; the codebase proves what is actually implemented and working.

## Technology constraints

- Keep Tailwind CSS **v3**. Do not migrate to Tailwind v4 as part of this work.
- Frontend is in `src/`.
- `vercel/` contains the serverless backend. Do not put frontend design tokens there.
- Use CSS custom properties as the token layer, then map them into Tailwind.
- Do not start a broad UI redesign before the foundations are established and approved.

## Existing skill routing

Keep the existing files and folders:

- `AGENTS.md`
- `.agents/skills/vpn-dashboard-starter/SKILL.md`
- `.agents/skills/vpn-design-system/SKILL.md`
- `.agents/skills/vpn-dashboard-development/SKILL.md`
- `docs/`

Routing:
- Design-only task: read the design-system skill.
- UI implementation: read both design-system and development skills.
- Backend-only task: read the development skill.
- Full feature: use the starter skill to route and load all relevant skills.

Do not add a separate UI-development skill unless a later, concrete need proves the current development skill cannot cover it.

## Design principles

- Minimal, clear, modern admin interface.
- Consistent spacing and alignment.
- Clear hierarchy and readable information density.
- Accessible focus, labels, hit areas, and keyboard behavior.
- Responsive layouts should adapt rather than simply shrink desktop layouts.
- Prefer reusable components and semantic tokens over repeated arbitrary values.
- Use project-specific CSS pixel values for this web dashboard. Material dp and Apple pt are references, not units to mix directly into CSS.

## Implementation approach

1. Finish foundations.
2. Review and approve tokens and typography.
3. Document the system.
4. Generate/synchronize CSS variables.
5. Map tokens into Tailwind v3.
6. Build or standardize shared components.
7. Pilot on one representative page, such as Customers or Payments.
8. Validate responsive behavior and accessibility.
9. Expand page by page.

Do not skip approval gates or silently change established decisions.
