# VPN Admin — Product & Technical Documentation

> **Purpose:** This document describes the architecture, directory layout, data flows, Firestore schema, and operational conventions of the **VPN Admin** portal so future contributors (and AI assistants) can onboard quickly and extend the app safely.

---

## 1. High-Level Architecture

VPN Admin is a React Single Page Application (SPA) for VPN management, paired with a small **Vercel Serverless Functions** backend under `vercel/`. The VPN management UI mostly talks directly to Firebase and Outline; the usage lookup and social messaging endpoints run on Vercel.

| Layer | Technology | Responsibility |
| :--- | :--- | :--- |
| **UI / Routing** | React 19, TypeScript, Vite, Tailwind CSS, `react-router-dom` (`HashRouter`) | Admin dashboard, forms, modals, client-side search, responsive layout, messaging inbox |
| **Authentication** | Firebase Authentication (Email/Password) + ID token check in Vercel API | Admin sign-in, session persistence, admin UID allow-list verification on messaging endpoints |
| **Database & Audit** | Cloud Firestore (`firestore.rules`) | VPN collections and separate `message*` collections for the inbox |
| **VPN Provisioning** | Outline Server Management API (`src/services/outline.ts`) | Creates/deletes keys, sets/removes data limits, reads transfer & device metrics directly from the browser |
| **Usage + Messaging API** | Vercel Serverless Functions (`vercel/api/*`) | Public usage lookup (`/usage/:token`), Telegram webhook ingestion, authenticated sends, channel connect, AI suggestions/summaries |
| **Hosting** | GitHub Pages (`.github/workflows/deploy.yml`) + Vercel (`vercel/`) | Static frontend on GitHub Pages; serverless API on Vercel |

> **Legacy note:** `cloudflare/` is an unused legacy Worker implementation of the usage endpoint. All active backend work lives in `vercel/`.

