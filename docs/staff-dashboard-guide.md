# Staff dashboard guide and main-branch launch checklist

## What changed

Owners and staff sign in through the same Firebase email/password login. The dashboard uses the same application shell, header, sidebar, page components and shared controls for both roles. Staff no longer have a separate workspace page. Their account permissions determine which navigation items and actions appear. The Staff API independently checks access to the underlying records.

| Page | Owner | Staff |
| --- | --- | --- |
| Dashboard | Company-wide overview | Own customer, subscription and confirmed-sale statistics, subject to permissions |
| Customers | All customers | Own customers, with create and name/phone editing when permitted |
| Subscriptions | All subscriptions | Own subscriptions, read-only; renew from Customers |
| Payments | All payments | Own confirmed payments, with method/reference editing when permitted |
| Access Keys | All keys | Own customer keys, copy and edit name/data limit when permitted |
| Monitoring | Available | Hidden and route blocked |
| Plans | Available | Hidden and route blocked |
| Messages | Available | Hidden and route blocked |
| Settings | Available | Hidden and route blocked |

Staff can select a plan during issuance. This requires plan names and prices to be available to the authorized staff workflow. The Plans management page remains owner-only. Staff cannot change payment amounts, plans, or confirmation status, or delete records or revoke keys through the shared pages. Those actions can affect provisioning and settlement balances.

## How it works

### Login and navigation

1. Firebase Auth signs in the user. `src/infrastructure/firebase/dashboardAccess.ts` checks the existing owner Firestore capability. If Firestore denies it, the client requests a staff session from the Staff API.
2. `vercel/lib/staff/firebase.js` verifies the Firebase ID token, checks revocation and resolves the account from the owner allow-list or the server-controlled `staffUsers` document.
3. `src/App.tsx`, `src/utils/navigation.ts` and `src/components/layout/Sidebar.tsx` use that session to render the shared pages and filter routes. A direct link to an unavailable staff page returns to the dashboard.
4. The shared pages use `src/infrastructure/http/staffDashboardClient.ts` for staff data and mutations. Owners keep their existing services. The browser never receives the service-account key or Outline management URL through the Staff API.

Navigation is a convenience. Authorization is enforced again in the API. Permission changes take effect on the next API request. Sign out and back in to refresh the visible menu after changing permissions.

### Records and edits

`vercel/lib/staff/views.js` returns projections of records linked to the authenticated staff UID. Customer ownership is set by the server on creation. Payment records must match the staff sale and collector UID. Keys are limited to the staff member's customers. Server names and usage can be returned without exposing management credentials.

- Customer edits check the current permission document, ownership, duplicate phone numbers and pending provisioning locks.
- Payment corrections update method/reference and the reference reservation in a transaction. The recorded amount and settlement balance are unchanged.
- Key edits check ownership and permissions, then update the Outline key name and data limit and record the change in Firestore. Provider failures can require owner investigation because the provider and Firestore cannot commit atomically.
- Usage is read from Outline when available. Missing or unreachable usage is shown as unknown.

The shared page components are in `src/pages/`. Staff creation and issuance use `src/pages/staff/StaffCustomerFlow.tsx` and the existing shared controls. Staff edits reuse the existing edit modals.

### Issuance and settlements

1. An owner creates a staff account under Settings → Users & Permissions and privately shares the generated password setup link. The public `#/staff-setup` page verifies the Firebase reset code and lets the employee set a password.
2. The employee creates a customer and selects Issue or Renew. They choose the plan, payment method and unique reference and confirm that they received the money.
3. `vercel/lib/staff/sales.js` checks permissions and ownership, performs a read-only Outline connection preflight, then claims the sale and records the collection. A request ID, payment reference reservation and customer lock help prevent duplicate issuance.
4. The server provisions or renews the Outline key, saves the subscription, payment and key, and returns the access link. Successful sales require no owner approval.
5. The owner records settlements when money is handed over. Outstanding balance equals recorded collections minus recorded settlements. The current model assumes the full plan price in MMK is owed, with no commissions or fees. Staff attest to receipt; the system does not independently verify bank transactions.

