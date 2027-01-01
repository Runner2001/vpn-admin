# Architecture Documentation

Record the verified architecture only after inspecting the repository and deployed system. Include package boundaries, runtime flow, data ownership, authentication/authorization, external services, environment configuration, and deployment responsibilities. Never include secret values.

## Verified references

- [Staff dashboard guide and main-branch launch checklist](../staff-dashboard-guide.md) — shared pages, permissions, configuration and release verification.

- `staff-access.md` — staff permissions, provisioning, settlement and deployment boundaries.

- `clean-architecture.md` — Clean Architecture standard, dependency rules, composition root, naming conventions, temporary exceptions, and incremental migration status.
- `messaging-inbox-and-automation.md` — social messaging inbox, Telegram Business integration, bilingual FAQ automation, AI prompts/drafts, security, and tests.
- `design-token-pipeline.md` — Figma design-token export/sync workflow from `scripts/figma-export.json` (171 variables, 22 text styles, 1 effect style), generated CSS/typography/Tailwind v3 artifacts, teal primary, 4px spacing scale, Button/IconButton status, and frontend foundation migration.
