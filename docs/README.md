# VPN Dashboard Documentation

This folder contains durable project documentation for people and AI agents.

- `product/`: product scope, user roles, workflows, and requirements.
- `architecture/`: verified application structure, data flows, integrations, and deployment notes.
  - `messaging-inbox-and-automation.md` — messaging/FAQ/AI layers, API surface, security, and tests.
  - `design-token-pipeline.md` — Figma export, generated token artifacts, Tailwind v3 mapping, and audit summary.
- `design-system/`: entry point to the canonical Figma system, token synchronization notes, component inventory, and changelog.
- `decisions/`: important decisions, context, alternatives, and consequences.
- `work-summary-2026-12-19-to-2026-12-28.md`: historical wrap-up of all work completed between 2026-12-19 and 2026-12-28; kept unchanged.
- `handoff.md`: current handoff note for the latest IconButton component and icon-only button migration work.
- `handoff-2026-12-28-docs-reconciliation.md`: handoff note for the documentation reconciliation after PR #4.
- `handoff-2026-12-29-blue-token-migration.md`: handoff note for the completed blue-to-semantic-token migration and Button/token verification.

Keep repeatable agent procedures in `.agents/skills/`. Keep product facts and project decisions here. Keep approved visual specifications in Figma. End each task with a handoff note in `docs/` (see `AGENTS.md`).
