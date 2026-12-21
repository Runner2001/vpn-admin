# VPN Admin

A small admin portal for selling and managing [Outline](https://getoutline.org/) VPN access keys:
customers, plans, subscriptions, payments, access keys and usage.

The React portal runs in the browser. A small **Vercel Serverless Functions** project under
`vercel/` provides the public customer usage endpoint and the social messaging inbox API.

| Job | Service |
| --- | --- |
| Sign-in | Firebase Authentication (email + password) |
| Database | Cloud Firestore |
| VPN keys and usage | Your Outline servers' management API, called straight from the browser |
| Frontend hosting | GitHub Pages (built by GitHub Actions) |
| Usage lookup + social messaging API | Vercel Serverless Functions (`vercel/api/*`) |

The frontend only needs Firebase's free **Spark** plan. The Vercel Functions use a dedicated service
account for backend Firestore writes and never run permanently.

> **Legacy note:** the `cloudflare/` directory is an older, unused Cloudflare Worker implementation
> of the usage endpoint. The active backend is `vercel/`; do not deploy `cloudflare/` for new setups.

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

Customer usage links do not require Firebase sign-in. The browser calls the Vercel serverless
function, which reads private Firestore data and the Outline management API using a restricted
service account. Outline API URLs and secrets are never sent to the customer browser.

1. Copy `.env.example` to `.env.local` and set `VITE_USAGE_WORKER_URL` (despite the historical name,
   set it to your Vercel deployment URL, e.g. `https://<project>.vercel.app`). The existing rewrite
   `/usage/:token -> /api/usage/:token` is preserved.
2. Deploy the `vercel/` directory to Vercel. **Set the Vercel project Root Directory to `vercel`**
   (the repository does not contain `.vercel/project.json`, so this must be confirmed in the Vercel
   dashboard). Add the environment variables listed below and a dedicated service account JSON with
   read access to `accessKeys` for the usage endpoint.
3. Confirm a payment or open an existing row on the **Access Keys** page, then use **Copy usage link**.
4. Send that link to the customer. Revoking or deleting the key disables the public usage view.

The `cloudflare/` folder is legacy and no longer required; it can be left untouched or deleted later.

---

## Social messaging inbox (Telegram first)

The **Messages** page (`#/messages`) is a unified inbox for customer conversations. Telegram is
fully implemented; Facebook Messenger and TikTok show honest not-configured / not-enabled status and
never appear connected without official credentials and approval.

### What it does
- Telegram bot connection: paste a BotFather token in **Messages → Channels**. The Vercel API
  validates it with `getMe`, registers the webhook automatically, and stores the token encrypted
  with AES-256-GCM in Firestore `messageChannelSecrets` (no browser access).
- Telegram Business Mode: connect the same bot in Telegram **Settings → Business → Chatbots** and
  grant “Reply to messages”. The webhook subscribes to `message`, `edited_message`,
  `business_connection`, `business_message`, `edited_business_message` and
  `deleted_business_messages`. Business connections are stored separately in
  `messageBusinessConnections` (account, `is_enabled`, rights, timestamps), so **Channels** shows
  bot-token validation, webhook configuration and business-account connection as distinct steps.
  Replies in business chats include `chat_id`, `business_connection_id` and `text` in
  `sendMessage` (and `sendPhoto`/`sendDocument` for media). The portal enforces `can_reply`, an
  enabled connection and Telegram's 24-hour reply window, and never falls back to a normal bot
  message for a business conversation.
- Incoming Telegram private chats (ordinary bot chats and business chats) are verified via the
  webhook secret header, deduplicated by `update_id` and message id, and persisted before Telegram
  receives `200 OK`. Edited business messages update the stored content; deleted business messages
  are kept as placeholders with text and attachments cleared. Messages the account owner sends
  from the Telegram app are stored as outgoing and do not trigger automation.
- Reply from the inbox (text or image/document attachment up to 3 MB). Delivery status is shown only
  after Telegram confirms the send; failures are stored as failed with an error code.
- Tests: `npm run test:messaging` runs the offline Telegram adapter/Business Mode fixtures. An
  optional read-only live check is `TELEGRAM_BOT_TOKEN=... node vercel/scripts/telegram-business-smoke.mjs`.
- Conversation management: open / resolved status, unread counts, categories, internal notes,
  search and platform filters, quick replies, and manual linking to an existing VPN customer
  (shows safe customer/plan/expiry info; never access keys or `ss://` links).
- AI assistance (OpenAI-compatible provider, configurable via `AI_API_KEY`, `AI_MODEL`,
  `AI_BASE_URL`): editable reply suggestions (operator must review and send manually) and
  conversation summaries. When no AI credentials exist, AI controls are clearly disabled. Optional
  automation (welcome, business-hours, FAQ keyword reply, handover) is off by default and logged.

### Required Vercel Environment Variables
| Variable | Purpose |
| --- | --- |
| `MESSAGING_SERVICE_ACCOUNT_JSON` | Service account JSON with Firestore read/write for the messaging collections. Keep separate from the usage service account. |
| `TOKEN_ENCRYPTION_KEY` | 32-byte key as base64 or 64-char hex for AES-256-GCM token encryption. |
| `FIREBASE_PROJECT_ID` | Optional project id fallback when not present in the service account JSON. |
| `ADMIN_UIDS` | Optional comma-separated admin UID allow-list; defaults to the UIDs in `firebaseAuth.js`. |
| `MESSAGING_PUBLIC_URL` | Optional public Vercel base URL used to build the Telegram webhook URL (otherwise inferred from request headers). |
| `ALLOWED_ORIGIN` | Optional CORS origin (defaults to `https://runner2001.github.io`; localhost is allowed). |
| `AI_API_KEY` | Enables AI suggestions and summaries. Optional `AI_MODEL` (default `gpt-4o-mini`), `AI_BASE_URL`. |
| `MESSENGER_*`, `TIKTOK_*` | Future integration parameters only; not required until those providers are implemented. |

Frontend build variable: set `VITE_MESSAGING_API_URL` to the same Vercel deployment URL (no trailing
slash) in `.env.local` and as a GitHub Actions repository variable (`.github/workflows/deploy.yml`
already passes it). **Never** put bot tokens, service account JSON, encryption keys, or AI keys in
`VITE_*` variables.

### Messaging Firestore collections
`messageChannels`, `messageChannelSecrets` (server-only), `messageBusinessConnections` (read-only
for admins, backend-written), `messageContacts`, `messageConversations`, `messageMessages`,
`messageWebhookEvents` (server-only), `messageQuickReplies`, `messageFaqs`, `messageSettings`,
`messageAiLogs`. All use `workspaceId: "default"` and generated/UUID/deterministic-hash ids (no
sequential counters). `firestore.rules` denies all browser access to secrets and webhook records and
allows only operator metadata/template writes where appropriate. Business conversations are keyed
by connection + chat, so the same customer's bot chat and business chat never collide or duplicate.

---

## How the data is stored

VPN collections: `customers`, `plans`, `subscriptions`, `payments`, `accessKeys`, `servers`,
`adminLogs` (audit trail of confirmations and revocations) and `meta` (id counters). Ids are sequential
numbers (1, 2, 3 ...) like before. Messaging data lives in the separate `message*` collections above.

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
