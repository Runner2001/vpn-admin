# Architecture Documentation

Record the verified architecture only after inspecting the repository and deployed system. Include package boundaries, runtime flow, data ownership, authentication/authorization, external services, environment configuration, and deployment responsibilities. Never include secret values.

## Verified references

- `messaging-inbox-and-automation.md` — social messaging inbox, Telegram Business integration, bilingual FAQ automation, AI prompts/drafts, security, and tests.
- `design-token-pipeline.md` — Figma design-token export/sync workflow from `scripts/figma-export.json` (168 variables, 22 text styles, 1 effect style), generated CSS/typography/Tailwind v3 artifacts, teal primary, Button status, and frontend foundation migration.
