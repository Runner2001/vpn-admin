# Messaging Inbox, FAQ Automation, and AI Drafts

This reference describes the verified social messaging module as of 2026-12-28.
For environment setup and deployment, see `DOCUMENTATION.md` and `README.md`.

## Scope

- Admin inbox for customer conversations across messaging providers.
- Telegram Bot API integration, including Telegram Business Connections.
- Messenger and TikTok provider scaffolds (not enabled/faked; they report
  missing configuration honestly).
- Bilingual (English + Myanmar) FAQ library, bulk import, keyword automation,
  and AI-assisted reply summaries/drafts.

## Architecture boundaries

The module follows Clean Architecture within the existing repository layout.
Pure rules and entities do not import React, Firebase, or HTTP clients.

### Frontend (`src/`)

| Layer | Location | Responsibility |
|---|---|---|
| Domain | `src/domain/faq/`, `src/domain/messaging/` | FAQ entities, pure validation/dedupe/match rules, 14-entry bilingual starter library, messaging entities and constants |
| Application | `src/application/faq/`, `src/application/messaging/` | Ports, FAQ CRUD/import/draft use cases, messaging use-case assembly |
| Infrastructure | `src/infrastructure/firebase/`, `src/infrastructure/http/` | Firestore repositories (FAQs, conversations, quick replies, settings, linked customers) and authenticated messaging API client |
| Presentation | `src/presentation/hooks/useFaqImport.ts`, `src/components/messaging/`, `src/pages/MessagesPage.tsx` | Bulk-import workflow state and inbox UI |
| Composition root | `src/services/messaging.ts` | Wires ports/use cases/adapters for the UI; keeps existing imports stable |

### Backend (`vercel/lib/messaging/`)

| Layer | Location | Responsibility |
|---|---|---|
| Domain | `domain/faq.js`, `domain/aiSafety.js` | Pure FAQ keyword/bilingual-selection/manual-only rules and AI safety/redaction/confirmed facts |
| Application | `application/aiPrompts.js`, `application/faqAutomation.js`, `application/runAutomation.js` | Prompt builders/draft parsing, automated reply selection, injected automation orchestration |
| Infrastructure | `infrastructure/aiProvider.js` | OpenAI-compatible provider client |
| Adapters / composition | `adapters/`, `store.js`, `firestore.js`, `business.js`, `ai.js`, `automation.js` | Provider adapters, persistence, security helpers, Telegram Business logic; `ai.js` and `automation.js` remain thin compatibility facades |

## API and webhook surface

**Authenticated admin routes** (Firebase ID token + admin UID allow-list):

- `GET /api/messaging/channels` — connected channels, Telegram Business
  connections, provider capability/AI status.
- `GET|POST|DELETE /api/messaging/channels/:provider` — provider status,
  Telegram bot connect/disconnect, validation and webhook status.
- `POST /api/messaging/business-connections/refresh` — re-reads Telegram
  `getBusinessConnection` state.
- `GET|POST /api/messaging/conversations/:id/messages` — message history and
  provider send. Business replies include `business_connection_id` and fail
  closed without `can_reply`, an enabled connection, and the 24-hour reply
  window.
- `POST /api/messaging/ai/suggest-reply`, `POST /api/messaging/ai/summarize`.
- `POST /api/messaging/ai/faq-draft` — editable bilingual FAQ draft from a
  topic/category or existing FAQ text; draft only, uses confirmed facts,
  redacts secrets, never writes Firestore or sends messages.

**Public verified webhooks:**

- `POST /api/messaging/webhooks/telegram?channelId=...` — verifies
  `X-Telegram-Bot-Api-Secret-Token`, deduplicates `update_id`, persists
  contact/conversation/message before returning `200`, and returns `500` on
  persistence failure for retry. Handles `message`, `edited_message`,
  `business_connection`, `business_message`, `edited_business_message`, and
  `deleted_business_messages`.
- Messenger and TikTok webhook routes are verification/not-enabled scaffolds
  only.

## Security and data

- Platform tokens are encrypted at rest with AES-256-GCM
  (`TOKEN_ENCRYPTION_KEY`) in `messageChannelSecrets`.
- Webhook audit and secrets collections deny all browser access.
- The backend uses a dedicated `MESSAGING_SERVICE_ACCOUNT_JSON` Firestore
  service account.
- Secrets never enter React or `VITE_*` variables; logs avoid tokens and PII.
- Messaging data lives in separate `message*` collections from the rest of the
  dashboard's Firestore data.

## FAQ and automation rules

- The starter library contains 14 bilingual FAQs with confirmed business facts.
- FAQ 14 (checkout completed) is `manualOnly` and is hard-excluded from keyword
  auto-replies even if the flag is cleared.
- Bulk import validates that English and Myanmar question/answer fields are
  present, re-checks duplicates against fresh Firestore data using normalized
  keys (`sourceKey`, English question + category, Myanmar question +
  category), and writes imported FAQs disabled in one atomic Firestore batch.
- Auto-replies use Myanmar when the customer writes Myanmar script and a
  Myanmar answer exists.
- Unknown VPN-app questions route to the setup FAQ or human handover without
  naming unconfirmed apps.
- Payment claims never receive verified/delivered claims from FAQ 14.
- AI FAQ drafting uses only confirmed facts, redacts secrets from
  prompts/responses, and enforces bilingual fields and safety flags during
  response parsing.

## Verification

Run the offline messaging tests (no Telegram/OpenAI credentials required; fetch
is stubbed):

```bash
npm run test:messaging
```

As of 2026-12-28 this runs 28 tests across:

- `vercel/test/telegram-business.test.mjs` — Telegram adapter, business
  connection normalization, business message handling, reply eligibility,
  dedupe event IDs, API interactions.
- `vercel/test/faq-library.test.mjs` — starter library, FAQ 14 protection,
  English/Myanmar matching, payment-claim safety, unknown-app routing, bulk
  import dedupe/validation/error handling, AI prompt safety/redaction and draft
  parsing.

For an end-to-end Telegram Business smoke check against real credentials, see
`vercel/scripts/telegram-business-smoke.mjs` and `DOCUMENTATION.md`.
