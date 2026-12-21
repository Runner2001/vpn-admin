# Public Customer Usage Worker (LEGACY — UNUSED)

> **Legacy notice:** This Cloudflare Worker is no longer the active backend. The active implementation
> is the Vercel Serverless Functions project under `vercel/` (including the messaging API under
> `vercel/api/messaging/`). Do not deploy this Worker for new setups. The files are kept only for
> historical reference.

This Worker keeps Firebase service credentials and Outline management secrets out of the GitHub Pages
browser application.

1. Create a dedicated Firebase service account with the Firestore Viewer role.
2. Generate and download its JSON key.
3. Install Wrangler and authenticate:
   `npm install -g wrangler && wrangler login`
4. Update `FIREBASE_PROJECT_ID` and `ALLOWED_ORIGIN` in `wrangler.toml`.
5. Store the service-account JSON as a secret:
   `cd cloudflare && wrangler secret put SERVICE_ACCOUNT_JSON`
6. Deploy:
   `wrangler deploy`
7. Set `VITE_USAGE_WORKER_URL` in `.env.local` for local builds or as a GitHub Actions repository
   variable for production, then rebuild and deploy the Pages app.
