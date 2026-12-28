import { handleOptions, json, methodNotAllowed, publicBaseUrl, sendError } from "../../../lib/messaging/http.js";
import { requireAdmin } from "../../../lib/messaging/firebaseAuth.js";
import { listAdapterCapabilities } from "../../../lib/messaging/adapters/index.js";
import { getAiStatus } from "../../../lib/messaging/infrastructure/aiProvider.js";
import { WORKSPACE_ID } from "../../../lib/messaging/constants.js";
import { listBusinessConnections, listChannels } from "../../../lib/messaging/store.js";

// GET /api/messaging/channels — authenticated channel list + provider/AI status.
// Secrets are never included; connection state comes from Firestore channel docs.
export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);

  try {
    await requireAdmin(req);
    const channels = (await listChannels()).map((channel) => ({
      id: channel.id,
      provider: channel.provider,
      displayName: channel.displayName || "",
      externalAccountId: channel.externalAccountId || "",
      username: channel.username || null,
      status: channel.status || "disconnected",
      connectedAt: channel.connectedAt || null,
      botTokenValidatedAt: channel.botTokenValidatedAt || null,
      webhookConfiguredAt: channel.webhookConfiguredAt || null,
      updatedAt: channel.updatedAt || null,
    }));

    const telegramChannel = channels.find(
      (channel) => channel.provider === "telegram" && channel.status === "connected"
    );
    const businessConnections = telegramChannel
      ? await listBusinessConnections(telegramChannel.id)
      : [];

    const capabilities = {};
    for (const capability of listAdapterCapabilities()) {
      capabilities[capability.provider] = {
        ...capability,
        connectedChannel:
          channels.find((c) => c.provider === capability.provider && c.status === "connected") || null,
      };
    }

    return json(res, 200, {
      workspaceId: WORKSPACE_ID,
      channels,
      businessConnections,
      capabilities,
      ai: getAiStatus(),
      publicBaseUrl: publicBaseUrl(req) || null,
    });
  } catch (error) {
    return sendError(res, error);
  }
}
