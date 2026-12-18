# VPN Admin

A small admin portal for selling and managing [Outline](https://getoutline.org/) VPN access keys:
customers, plans, subscriptions, payments, access keys and usage.

**There is no backend to host.** The React app runs in the browser and uses

| Job | Service |
| --- | --- |
| Sign-in | Firebase Authentication (email + password) |
| Database | Cloud Firestore |
| VPN keys and usage | Your Outline servers' management API, called straight from the browser |
| Hosting | GitHub Pages (built by GitHub Actions) |

Everything fits in Firebase's free **Spark** plan. No credit card is needed.

Live site (after you finish the setup below): `https://runner2001.github.io/vpn-admin/`

---

## One-time setup

### 1. Create the Firebase project

1. Go to <https://console.firebase.google.com> > **Add project** (Google Analytics is not needed).
2. **Build > Authentication > Get started > Sign-in method > Email/Password > Enable.**
3. **Build > Authentication > Users > Add user.** Create one account for you and one for your friend.
   Copy each account's **User UID** (the long string in the table).
4. **Build > Firestore Database > Create database.** Choose *production mode* and a nearby location
   (for example `asia-southeast1`, Singapore).

### 2. Lock the database to the two of you

Open `firestore.rules`, replace the two `PASTE_..._UID_HERE` values with the UIDs from step 3, then
publish: **Firestore Database > Rules**, paste the file, **Publish**.

> This step is what keeps strangers out. The Firebase config in the next step is public by design.
> Anyone can see it in the website's source. Only the rules decide who can read or write data.

### 3. Connect the app to Firebase

**Project settings (gear icon) > General > Your apps > Web (`</>`)**, register an app, and copy the
`firebaseConfig` values into `src/firebaseConfig.ts`. It is safe to commit that file.

*Optional hardening:* in Google Cloud Console > APIs & Services > Credentials, restrict that API key to the
HTTP referrers `https://runner2001.github.io/*` and `http://localhost:*`.

### 4. Deploy to GitHub Pages

1. Push this repo to GitHub (branch `main`).
2. **Repo > Settings > Pages > Build and deployment > Source: GitHub Actions.**
3. The workflow in `.github/workflows/deploy.yml` builds and publishes on every push to `main`.

If you rename the repository, update `VITE_BASE_PATH` in `.github/workflows/deploy.yml` to match
the new GitHub Pages project-site path.

### 5. First use

1. Sign in.
2. **Settings > Add Server:** paste the management API URL (`https://IP:PORT/SECRET`, the `apiUrl` from
   your Outline Manager). Also enter the data you bought and the reset day if you want those graphs.
3. **Plans > New plan.**
4. **Customers > New customer**, then **Payments > Confirm** to create the Outline key.

#### Trusting the Outline certificate (once per browser profile)

Outline servers use a self-signed certificate. The old Node backend pinned its fingerprint; a browser
can't, so instead each browser has to accept the certificate once.

1. Open the dashboard in the browser that shows "Unreachable".
2. Click **Open … to trust its certificate** in the amber banner (or **Trust cert** /
   **Trust certificate** on the server row, or the link in **Settings → Add/Edit Server**).
3. Choose *Advanced → Proceed*. A 404 or JSON page is fine — only the certificate warning matters.
4. Close that tab, return to the dashboard, and press **Retry connection**.

Do the same on every browser profile and device (Chrome, Edge, Firefox, phone). If the browser is
restarted and the exception is forgotten, repeat the step. If it still says *"Could not reach the
Outline server"*, check that the server is running and that the management port is not blocked by a
firewall.

If the console shows **`net::ERR_CERT_AUTHORITY_INVALID`**, that is exactly this certificate step —
JavaScript cannot bypass it. For a permanent fix on your own machine, install the Outline server's
certificate in the operating system's trusted root store (or put the management API behind a domain
with a real certificate).

---

## Local development

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-checks and builds into dist/
```

## Public customer usage page

Customer usage links do not require Firebase sign-in. The browser calls a Cloudflare Worker, and
the Worker reads private Firestore data and the Outline management API using a restricted service
account. Outline API URLs and secrets are never sent to the customer browser.

1. Copy `.env.example` to `.env.local` and set `VITE_USAGE_WORKER_URL`.
2. Follow `cloudflare/README.md` to deploy the free Cloudflare Worker.
3. Confirm a payment or open an existing row on the **Access Keys** page, then use **Copy usage link**.
4. Send that link to the customer. Revoking or deleting the key disables the public usage view.

---

## How the data is stored

Firestore collections: `customers`, `plans`, `subscriptions`, `payments`, `accessKeys`, `servers`,
`adminLogs` (audit trail of confirmations and revocations) and `meta` (id counters). Ids are sequential
numbers (1, 2, 3 ...) like before.

Confirming a payment can't be one database transaction, because Outline is a separate system. The order is:
claim the payment (so two admins can't confirm it twice), talk to Outline, then save everything to Firestore
in one atomic write. If anything fails, the payment goes back to *Pending* and a freshly created Outline key is
deleted again.

## Differences from the Express version

- **No certificate pinning.** See the trust step above.
- **The Outline URL is stored in Firestore**, readable only by the admins in `firestore.rules`. The old
  version encrypted it with a server-side key. A key shipped to the browser would add no protection,
  so the rules do that job. Don't add anyone to the rules you wouldn't trust with your servers.
- **Server Monitoring** no longer shows CPU, memory and disk of the Node host (there is no host any more).
  It shows what the Outline servers report: servers online, active keys, data used and remaining.
- **Nothing runs in the background.** Subscriptions are marked *Expired* when someone opens the dashboard,
  and an expired customer's key is not switched off automatically (it wasn't before either, but
  it's worth knowing). A scheduled Cloud Function could do that, but it needs the paid Blaze plan.
- **Free quota:** Firestore's Spark plan allows 50,000 reads and 20,000 writes per day. Pages load whole
  collections and cache them for 30 seconds, which is plenty for a couple of admins and a few hundred customers.
