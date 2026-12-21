// Unit tests for the Telegram Bot API adapter (Business Mode included).
// Uses deterministic fixtures and a stubbed fetch; no Telegram credentials are
// required. Run with `npm run test:messaging`.

import test from "node:test";
import assert from "node:assert/strict";
import { telegramAdapter } from "../lib/messaging/adapters/telegram.js";
import {
  BUSINESS_REPLY_WINDOW_MS,
  businessReplyEligibleUntil,
  evaluateBusinessReply,
  parseBusinessExternalConversationId,
} from "../lib/messaging/business.js";
import {
  businessConnectionIdFor,
  incomingMessageIdFor,
  webhookEventIdFor,
} from "../lib/messaging/store.js";

const CONNECTION = {
  id: "bc-1",
  user: {
    id: 555,
    is_bot: false,
    first_name: "Mint",
    last_name: "Admin",
    username: "mintadmin",
  },
  user_chat_id: 555,
  date: 1700000000,
  rights: { can_reply: true, can_read_messages: true },
  is_enabled: true,
};

const CUSTOMER_CHAT = {
  id: 999,
  type: "private",
  first_name: "Cust",
  last_name: "Omer",
  username: "cust",
};

const CUSTOMER_FROM = {
  id: 999,
  is_bot: false,
  first_name: "Cust",
  last_name: "Omer",
  username: "cust",
};

function businessMessage(overrides = {}) {
  return {
    message_id: 42,
    date: 1700000100,
    chat: CUSTOMER_CHAT,
    from: CUSTOMER_FROM,
    business_connection_id: "bc-1",
    text: "Hello from customer",
    ...overrides,
  };
}

function jsonResponse(payload, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => payload,
  };
}

function stubFetch(handler) {
  const calls = [];
  const original = globalThis.fetch;
  globalThis.fetch = async (url, init = {}) => {
    calls.push({ url: String(url), init });
    return handler(String(url), init);
  };
  return {
    calls,
    restore() {
      globalThis.fetch = original;
    },
  };
}

test("business_connection creation is normalized with account, rights and enabled state", () => {
  const result = telegramAdapter.normalizeWebhook({ update_id: 1001, business_connection: CONNECTION });
  assert.equal(result.externalEventId, "1001");
  assert.equal(result.messageType, "business_connection");
  assert.equal(result.events.length, 0);
  assert.equal(result.connectionEvents.length, 1);
  const connection = result.connectionEvents[0];
  assert.equal(connection.businessConnectionId, "bc-1");
  assert.equal(connection.isEnabled, true);
  assert.equal(connection.user.id, "555");
  assert.equal(connection.user.name, "Mint Admin");
  assert.equal(connection.user.username, "mintadmin");
  assert.equal(connection.userChatId, "555");
  assert.equal(connection.rights.can_reply, true);
  assert.equal(connection.rights.can_read_messages, true);
  assert.equal(connection.rights.can_delete_all_messages, false);
  assert.equal(connection.connectedAt, new Date(1700000000 * 1000).toISOString());
});

test("business_connection disabled event clears can_reply in the normalized snapshot", () => {
  const result = telegramAdapter.normalizeWebhook({
    update_id: 1002,
    business_connection: { ...CONNECTION, is_enabled: false, rights: { can_reply: false } },
  });
  const connection = result.connectionEvents[0];
  assert.equal(connection.isEnabled, false);
  assert.equal(connection.rights.can_reply, false);
});

test("business_message is normalized into a business conversation with customer identity", () => {
  const result = telegramAdapter.normalizeWebhook({
    update_id: 1003,
    business_message: businessMessage(),
  });
  assert.equal(result.messageType, "business_message");
  assert.equal(result.events.length, 1);
  const event = result.events[0];
  assert.equal(event.businessConnectionId, "bc-1");
  assert.equal(event.externalConversationId, "business:bc-1:999");
  assert.equal(event.externalUserId, "999");
  assert.equal(event.senderExternalId, "999");
  assert.equal(event.externalMessageId, "42");
  assert.equal(event.text, "Hello from customer");
  assert.equal(event.edited, false);
  assert.equal(event.contact.displayName, "Cust Omer");
  assert.equal(event.contact.username, "cust");
  assert.deepEqual(parseBusinessExternalConversationId(event.externalConversationId), {
    businessConnectionId: "bc-1",
    chatId: "999",
  });
});