An ambiguous provider operation stays locked for owner reconciliation. Inspect Outline and the actual payment before taking action. The owner-only Staff API retains `review` and `voidSale` for exceptional recovery. The Settings review table is hidden. A failed sale can be voided after five minutes only when the required reconciliation and balance checks pass. Do not repeat an uncertain sale. A renewal may already have changed an existing key.

## Permission settings

Configure these in Settings → Users & Permissions. All are stored server-side for the staff UID. Delete staff removes the login and preserves customer, key and financial records. Deleted staff with an outstanding balance remain visible for settlement.

| Permission | Effect |
| --- | --- |
| Create customers | Create customers and edit own customer details |
| View own customers | View own customer and subscription lists |
| Renew own customers | Renew an eligible own customer |
| Confirm collections | Submit payment receipt and edit own payment method/reference |
| Issue access keys | View, copy and edit own customer keys |
| View own sales | View own confirmed payment history |
| View own settlements | Existing permission for the staff settlement API response. The shared sidebar has no settlement history page. Owners can record settlements and see balances in Settings. |

Issuing a new key requires View own customers, Create customers, Confirm collections and Issue access keys. Renewal requires View own customers, Renew own customers, Confirm collections and Issue access keys. Enable only the permissions needed for the job.

## Local development

1. Run `npm ci` and `npm ci --prefix vercel`.
2. Set `VITE_STAFF_API_URL=http://127.0.0.1:3000` in the root `.env.local`.
3. In `vercel/.env.local`, set `STAFF_SERVICE_ACCOUNT_FILE` to the absolute path of a private Firebase service-account JSON outside the repository. Alternatively use `STAFF_SERVICE_ACCOUNT_JSON` there. The project must match the frontend Firebase project.
4. Set `STAFF_OUTLINE_CERT_SHA256` for each self-signed Outline server. Use a JSON object mapping its Firestore server ID to the SHA-256 certificate fingerprint obtained over trusted SSH.
5. The local Staff API defaults `STAFF_SETUP_URL` to `http://localhost:5173/`. Set it in `vercel/.env.local` if the frontend base URL differs.
6. Run `npm run dev:staff` and `npm run dev` in separate terminals. Restart the API after environment or backend changes.

Local development can connect to live Firebase and Outline systems. Use separate staging resources for writes. Never commit service-account files, reset links, management URLs or private keys.

## Before merging or deploying to main

### 1. Review the release

- [ ] Review the full diff and untracked files on `feature/staff-permissions-on-main`. Check that no `.env.local`, service-account JSON, private keys, reset codes or Outline management URLs are included.
- [ ] Confirm owner approval of the payment model, staff permissions and key-edit limits. Confirm whether staff should see settlement history in the shared UI, which is currently absent.
- [ ] Review the shared dashboard and responsive layouts. The existing admin components are reused. The earlier staff-specific Figma drafts do not describe the final shared layout and need updating or a recorded design decision.
- [ ] Review the known limitations below and resolve any that block your launch.
- [ ] Create a Firestore backup and record the currently deployed frontend/backend versions and rules for rollback.

### 2. Configure production

| Location | Setting | What to set |
| --- | --- | --- |
| Vercel backend | Root Directory | `vercel` |
| Vercel backend | Node runtime | A supported Node version compatible with the lockfile and Firebase Admin dependencies. Verify the build logs. |
| Vercel backend | `STAFF_SERVICE_ACCOUNT_JSON` | Dedicated service-account JSON for the production Firebase project. Grant the required Firestore and Firebase Authentication user-management permissions. Keep it server-only. |
| Vercel backend | `ADMIN_UIDS` | Comma-separated owner UIDs matching `firestore.rules` and messaging configuration. Never add staff UIDs. |
| Vercel backend | `ALLOWED_ORIGIN` | Exact frontend origin, such as `https://runner2001.github.io` for that GitHub Pages host. Omit the project path. Avoid wildcard origins. The API also allows loopback development origins. |
| Vercel backend | `STAFF_SETUP_URL` | Full HTTPS dashboard base URL including the project path, such as `https://runner2001.github.io/vpn-admin/` if that is the production site. |
| Vercel backend | `STAFF_OUTLINE_CERT_SHA256` | JSON mapping each self-signed Outline server ID to its verified SHA-256 fingerprint. Use the actual production server IDs. |
| GitHub repository variables | `VITE_STAFF_API_URL` | Public HTTPS Vercel origin, without `/api/staff`. |
| GitHub repository variables | `VITE_MESSAGING_API_URL`, `VITE_USAGE_WORKER_URL` | Confirm existing production endpoints remain correct for messaging and public usage. |

