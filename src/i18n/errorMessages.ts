import type { TranslationKey, TranslationParams } from "./translations";
import { translateStatus } from "./labels";

type TranslateFn = (key: TranslationKey, params?: TranslationParams) => string;

/**
 * Mapping of known application-owned error messages thrown by the local API
 * service, messaging client, messaging backend, and usage endpoint (which
 * store message strings for compatibility) to translation keys. Unknown or
 * external/provider messages are preserved as-is so diagnostics are not lost
 * or fabricated.
 */
const ERROR_MESSAGE_KEYS: Record<string, TranslationKey> = {
  // Auth / session
  "Please sign in again.": "auth.error.sessionExpired",
  "Could not reach Firebase. Check your internet connection.": "auth.error.firebaseUnreachable",
  "Today's free Firebase quota is used up. It resets daily.": "auth.error.quotaExceeded",
  "Invalid email or password": "auth.error.invalidCredentials",
  "Too many attempts. Wait a few minutes and try again.": "auth.error.tooManyRequests",
  "Network error. Check your internet connection.": "auth.error.network",
  "Email/password sign-in is not enabled. Turn it on in Firebase console > Authentication > Sign-in method.":
    "auth.error.notEnabled",
  "The Firebase config in src/firebaseConfig.ts is not valid.": "auth.error.invalidConfig",
  "Login failed": "auth.loginFailed",
  "Access denied. This account is not on the admin list in firestore.rules (or the rules are not published yet).":
    "errors.adminAccessDenied",
  "Unexpected error": "errors.unexpected",
  "Unexpected server error.": "errors.unexpectedServer",

  // Application service validation and entity errors
  "Please select a plan": "errors.api.planRequired",
  "Payment amount must be greater than 0": "errors.api.paymentAmountPositive",
  "Payment method is required": "errors.api.paymentMethodRequired",
  "Valid name, price, whole-number duration (days) and whole-number data limit (GB) are required":
    "errors.api.planValidation",
  "Full name and phone number are required": "errors.api.customerNamePhoneRequired",
  "Please select a server": "errors.api.serverRequired",
  "Plan not found": "errors.api.planNotFound",
  "Server not found or disabled": "errors.api.serverUnavailable",
  "A customer with this phone number already exists. Use Renew on that customer instead.":
    "errors.api.phoneExistsUseRenew",
  "Invalid customer id": "errors.api.invalidCustomerId",
  "Customer has no subscription yet": "errors.api.customerNoSubscription",
  "This customer already has a pending payment. Confirm it first.":
    "errors.api.customerPendingPayment",
  "Customer not found": "errors.api.customerNotFound",
  "Another customer already uses this phone number.": "errors.api.phoneExists",
  "Revoke or delete this customer's active access key first before deleting.":
    "errors.api.customerActiveKeyDelete",
  "Invalid subscription id": "errors.api.invalidSubscriptionId",
  "Subscription not found": "errors.api.subscriptionNotFound",
  "Please select a valid plan": "errors.api.validPlanRequired",
  "Valid start date and expiry date are required": "errors.api.subscriptionDatesRequired",
  "Invalid subscription status": "errors.api.invalidSubscriptionStatus",
  "Revoke or delete the active access key for this subscription first.":
    "errors.api.subscriptionActiveKeyDelete",
  "Invalid plan id": "errors.api.invalidPlanId",
  "Cannot delete this plan because existing subscriptions or payments reference it.":
    "errors.api.planInUse",
  "Invalid payment id": "errors.api.invalidPaymentId",
  "Payment not found": "errors.api.paymentNotFound",
  "Amount must be greater than 0": "errors.api.amountPositive",
  "Invalid payment status": "errors.api.invalidPaymentStatus",
  "Payment is not linked to a subscription": "errors.api.paymentNotLinked",
  "Subscription no longer exists": "errors.api.subscriptionGone",
  "Customer no longer exists": "errors.api.customerGone",
  "Plan no longer exists": "errors.api.planGone",
  "No Outline server is available. Add one in Settings.": "errors.api.noOutlineServer",
  "Invalid key id": "errors.api.invalidKeyId",
  "Key not found": "errors.api.keyNotFound",
  "Cannot create a usage link for a revoked key": "errors.api.usageLinkRevoked",
  "Cannot edit a revoked key": "errors.api.editRevokedKey",
  "Key name cannot be empty": "errors.api.keyNameRequired",
  "Data limit must be 0 (unlimited) or a positive number of GB": "errors.api.dataLimitInvalid",
  "This key's server no longer exists": "errors.api.keyServerGone",
  "Key is already revoked": "errors.api.keyAlreadyRevoked",
  "Server name is required": "errors.api.serverNameRequired",
  "Management API URL must look like https://IP:PORT/SECRET": "errors.api.apiUrlInvalid",
  "Purchased data must be a number of GB (0 or more)": "errors.api.purchasedDataInvalid",
  "Reset day must be a whole number from 1 to 31": "errors.api.resetDayInvalid",
  "Server not found": "errors.api.serverNotFound",
  "Server name cannot be empty": "errors.api.serverNameEmpty",
  "Nothing to update": "errors.api.nothingToUpdate",
  "Someone else is confirming this payment right now": "errors.api.paymentProcessing",

  // Messaging client
  "Messaging API is not configured. Set VITE_MESSAGING_API_URL to your Vercel deployment URL.":
    "errors.messaging.apiNotConfigured",
  "The messaging API did not respond in time.": "errors.messaging.timeout",
  "Could not reach the messaging API. Check your connection and VITE_MESSAGING_API_URL.":
    "errors.messaging.unreachable",

  // Messaging backend / platform errors
  "Attachment data is empty.": "errors.messaging.attachmentDataEmpty",
  "Attachment encoding is invalid.": "errors.messaging.attachmentEncoding",
  "Attachment is empty.": "errors.messaging.attachmentEmpty",
  "Attachment is too large. Maximum size is 3 MB.": "errors.messaging.attachmentTooLarge",
  "Business connection refresh is only available for Telegram.":
    "errors.messaging.businessRefreshTelegramOnly",
  "Channel credentials are missing. Reconnect the channel.":
    "errors.messaging.channelCredentialsMissing",
  "Connect the Telegram bot before refreshing business connections.":
    "errors.messaging.connectTelegramFirst",
  "Conversation id is required.": "errors.messaging.conversationIdRequired",
  "Conversation not found.": "errors.messaging.conversationNotFound",
  "Could not reach Firestore.": "errors.messaging.firestoreUnreachable",
  "Could not reach Google OAuth to access Firestore.":
    "errors.messaging.googleOAuthUnreachable",
  "Could not reach Google to verify the sign-in token.":
    "errors.messaging.googleVerifyUnreachable",
  "Enter a topic or an existing FAQ to refine.": "errors.messaging.faqTopicRequired",
  "Enter a valid Telegram bot token from BotFather.": "errors.messaging.telegramTokenRequired",
  "FIREBASE_PROJECT_ID is not configured and the service account has no project_id.":
    "errors.messaging.firebaseProjectMissing",
  "Facebook Messenger integration requires the official Meta OAuth/Page connection flow, which is not enabled yet.":
    "errors.messaging.messengerOAuthNotEnabled",
  "Facebook Messenger messaging is not enabled yet. Complete Meta OAuth/Page authorization first.":
    "errors.messaging.messengerMessagingNotEnabled",
  "Facebook Messenger webhook verification is not configured.":
    "errors.messaging.messengerWebhookNotConfigured",
  "Google OAuth returned no access token.": "errors.messaging.googleOAuthNoToken",
  "Google returned no usable signing keys.": "errors.messaging.googleNoSigningKeys",
  "Invalid Telegram business connection payload.":
    "errors.messaging.invalidTelegramBusinessPayload",
  "Invalid Telegram update payload.": "errors.messaging.invalidTelegramUpdate",
  "Invalid sign-in token signature.": "errors.messaging.invalidTokenSignature",
  "Invalid sign-in token.": "errors.messaging.invalidToken",
  "MESSAGING_SERVICE_ACCOUNT_JSON is missing client_email or private_key.":
    "errors.messaging.serviceAccountMissingFields",
  "MESSAGING_SERVICE_ACCOUNT_JSON is not configured. Use a dedicated Firestore service account with write access.":
    "errors.messaging.serviceAccountNotConfigured",
  "MESSAGING_SERVICE_ACCOUNT_JSON is not valid JSON.":
    "errors.messaging.serviceAccountInvalidJson",
  "Message text is required.": "errors.messaging.messageTextRequired",
  "Method not allowed.": "errors.messaging.methodNotAllowed",
  "No channel is saved for this provider.": "errors.messaging.noChannelSaved",
  "No connected channel matches this webhook.": "errors.messaging.noConnectedChannel",
  "Request body must be valid JSON.": "errors.messaging.invalidJsonBody",
  "Sign in is required for this request.": "errors.messaging.signInRequired",
  "Sign-in session has expired. Please sign in again.": "errors.messaging.sessionExpired",
  "Sign-in token has no subject.": "errors.messaging.tokenNoSubject",
  "Sign-in token is not valid yet.": "errors.messaging.tokenNotYetValid",
  "Sign-in token signing key was not recognized.": "errors.messaging.tokenKeyUnknown",
  "Sign-in token was issued for a different Firebase project.":
    "errors.messaging.tokenWrongProject",
  "Stored channel secret could not be decrypted.": "errors.messaging.secretDecryptFailed",
  "Stored channel secret is unreadable.": "errors.messaging.secretUnreadable",
  "TOKEN_ENCRYPTION_KEY is not configured. Add it in Vercel Environment Variables.":
    "errors.messaging.tokenEncryptionNotConfigured",
  "TOKEN_ENCRYPTION_KEY must be a base64-encoded or hex-encoded 32-byte key.":
    "errors.messaging.tokenEncryptionInvalid",
  "Telegram could not find this business chat. It may have been deleted.":
    "errors.messaging.telegramBusinessChatMissing",
  'Telegram did not grant the "Reply to messages" business permission, so the portal cannot reply as your account.':
    "errors.messaging.telegramReplyPermissionMissing",
  "Telegram did not return a valid bot account.": "errors.messaging.telegramInvalidBotAccount",
  "Telegram no longer recognizes this business connection. Reconnect the bot in your Telegram Business settings.":
    "errors.messaging.telegramBusinessConnectionUnknown",
  "Telegram refused to send this business reply. Check the business connection status and permissions in Channels.":
    "errors.messaging.telegramReplyRefused",
  "Telegram rejected the bot token. Check the token from BotFather.":
    "errors.messaging.telegramBotTokenRejected",
  'Telegram rejected the business reply: the bot lacks the "Reply to messages" permission or the 24-hour reply window has expired.':
    "errors.messaging.telegramReplyRejected",
  "Telegram rejected the business_connection_id: the connection is invalid, disabled, or no longer belongs to this bot. Reconnect the bot in Telegram Business settings, then refresh Channels.":
    "errors.messaging.telegramBusinessConnectionRejected",
  "Telegram webhook secret did not match.": "errors.messaging.telegramWebhookSecret",
  "Telegram's 24-hour business reply window has expired for this chat. Wait for the customer to send a new message, then reply.":
    "errors.messaging.telegramReplyWindowExpired",
  "The Telegram Business connection is disabled. Reconnect the bot in your Telegram Business settings.":
    "errors.messaging.telegramBusinessDisabled",
  "The channel for this conversation is not connected. Reconnect it in Channels.":
    "errors.messaging.channelNotConnected",
  "This account is not on the messaging admin allow-list.":
    "errors.messaging.notMessagingAdmin",
  "This business conversation is missing its Telegram chat id. Refresh the conversation list and try again.":
    "errors.messaging.businessChatIdMissing",
  "This conversation belongs to a Telegram Business account, but its connection record is missing. Refresh the business connection in Channels.":
    "errors.messaging.businessConnectionMissing",
  "TikTok Business Messaging authorization is not enabled yet and requires platform approval.":
    "errors.messaging.tiktokAuthNotEnabled",
  "TikTok Business Messaging is not enabled yet and requires platform approval.":
    "errors.messaging.tiktokNotEnabled",
  "Unable to determine the public Vercel URL for the Telegram webhook. Set MESSAGING_PUBLIC_URL.":
    "errors.messaging.publicWebhookUrlMissing",
  "Unsupported sign-in token.": "errors.messaging.unsupportedToken",
  "Webhook processing failed.": "errors.messaging.webhookProcessingFailed",
  "Webhook verification failed.": "errors.messaging.webhookVerificationFailed",
  "Write a message or attach a file first.": "errors.messaging.emptyMessage",
  "AI is not configured. Add AI_API_KEY (and optionally AI_MODEL, AI_BASE_URL) in Vercel Environment Variables.":
    "errors.messaging.aiNotConfigured",
  "The AI provider request failed.": "errors.messaging.aiRequestFailed",
  "The AI provider did not respond in time.": "errors.messaging.aiTimeout",
  "Could not reach the AI provider.": "errors.messaging.aiUnreachable",
  "The AI provider returned an empty response.": "errors.messaging.aiEmptyResponse",
  "AI returned an invalid FAQ draft. Try again.": "errors.messaging.aiInvalidFaqDraft",
  "AI returned an incomplete FAQ draft (missing English question or answer). Try again.":
    "errors.messaging.aiIncompleteFaqEn",
  "AI returned an incomplete FAQ draft (missing Myanmar question or answer). Try again.":
    "errors.messaging.aiIncompleteFaqMy",
  "Resource already exists.": "errors.messaging.resourceExists",
  "Telegram did not respond in time.": "errors.messaging.telegramTimeout",
  "Could not reach Telegram.": "errors.messaging.telegramUnreachable",

  // Public usage endpoint
  "Method not allowed": "errors.usage.methodNotAllowed",
  "Missing usage token.": "errors.usage.missingToken",
  "SERVICE_ACCOUNT_JSON is not configured.": "errors.usage.serviceAccountNotConfigured",
  "FIREBASE_PROJECT_ID is not configured.": "errors.usage.firebaseProjectNotConfigured",
  "This usage link is invalid or no longer active.": "errors.usage.invalidLink",
  "VPN server is unavailable.": "errors.usage.serverUnavailable",
  "Could not load usage right now. Please try again later.": "errors.usage.loadFailed",
};