test("business_message from the account owner keeps the customer chat as the contact", () => {
  const result = telegramAdapter.normalizeWebhook({
    update_id: 1004,
    business_message: businessMessage({
      message_id: 43,
      from: { id: 555, is_bot: false, first_name: "Mint", last_name: "Admin", username: "mintadmin" },
      text: "Sent from the Telegram app",
    }),
  });
  const event = result.events[0];
  assert.equal(event.senderExternalId, "555");
  assert.equal(event.externalUserId, "999");
  assert.equal(event.externalConversationId, "business:bc-1:999");
  assert.equal(event.contact.displayName, "Cust Omer");
});

test("edited_business_message marks the event for a content update", () => {
  const result = telegramAdapter.normalizeWebhook({
    update_id: 1005,
    edited_business_message: businessMessage({
      edit_date: 1700000200,
      text: "Edited text",
    }),
  });
  assert.equal(result.messageType, "edited_business_message");
  const event = result.events[0];
  assert.equal(event.edited, true);
  assert.equal(event.text, "Edited text");
  assert.equal(event.editTimestamp, new Date(1700000200 * 1000).toISOString());
  assert.equal(event.externalMessageId, "42");
});

test("deleted_business_messages produces a deletion event for the same conversation", () => {
  const result = telegramAdapter.normalizeWebhook({
    update_id: 1006,
    deleted_business_messages: {
      business_connection_id: "bc-1",
      chat: CUSTOMER_CHAT,
      message_ids: [42, 43],
    },
  });
  assert.equal(result.messageType, "deleted_business_messages");
  assert.equal(result.events.length, 0);
  assert.equal(result.deletions.length, 1);
  assert.equal(result.deletions[0].externalConversationId, "business:bc-1:999");
  assert.deepEqual(result.deletions[0].externalMessageIds, ["42", "43"]);
});

test("ordinary bot messages keep using the plain chat id and ignore bots/non-private chats", () => {
  const ordinary = telegramAdapter.normalizeWebhook({
    update_id: 1007,
    message: {
      message_id: 7,
      date: 1700000300,
      chat: CUSTOMER_CHAT,
      from: CUSTOMER_FROM,
      text: "Bot chat",
    },
  });
  assert.equal(ordinary.events.length, 1);
  assert.equal(ordinary.events[0].businessConnectionId, null);
  assert.equal(ordinary.events[0].externalConversationId, "999");
  assert.equal(ordinary.events[0].edited, false);

  const botBusinessMessage = telegramAdapter.normalizeWebhook({
    update_id: 1008,
    business_message: businessMessage({
      from: { id: 777, is_bot: true, first_name: "OtherBot" },
    }),
  });
  assert.equal(botBusinessMessage.events.length, 0);
  assert.equal(botBusinessMessage.messageType, "ignored_bot");

  const groupMessage = telegramAdapter.normalizeWebhook({
    update_id: 1009,
    business_message: businessMessage({ chat: { ...CUSTOMER_CHAT, type: "group" } }),
  });
  assert.equal(groupMessage.events.length, 0);
  assert.equal(groupMessage.messageType, "ignored_non_private");
});

test("duplicate webhook deliveries map to the same dedupe ids", () => {
  const payload = { update_id: 2001, business_message: businessMessage() };
  const first = telegramAdapter.normalizeWebhook(payload);
  const second = telegramAdapter.normalizeWebhook(payload);
  assert.equal(first.externalEventId, second.externalEventId);
  assert.equal(
    webhookEventIdFor("telegram", first.externalEventId),
    webhookEventIdFor("telegram", second.externalEventId)
  );
  // Same customer message in the same business conversation => same message id.
  assert.equal(
    incomingMessageIdFor("cv_conversation", first.events[0].externalMessageId),
    incomingMessageIdFor("cv_conversation", second.events[0].externalMessageId)
  );
  // Separate bot chat and business chat conversations never collide.
  assert.notEqual(
    businessConnectionIdFor("telegram", "ch_1", "bc-1"),
    businessConnectionIdFor("telegram", "ch_1", "bc-2")
  );
});

test("webhook secret header verification accepts only the stored secret", () => {
  const okReq = { headers: { "x-telegram-bot-api-secret-token": "s3cret" } };
  assert.equal(telegramAdapter.verifyWebhook(okReq, { webhookSecret: "s3cret" }), undefined);

  const badReq = { headers: { "x-telegram-bot-api-secret-token": "wrong" } };
  assert.throws(
    () => telegramAdapter.verifyWebhook(badReq, { webhookSecret: "s3cret" }),
    (error) => error.code === "WEBHOOK_SECRET_INVALID" && error.status === 401
  );
});

