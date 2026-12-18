# VPN Admin — Product & Technical Documentation

> **Purpose:** This document describes the architecture, directory layout, data flows, Firestore schema, and operational conventions of the **VPN Admin** portal so future contributors (and AI assistants) can onboard quickly and extend the app safely.

---

## 1. High-Level Architecture

VPN Admin is a **100% client-side Single Page Application (SPA)** with **no custom backend server**. It runs in the browser and communicates directly with two external systems:

| Layer | Technology | Responsibility |
| :--- | :--- | :--- |
| **UI / Routing** | React 19, TypeScript, Vite, Tailwind CSS, `react-router-dom` (`HashRouter`) | Admin dashboard, forms, modals, client-side search, responsive layout |
| **Authentication** | Firebase Authentication (Email/Password) | Admin sign-in and session persistence |
| **Database & Audit** | Cloud Firestore (`firestore.rules`) | Stores customers, plans, subscriptions, payments, access keys, servers, and `adminLogs` |
| **VPN Provisioning** | Outline Server Management API (`src/services/outline.ts`) | Creates/deletes keys, sets/removes data limits, reads transfer & device metrics directly from the browser |
| **Hosting** | GitHub Pages (`.github/workflows/deploy.yml`) | Static build deployed from `main` |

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
│   │   └── outline.ts       # Browser client for Outline Management API (with 15s cache & cert error hints)
│   ├── types/
│   │   └── index.ts         # Shared TypeScript interfaces for all domain entities & UI props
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
│       └── SettingsPage.tsx          # Server CRUD (Add/Edit/Disable) & admin account info
├── firestore.rules          # Admin UID allow-list for Firestore read/write
├── vercel/                  # Zero-dependency Vercel serverless API for customer usage lookups
│   ├── api/usage/[token].js # Queries Firestore by publicToken & fetches Outline usage/limits
│   └── vercel.json          # Rewrites /usage/:token -> /api/usage/:token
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

- **Sequential IDs:** Document IDs are short integers (`1`, `2`, `3`, ...) allocated via `meta/counters` inside transactions.
- **Collections:** `customers`, `plans`, `subscriptions`, `payments`, `accessKeys`, `servers`, `adminLogs`, `meta`.
- **Security (`firestore.rules`):** Only Firebase Auth UIDs explicitly listed in `isAdmin()` can read or write. `adminLogs` allows `read, create` only (append-only audit trail).
- **Outline Credentials:** Server `apiUrl` values (`https://IP:PORT/SECRET`) are stored in `servers` and never exposed to non-admin users. Each browser must trust the Outline server's self-signed TLS certificate once via `<apiUrl>/server`.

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