const ERROR_MESSAGE_PATTERNS: Array<{ prefix: string; key: TranslationKey }> = [
  { prefix: "Firestore needs a setup step:", key: "errors.firestoreSetupPrefix" },
  {
    prefix: "Could not connect to that Outline server:",
    key: "errors.dynamic.outlineServerConnect",
  },
  {
    prefix: "Could not connect with those details:",
    key: "errors.dynamic.outlineDetailsConnect",
  },
];

function translatePattern(message: string, t: TranslateFn): string | null {
  for (const pattern of ERROR_MESSAGE_PATTERNS) {
    if (message.startsWith(pattern.prefix)) {
      const detail = message.slice(pattern.prefix.length).trim();
      return `${t(pattern.key)} ${detail}`.trim();
    }
  }

  if (message.startsWith("Payment is already ")) {
    const status = message.slice("Payment is already ".length).trim();
    return t("errors.dynamic.paymentAlready", { status: translateStatus(status, t) });
  }

  const providerNotConfigured = message.match(
    /^(.+) integration is not configured or approved in this deployment\.(?: Missing configuration: (.+)\.)?$/,
  );
  if (providerNotConfigured) {
    const base = t("errors.dynamic.providerNotConfigured", { provider: providerNotConfigured[1] });
    if (!providerNotConfigured[2]) return base;
    return `${base} ${t("errors.dynamic.missingConfiguration", {
      missing: providerNotConfigured[2],
    })}`;
  }

  const providerLiveAuth = message.match(/^(.+) live authorization is not enabled in this build yet\.$/);
  if (providerLiveAuth) {
    return t("errors.dynamic.providerLiveAuthNotEnabled", { provider: providerLiveAuth[1] });
  }

  const unsupportedProvider = message.match(/^Unsupported messaging provider "(.+)"\.$/);
  if (unsupportedProvider) {
    return t("errors.dynamic.unsupportedProvider", { provider: unsupportedProvider[1] });
  }

  const messageTooLong = message.match(
    /^Message is too long\. Maximum length is (\d+) characters\.$/,
  );
  if (messageTooLong) {
    return t("errors.dynamic.messageTooLong", { max: messageTooLong[1] });
  }

  const requestFailed = message.match(/^Request failed \(HTTP (\d+)\)\.$/);
  if (requestFailed) {
    return t("errors.dynamic.requestFailed", { status: requestFailed[1] });
  }

  const telegramFailed = message.match(/^Telegram (.+) failed: (.+)$/s);
  if (telegramFailed) {
    return t("errors.dynamic.telegramMethodFailed", {
      method: telegramFailed[1],
      detail: telegramFailed[2],
    });
  }

  const aiRejected = message.match(/^The AI provider rejected the request \(HTTP (\d+)\)\.$/);
  if (aiRejected) return t("errors.dynamic.aiRejected", { status: aiRejected[1] });

  const googleKeys = message.match(/^Could not load Google signing keys \(HTTP (\d+)\)\.$/);
  if (googleKeys) return t("errors.dynamic.googleKeysFailed", { status: googleKeys[1] });

  const googleOAuth = message.match(
    /^Google OAuth rejected the messaging service account \(HTTP (\d+)\)\.$/,
  );
  if (googleOAuth) return t("errors.dynamic.googleOAuthRejected", { status: googleOAuth[1] });

  const firestoreFailed = message.match(/^Firestore request failed \(HTTP (\d+)\)\.$/);
  if (firestoreFailed) return t("errors.dynamic.firestoreFailed", { status: firestoreFailed[1] });

  return null;
}

