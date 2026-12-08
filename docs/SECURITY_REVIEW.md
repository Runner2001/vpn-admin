# Security Review

**Repository reviewed:** `Runner2001/vpn-admin`  
**Review date:** 8 December 2026  
**Review type:** Static source-code review of the default branch. This is not a penetration test and does not verify the live Firebase project, deployed rules, IAM, or DigitalOcean server.

## Executive summary

The current frontend directly communicates with the Outline Management API. The Outline management URL (which contains the secret management token/path) is stored in the Firestore `servers` collection and is retrieved by the browser.

**Verdict: the current implementation does not protect the Outline Management API credential from authorized dashboard browsers. Treat it as exposed to every browser account that can read the `servers` collection.** This does not prove that an unknown person has stolen it, but the current design does not keep it server-side.

## Findings

### Critical — Outline Management API credential reaches browser code

Evidence in the current source:

- `src/services/api.ts` reads the `servers` collection from Firestore.
- It creates Outline clients using values such as `getOutlineClient(String(s.apiUrl))`.
- `src/services/outline.ts` executes management requests using browser-side `fetch(baseUrl + path, ...)`.
- Server creation/update writes the management URL into the Firestore `servers` document.

A signed-in admin browser can inspect Firestore responses, request URLs, and JavaScript runtime state. Firebase Authentication and Firestore rules reduce who can sign in/read the data, but do not hide the secret from a browser that is authorized to read it.

**Required remediation:** move every Outline management operation to Firebase Cloud Functions or Cloud Run. Store each server's management URL and expected certificate fingerprint in Secret Manager or another backend-only secret store. The frontend should send a server ID and a permitted operation to the backend; it must never receive the management URL or call Outline directly.

### High — `servers` documents mix display data and secret configuration

The Firestore rules allow the listed admin UIDs to read the dashboard collections. The same `servers` documents contain ordinary display fields (name, host-related data, active state) and the sensitive `apiUrl` value. Firestore rules authorize a document read; they do not hide individual fields from the client.

**Required remediation:** split the secret configuration from browser-readable server metadata. Remove `apiUrl` from Firestore documents accessible to browser clients after migration.

### Medium — repository rules do not prove deployed rules

`firestore.rules` contains an authenticated UID allowlist. This is good as a starting point, but a checked-in file does not prove it has been published to the live Firebase project.

**Required check:** compare Firebase Console → Firestore Database → Rules with the repository file. Use a separate non-admin test account and verify that it cannot read or write protected collections.

### Medium — browser TLS trust is weaker than backend certificate validation

`src/services/outline.ts` notes that the browser cannot pin the Outline certificate fingerprint and asks each browser to trust the self-signed certificate manually. Server-side calls can validate the expected certificate fingerprint centrally. Do not work around TLS errors by disabling certificate verification.

### Low — admin UIDs are visible in repository rules

A Firebase UID is an identifier, not a password or authentication token. Its visibility alone does not let someone sign in. Keep Firebase Authentication secure and remove former admins from both the deployed rules and any backend authorization allowlist.

## Actions to take now

1. If the full Outline Management API URL was ever committed to this public repository, rotate/reissue it using the Outline server's supported management-credential procedure. Removing it from the latest commit does not remove it from earlier Git history.
2. Do not paste the management URL into chat, GitHub issues, screenshots, frontend files, or browser environment variables.
3. Move Outline read/write operations behind authenticated backend functions.
4. Store Outline management URLs and certificate fingerprints in backend-only secrets, keyed by a non-secret server ID.
5. Migrate existing server credentials to backend-only storage, verify backend access, then remove `apiUrl` from browser-readable Firestore documents.
6. Confirm Firestore rules are published and test with a non-admin account.
7. Preserve the existing Outline server and access keys. Do not reinstall/reset the server as part of this dashboard security migration.

## Security test

Use the static source check included in `scripts/security-audit.mjs`:

```bash
node scripts/security-audit.mjs
```

Before the architectural fix, it is expected to fail checks for direct browser-to-Outline access and `apiUrl` stored/read through Firestore. A failing result is useful: it prevents the repo from being described as secure while the credential is still exposed to browser code.

After the migration, rerun the test. The checks should pass only when the frontend no longer creates Outline clients or reads/writes the secret through the `servers` documents.

The static test cannot verify live Firestore rules, Cloud Function IAM, Secret Manager access, TLS certificate pinning, Firebase Authentication configuration, or secrets present only in old Git commits. Follow `tests/security/manual-checks.md` for those checks.