test("business reply eligibility checks enabled state, can_reply and the 24-hour window", () => {
  const now = Date.parse("2026-01-01T12:00:00.000Z");
  const eligibleConversation = {
    businessReplyEligibleUntil: new Date(now + 60_000).toISOString(),
  };
  const connection = {
    isEnabled: true,
    rights: { can_reply: true },
  };

  assert.equal(evaluateBusinessReply({ connection, conversation: eligibleConversation, now }), true);

  assert.throws(
    () => evaluateBusinessReply({ connection: null, conversation: eligibleConversation, now }),
    (error) => error.code === "BUSINESS_CONNECTION_NOT_FOUND" && error.status === 409
  );
  assert.throws(
    () =>
      evaluateBusinessReply({
        connection: { ...connection, isEnabled: false },
        conversation: eligibleConversation,
        now,
      }),
    (error) => error.code === "BUSINESS_CONNECTION_DISABLED"
  );
  assert.throws(
    () =>
      evaluateBusinessReply({
        connection: { ...connection, rights: { can_reply: false } },
        conversation: eligibleConversation,
        now,
      }),
    (error) => error.code === "BUSINESS_REPLY_NOT_PERMITTED" && error.status === 403
  );
  assert.throws(
    () =>
      evaluateBusinessReply({
        connection,
        conversation: { businessReplyEligibleUntil: new Date(now - 1000).toISOString() },
        now,
      }),
    (error) => error.code === "BUSINESS_REPLY_WINDOW_EXPIRED" && error.status === 409
  );

  const inbound = "2026-01-01T10:00:00.000Z";
  assert.equal(
    businessReplyEligibleUntil(inbound),
    new Date(Date.parse(inbound) + BUSINESS_REPLY_WINDOW_MS).toISOString()
  );
});

test("sendMessage includes business_connection_id and chat_id for business conversations", async () => {
  const stub = stubFetch(() => jsonResponse({ ok: true, result: { message_id: 77 } }));
  try {
    const result = await telegramAdapter.sendMessage({
      secrets: { botToken: "123:abc" },
      conversation: {
        businessConnectionId: "bc-1",
        externalConversationId: "business:bc-1:999",
        businessReplyEligibleUntil: new Date(Date.now() + 60_000).toISOString(),
      },
      text: "Reply as the business account",
      attachment: null,
      businessConnection: { isEnabled: true, rights: { can_reply: true } },
    });
    assert.equal(result.externalMessageId, "77");
    assert.equal(stub.calls.length, 1);
    assert.match(stub.calls[0].url, /\/bot123:abc\/sendMessage$/);
    assert.deepEqual(JSON.parse(stub.calls[0].init.body), {
      chat_id: "999",
      text: "Reply as the business account",
      business_connection_id: "bc-1",
    });
  } finally {
    stub.restore();
  }
});

test("sendMessage refuses business replies when permission or window is missing (no Telegram call)", async () => {
  const stub = stubFetch(() => jsonResponse({ ok: true, result: { message_id: 1 } }));
  try {
    await assert.rejects(
      () =>
        telegramAdapter.sendMessage({
          secrets: { botToken: "123:abc" },
          conversation: {
            businessConnectionId: "bc-1",
            externalConversationId: "business:bc-1:999",
            businessReplyEligibleUntil: new Date(Date.now() + 60_000).toISOString(),
          },
          text: "No permission",
          attachment: null,
          businessConnection: { isEnabled: true, rights: { can_reply: false } },
        }),
      (error) => error.code === "BUSINESS_REPLY_NOT_PERMITTED"
    );

    await assert.rejects(
      () =>
        telegramAdapter.sendMessage({
          secrets: { botToken: "123:abc" },
          conversation: {
            businessConnectionId: "bc-1",
            externalConversationId: "business:bc-1:999",
            businessReplyEligibleUntil: new Date(Date.now() - 1000).toISOString(),
          },
          text: "Window expired",
          attachment: null,
          businessConnection: { isEnabled: true, rights: { can_reply: true } },
        }),
      (error) => error.code === "BUSINESS_REPLY_WINDOW_EXPIRED"
    );

    await assert.rejects(
      () =>
        telegramAdapter.sendMessage({
          secrets: { botToken: "123:abc" },
          conversation: {
            businessConnectionId: "bc-1",
            externalConversationId: "business:bc-1:999",
          },
          text: "Missing connection record",
          attachment: null,
          businessConnection: null,
        }),
      (error) => error.code === "BUSINESS_CONNECTION_NOT_FOUND"
    );

    assert.equal(stub.calls.length, 0);
  } finally {
    stub.restore();
  }
});

