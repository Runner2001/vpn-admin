import { json, logSafe } from "../../../lib/messaging/http.js";

// TikTok Business Messaging webhook scaffold. Requires approved developer
// access; no webhook processing or fake connected state is provided here.

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }
  logSafe("TikTok webhook", { name: "ProviderNotImplemented" });
  return json(res, 501, {
    error: "TikTok Business Messaging is not enabled yet and requires platform approval.",
    code: "PROVIDER_NOT_IMPLEMENTED",
  });
}