export function translateErrorMessage(message: string, t: TranslateFn): string {
  const direct = ERROR_MESSAGE_KEYS[message];
  if (direct) return t(direct);

  const patterned = translatePattern(message, t);
  if (patterned) return patterned;

  return message;
}

export function translateError(
  error: unknown,
  fallbackKey: TranslationKey,
  t: TranslateFn,
): string {
  if (error && typeof error === "object") {
    const record = error as { code?: unknown; message?: unknown };
    if (typeof record.code === "string") {
      const codeKey = FIREBASE_ERROR_KEYS[record.code];
      if (codeKey) return t(codeKey);
    }
    if (typeof record.message === "string" && record.message.trim()) {
      return translateErrorMessage(record.message, t);
    }
  }
  if (typeof error === "string" && error.trim()) {
    return translateErrorMessage(error, t);
  }
  return t(fallbackKey);
}

const FIREBASE_ERROR_KEYS: Record<string, TranslationKey> = {
  "auth/invalid-credential": "auth.error.invalidCredentials",
  "auth/wrong-password": "auth.error.invalidCredentials",
  "auth/user-not-found": "auth.error.invalidCredentials",
  "auth/invalid-email": "auth.error.invalidCredentials",
  "auth/too-many-requests": "auth.error.tooManyRequests",
  "auth/network-request-failed": "auth.error.network",
  "auth/operation-not-allowed": "auth.error.notEnabled",
  "auth/invalid-api-key": "auth.error.invalidConfig",
  "permission-denied": "errors.adminAccessDenied",
  unauthenticated: "auth.error.sessionExpired",
  unavailable: "auth.error.firebaseUnreachable",
  "resource-exhausted": "auth.error.quotaExceeded",
};
