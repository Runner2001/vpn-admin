// Minimal Firestore REST client authenticated with a dedicated service account.
// Service-account REST calls bypass Firestore Security Rules, so every caller
// must enforce authorization independently.

import { createSign } from "node:crypto";
import { MessagingError } from "./errors.js";

const FIRESTORE_SCOPE = "https://www.googleapis.com/auth/datastore";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const REQUEST_TIMEOUT_MS = 15000;

let cachedCredentials = null;
let cachedAccessToken = null; // { token, expiresAt }

function credentials() {
  if (cachedCredentials) return cachedCredentials;

  const raw = String(process.env.MESSAGING_SERVICE_ACCOUNT_JSON || "").trim();
  if (!raw) {
    throw new MessagingError(
      "MESSAGING_SERVICE_ACCOUNT_JSON is not configured. Use a dedicated Firestore service account with write access.",
      { status: 503, code: "FIRESTORE_NOT_CONFIGURED" }
    );
  }

  let serviceAccount;
  try {
    serviceAccount = JSON.parse(raw);
  } catch {
    throw new MessagingError("MESSAGING_SERVICE_ACCOUNT_JSON is not valid JSON.", {
      status: 503,
      code: "FIRESTORE_CONFIG_INVALID",
    });
  }
  if (!serviceAccount.client_email || !serviceAccount.private_key) {
    throw new MessagingError("MESSAGING_SERVICE_ACCOUNT_JSON is missing client_email or private_key.", {
      status: 503,
      code: "FIRESTORE_CONFIG_INVALID",
    });
  }
  const projectId = String(process.env.FIREBASE_PROJECT_ID || serviceAccount.project_id || "").trim();
  if (!projectId) {
    throw new MessagingError(
      "FIREBASE_PROJECT_ID is not configured and the service account has no project_id.",
      { status: 503, code: "FIREBASE_PROJECT_NOT_CONFIGURED" }
    );
  }

  cachedCredentials = { serviceAccount, projectId };
  return cachedCredentials;
}

export function getMessagingProjectId() {
  return credentials().projectId;
}