The GitHub Pages workflow builds on pushes to `main` and sets `VITE_BASE_PATH=/vpn-admin/`. Vite variables are embedded at build time. The Firebase web configuration in `src/firebaseConfig.ts` must target the same project as the backend credentials and deployed rules. Configure Firebase Email/Password authentication and check the authorized domains for the production dashboard.

For a self-signed Outline server, obtain its public certificate fingerprint through trusted SSH. The standard installer uses `/opt/outline/persisted-state/shadowbox-selfsigned.crt`, but custom installations can differ. Check the container's `SB_CERTIFICATE_FILE` when needed. Use the fingerprint only after verifying it against the server. Do not disable TLS verification. See [staff access](architecture/staff-access.md#outline-certificate-pins).

### 3. Run checks

```sh
npm ci
npm ci --prefix vercel
npm run tokens:check
npm run lint
npm run build
npm run test:staff
npm run test:messaging
node --test tests/*.test.mjs
```

Lint can report existing warnings. Review new warnings and the build's bundle-size warning. The Pages workflow currently builds and deploys on `main`; run the other checks before merging.

### 4. Verify in staging

- [ ] Sign in as an owner and confirm existing dashboard, settings and messaging still work.
- [ ] Create a separate staff account, open a fresh setup link, set a password and sign in.
- [ ] Check the sidebar and direct URL access for each permission combination. Confirm Monitoring, Plans, Messages and Settings remain unavailable to staff.
- [ ] With two staff accounts, verify each sees only their own customers, payments and keys. Verify direct Firestore reads and writes are denied for staff.
- [ ] Test create, edit, issue, copy, renew and payment reference correction against staging Outline. Confirm the plan price, payment and outstanding balance match.
- [ ] Test duplicate submissions, invalid references, revoked permissions, disabled accounts and expired sessions.
- [ ] Test a wrong certificate pin and an unreachable Outline server. A preflight failure should leave no new sale or collection. Inspect ambiguous provider failures before any retry.
- [ ] Test key editing and an interrupted provider operation. Verify audit records and document the recovery procedure.
- [ ] Test settlement and confirm staff cannot change recorded payment amounts or status.

### 5. Deploy and verify

1. Deploy the Vercel backend with production environment settings.
2. Publish the reviewed `firestore.rules` to the matching Firebase project. Confirm the owner UID list and staff denial with actual accounts.
3. Merge the reviewed branch into `main` to trigger the GitHub Pages workflow. Confirm the production build uses the intended API URL.
4. Verify owner login, staff setup and staff-scoped pages on the deployed site. Use a designated test staff account and staging or explicitly approved test records.
5. If the release fails, restore the previous frontend/backend deployment and compatible rules. Reconcile any in-flight sales before retrying.

## Known limitations and launch decisions

- Owner legacy mutations use direct browser Firestore/Outline access and do not participate in staff provisioning locks. Avoid concurrent owner edits to a staff customer or key. Consider coordinating these operations before a high-volume rollout.
- Key edits call Outline before updating Firestore. A partial provider failure can leave the remote key changed and require owner reconciliation. Key edits do not currently acquire a durable edit lock.
- Failed or ambiguous sales retain their collection and lock for review. The owner review flow supports voiding only after reconciliation. Historical sales with missing customer or payment documents do not appear in the shared lists.
- The staff dashboard currently retrieves scoped records to compute statistics. Review query cost and performance as staff customer counts grow.
- The frontend staff menu can remain stale until a new login. The API checks current permissions on each request.
- The live Firebase and Outline systems need staging verification. Offline tests do not establish production access, deployed rules, network reachability or successful end-to-end provisioning.
