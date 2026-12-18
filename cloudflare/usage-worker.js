const GB = 1024 ** 3;

class UsageError extends Error {
  constructor(code) {
    super();
    this.name = code;
  }
}

function jsonResponse(body, status = 200, origin = "") {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
      "access-control-allow-origin": origin,
      "access-control-allow-methods": "GET, OPTIONS",
      "access-control-allow-headers": "accept",
    },
  });
}

function base64Url(value) {
  let binary = "";
  for (const byte of value) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function textToBase64Url(text) {
  return base64Url(new TextEncoder().encode(text));
}

async function getAccessToken(serviceAccount) {
  const now = Math.floor(Date.now() / 1000);
  const header = textToBase64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payload = textToBase64Url(
    JSON.stringify({
      iss: serviceAccount.client_email,
      scope: "https://www.googleapis.com/auth/datastore",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    })
  );

  const pem = serviceAccount.private_key
    .replace("-----BEGIN PRIVATE KEY-----", "")
    .replace("-----END PRIVATE KEY-----", "")
    .replace(/\s/g, "");
  const der = Uint8Array.from(atob(pem), (char) => char.charCodeAt(0));
  const key = await crypto.subtle.importKey(
    "pkcs8",
    der,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    key,
    new TextEncoder().encode(`${header}.${payload}`)
  );
  const assertion = `${header}.${payload}.${base64Url(new Uint8Array(signature))}`;

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });
  const body = await response.json();
  if (!response.ok) {
    const errorCode =
      typeof body.error === "string" && /^[a-z_]+$/.test(body.error)
        ? body.error.toUpperCase()
        : "UNKNOWN";
    throw new UsageError(`GOOGLE_TOKEN_${errorCode}_HTTP_${response.status}`);
  }
  return body.access_token;
}

function parseField(value) {
  if (!value) return null;
  if ("stringValue" in value) return value.stringValue;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return Number(value.doubleValue);
  if ("booleanValue" in value) return value.booleanValue;
  if ("timestampValue" in value) return value.timestampValue;
  if ("nullValue" in value) return null;
  return null;
}

function parseDocument(document) {
  const fields = document.fields || {};
  const result = {};
  for (const [key, value] of Object.entries(fields)) result[key] = parseField(value);
  const parts = String(document.name || "").split("/");
  result.documentId = parts.at(-1);
  return result;
}

async function firestoreGet(baseUrl, accessToken, collection, documentId) {
  const response = await fetch(`${baseUrl}/documents/${collection}/${encodeURIComponent(documentId)}`, {
    headers: { authorization: `Bearer ${accessToken}` },
  });
  if (!response.ok) return null;
  return parseDocument(await response.json());
}

async function findAccessKey(baseUrl, accessToken, token) {
  const response = await fetch(`${baseUrl}/documents:runQuery`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${accessToken}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: "accessKeys" }],
        where: {
          fieldFilter: {
            field: { fieldPath: "publicToken" },
            op: "EQUAL",
            value: { stringValue: token },
          },
        },
        limit: 1,
      },
    }),
  });
  if (!response.ok) throw new UsageError(`FIRESTORE_QUERY_HTTP_${response.status}`);
  const rows = await response.json();
  for (const row of rows) {
    if (row.document) return parseDocument(row.document);
  }
  return null;
}

