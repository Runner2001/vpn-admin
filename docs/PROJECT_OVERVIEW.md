# VPN Admin — Project Overview

## 1. What this project does

VPN Admin is a web-based administration dashboard for managing customers and subscriptions that use Outline VPN servers. It is intended for an administrator who needs one place to manage customer records, subscription plans, payments, VPN access keys, and server usage.

The dashboard is a management layer around existing Outline servers. The Outline server remains responsible for providing VPN connectivity; the dashboard manages the customer and subscription records associated with Outline access keys.

## 2. Main features

| Area | Purpose |
|---|---|
| Dashboard | Overview of customers, active subscriptions, revenue, and subscriptions nearing expiry |
| Customers | Customer records, subscription assignment, renewal, and customer status |
| Subscriptions | Subscription periods, plans, and expiry status |
| Plans | Price, duration, and data-limit configuration |
| Payments | Payment records and payment confirmation status |
| Access Keys | View and manage Outline keys, linked customers, limits, usage, and expiry |
| Server Monitoring | Outline server availability, key count, data usage, and remaining capacity |
| Settings | Administrator and server setup information |

## 3. Technology stack in the reviewed repository

- **React + TypeScript:** user interface and application logic.
- **Vite:** local development server and frontend build.
- **Tailwind CSS:** utility-based styling.
- **Lucide React:** interface icons.
- **Firebase Authentication:** email/password sign-in.
- **Cloud Firestore:** customer, plan, subscription, payment, key, server metadata, and audit-log records.
- **Outline Management API:** create, inspect, update, and remove VPN access keys and retrieve usage data.
- **GitHub Pages + GitHub Actions:** static frontend deployment.

There is no active Express/PostgreSQL backend in the reviewed frontend implementation. The `src/services/api.ts` file acts as a client-side data-service layer and communicates with Firebase and (currently) Outline directly from the browser.

## 4. High-level current architecture

```text
Administrator's browser
  ├── React / TypeScript dashboard
  ├── Firebase Authentication
  ├── Cloud Firestore
  │     ├── customers
  │     ├── plans
  │     ├── subscriptions
  │     ├── payments
  │     ├── accessKeys
  │     ├── servers
  │     ├── meta
  │     └── adminLogs
  └── Outline Management API (direct browser requests — security issue)

GitHub Actions → GitHub Pages (static frontend hosting)
```

The current architecture is simple to host, but it exposes the Outline management URL to authorized browser clients because the URL is retrieved from Firestore and used by frontend code.

## 5. Recommended target architecture

```text
Administrator's browser
  ├── React / TypeScript dashboard
  ├── Firebase Authentication
  └── Firebase client SDK
        ├── Firestore (non-secret business data, protected by rules)
        └── HTTPS Callable/Request API
              └── Firebase Cloud Functions or Cloud Run
                    ├── Verify Firebase ID token
                    ├── Verify admin authorization
                    ├── Read backend-only secrets
                    └── Call Outline Management API
                          └── Existing Outline server(s)

GitHub Actions → GitHub Pages (static frontend hosting)
```

In the target architecture, a browser receives only normal application data and the result of an allowed action. It never receives the Outline management URL or certificate fingerprint. Backend functions perform authorization and server-side TLS certificate validation before calling Outline.

## 6. Firestore collections observed in the rules and service layer

- `customers` — customer profile and status information.
- `plans` — price, duration, and data allowance.
- `subscriptions` — customer-to-plan subscription periods and status.
- `payments` — payment amount, method, date, and status.
- `accessKeys` — association between customers/subscriptions and Outline key IDs, plus access-link and usage metadata.
- `servers` — server metadata. The current implementation also stores `apiUrl` here; this secret field must be migrated out.
- `meta` — counters used to allocate short sequential record IDs.
- `adminLogs` — administrator action history.

This is a functional overview based on the current code. Treat the exact document schema as implementation detail; consult the service methods before changing field names.

## 7. Local development

Requirements: a supported Node.js LTS release and npm.

```bash
npm install
npm run dev
```

The Firebase web-app configuration is currently held in `src/firebaseConfig.ts`. Firebase web configuration is public client configuration; security must come from Authentication, Firestore rules, and backend authorization—not from hiding the web config. Do not put Outline management credentials in this file.

## 8. Build and quality checks

```bash
npm run build
npm run lint
node scripts/security-audit.mjs
```

The included static security audit is expected to report the current direct Outline API access as a failure until the backend migration is completed.

## 9. Deployment notes

The repository uses a Vite GitHub Actions workflow to build the frontend and publish the `dist/` directory to GitHub Pages. Firestore rules are deployed separately; pushing the frontend does not automatically prove that the rules in `firestore.rules` are live.

## 10. Important security rule for contributors

Never commit or expose:

- Outline Management API URLs/tokens.
- Server private keys or certificate private material.
- Service-account JSON credentials.
- Backend environment files containing secrets.

Firebase web config values such as `apiKey`, `authDomain`, and `projectId` are designed to appear in the browser. They are not a substitute for security rules or admin authorization.
