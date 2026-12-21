import {
  handleOptions,
  json,
  methodNotAllowed,
  readJsonBody,
  sendError,
} from "../../../lib/messaging/http.js";
import { requireAdmin } from "../../../lib/messaging/firebaseAuth.js";
import { getAdapter } from "../../../lib/messaging/adapters/index.js";
import { MessagingError } from "../../../lib/messaging/errors.js";
import {
  findChannel,
  getChannelSecrets,
  listBusinessConnections,
  saveBusinessConnection,
} from "../../../lib/messaging/store.js";

// POST /api/messaging/business-connections/refresh
// Re-reads Telegram business connection state with getBusinessConnection. This
// recovers connections that were created in Telegram before the webhook was
// configured, so no business_connection update was ever delivered.
export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);

  try {
    await requireAdmin(req);
    const body = readJsonBody(req);
    const provider = String(body.provider || "telegram").toLowerCase();
    if (provider !== "telegram") {
      throw new MessagingError("Business connection refresh is only available for Telegram.", {
        status: 400,
        code: "UNSUPPORTED_PROVIDER",
      });
    }

    const channel = await findChannel(provider);
    if (!channel || channel.status !== "connected") {
      throw new MessagingError("Connect the Telegram bot before refreshing business connections.", {
        status: 409,
        code: "CHANNEL_NOT_CONNECTED",
      });
    }

    const secrets = await getChannelSecrets(channel.id);
    const adapter = getAdapter(provider);
    const existing = await listBusinessConnections(channel.id);
    const failures = [];

    for (const connection of existing) {
      try {
        const fetched = await adapter.fetchBusinessConnection({
          botToken: secrets.botToken,
          businessConnectionId: connection.businessConnectionId,
        });
        await saveBusinessConnection({
          provider,
          channelId: channel.id,
          connection: fetched,
        });
      } catch (error) {
        failures.push({
          businessConnectionId: connection.businessConnectionId,
          code:
            error && typeof error === "object" && "code" in error
              ? String(error.code)
              : "REFRESH_FAILED",
          error:
            error instanceof Error ? error.message : "Could not refresh this business connection.",
        });
      }
    }

    return json(res, 200, {
      connections: await listBusinessConnections(channel.id),
      failures,
    });
  } catch (error) {
    return sendError(res, error);
  }
}
