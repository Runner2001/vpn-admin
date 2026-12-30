---
name: clean-architecture
description: Design, implement, review, and incrementally migrate VPN Admin features using Clean Architecture layers, ports, adapters, and a single composition root without breaking existing behavior.
---

# Clean Architecture Workflow

## Mandatory discovery checklist

Before changing application code:

1. Read `AGENTS.md`, `docs/architecture/clean-architecture.md`, and the relevant module doc under `docs/architecture/`.
2. Check current branch and `git status` to avoid overwriting unrelated work.
3. Trace the affected feature's current imports across presentation, services, infrastructure, and backend handlers.
4. For UI-facing work, also load `.agents/skills/vpn-design-system/SKILL.md` and run `npm run tokens:check`.
5. Reuse existing layers and patterns (especially Messaging/FAQ) before introducing new files or abstractions.

## Feature planning workflow

1. Identify the bounded business module and exact use case(s).
2. List pure business rules, invariants, and validation that belong in Domain.
3. Define explicit use-case inputs, outputs, and required external ports in Application.
4. Map concrete Firebase/Firestore, Outline, HTTP, or browser integrations to Infrastructure adapters.
5. Keep React components/hooks focused on UI state, user interaction, and feedback.
6. Keep architecture refactors and visual design-system changes in separate, reviewable commits unless inseparable.

## Layer ownership and dependency rules

```text
Presentation  ───────►  Application  ───────►  Domain
                            ▲
                            │ implements ports
                       Infrastructure
```

- **Domain (`src/domain/`, `vercel/lib/messaging/domain/`):** Entities, value objects, pure business rules, calculations, invariants, domain errors. Must **not** import React, React Router, Firebase, Firestore, `fetch`, browser APIs, Vercel SDKs, i18n/UI helpers, or infrastructure modules.
- **Application (`src/application/`, `vercel/lib/messaging/application/`):** Use cases, orchestration, port interfaces, workflow decisions, application errors. May import Domain; must **not** import concrete repositories, HTTP clients, React, or UI/i18n modules.
- **Infrastructure (`src/infrastructure/`, `vercel/lib/messaging/infrastructure/`):** Firestore/Firebase repositories, Outline API clients, HTTP adapters, DTO ↔ domain mapping. Implements Application ports.
- **Presentation (`src/presentation/`, `src/pages/`, `src/components/`):** View state, forms, loading/empty/error states, user interaction. Calls composed use cases; never queries Firestore or privileged APIs directly.

## Port and adapter guidance

- Add ports where an integration boundary exists (Firestore, Outline, HTTP, AI provider, clock/ID generator when needed for deterministic tests).
- Do **not** create interfaces, classes, factories, or repositories for trivial in-process helpers.
- Translate provider/Firebase errors at the adapter or application boundary without leaking secrets or tokens.

## Composition-root guidance

- Wire concrete adapters to application ports in one deliberate location per bounded context:
  - Messaging/FAQ: `src/services/messaging.ts` (keep existing imports stable).
  - Core VPN modules: keep `src/services/api.ts` as a thin compatibility facade delegating to composed use cases while migrating incrementally. Do not create competing composition roots.

## Testing guidance

- **Domain:** Fast, pure unit tests (`node --test`) covering rules, invariants, edge cases, and calculations.
- **Application:** Unit tests using simple in-memory fakes for ports (no live Firebase/Outline/network needed). Verify happy paths, validation errors, rollback/failure handling, and idempotency.
- **Infrastructure:** Focused adapter tests with stubbed `fetch`/SDK boundaries where practical.
- **Presentation:** Verify build (`npm run build`), lint (`npm run lint`), and manual UI flows (loading, empty, error, disabled, success). Note when no automated component test script exists.

## Safe legacy migration workflow

1. Migrate **one bounded module or use case** at a time.
2. Preserve existing routes, Firestore schemas/rules, sequential ID counters (`meta/counters`), `adminLogs`, Outline API contracts, and caching behavior unless explicitly approved.
3. Extract pure rules → define ports & use cases → implement adapter → wire in composition root → update callers (or delegate through compatibility facade) → add tests.
4. Keep `confirmPayment` (3-step saga) and `revokeKey` semantics intact; cover failure/rollback paths with offline tests when migrating them.

## Completion checklist and handoff

- [ ] Imports follow Presentation → Application → Domain; Infrastructure implements ports.
- [ ] No new unnecessary abstractions, dependencies, or unrelated refactors.
- [ ] UI changes (if any) follow `.agents/skills/vpn-design-system/SKILL.md` and pass `npm run tokens:check`.
- [ ] Relevant checks actually run and reported: `npm run build`, `npm run lint`, `npm run test:messaging` (when affected), and any new unit tests.
- [ ] Migration status table and exceptions updated in `docs/architecture/clean-architecture.md` when status changes.
- [ ] Handoff note added/updated in `docs/` with changes, checks run, gaps, and next action.
