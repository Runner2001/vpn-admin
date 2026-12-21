import { json, logSafe } from "../../../lib/messaging/http.js";
import { timingSafeEqualStrings } from "../../../lib/messaging/crypto.js";

// Meta Messenger webhook scaffold. Only verification is implemented; message
// ingestion stays disabled until the official OAuth/Page connection flow is
// enabled and reviewed.

export default async function handler(req, res) {
  if (req.method === "GET") {
    const mode = String(req.query["hub.mode"] || req.query.hub_mode || "");
    const verifyToken = String(req.query["hub.verify_token"] || "");
    const challenge = String(req.query["hub.challenge"] || "");
    const expected = String(process.env.MESSENGER_VERIFY_TOKEN || "");
    if (!expected) {
      return json(res, 503, {
        error: "Facebook Messenger webhook verification is not configured.",
        code: "PROVIDER_NOT_CONFIGURED",
      });
    }
    if (mode === "subscribe" && timingSafeEqualStrings(verifyToken, expected)) {
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      return res.status(200).send(challenge);
    }
    return json(res, 403, { error: "Webhook verification failed.", code: "WEBHOOK_VERIFY_FAILED" });
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  // Messenger processing is intentionally disabled: this deployment has no
  // verified connected Page credentials/OAuth flow yet.
  logSafe("Messenger webhook", { name: "ProviderNotImplemented" });
  return json(res, 501, {
    error: "Facebook Messenger messaging is not enabled yet. Complete Meta OAuth/Page authorization first.",
    code: "PROVIDER_NOT_IMPLEMENTED",
  });
}
