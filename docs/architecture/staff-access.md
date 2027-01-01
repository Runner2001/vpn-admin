# Staff access and settlements

## Workflow

Owners manage staff in Settings → Users & Permissions. Creating an account generates a Firebase password setup link. Share it privately with the employee. The dashboard does not email it. The link opens the dashboard’s public `#/staff-setup` route, which verifies and consumes the Firebase password reset code. Owners can generate another link, change permissions, disable or delete the staff login, inspect sales, and record settlements. Deletion retains customers, access keys, payments, sales and settlement history. A deleted staff member with an outstanding balance remains visible until the balance is settled.

Staff use the shared dashboard, sidebar, Customers, Subscriptions, Payments and Access Keys pages. The dashboard and lists contain account-scoped records. Monitoring, Plans, Messages and Settings remain owner-only. Staff can create customers, confirm money received in their own account, issue keys, and renew customers they originally created when the corresponding permissions are enabled. Issuance requires View own customers, Confirm collections, Issue access keys, and Create customers or Renew own customers. The server chooses an active Outline server and uses the current plan price. Staff can view and edit their own key names and data limits with Issue access keys. Customer edits cover name and phone. Payment edits cover method and reference while the recorded amount, plan and confirmation status remain fixed to preserve provisioning and settlement records. Staff subscriptions are read-only and can be renewed from Customers. They cannot access the owner dashboard, other customers, server credentials, or company revenue.

Collection is recorded when a sale is submitted. The employee attests to receipt using a method and unique reference. The system does not independently verify bank transactions. The amount owed is the sum of recorded collections less owner-recorded settlements. This implementation assumes the full plan price is owed in MMK and has no commission or fee deductions.

## Boundaries

- `vercel/api/staff/index.js` authenticates Firebase ID tokens and checks revocation. Owners are the existing admin UID allow-list. Staff permissions live in server-controlled `staffUsers` documents.
- `vercel/lib/staff/views.js` projects staff-scoped records and checks ownership and current permissions for edits. Staff key usage is fetched through the pinned Outline transport when available. The frontend uses the same page components as the owner.
- `vercel/lib/staff/` owns authorization, account management, provisioning and settlement transactions. Staff cannot directly read or write Firestore. Firestore rules continue to restrict existing collections to owners.
- Staff customer ownership is assigned on the server. Sales use a request ID, a per-staff payment-reference reservation and a customer lock. The provider call occurs outside the Firestore transaction.
- A failed or ambiguous Outline operation retains the collection and lock for owner reconciliation. The Settings review table has been removed. The owner-only Staff API still supports the `review` and `voidSale` actions for exceptional recovery. Inspect Outline and reconcile the payment first. After verifying that no key or unaccounted change remains and the money was refunded or recorded elsewhere, an owner can submit `voidSale` after five minutes with the sale ID, reconciliation confirmation and note. The balance is reduced only if it remains consistent. Renewals can change an existing key's limit, so review those changes before voiding. Escalate unresolved cases for manual reconciliation.
- Existing owner workflows still use the browser-based Outline integration. Avoid simultaneous owner changes to a customer under staff provisioning. Owner legacy mutations do not yet participate in the staff lock.

## Local development

The local adapter runs the same Staff API handler on loopback without a Vercel deployment.

1. Install backend dependencies with `npm ci --prefix vercel`.
2. Set `VITE_STAFF_API_URL=http://127.0.0.1:3000` in the root `.env.local`.
3. In `vercel/.env.local`, set `STAFF_SERVICE_ACCOUNT_FILE` to the absolute path of a private service-account JSON file outside the repository. Alternatively set `STAFF_SERVICE_ACCOUNT_JSON` in that server-only file. Use credentials for the same Firebase project as the frontend.
4. The local adapter defaults `STAFF_SETUP_URL` to `http://localhost:5173/`. Set it in `vercel/.env.local` if Vite runs on a different port.
5. Run `npm run dev:staff` and `npm run dev` in separate terminals. Restart the Staff API after changing its environment.

The adapter binds to 127.0.0.1 and serves only the Staff endpoint. It connects to the configured Firebase and Outline systems. Use a staging project and servers for write tests. Keep service-account keys out of Git and frontend environment variables.

## Deployment

