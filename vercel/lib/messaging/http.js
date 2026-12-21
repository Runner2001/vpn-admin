import { MessagingError } from "./errors.js";

const DEFAULT_ALLOWED_ORIGINS = ["https://runner2001.github.io"];

function allowedOrigins() {
  const raw = String(process.env.ALLOWED_ORIGIN || "").trim();
  if (!raw) return DEFAULT_ALLOWED_ORIGINS;
  if (raw === "*") return ["*"];
  return raw
    .split(",")
    .map((value) => value.trim().replace(/\/+$/, ""))
    .filter(Boolean);
}

function isAllowedOrigin(origin) {
  if (!origin) return false;
  const allowed = allowedOrigins();
  if (allowed.includes("*")) return true;
  if (allowed.includes(origin)) return true;
  // Local Vite development origins are safe for authenticated local testing.
  return /^http:\/\/localhost(:\d+)?$/.test(origin) || /^http:\/\/127\.0\.0\.1(:\d+)?$/.test(origin);
}

export function setCors(req, res) {
  const origin = String(req.headers.origin || "").replace(/\/+$/, "");
  if (isAllowedOrigin(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, Accept");
  res.setHeader("Cache-Control", "no-store");
}

export function handleOptions(req, res) {
  setCors(req, res);
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return true;
  }
  return false;
}

export function json(res, status, body) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  return res.status(status).json(body);
}

export function methodNotAllowed(res, allowed) {
  res.setHeader("Allow", allowed.join(", "));
  return json(res, 405, { error: "Method not allowed.", code: "METHOD_NOT_ALLOWED" });
}

export function getBearerToken(req) {
  const value = String(req.headers.authorization || "");
  const match = value.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : "";
}

export function readJsonBody(req) {
  if (req.body == null) return {};
  if (typeof req.body === "object" && !Buffer.isBuffer(req.body)) return req.body;
  const text = Buffer.isBuffer(req.body) ? req.body.toString("utf8") : String(req.body);
  if (!text.trim()) return {};
  try {
    const parsed = JSON.parse(text);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    throw new MessagingError("Request body must be valid JSON.", {
      status: 400,
      code: "INVALID_JSON",
    });
  }
}

export function publicBaseUrl(req) {
  const configured = String(process.env.MESSAGING_PUBLIC_URL || process.env.PUBLIC_BASE_URL || "")
    .trim()
    .replace(/\/+$/, "");
  if (configured) return configured;

  const protoHeader = String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim();
  const hostHeader = String(req.headers["x-forwarded-host"] || req.headers.host || "").split(",")[0].trim();
  if (!hostHeader) return "";
  const proto = protoHeader || (hostHeader.startsWith("localhost") ? "http" : "https");
  return `${proto}://${hostHeader}`;
}

// Log only non-sensitive identifiers from unknown errors. Never log request
// bodies, headers, tokens, or full provider URLs (Telegram puts bot tokens in URLs).
export function logSafe(context, error) {
  const name = error && typeof error === "object" && "name" in error ? String(error.name) : "Error";
  const code =
    error && typeof error === "object" && "code" in error && error.code != null
      ? String(error.code)
      : "unknown";
  const status =
    error && typeof error === "object" && "status" in error && error.status != null
      ? String(error.status)
      : "";
  console.error(`${context} failed: ${name}${status ? ` status=${status}` : ""} code=${code}`);
}

export function sendError(res, error) {
  if (error instanceof MessagingError) {
    const body = { error: error.message, code: error.code };
    if (error.details) body.details = error.details;
    return json(res, error.status, body);
  }
  logSafe("Messaging API request", error);
  return json(res, 500, { error: "Unexpected server error.", code: "INTERNAL_ERROR" });
}
