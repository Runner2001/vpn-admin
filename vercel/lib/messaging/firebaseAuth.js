// Verifies Firebase Authentication ID tokens locally with Google's public
// secure-token JWKS, then checks the admin UID allow-list.

import { createPublicKey, verify } from "node:crypto";
import { DEFAULT_ADMIN_UIDS } from "./constants.js";
import { getMessagingProjectId } from "./firestore.js";
import { MessagingError } from "./errors.js";
import { getBearerToken } from "./http.js";

const JWKS_URL = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const CLOCK_SKEW_SECONDS = 60;

let cachedKeys = null; // { keys: Map<kid, KeyObject>, fetchedAt }

function decodeSegment(segment) {
  return JSON.parse(Buffer.from(segment, "base64url").toString("utf8"));
}

async function loadJwks(force = false) {
  if (!force && cachedKeys && Date.now() - cachedKeys.fetchedAt < 60 * 60 * 1000) {
    return cachedKeys.keys;
  }
  let response;
  try {
    response = await fetch(JWKS_URL, { signal: AbortSignal.timeout(10000) });
  } catch {
    throw new MessagingError("Could not reach Google to verify the sign-in token.", {
      status: 503,
      code: "AUTH_JWKS_UNREACHABLE",
    });
  }
  if (!response.ok) {
    throw new MessagingError(`Could not load Google signing keys (HTTP ${response.status}).`, {
      status: 503,
      code: "AUTH_JWKS_HTTP_ERROR",
    });
  }
  const body = await response.json().catch(() => null);
  const keys = new Map();
  for (const jwk of body?.keys || []) {
    if (!jwk?.kid) continue;
    try {
      keys.set(jwk.kid, createPublicKey({ key: jwk, format: "jwk" }));
    } catch {
      // Ignore individual keys that cannot be imported.
    }
  }
  if (!keys.size) {
    throw new MessagingError("Google returned no usable signing keys.", {
      status: 503,
      code: "AUTH_JWKS_EMPTY",
    });
  }
  cachedKeys = { keys, fetchedAt: Date.now() };
  return keys;
}

export async function verifyFirebaseIdToken(idToken) {
  const token = String(idToken || "");
  const segments = token.split(".");
  if (segments.length !== 3) {
    throw new MessagingError("Invalid sign-in token.", { status: 401, code: "AUTH_INVALID_TOKEN" });
  }

  let header;
  let payload;
  try {
    header = decodeSegment(segments[0]);
    payload = decodeSegment(segments[1]);
  } catch {
    throw new MessagingError("Invalid sign-in token.", { status: 401, code: "AUTH_INVALID_TOKEN" });
  }
  if (header.alg !== "RS256" || !header.kid) {
    throw new MessagingError("Unsupported sign-in token.", { status: 401, code: "AUTH_INVALID_TOKEN" });
  }

  let keys = await loadJwks();
  let publicKey = keys.get(header.kid);
  if (!publicKey) {
    keys = await loadJwks(true);
    publicKey = keys.get(header.kid);
  }
  if (!publicKey) {
    throw new MessagingError("Sign-in token signing key was not recognized.", {
      status: 401,
      code: "AUTH_UNKNOWN_KEY",
    });
  }

  const unsigned = `${segments[0]}.${segments[1]}`;
  const signature = Buffer.from(segments[2], "base64url");
  let valid = false;
  try {
    valid = verify("RSA-SHA256", Buffer.from(unsigned), publicKey, signature);
  } catch {
    valid = false;
  }
  if (!valid) {
    throw new MessagingError("Invalid sign-in token signature.", {
      status: 401,
      code: "AUTH_INVALID_SIGNATURE",
    });
  }

  const projectId = getMessagingProjectId();
  const expectedIssuer = `https://securetoken.google.com/${projectId}`;
  const now = Math.floor(Date.now() / 1000);
  if (payload.aud !== projectId || payload.iss !== expectedIssuer) {
    throw new MessagingError("Sign-in token was issued for a different Firebase project.", {
      status: 401,
      code: "AUTH_PROJECT_MISMATCH",
    });
  }
  if (!payload.sub || typeof payload.sub !== "string") {
    throw new MessagingError("Sign-in token has no subject.", { status: 401, code: "AUTH_INVALID_TOKEN" });
  }
  if (typeof payload.exp !== "number" || payload.exp <= now - CLOCK_SKEW_SECONDS) {
    throw new MessagingError("Sign-in session has expired. Please sign in again.", {
      status: 401,
      code: "AUTH_EXPIRED",
    });
  }
  if (typeof payload.iat !== "number" || payload.iat > now + CLOCK_SKEW_SECONDS) {
    throw new MessagingError("Sign-in token is not valid yet.", { status: 401, code: "AUTH_INVALID_TOKEN" });
  }
  return payload;
}

export function getAdminUids() {
  const override = String(process.env.ADMIN_UIDS || "").trim();
  if (!override) return DEFAULT_ADMIN_UIDS;
  return override
    .split(",")
    .map((uid) => uid.trim())
    .filter(Boolean);
}

export async function requireAdmin(req) {
  const token = getBearerToken(req);
  if (!token) {
    throw new MessagingError("Sign in is required for this request.", {
      status: 401,
      code: "AUTH_REQUIRED",
    });
  }
  const payload = await verifyFirebaseIdToken(token);
  const uid = String(payload.sub);
  if (!getAdminUids().includes(uid)) {
    throw new MessagingError("This account is not on the messaging admin allow-list.", {
      status: 403,
      code: "ADMIN_REQUIRED",
    });
  }
  return { uid, email: typeof payload.email === "string" ? payload.email : "" };
}