1. Back up Firestore and deploy the Vercel project with Root Directory `vercel`. Install dependencies from its lockfile and use Node 24.12 or later where supported. The installed Firebase dependency tree includes a package that requests Node 24.12 or later.
2. Set `STAFF_SERVICE_ACCOUNT_JSON` to a dedicated service account JSON in Vercel only. It needs Firestore read/write and Firebase Authentication user management permissions, including user lookup and token revocation. Enable the required Firebase APIs. Its project must match the frontend Firebase project. Never use a `VITE_*` variable for credentials.
3. Keep `ADMIN_UIDS` aligned with the two owner UIDs in `firestore.rules` and the messaging configuration. If unset, the existing messaging defaults are used. Do not add staff to this allow-list.
4. Configure `ALLOWED_ORIGIN` for the frontend origin. Configure `VITE_STAFF_API_URL` in the frontend build or GitHub Actions repository variables to the Vercel origin. It defaults to `VITE_MESSAGING_API_URL`. Deploy the backend before enabling staff. Existing owners can sign in using their Firestore admin permissions without the staff API. Staff require the session endpoint.
5. Set server-only `STAFF_SETUP_URL` in Vercel to the full public dashboard base URL, including any project path, for example `https://runner2001.github.io/vpn-admin/` if that is the deployed dashboard. Use HTTPS in production. Redeploy the backend after changing it and deploy the updated frontend.
6. Publish `firestore.rules` to the same project. Verify staff cannot directly read any owner collections or staff authorization records.
7. Ensure the Vercel runtime can reach the Outline management endpoints. Publicly trusted certificates use normal TLS validation. For self-signed Outline certificates, configure `STAFF_OUTLINE_CERT_SHA256` as described below. Browser certificate exceptions do not apply to the server.
8. Test in a staging Firebase/Outline project with an owner and a separate staff account. Confirm password setup, restricted navigation and API access, creation, renewal, key delivery, settlement, disabling, and failure recovery before enabling staff in production.

## Verification

The Vercel backend overrides `jwks-rsa`'s `jose` dependency to `^5.10.0` because its CommonJS loader can fail to require ESM-only `jose` 6 during Staff API initialization. After `npm ci --prefix vercel`, run `npm ls --prefix vercel firebase-admin jwks-rsa jose` and confirm the `jwks-rsa` subtree resolves `jose` 5.x. Recheck this override when upgrading Firebase Admin or `jwks-rsa`.

Install the backend dependencies with `npm ci --prefix vercel`. Run `npm run test:staff`, `npm run test:messaging`, `node --test tests/*.test.mjs`, `npm run build`, `npm run lint` and `npm run tokens:check`. Staff tests use in-memory transaction and Outline fakes. Live authentication, Firestore rules and provider behavior require staging verification.

The [Settings](https://www.figma.com/design/bmaIkylfvVZOvSIjeLE3Cj/Untitled?node-id=191-2) and [staff workspace](https://www.figma.com/design/bmaIkylfvVZOvSIjeLE3Cj/Untitled?node-id=193-21) patterns are drafts in Figma. Design approval and a full responsive design review remain outstanding.

Existing Firebase-hosted links do not redirect to the dashboard. Generate a new link from Settings → Users & Permissions after deploying both changes. Setup links are bearer credentials. Share privately and never log or commit them. The Firebase client must reach Firebase Authentication to verify and complete setup.

## Outline certificate pins

For self-signed Outline servers, obtain the SHA-256 fingerprint through trusted SSH access to the server. The standard Outline installer stores the public certificate at `/opt/outline/persisted-state/shadowbox-selfsigned.crt`. On that server run:

```sh
sudo openssl x509 -in /opt/outline/persisted-state/shadowbox-selfsigned.crt -noout -sha256 -fingerprint
```

Set `STAFF_OUTLINE_CERT_SHA256` in `vercel/.env.local` for development or the Vercel backend environment for production. Its value is a JSON object mapping the Firestore server ID to the fingerprint, for example `{"1":"<64 hexadecimal characters>"}`. Colons in the fingerprint are accepted. Use the actual ID and verified fingerprint for each server. Restart the local Staff API or redeploy the backend after changing the setting.

Pinned connections authenticate the exact peer certificate before sending HTTP requests. A mismatch fails closed. Keep the management URL and private key private. Rotate the pin through a trusted channel if the server certificate changes.

The Staff API performs a read-only server preflight before claiming a sale. Normal successful issuance is automatic. An existing ambiguous sale remains locked for reconciliation. Verify the provider and payment state before voiding it in the owner review list. Never repeat a pending sale without reconciliation.
