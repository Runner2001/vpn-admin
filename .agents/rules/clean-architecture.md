---
trigger: glob
globs: "src/**/*.ts, src/**/*.tsx, vercel/**/*.js"
description: "Clean Architecture dependency rules for VPN Admin application and backend source changes."
---

# Clean Architecture source rules

- Keep domain code pure and independent of UI, database, HTTP, and platform SDKs.
- Keep application use cases dependent on domain rules and ports, not concrete adapters.
- Let infrastructure implement ports and isolate Firebase, Firestore, HTTP, Outline, and other external systems.
- Keep React pages/components focused on presentation and user interaction.
- Do not access Firestore or privileged external APIs directly from presentation components.
- Wire concrete adapters in the documented composition root (`src/services/messaging.ts` for messaging/FAQ; incremental composition root alongside `src/services/api.ts` for VPN modules).
- For UI-facing changes, also follow `.agents/skills/vpn-design-system/SKILL.md` and never hand-edit generated token files.
- Preserve existing contracts, security rules, and business behavior while migrating.
- Do not create unnecessary abstractions or refactor unrelated modules.
- Add or update tests for the affected use case and adapter when changing behavior.
- Check imports and dependencies against the documented direction before completion.