test("sendMessage maps Telegram business errors to clear MessagingError codes", async () => {
  const stub = stubFetch(() =>
    jsonResponse(
      { ok: false, error_code: 403, description: "Forbidden: not enough rights to send text messages to the chat" },
      403
    )
  );
  try {
    await assert.rejects(
      () =>
        telegramAdapter.sendMessage({
          secrets: { botToken: "123:abc" },
          conversation: {
            businessConnectionId: "bc-1",
            externalConversationId: "business:bc-1:999",
            businessReplyEligibleUntil: new Date(Date.now() + 60_000).toISOString(),
          },
          text: "Blocked",
          attachment: null,
          businessConnection: { isEnabled: true, rights: { can_reply: true } },
        }),
      (error) => error.code === "BUSINESS_REPLY_FORBIDDEN" && error.status === 403
    );
  } finally {
    stub.restore();
  }

  const invalidStub = stubFetch(() =>
    jsonResponse(
      { ok: false, error_code: 400, description: "Bad Request: BUSINESS_CONNECTION_INVALID" },
      400
    )
  );
  try {
    await assert.rejects(
      () =>
        telegramAdapter.sendMessage({
          secrets: { botToken: "123:abc" },
          conversation: {
            businessConnectionId: "bc-1",
            externalConversationId: "business:bc-1:999",
            businessReplyEligibleUntil: new Date(Date.now() + 60_000).toISOString(),
          },
          text: "Stale connection",
          attachment: null,
          businessConnection: { isEnabled: true, rights: { can_reply: true } },
        }),
      (error) => error.code === "BUSINESS_CONNECTION_INVALID" && error.status === 409
    );
  } finally {
    invalidStub.restore();
  }
});

test("media sends attach business_connection_id to the multipart form", async () => {
  const stub = stubFetch(() => jsonResponse({ ok: true, result: { message_id: 88 } }));
  try {
    const result = await telegramAdapter.sendMessage({
      secrets: { botToken: "123:abc" },
      conversation: {
        businessConnectionId: "bc-1",
        externalConversationId: "business:bc-1:999",
        businessReplyEligibleUntil: new Date(Date.now() + 60_000).toISOString(),
      },
      text: "Photo caption",
      attachment: {
        fileName: "photo.jpg",
        mimeType: "image/jpeg",
        dataBase64: Buffer.from("fake-image").toString("base64"),
      },
      businessConnection: { isEnabled: true, rights: { can_reply: true } },
    });
    assert.equal(result.externalMessageId, "88");
    assert.match(stub.calls[0].url, /\/sendPhoto$/);
    const form = stub.calls[0].init.body;
    assert.equal(form.get("chat_id"), "999");
    assert.equal(form.get("business_connection_id"), "bc-1");
    assert.equal(form.get("caption"), "Photo caption");
  } finally {
    stub.restore();
  }
});

test("ordinary bot sends never include business_connection_id", async () => {
  const stub = stubFetch(() => jsonResponse({ ok: true, result: { message_id: 99 } }));
  try {
    await telegramAdapter.sendMessage({
      secrets: { botToken: "123:abc" },
      conversation: { externalConversationId: "999" },
      text: "Normal bot reply",
      attachment: null,
    });
    assert.deepEqual(JSON.parse(stub.calls[0].init.body), {
      chat_id: "999",
      text: "Normal bot reply",
    });
  } finally {
    stub.restore();
  }
});

test("fetchBusinessConnection reads getBusinessConnection and normalizes the result", async () => {
  const stub = stubFetch(() => jsonResponse({ ok: true, result: CONNECTION }));
  try {
    const connection = await telegramAdapter.fetchBusinessConnection({
      botToken: "123:abc",
      businessConnectionId: "bc-1",
    });
    assert.equal(connection.businessConnectionId, "bc-1");
    assert.equal(connection.isEnabled, true);
    assert.equal(connection.rights.can_reply, true);
    assert.match(stub.calls[0].url, /\/getBusinessConnection$/);
    assert.deepEqual(JSON.parse(stub.calls[0].init.body), { business_connection_id: "bc-1" });
  } finally {
    stub.restore();
  }
});
