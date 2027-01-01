# Clean Architecture — VPN Admin Standard

This document records the verified current architecture, target dependency rules, composition-root convention, naming conventions, and incremental migration status for `Runner2001/vpn-admin`.

For step-by-step execution rules, read `.agents/skills/clean-architecture/SKILL.md`. For visual tokens, typography, and component specs, read `.agents/skills/vpn-design-system/SKILL.md` and `docs/design-system/implementation-compliance-audit.md`.

---

## 1. Verified Current Folder Map

As of commit `e704ecb` (`feature/i18n-myanmar-english`, branched from `main` at `b5bafb5`):

```text
src/
├── domain/
│   ├── faq/              # Entities, pure validation/dedupe/match rules, 14-entry bilingual starter library
│   └── messaging/        # Entities and constants (no framework imports)
├── application/
│   ├── faq/              # Ports, use cases, error copy (see Exception #1 below)
│   └── messaging/        # Ports and use-case assembly
├── infrastructure/
│   ├── config.ts         # Workspace config constants
│   ├── firebase/         # 5 Firestore repositories (conversation, faq, linkedCustomer, messagingSettings, quickReply)
│   └── http/             # messagingApiClient.ts
├── presentation/
│   └── hooks/            # useFaqImport.ts
├── i18n/                 # Language provider, switcher, dictionaries, error/label mappers
├── components/           # auth, layout, messaging, modals, ui
├── pages/                # 9 authenticated lazy pages + CustomerUsagePage
├── services/
│   ├── messaging.ts      # Composition root for Messaging/FAQ
│   ├── api.ts            # Legacy monolithic service (1,558 lines) for core VPN modules + Auth
│   └── outline.ts        # Mixed Outline HTTP client + pure usage/URL helpers
├── styles/               # Generated tokens.css, tokens.meta.js, typography.css (never hand-edit)
├── types/
└── utils/

vercel/
├── api/                  # Vercel serverless handlers (/usage/:token, /api/messaging/*)
├── lib/messaging/
│   ├── domain/           # faq.js, aiSafety.js
│   ├── application/      # aiPrompts.js, faqAutomation.js, runAutomation.js
│   ├── infrastructure/   # aiProvider.js
│   └── adapters/, business.js, firestore.js, store.js, ai.js, automation.js
└── test/                 # 28 offline tests (faq-library.test.mjs, telegram-business.test.mjs)
```

---

## 2. Target Dependency Direction

```text
Presentation  ───────►  Application  ───────►  Domain
                            ▲
                            │ implements ports
                       Infrastructure
```

- **Domain:** Entities, value objects, pure rules, calculations, invariants, domain errors. Zero imports of React, Router, Firebase, Firestore, `fetch`, browser APIs, Vercel SDKs, i18n/UI helpers, or infrastructure.
- **Application:** Use cases, ports (interfaces), workflow orchestration, error translation contracts. May import Domain only.
- **Infrastructure:** Firestore/Firebase repos, Outline HTTP client, external API adapters, DTO ↔ domain mapping. Implements Application ports.
- **Presentation:** React pages, components, hooks, view state, formatting, user feedback. Calls composed use cases; never queries Firestore or privileged APIs directly.

---

## 3. Selected Composition Root

- **Messaging/FAQ:** `src/services/messaging.ts` remains the composition root. Do not rewrite it.
- **Core VPN modules:** Keep `src/services/api.ts` as the compatibility facade during migration so existing pages/modals stay working. As each module migrates, wire its concrete repositories/adapters and use cases in a single composition module (e.g., `src/services/api.ts` delegating to composed use cases) rather than creating competing composition roots across pages or hooks.

---

## 4. Naming Conventions

| Artifact | Convention | Example |
|---|---|---|
| Domain entities / rules | `src/domain/<module>/entities.ts`, `rules.ts` | `src/domain/plans/rules.ts` |
| Application ports | `src/application/<module>/ports.ts` | `PlanRepository` |
| Application use cases | `src/application/<module>/useCases.ts` (`create<Module>UseCases`) | `createPlanUseCases` |
| Infrastructure adapter | `src/infrastructure/<tech>/<module>Repository.ts` or `*Client.ts` | `src/infrastructure/firebase/planRepository.ts` |
| Presentation hook | `src/presentation/hooks/use<Feature>.ts` | `useFaqImport.ts` |
| Unit tests | `*.test.mjs` run with Node's built-in test runner | `vercel/test/faq-library.test.mjs` |
| External DTOs | Explicit `*Dto` / `*Record` types mapped inside Infrastructure | Kept out of Domain |

---

## 5. How to Add a New Feature

