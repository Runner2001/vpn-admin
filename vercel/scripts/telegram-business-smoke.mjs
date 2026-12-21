// Optional live Telegram smoke test (read-only). Requires explicit credentials
// in the server environment:
//
//   TELEGRAM_BOT_TOKEN=123456:AA... node vercel/scripts/telegram-business-smoke.mjs
//   TELEGRAM_BOT_TOKEN=123456:AA... TELEGRAM_BUSINESS_CONNECTION_ID=... node vercel/scripts/telegram-business-smoke.mjs
//
// It calls getMe, getWebhookInfo and optionally getBusinessConnection. The bot
// token is never printed. Without TELEGRAM_BOT_TOKEN the script exits 0 as skipped.

import { telegramAdapter } from "../lib/messaging/adapters/telegram.js";

const token = String(process.env.TELEGRAM_BOT_TOKEN || "").trim();
const businessConnectionId = String(process.env.TELEGRAM_BUSINESS_CONNECTION_ID || "").trim();

if (!token) {
  console.log("Skipped live Telegram check: TELEGRAM_BOT_TOKEN is not set.");
  process.exit(0);
}

async function botApi(method, body = {}) {
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const payload = await response.json().catch(() => null);
  return { status: response.status, ok: Boolean(response.ok && payload?.ok), payload };
}

let failed = false;

try {
  const me = await telegramAdapter.inspectCredentials({ botToken: token });
  console.log(`getMe: ok (bot @${me.username || me.id})`);
} catch (error) {
  failed = true;
  console.error(`getMe failed: ${error?.code || error?.name || "ERROR"} — ${error?.message || "unknown error"}`);
}

const webhook = await botApi("getWebhookInfo");
if (webhook.ok) {
  const info = webhook.payload.result || {};
  console.log(`getWebhookInfo: url=${info.url ? "configured" : "missing"}`);
  console.log(`  pending_update_count=${info.pending_update_count ?? 0}`);
  console.log(`  allowed_updates=${JSON.stringify(info.allowed_updates || [])}`);
  if (info.last_error_message) {
    console.log(`  last_error=${info.last_error_message}`);
  }
  const expected = [
    "message",
    "edited_message",
    "business_connection",
    "business_message",
    "edited_business_message",
    "deleted_business_messages",
  ];
  const actual = new Set(info.allowed_updates || expected);
  const missing = expected.filter((type) => !actual.has(type));
  if (missing.length) {
    console.log(`  missing allowed_updates (reconnect the bot in Channels): ${missing.join(", ")}`);
  }
} else {
  failed = true;
  console.error(`getWebhookInfo failed (HTTP ${webhook.status}).`);
}

if (businessConnectionId) {
  try {
    const connection = await telegramAdapter.fetchBusinessConnection({
      botToken: token,
      businessConnectionId,
    });
    console.log(
      `getBusinessConnection: ${connection.isEnabled ? "enabled" : "disabled"} · ` +
        `account=${connection.user?.name || connection.user?.id || "unknown"} · ` +
        `can_reply=${Boolean(connection.rights?.can_reply)}`
    );
  } catch (error) {
    failed = true;
    console.error(
      `getBusinessConnection failed: ${error?.code || error?.name || "ERROR"} — ${error?.message || "unknown error"}`
    );
  }
} else {
  console.log("Skipped getBusinessConnection: TELEGRAM_BUSINESS_CONNECTION_ID is not set.");
}

process.exit(failed ? 1 : 0);
