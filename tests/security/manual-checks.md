# Security test guide

## 1. Static source audit

Run `npm run security:check`. The current source should report a critical finding because the Outline Management API is still called directly from the browser. This failure is expected until the backend migration is completed.

## 2. Static test assertions

Run `npm run test:security`. These tests confirm that the reviewed direct-browser pattern is still detectable. They do not prove that the live application is secure.

## 3. Firestore rules validation

Install the required test tools with `npm install --save-dev @firebase/rules-unit-testing firebase-tools`, then run `npm run test:security:rules`. The test launches the Firestore Emulator and uses a non-admin test identity plus an admin UID read from the repository rules.

The existing repository rules include two admin UIDs and only allow access to the dashboard's expected collections. They still need Emulator and live-project verification. Install the Firebase CLI and `@firebase/rules-unit-testing`, start the Firestore Emulator, and test with: (a) no signed-in user, (b) a signed-in non-admin test account, and (c) an explicitly approved admin test account. Confirm non-admin requests are denied for every dashboard collection, including `servers` and `meta`. Do not use a real customer account for negative tests.

## 4. Manual browser verification

Open browser Developer Tools > Network while signed in. In the current architecture, inspect Firestore responses and requests to Outline. The management URL should be treated as exposed if it appears in any browser request, response, storage, source map, or runtime state. After the backend migration, there should be no browser request to an Outline management host and no API URL/token in Firestore responses.

## 5. Live Firebase verification

Confirm that the rules deployed in Firebase Console match the reviewed file. Verify Authentication uses email/password as expected, admin accounts have strong unique passwords and MFA where available, and no unapproved accounts remain. Review App Check and API key restrictions as additional controls, not substitutes for Firestore rules or backend authorization.

## 6. Outline safety

Never paste a real Outline Management API URL into test fixtures, screenshots, issue comments, source code, `.env` files with `VITE_` prefixes, or frontend bundles. If a management URL has been committed to the public repository, treat it as exposed and rotate it using the Outline-supported process. Preserve existing access keys; do not reinstall the server as a credential rotation shortcut.