1. Start in **Domain**: define entities and pure validation/business rules.
2. Define **Application** port(s) and use case(s) with explicit inputs and return types.
3. Implement **Infrastructure** adapter(s) for Firestore, Outline, or HTTP endpoints.
4. Wire dependencies in the **composition root** (`src/services/messaging.ts` or the VPN composition module).
5. Build **Presentation** using shared design-system components and generated tokens (`.agents/skills/vpn-design-system/SKILL.md`).
6. Add focused unit tests for domain rules and application use cases (using in-memory port fakes).
7. Run `npm run tokens:check` (if UI changed), `npm run build`, `npm run lint`, and relevant test suites.

---

## 6. Documented Exceptions & Temporary Legacy Boundaries

1. **`src/application/faq/errors.ts` → `src/i18n/translations.ts`:** Introduced in `e704ecb`. Application layer imports presentation i18n helper directly. Scheduled for cleanup in Part 3.
2. **`ChannelSettingsModal.tsx` & `ChatPanel.tsx` → `messagingApi`:** Components call `httpMessagingApi` (via `src/services/messaging.ts`) directly for some channel/send actions. Acceptable temporarily; route through use cases only when touching those flows.
3. **`src/services/api.ts` (legacy monolith):** Currently houses Auth, Firestore CRUD/transactions, caching, domain helpers, and Outline orchestration for 7 core modules. Migrated incrementally per table below.
4. **`src/services/outline.ts`:** Mixes pure helpers (`toGB`, `summarizeUsage`, `hostOf`, `isValidApiUrl`, `cleanApiUrl`) with browser `fetch` and caching. Scheduled for split in Part 3.
5. **`src/pages/CustomerUsagePage.tsx`:** Performs direct `fetch()` to `${workerUrl}/usage/${token}`. Scheduled for extraction to `src/infrastructure/http/` in Part 3.
6. **`src/components/auth/LoginScreen.tsx`:** Imports `isFirebaseConfigured` from `src/lib/firebase.ts` directly. Scheduled for cleanup in Part 3.
7. **Staff frontend composition root (`src/services/staff.ts`):** All Presentation files now import staff operations from `src/services/staff.ts` rather than `src/infrastructure/` directly. Backend `vercel/lib/staff/{sales,users,views}.js` still import `./firebase.js` and `./outlineTransport.js` directly (acceptable for now; 20/20 tests pass).

---

## 7. Migration Status Table

| Part | Module / Use Case | Status | Verification |
|---|---|---|---|
| Part 0 | Read-only architecture audit | **Done** | Completed 2026-12-30 on `e704ecb` |
| Part 0.5 | Design-system compliance audit | **Done** | `docs/design-system/implementation-compliance-audit.md`, `tokens:check` passed |
| Part 1 | Permanent rules, skills, and architecture doc | **Done** | Instruction/docs validation |
| Existing | Messaging / FAQ (frontend + backend) | **Migrated (reference)** | `npm run test:messaging` (28/28 passing) |
| Part 2 | Plans — `listPlans` read slice (reference) | **Migrated (completed in Part 4)** | `tests/plans-list.test.mjs` (6/6), `tests/plans-writes.test.mjs` (4/4), `build`, `lint` (0 errors) |
| Part 3 | Customers (`listCustomers`, `createCustomer`, `renewCustomer`, `updateCustomer`, `deleteCustomer`) | **Migrated** | `tests/customers-*.test.mjs` (16/16), `tests/plans-list.test.mjs` (6/6), `build`, `lint` (0 errors) |
| Part 4 | Plans (writes) & Subscriptions (`list`, `update`, `delete`) | **Migrated** | `tests/plans-writes.test.mjs` (4/4), `tests/subscriptions.test.mjs` (6/6), `build`, `lint` (0 errors) |
| Part 5 | Payments (`confirmPayment` 3-step saga + rollback tests) | **Partial (`confirmPayment` migrated)** | `tests/payments-confirm.test.mjs` (10/10), core tests (32/32), `test:staff`, `test:messaging`, `build`, `lint` |
| Part 6 | Access Keys & Outline integration | **Migrated** | `tests/access-keys.test.mjs` (6/6), core tests (38/38), `build`, `lint` |
| Part 7 | Monitoring & Settings | **Migrated** | `tests/servers-monitoring.test.mjs` (5/5), core tests (43/43), `build`, `lint` |
| Part 8 | Review existing Messaging / FAQ architecture | **Done (audit complete; no rewrite needed)** | `npm run test:messaging` (28/28 passing); 2 minor frontend findings noted in handoff |
| Part 9 | Final architecture audit & migration handoff | **Done** | `tokens:check` passed, core tests 43/43, `test:staff` 20/20, `test:messaging` 28/28, `build` & `lint` verified in Parts 5–7 |

Do not mark a module **Migrated** until code and passing verification checks demonstrate it.
