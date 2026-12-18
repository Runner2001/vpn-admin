import crypto from "node:crypto";
import https from "node:https";

const GB = 1024 ** 3;
const DAY_MS = 24 * 60 * 60 * 1000;

function setCors(res, origin) {
  const allowed = process.env.ALLOWED_ORIGIN || "*";
  const value = allowed === "*" || origin === allowed ? allowed : "";
  if (value) res.setHeader("Access-Control-Allow-Origin", value);
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Accept");
  res.setHeader("Cache-Control", "no-store");
}

function base64Url(input) {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

async function getGoogleAccessToken(serviceAccount) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payload = base64Url(
    JSON.stringify({
      iss: serviceAccount.client_email,
      scope: "https://www.googleapis.com/auth/datastore",
      aud: "https://oauth2.googleapis.com/token",
      exp: now + 3600,
      iat: now,
    })
  );
  const unsigned = `${header}.${payload}`;
  const sign = crypto.createSign("RSA-SHA256");
  sign.update(unsigned);
  const signature = base64Url(sign.sign(serviceAccount.private_key));

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${unsigned}.${signature}`,
    }),
  });
  if (!res.ok) throw new Error(`OAuth token error (${res.status})`);
  const data = await res.json();
  return data.access_token;
}

function parseField(field) {
  if (!field) return null;
  if ("stringValue" in field) return field.stringValue;
  if ("integerValue" in field) return Number(field.integerValue);
  if ("doubleValue" in field) return Number(field.doubleValue);
  if ("booleanValue" in field) return Boolean(field.booleanValue);
  if ("nullValue" in field) return null;
  return null;
}

function parseDocument(doc) {
  const id = doc.name.split("/").pop();
  const out = { id: Number(id) || id };
  for (const [k, v] of Object.entries(doc.fields || {})) {
    out[k] = parseField(v);
  }
  return out;
}

async function firestoreGet(projectId, accessToken, collection, id) {
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/${collection}/${id}`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Firestore get ${collection} failed (${res.status})`);
  return parseDocument(await res.json());
}

async function firestoreFindByToken(projectId, accessToken, token) {
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:runQuery`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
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
  if (!res.ok) throw new Error(`Firestore query failed (${res.status})`);
  const rows = await res.json();
  for (const row of rows) {
    if (row.document) return parseDocument(row.document);
  }
  return null;
}

// Outline servers use self-signed TLS certificates, so we allow rejectUnauthorized: false here.
function fetchOutlineJson(apiUrl, path) {
  const fullUrl = `${apiUrl.replace(/\/+$/, "")}${path}`;
  return new Promise((resolve, reject) => {
    const req = https.get(
      fullUrl,
      { rejectUnauthorized: false, headers: { Accept: "application/json" }, timeout: 15000 },
      (res) => {
        let body = "";
        res.on("data", (chunk) => (body += chunk));
        res.on("end", () => {
          if (res.statusCode < 200 || res.statusCode >= 300) {
            return reject(new Error(`OUTLINE_HTTP_${res.statusCode}`));
          }
          try {
            resolve(body ? JSON.parse(body) : {});
          } catch {
            reject(new Error("OUTLINE_INVALID_JSON"));
          }
        });
      }
    );
    req.on("timeout", () => req.destroy(new Error("OUTLINE_TIMEOUT")));
    req.on("error", reject);
  });
}

async function getDevices(apiUrl, outlineKeyId) {
  for (const value of ["30d", "720h", "2592000s", "P30D"]) {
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
    } catch (err) {
      if (String(err.message || "").includes("400")) continue;
    }
  }
  return { peakDevices: null, lastSeen: null };
}

function subscriptionStatus(sub) {
  if (!sub) return "Unknown";
  const st = String(sub.status || "").toLowerCase();
  if (st === "active") {
    const left = Date.parse(sub.expiryDate) - Date.now();
    if (left < 0) return "Expired";
    return left <= 7 * DAY_MS ? "Expiring Soon" : "Active";
  }
  if (st === "canceled") return "Revoked";
  return st.charAt(0).toUpperCase() + st.slice(1);
}

export default async function handler(req, res) {
  setCors(res, req.headers.origin || "");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const token = String(req.query.token || "").trim();
  if (!token) return res.status(400).json({ error: "Missing usage token." });

  let serviceAccount;
  try {
    serviceAccount = JSON.parse(process.env.SERVICE_ACCOUNT_JSON || "");
  } catch {
    return res.status(503).json({ error: "SERVICE_ACCOUNT_JSON is not configured." });
  }

  const projectId = process.env.FIREBASE_PROJECT_ID || serviceAccount.project_id;
  if (!projectId) {
    return res.status(503).json({ error: "FIREBASE_PROJECT_ID is not configured." });
  }

  try {
    const accessToken = await getGoogleAccessToken(serviceAccount);
    const keyDoc = await firestoreFindByToken(projectId, accessToken, token);
    if (!keyDoc || keyDoc.revokedAt) {
      return res.status(404).json({ error: "This usage link is invalid or no longer active." });
    }

    const [subDoc, serverDoc] = await Promise.all([
      keyDoc.subscriptionId != null
        ? firestoreGet(projectId, accessToken, "subscriptions", keyDoc.subscriptionId)
        : Promise.resolve(null),
      keyDoc.serverId != null
        ? firestoreGet(projectId, accessToken, "servers", keyDoc.serverId)
        : Promise.resolve(null),
    ]);

    if (!serverDoc?.apiUrl) {
      return res.status(502).json({ error: "VPN server is unavailable." });
    }

    const [keysRes, transferRes, deviceInfo] = await Promise.all([
      fetchOutlineJson(serverDoc.apiUrl, "/access-keys"),
      fetchOutlineJson(serverDoc.apiUrl, "/metrics/transfer"),
      getDevices(serverDoc.apiUrl, keyDoc.outlineKeyId),
    ]);

    const outlineKey = (keysRes.accessKeys || []).find(
      (k) => String(k.id) === String(keyDoc.outlineKeyId)
    );
    const rawUsed = Number((transferRes.bytesTransferredByUserId || {})[keyDoc.outlineKeyId] || 0);
    const baseline = Number(keyDoc.usageBaselineBytes || 0);
    const usedBytes = Math.max(0, rawUsed - baseline);
    const rawLimit = outlineKey?.dataLimit?.bytes != null ? Number(outlineKey.dataLimit.bytes) : null;
    const limitBytes = rawLimit != null ? Math.max(0, rawLimit - baseline) : null;

    const toGB = (b) => Math.round((b / GB) * 100) / 100;

    return res.status(200).json({
      status: subscriptionStatus(subDoc),
      expiryDate: subDoc?.expiryDate || null,
      usedGB: toGB(usedBytes),
      limitGB: limitBytes != null ? toGB(limitBytes) : null,
      remainingGB: limitBytes != null ? Math.max(0, toGB(limitBytes - usedBytes)) : null,
      peakDevices: deviceInfo.peakDevices,
      lastSeen: deviceInfo.lastSeen,
    });
  } catch (err) {
    console.error("Vercel usage lookup failed:", err instanceof Error ? err.message : err);
    return res.status(502).json({ error: "Could not load usage right now. Please try again later." });
  }
}