function base64Url(value) {
  return Buffer.from(value)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

async function getAccessToken() {
  if (cachedAccessToken && cachedAccessToken.expiresAt > Date.now() + 60_000) {
    return cachedAccessToken.token;
  }
  const { serviceAccount } = credentials();
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payload = base64Url(
    JSON.stringify({
      iss: serviceAccount.client_email,
      scope: FIRESTORE_SCOPE,
      aud: TOKEN_URL,
      iat: now,
      exp: now + 3600,
    })
  );
  const unsigned = `${header}.${payload}`;
  const signer = createSign("RSA-SHA256");
  signer.update(unsigned);
  const signature = base64Url(signer.sign(serviceAccount.private_key));
  const assertion = `${unsigned}.${signature}`;

  let response;
  try {
    response = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion,
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch {
    throw new MessagingError("Could not reach Google OAuth to access Firestore.", {
      status: 503,
      code: "FIRESTORE_AUTH_UNREACHABLE",
    });
  }
  if (!response.ok) {
    throw new MessagingError(`Google OAuth rejected the messaging service account (HTTP ${response.status}).`, {
      status: 503,
      code: `FIRESTORE_AUTH_HTTP_${response.status}`,
    });
  }
  const body = await response.json().catch(() => null);
  if (!body?.access_token) {
    throw new MessagingError("Google OAuth returned no access token.", {
      status: 503,
      code: "FIRESTORE_AUTH_INVALID",
    });
  }
  const expiresIn = Number(body.expires_in || 3600);
  cachedAccessToken = { token: body.access_token, expiresAt: Date.now() + expiresIn * 1000 };
  return cachedAccessToken.token;
}

export function toFirestoreValue(value) {
  if (value === null || value === undefined) return { nullValue: null };
  if (typeof value === "string") return { stringValue: value };
  if (typeof value === "boolean") return { booleanValue: value };
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return { nullValue: null };
    return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
  }
  if (value instanceof Date) return { timestampValue: value.toISOString() };
  if (Array.isArray(value)) {
    return { arrayValue: { values: value.map((item) => toFirestoreValue(item)) } };
  }
  if (typeof value === "object") {
    const fields = {};
    for (const [key, item] of Object.entries(value)) {
      if (item !== undefined) fields[key] = toFirestoreValue(item);
    }
    return { mapValue: { fields } };
  }
  return { nullValue: null };
}

export function toFields(data) {
  const fields = {};
  for (const [key, value] of Object.entries(data || {})) {
    if (value !== undefined) fields[key] = toFirestoreValue(value);
  }
  return fields;
}

export function fromFirestoreValue(value) {
  if (!value) return null;
  if ("stringValue" in value) return value.stringValue;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return Number(value.doubleValue);
  if ("booleanValue" in value) return Boolean(value.booleanValue);
  if ("timestampValue" in value) return value.timestampValue;
  if ("nullValue" in value) return null;
  if ("arrayValue" in value) {
    return (value.arrayValue?.values || []).map((item) => fromFirestoreValue(item));
  }
  if ("mapValue" in value) {
    return fromFirestoreFields(value.mapValue?.fields || {});
  }
  return null;
}

function fromFirestoreFields(fields) {
  const out = {};
  for (const [key, value] of Object.entries(fields || {})) {
    out[key] = fromFirestoreValue(value);
  }
  return out;
}

function parseDocument(document) {
  if (!document) return null;
  const parts = String(document.name || "").split("/");
  return { id: parts.at(-1), ...fromFirestoreFields(document.fields || {}) };
}

function baseUrl() {
  return `https://firestore.googleapis.com/v1/projects/${credentials().projectId}/databases/(default)`;
}

function docUrl(collection, id) {
  return `${baseUrl()}/documents/${encodeURIComponent(collection)}/${encodeURIComponent(id)}`;
}

async function request(method, url, { body, allow404 = false, allow409 = false } = {}) {
  const token = await getAccessToken();
  let response;
  try {
    response = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch {
    throw new MessagingError("Could not reach Firestore.", {
      status: 503,
      code: "FIRESTORE_UNREACHABLE",
    });
  }

  if (response.status === 404 && allow404) return null;
  if (response.status === 409 && allow409) return { conflict: true };
  if (!response.ok) {
    throw new MessagingError(`Firestore request failed (HTTP ${response.status}).`, {
      status: 502,
      code: `FIRESTORE_HTTP_${response.status}`,
    });
  }
  if (response.status === 204) return null;
  return response.json().catch(() => null);
}

export async function getDoc(collection, id) {
  const document = await request("GET", docUrl(collection, id), { allow404: true });
  return parseDocument(document);
}

export async function listCollection(collection) {
  const results = [];
  let pageToken = "";
  for (let page = 0; page < 20; page += 1) {
    const params = new URLSearchParams({ pageSize: "300" });
    if (pageToken) params.set("pageToken", pageToken);
    const body = await request(
      "GET",
      `${baseUrl()}/documents/${encodeURIComponent(collection)}?${params.toString()}`
    );
    const documents = Array.isArray(body?.documents) ? body.documents : [];
    for (const document of documents) results.push(parseDocument(document));
    pageToken = body?.nextPageToken || "";
    if (!pageToken) break;
  }
  return results;
}

// Creates a document only if it does not already exist. Returns
// `{ created: true, doc }` or `{ created: false, doc: existing }`.
export async function createDocIfAbsent(collection, id, data) {
  const body = await request("PATCH", `${docUrl(collection, id)}?currentDocument.exists=false`, {
    body: { fields: toFields(data) },
    allow409: true,
  });
  if (body && body.conflict) {
    return { created: false, doc: await getDoc(collection, id) };
  }
  return { created: true, doc: parseDocument(body) };
}

export async function createDoc(collection, id, data) {
  const body = await request("POST", `${baseUrl()}/documents/${encodeURIComponent(collection)}?documentId=${encodeURIComponent(id)}`, {
    body: { fields: toFields(data) },
  });
  return parseDocument(body);
}

export async function setDoc(collection, id, data) {
  const body = await request("PATCH", docUrl(collection, id), {
    body: { fields: toFields(data) },
  });
  return parseDocument(body);
}

export async function updateDoc(collection, id, patch) {
  const entries = Object.entries(patch || {}).filter(([, value]) => value !== undefined);
  if (!entries.length) return getDoc(collection, id);
  const params = new URLSearchParams();
  for (const [key] of entries) params.append("updateMask.fieldPaths", key);
  const fields = {};
  for (const [key, value] of entries) fields[key] = toFirestoreValue(value);
  const body = await request("PATCH", `${docUrl(collection, id)}?${params.toString()}`, {
    body: { fields },
  });
  return parseDocument(body);
}

export async function deleteDoc(collection, id) {
  await request("DELETE", docUrl(collection, id), { allow404: true });
}

function toFieldFilter(field, op, value) {
  return {
    fieldFilter: {
      field: { fieldPath: field },
      op,
      value: toFirestoreValue(value),
    },
  };
}

export async function runQuery(collection, filters = [], { limit } = {}) {
  const structuredQuery = {
    from: [{ collectionId: collection }],
  };
  const activeFilters = filters.filter((f) => f && f.value !== undefined);
  if (activeFilters.length === 1) {
    const f = activeFilters[0];
    structuredQuery.where = toFieldFilter(f.field, f.op || "EQUAL", f.value);
  } else if (activeFilters.length > 1) {
    structuredQuery.where = {
      compositeFilter: {
        op: "AND",
        filters: activeFilters.map((f) => toFieldFilter(f.field, f.op || "EQUAL", f.value)),
      },
    };
  }
  if (limit) structuredQuery.limit = limit;

  const rows = await request("POST", `${baseUrl()}/documents:runQuery`, {
    body: { structuredQuery },
  });
  if (!Array.isArray(rows)) return [];
  return rows.map((row) => parseDocument(row.document)).filter(Boolean);
}
