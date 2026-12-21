import {
  handleOptions,
  json,
  methodNotAllowed,
  publicBaseUrl,
  readJsonBody,
  sendError,
} from "../../../lib/messaging/http.js";
import { requireAdmin } from "../../../lib/messaging/firebaseAuth.js";
import { getAdapter } from "../../../lib/messaging/adapters/index.js";
import { MessagingError } from "../../../lib/messaging/errors.js";
import { encryptJson, randomToken } from "../../../lib/messaging/crypto.js";
import {
  disableBusinessConnectionsForChannel,
  disconnectChannel,
  findChannel,
  getChannelSecrets,
  listBusinessConnections,
  nowIso,
  saveChannel,
} from "../../../lib/messaging/store.js";

// GET    /api/messaging/channels/:provider — capability status for one provider
// POST   /api/messaging/channels/:provider — connect (Telegram: { botToken })
// DELETE /api/messaging/channels/:provider — disconnect and delete stored secrets

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  const provider = String(req.query.provider || "").toLowerCase();

  try {
    await requireAdmin(req);
    const adapter = getAdapter(provider);

    if (req.method === "GET") {
      const channel = await findChannel(provider);
      const businessConnections =
        provider === "telegram" && channel ? await listBusinessConnections(channel.id) : [];
      return json(res, 200, {
        provider,
        capability: { ...adapter.capabilities() },
        channel: channel
          ? {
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
            }
          : null,
        businessConnections,
      });
    }

    if (req.method === "DELETE") {
      const channel = await findChannel(provider);
      if (!channel) {
        throw new MessagingError("No channel is saved for this provider.", {
          status: 404,
          code: "CHANNEL_NOT_FOUND",
        });
      }
      if (provider === "telegram") {
        try {
          const secrets = await getChannelSecrets(channel.id);
          await adapter.removeWebhook({ botToken: secrets.botToken });
        } catch {
          // The local disconnect still succeeds if secrets were already removed.
        }
        // Business connections belong to the removed bot and must not stay
        // active in the portal.
        await disableBusinessConnectionsForChannel(channel.id, "channel_disconnected");
      }
      const result = await disconnectChannel(channel);
      return json(res, 200, { channel: result });
    }

    if (req.method !== "POST") return methodNotAllowed(res, ["GET", "POST", "DELETE"]);

    if (provider !== "telegram") {
      const capability = adapter.capabilities();
      if (capability.missing?.length) {
        throw new MessagingError(
          `${capability.label} integration is not configured in this deployment. Missing configuration: ${capability.missing.join(", ")}.`,
          {
            status: 503,
            code: "PROVIDER_NOT_CONFIGURED",
            details: { provider, missing: capability.missing },
          }
        );
      }
      throw new MessagingError(
        `${capability.label} live authorization is not enabled in this build yet.`,
        { status: 501, code: "PROVIDER_NOT_IMPLEMENTED", details: { provider } }
      );
    }

    const body = readJsonBody(req);
    const botToken = String(body.botToken || "").trim();
    if (!botToken || botToken.length > 256 || /\s/.test(botToken)) {
      throw new MessagingError("Enter a valid Telegram bot token from BotFather.", {
        status: 400,
        code: "TELEGRAM_TOKEN_REQUIRED",
      });
    }

    // Validate encryption configuration before making any external changes.
    encryptJson({ check: true });

    const me = await adapter.inspectCredentials({ botToken });
    const existing = await findChannel("telegram");
    const channelId = existing?.id || `ch_${randomToken(12)}`;
    const botChanged =
      Boolean(existing?.externalAccountId) && String(existing.externalAccountId) !== String(me.id);
    const webhookSecret = randomToken(24);
    const baseUrl = publicBaseUrl(req);
    const validatedAt = nowIso();

    // Configure Telegram's webhook only after the token was verified. If this
    // fails, nothing is saved and the channel is not shown as connected.
    const webhook = await adapter.configureWebhook({
      channelId,
      webhookSecret,
      publicBaseUrl: baseUrl,
      botToken,
    });
    const webhookConfiguredAt = nowIso();

    const displayName =
      [me.first_name, me.last_name].filter(Boolean).join(" ") || me.username || "Telegram Bot";
    let saved;
    try {
      saved = await saveChannel(
        channelId,
        {
          provider: "telegram",
          displayName,
          externalAccountId: String(me.id),
          username: me.username || null,
          status: "connected",
          connectedAt: existing?.status === "connected" ? existing.connectedAt : validatedAt,
          botTokenValidatedAt: validatedAt,
          webhookConfiguredAt,
        },
        { botToken, webhookSecret }
      );
    } catch (saveFailure) {
      // Roll back the webhook so Telegram does not send updates to a channel
      // that was never saved.
      try {
        await adapter.removeWebhook({ botToken });
      } catch {
        // Best effort rollback only.
      }
      throw saveFailure;
    }

    // A different bot cannot own the previous bot's business connections.
    if (botChanged) {
      await disableBusinessConnectionsForChannel(channelId, "bot_token_replaced");
    }

    return json(res, 200, {
      channel: {
        id: saved.id,
        provider: saved.provider,
        displayName: saved.displayName,
        externalAccountId: saved.externalAccountId,
        username: saved.username,
        status: saved.status,
        connectedAt: saved.connectedAt,
        botTokenValidatedAt: saved.botTokenValidatedAt || null,
        webhookConfiguredAt: saved.webhookConfiguredAt || null,
        updatedAt: saved.updatedAt,
      },
      webhookUrl: webhook.url,
      businessConnections: await listBusinessConnections(channelId),
    });
  } catch (error) {
    return sendError(res, error);
  }
}