async function fetchOutlineJson(apiUrl, path) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(`${apiUrl.replace(/\/+$/, "")}${path}`, {
      signal: controller.signal,
      headers: { accept: "application/json" },
    });
    if (!response.ok) throw new UsageError(`OUTLINE_HTTP_${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

async function getDevices(apiUrl, outlineKeyId) {
  const formats = [
    "30d",
    "720h",
    "2592000s",
    "P30D",
  ];
  for (const value of formats) {
    try {
      const metrics = await fetchOutlineJson(
        apiUrl,
        `/experimental/server/metrics?since=${encodeURIComponent(value)}`
      );
      const key = (metrics.accessKeys || []).find(
        (item) => String(item.accessKeyId) === String(outlineKeyId)
      );
      const devices = key?.connection?.peakDeviceCount?.data;
      return {
        peakDevices: devices != null ? Number(devices) : null,
        lastSeen: key?.connection?.lastTrafficSeen
          ? new Date(
              Number(key.connection.lastTrafficSeen) > 1e12
                ? Number(key.connection.lastTrafficSeen)
                : Number(key.connection.lastTrafficSeen) * 1000
            ).toISOString()
          : null,
      };
    } catch (error) {
      if (String(error.message || "").includes("(400")) continue;
    }
  }
  return { peakDevices: null, lastSeen: null };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("origin") || "";
    const allowedOrigin = env.ALLOWED_ORIGIN || "*";
    const corsOrigin = allowedOrigin === "*" || origin === allowedOrigin ? allowedOrigin : "";

    if (request.method === "OPTIONS") {
      return jsonResponse({}, 204, corsOrigin);
    }
    if (request.method !== "GET") return jsonResponse({ error: "Method not allowed." }, 405, corsOrigin);

    const url = new URL(request.url);
    const match = url.pathname.match(/^\/usage\/([a-f0-9]{48})\/?$/);
    if (!match) return jsonResponse({ error: "Invalid usage link." }, 404, corsOrigin);

    try {
      let serviceAccount;
      try {
        serviceAccount = JSON.parse(env.SERVICE_ACCOUNT_JSON);
      } catch {
        return jsonResponse(
          { error: "Usage service is not configured correctly." },
          503,
          corsOrigin
        );
      }
      const accessToken = await getAccessToken(serviceAccount);
      const baseUrl = `https://firestore.googleapis.com/v1/projects/${env.FIREBASE_PROJECT_ID}/databases/(default)`;
      const key = await findAccessKey(baseUrl, accessToken, match[1]);
      if (!key) return jsonResponse({ error: "Usage link not found." }, 404, corsOrigin);
      if (key.revokedAt) return jsonResponse({ error: "This key has been revoked." }, 410, corsOrigin);

      const server = await firestoreGet(baseUrl, accessToken, "servers", key.serverId);
      const subscription = await firestoreGet(
        baseUrl,
        accessToken,
        "subscriptions",
        key.subscriptionId
      );
      if (!server?.apiUrl || server.active === false) {
        return jsonResponse({ error: "The VPN server is unavailable." }, 503, corsOrigin);
      }

      const [metrics, keyList] = await Promise.all([
        fetchOutlineJson(server.apiUrl, "/metrics/transfer"),
        fetchOutlineJson(server.apiUrl, "/access-keys"),
      ]);
      const cumulativeUsed = Number(
        metrics.bytesTransferredByUserId?.[String(key.outlineKeyId)] || 0
      );
      const baseline = Number(key.usageBaselineBytes || 0);
      const usedBytes = Math.max(0, cumulativeUsed - baseline);
      const keyDetails = (keyList.accessKeys || []).find(
        (item) => String(item.id) === String(key.outlineKeyId)
      );
      const dataLimitBytes = keyDetails?.dataLimit?.bytes != null
        ? Math.max(0, Number(keyDetails.dataLimit.bytes) - baseline)
        : null;

      const deviceInfo = await getDevices(server.apiUrl, key.outlineKeyId);
      const expiryDate =
        typeof subscription?.expiryDate === "string" ? subscription.expiryDate : null;
      const expired = expiryDate ? new Date(expiryDate).getTime() <= Date.now() : false;

      return jsonResponse(
        {
          status: key.revokedAt ? "Revoked" : expired ? "Expired" : "Active",
          expiryDate,
          usedGB: Math.round((usedBytes / GB) * 100) / 100,
          limitGB:
            dataLimitBytes == null ? null : Math.round((dataLimitBytes / GB) * 100) / 100,
          remainingGB:
            dataLimitBytes == null
              ? null
              : Math.max(0, Math.round(((dataLimitBytes - usedBytes) / GB) * 100) / 100),
          peakDevices: deviceInfo.peakDevices,
          lastSeen: deviceInfo.lastSeen,
        },
        200,
        corsOrigin
      );
    } catch (error) {
      console.error("Customer usage request failed", error instanceof Error ? error.name : "UnknownError");
      return jsonResponse(
        { error: "Could not load usage right now. Please try again later." },
        502,
        corsOrigin
      );
    }
  },
};