### Active Vercel backend
- **Root Directory:** The repo has no `.vercel/project.json`; configure the Vercel project **Root Directory = `vercel`** so `vercel/vercel.json`, `vercel/api/usage/[token].js`, and `vercel/api/messaging/*` are deployed.
- **Existing rewrite preserved:** `/usage/:token -> /api/usage/:token` in `vercel/vercel.json` is unchanged.
- **Messaging API routes (authenticated, Firebase ID token + admin UID allow-list):**
  - `GET /api/messaging/channels` — connected channels, Telegram business connections, provider capabilities, AI status
  - `GET|POST|DELETE /api/messaging/channels/:provider` — provider status, Telegram connect (`{ botToken }`), disconnect; reports `botTokenValidatedAt`, `webhookConfiguredAt` and `businessConnections` separately
  - `POST /api/messaging/business-connections/refresh` — re-reads Telegram `getBusinessConnection` state for stored connections
  - `GET|POST /api/messaging/conversations/:id/messages` — message history and provider send (business replies include `business_connection_id` and fail closed without `can_reply`, an enabled connection and Telegram's 24-hour window)
  - `POST /api/messaging/ai/suggest-reply`, `POST /api/messaging/ai/summarize`
- **Webhook routes (public, provider-verified):**
  - `POST /api/messaging/webhooks/telegram?channelId=...` — verifies `X-Telegram-Bot-Api-Secret-Token`, deduplicates `update_id`, persists contact/conversation/message before returning `200`, returns `500` on persistence failure for retry. Subscribed updates: `message`, `edited_message`, `business_connection`, `business_message`, `edited_business_message`, `deleted_business_messages`; business connection enable/update/disable events and message edits/deletions are applied in place.
  - `webhooks/messenger.js` and `webhooks/tiktok.js` — verification/not-enabled scaffolds only; no fake ingestion
- **Security:** platform tokens are encrypted at rest with AES-256-GCM (`TOKEN_ENCRYPTION_KEY`) in `messageChannelSecrets`; webhook audit and secrets collections deny all browser access; messaging uses a separate `MESSAGING_SERVICE_ACCOUNT_JSON` with write access; secrets never enter React or `VITE_*` variables; logs avoid tokens/PII.
- **Adapters:** `vercel/lib/messaging/adapters/` defines a provider interface (`telegram.js` implements ordinary bot chats and Telegram Business Connections; `messenger.js` / `tiktok.js` report missing config and unimplemented status honestly). Business helpers live in `vercel/lib/messaging/business.js`; offline fixtures run via `npm run test:messaging`.

### Why `HashRouter`?
GitHub Pages serves static files from `https://<user>.github.io/vpn-admin/` without server-side SPA rewrite rules. Using `HashRouter` (`/#/customers`, `/#/payments`, etc.) ensures browser refreshes and bookmarked URLs never return a 404.

---

## 2. Project Directory Structure

```text
vpn-admin/
├── .github/workflows/       # GitHub Actions CI/CD to GitHub Pages
├── public/                  # Static public assets
├── src/
│   ├── main.tsx             # React entry point wrapped in <HashRouter>
│   ├── index.css            # Tailwind CSS base & global styles
│   ├── App.tsx              # Root auth gate, layout shell, alert banners, lazy <Routes>
│   ├── firebaseConfig.ts    # Public Firebase web-app config (protected by firestore.rules)
│   ├── lib/
│   │   └── firebase.ts      # Initializes Firebase app, Auth, and Firestore
│   ├── services/
│   │   ├── api.ts           # Business logic, Firestore CRUD, caching, and atomic payment confirmation
│   │   ├── outline.ts       # Browser client for Outline Management API (with 15s cache & cert error hints)
│   │   └── messaging.ts     # Messaging API client (Vercel), Firestore listeners, operator metadata writes
│   ├── types/
│   │   ├── index.ts         # Shared TypeScript interfaces for all domain entities & UI props
│   │   └── messaging.ts     # Messaging channel/conversation/message/settings types
│   ├── utils/
│   │   ├── format.ts        # Date formatting, relative timeAgo, clipboard fallback, search filter
│   │   └── navigation.ts    # Route definitions, labels, and Lucide icons for Sidebar & Header
│   ├── components/
│   │   ├── auth/
│   │   │   └── LoginScreen.tsx       # Email/password sign-in screen
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx           # Collapsible navigation sidebar using <NavLink>
│   │   │   └── Header.tsx            # Top bar with mobile menu button, page title, and search
│   │   ├── modals/
│   │   │   ├── CustomerModal.tsx         # Add Customer & Renew Subscription modal
│   │   │   ├── EditCustomerModal.tsx     # Edit customer name, phone, and status
│   │   │   ├── EditKeyModal.tsx          # Rename Outline key & update data limit (GB)
│   │   │   ├── EditPaymentModal.tsx      # Edit payment plan, amount, method, type, status
│   │   │   ├── EditSubscriptionModal.tsx # Edit subscription plan, dates, and status
│   │   │   ├── PlanModal.tsx             # Create / Edit Plan modal
│   │   │   ├── ServerModal.tsx           # Add / Edit Outline Server modal + self-signed cert helper
│   │   │   └── KeyDeliveryModal.tsx      # Post-payment modal showing ss:// access URL & copy button
│   │   ├── messaging/
│   │   │   ├── ConversationList.tsx      # 3-panel inbox list, search, platform/status filters
│   │   │   ├── ChatPanel.tsx             # Message thread, composer, attachments, quick replies, AI draft/summary
│   │   │   ├── CustomerInfoPanel.tsx     # Category, notes, linked VPN customer safe details
│   │   │   ├── ChannelSettingsModal.tsx  # Bot token, webhook, Telegram Business account status, permissions + AI status
│   │   │   ├── QuickRepliesModal.tsx     # Quick reply CRUD
│   │   │   ├── AutomationSettingsModal.tsx # FAQs, AI policies, optional automation settings
│   │   │   └── ProviderIcon.tsx          # Platform icon helper
│   │   └── ui/
│   │       ├── AlertBanner.tsx       # Dismissible success / error banner
│   │       ├── LoadingCard.tsx       # Consistent page/suspense loading placeholder
│   │       ├── Stat.tsx              # Compact label/value metric block
│   │       ├── StatCard.tsx          # Dashboard KPI card
│   │       ├── StatusBadge.tsx       # Color-coded status pill
│   │       ├── Table.tsx             # Reusable horizontally-scrollable table
│   │       └── UsageCell.tsx         # Data usage progress bar (used / limit / remaining GB)
│   └── pages/
│       ├── DashboardPage.tsx         # Date/quarter-filtered KPIs, revenue breakdowns, expiring alerts
│       ├── CustomersPage.tsx         # Customer directory, live usage, Add, Renew, Edit & Delete
│       ├── SubscriptionsPage.tsx     # Subscription list sorted by expiry date, Edit & Delete
│       ├── PlansPage.tsx             # Plan cards & Create, Edit, Delete actions
│       ├── PaymentsPage.tsx          # Payment ledger, Confirm -> KeyDeliveryModal, Edit & Delete
│       ├── AccessKeysPage.tsx        # Issued Outline keys, copy ss:// link, Edit, Revoke & Delete
│       ├── MonitoringPage.tsx        # Per-server capacity/cycle cards + all Outline keys & device peaks
│       ├── MessagesPage.tsx          # Unified social messaging inbox (desktop 3-column, mobile full-screen chat)
│       └── SettingsPage.tsx          # Server CRUD (Add/Edit/Disable) & admin account info
├── firestore.rules          # Admin UID allow-list + messaging collection rules
├── vercel/                  # Active Vercel Serverless Functions backend
│   ├── api/usage/[token].js # Queries Firestore by publicToken & fetches Outline usage/limits
│   ├── api/messaging/       # Channels, business-connection refresh, webhooks, conversation messages, AI endpoints
│   ├── lib/messaging/       # Shared backend libs (Firestore REST, auth, crypto, adapters, business, AI, automation)
│   ├── test/                # Offline Telegram Business Mode fixture tests (`npm run test:messaging`)
│   ├── scripts/             # Optional gated Telegram live smoke check
│   └── vercel.json          # Rewrites /usage/:token -> /api/usage/:token
├── cloudflare/              # LEGACY unused usage Worker (do not deploy for new setups)
├── vite.config.ts           # Vite config (sets `base: '/vpn-admin/'` on production build)
├── README.md                # Setup & deployment guide
└── DOCUMENTATION.md         # This architecture & product structure reference
```

---

## 3. Core Business Workflows

### A. New Customer Onboarding
1. Admin opens **Customers → Add Customer** (`CustomerModal` in `"new"` mode).
2. `api.createCustomer()` runs a Firestore transaction that allocates sequential IDs and writes:
   - `customers/{id}` with `status: "Inactive"`
   - `subscriptions/{id}` with `status: "pending"`
   - `payments/{id}` with `type: "New"`, `status: "pending"`
3. **Outline is not called yet.** The key is only provisioned once the payment is confirmed.

### B. Payment Confirmation & Key Provisioning (`api.confirmPayment`)
Because Cloud Firestore and the Outline Server are separate systems, confirmation uses a 3-step saga to prevent double-provisioning or orphaned keys:
1. **Claim (Firestore Transaction):** Atomically transitions `payments/{id}` from `pending` → `processing` (with a 2-minute stale claim timeout) so two admins cannot confirm the same payment simultaneously.
2. **Provision / Extend (Outline API):**
   - **New customer (or previously revoked key):** Calls `POST /access-keys` + `PUT /access-keys/{id}/name` + `PUT /access-keys/{id}/data-limit` (if the plan has a GB cap).
   - **Renewal:** Reads current cumulative bytes on the existing key (`fresh: true`), sets the new Outline limit to `usedBytes + planBytes` (or removes the limit for unlimited plans), and extends `expiryDate` from `max(currentExpiry, now)`.
3. **Commit (Firestore Batch):** Atomically updates `accessKeys` (updating `usageBaselineBytes` on renewals so the new cycle starts at `0 GB` in the UI), `subscriptions` (`active`), `payments` (`verified`), `customers` (`Active`), and appends an immutable entry to `adminLogs`.
4. **Rollback on Failure:** If step 2 or 3 fails, the payment reverts to `pending` and any newly created Outline key is deleted.

### C. Key Revocation (`api.revokeKey`)
1. Deletes the key from the Outline server (`DELETE /access-keys/{id}`, ignoring `404` if already deleted).
2. Atomically marks `accessKeys/{id}.revokedAt`, sets `subscriptions/{id}.status = "canceled"`, sets `customers/{id}.status = "Inactive"`, and logs to `adminLogs`.

---

## 4. Firestore Schema & Security

- **Sequential IDs (VPN collections only):** Document IDs are short integers (`1`, `2`, `3`, ...) allocated via `meta/counters` inside transactions.
- **VPN Collections:** `customers`, `plans`, `subscriptions`, `payments`, `accessKeys`, `servers`, `adminLogs`, `meta`.
- **Messaging Collections (separate):** `messageChannels`, `messageChannelSecrets`, `messageBusinessConnections`, `messageContacts`, `messageConversations`, `messageMessages`, `messageWebhookEvents`, `messageQuickReplies`, `messageFaqs`, `messageSettings`, `messageAiLogs`. All carry `workspaceId: "default"` and use generated/UUID or deterministic hashed IDs (no sequential counters). Business connections are stored per channel + `business_connection_id`; business conversations are keyed by connection + chat so multiple messages from one customer never duplicate the conversation.
- **Messaging webhook/message writes:** performed server-side by Vercel functions using the dedicated `MESSAGING_SERVICE_ACCOUNT_JSON` (Firestore REST API, server timestamps as ISO strings). Incoming Telegram events are persisted before the webhook returns `200`; `messageWebhookEvents` deduplicates provider event IDs and retries failed/stale processing.
- **Security (`firestore.rules`):** Only Firebase Auth UIDs explicitly listed in `isAdmin()` can read or write VPN data. `adminLogs` allows `read, create` only. `messageChannelSecrets` and `messageWebhookEvents` deny all client access; `messageChannels`, `messageBusinessConnections`, `messageMessages`, `messageAiLogs` are admin read-only; `messageContacts`/`messageConversations` allow admin read/update; `messageQuickReplies`, `messageFaqs`, `messageSettings` allow admin read/write.
- **Outline Credentials:** Server `apiUrl` values (`https://IP:PORT/SECRET`) are stored in `servers` and never exposed to non-admin users. Each browser must trust the Outline server's self-signed TLS certificate once via `<apiUrl>/server`.
- **Messaging credentials:** Encrypted at rest with AES-256-GCM using `TOKEN_ENCRYPTION_KEY`; Telegram webhook verified via secret header; authenticated messaging endpoints verify a Firebase ID token and admin UID. AI keys live only in Vercel Environment Variables.

---

## 5. Caching & Quota Efficiency

To stay comfortably inside Firebase's free **Spark** tier (50,000 reads / 20,000 writes per day):
- `src/services/api.ts` caches full-collection reads in `listCache` for **30 seconds** and clears the cache on writes.
- `src/services/outline.ts` caches Outline API responses per server for **15 seconds** (60 seconds for `/experimental/server/metrics` device estimates).

---

## 6. Development & Build Commands

```bash
npm install      # Install dependencies
npm run dev      # Start local Vite dev server (http://localhost:5173)
npm run lint     # Run oxlint static checks
npm run build    # Type-check (tsc -b) and build production bundle into dist/
npm run preview  # Preview production build locally
```

---

## 7. Planned Next Phase: Mobile-First Responsive Portal

The modular structure above prepares the codebase for the next milestone—making every workflow fast and ergonomic on mobile phones:
- **Mobile Search Bar:** Expose search directly on mobile viewports (currently hidden below `md`).
- **Card Views on Mobile:** Replace wide horizontal tables (`Customers`, `Payments`, `Access Keys`, `Subscriptions`) with touch-friendly stacked cards on small screens (`< md`).
- **Quick Mobile Actions:** Large tap targets for **Copy Key**, **Confirm Payment**, **Renew**, and **Add Customer** (e.g., bottom-sheet/full-screen friendly modals and QR code key sharing).

---

## 8. Troubleshooting: "Unreachable" Outline server

The dashboard calls each Outline server directly from the browser. If the browser does not trust the
server's self-signed TLS certificate, the request fails with `net::ERR_CERT_AUTHORITY_INVALID` before
any app code runs. JavaScript cannot catch or bypass this error, so the app can only guide the admin.

The dashboard now:
- returns the underlying connection message and the server origin (`trustUrl`) in `ServerItem`;
- shows a **Cannot reach …** banner on Dashboard, Monitoring and Settings;
- offers an **Open … to trust its certificate** button and a **Retry connection** button;
- avoids putting the management secret in `trustUrl` or console messages (origin only).

To fix it in a new browser profile:
1. Click the trust button (or open `https://<server-host>/`).
2. Accept the certificate warning (*Advanced → Proceed*).
3. Close the tab and press **Retry connection**.

Permanent alternatives: install the server certificate in the OS trusted-root store, or put the
Outline management API behind a reverse proxy/domain with a valid certificate (for example Caddy or
Cloudflare Tunnel). The browser's `ERR_CERT_AUTHORITY_INVALID` is browser configuration, not an app
bug.
