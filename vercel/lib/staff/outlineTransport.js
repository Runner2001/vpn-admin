import https from "node:https";
import tls from "node:tls";
import { isIP } from "node:net";
import { createHash, timingSafeEqual } from "node:crypto";
import { StaffError } from "./policy.js";

export function certificatePins(raw = process.env.STAFF_OUTLINE_CERT_SHA256) {
  if (!raw) return {};
  let pins;
  try { pins = JSON.parse(raw); } catch { /* rejected below */ }
  if (!pins || typeof pins !== "object" || Array.isArray(pins)) {
    throw new StaffError(503, "Outline certificate pins are not configured correctly.");
  }
  const result = {};
  for (const [id, value] of Object.entries(pins)) {
    const hex = typeof value === "string" ? value.replace(/:/g, "").toLowerCase() : "";
    if (!/^\d+$/.test(id) || !/^[a-f0-9]{64}$/.test(hex)) {
      throw new StaffError(503, "Outline certificate pins are not configured correctly.");
    }
    result[id] = hex;
  }
  return result;
}

export function matchesCertificate(raw, pin) {
  if (!raw || !/^[a-f0-9]{64}$/.test(pin || "")) return false;
  return timingSafeEqual(createHash("sha256").update(raw).digest(), Buffer.from(pin, "hex"));
}

// Outline commonly uses a self-signed certificate without a hostname SAN.
// For a configured pin, authenticate the peer's exact certificate before handing
// the socket to HTTP. The pin must be obtained through a trusted channel.
function pinnedAgent(pin) {
  const agent = new https.Agent({ keepAlive: false });
  agent.createConnection = (options, callback) => {
    const host = options.hostname || options.host;
    const socket = tls.connect({
      host, port: options.port,
      servername: options.servername || (isIP(host) ? undefined : host),
      rejectUnauthorized: false,
    });
    let settled = false;
    const finish = (error, connection) => {
      if (settled) return;
      settled = true;
      callback(error, connection);
    };
    socket.once("error", error => finish(error));
    socket.once("secureConnect", () => {
      if (!matchesCertificate(socket.getPeerCertificate().raw, pin)) {
        socket.destroy();
        finish(new Error("Outline certificate pin mismatch."));
        return;
      }
      finish(null, socket);
    });
  };
  return agent;
}

export async function outlineRequest(base, method, path, body, serverId) {
  const url = new URL(base);
  if (url.protocol !== "https:" || url.pathname === "/" || url.username || url.password || url.search || url.hash) {
    throw new StaffError(503, "Outline server configuration is invalid.");
  }
  const pin = certificatePins()[String(serverId)];
  const agent = pin ? pinnedAgent(pin) : undefined;
  try {
    return await new Promise((resolve, reject) => {
      const req = https.request(base.replace(/\/+$/, "") + path, {
        method, agent, signal: AbortSignal.timeout(15000),
        headers: body ? { "Content-Type": "application/json" } : undefined,
      }, res => {
        const chunks = [];
        let size = 0;
        res.on("data", chunk => {
          size += chunk.length;
          if (size > 1024 * 1024) res.destroy(new Error("Outline response too large."));
          else chunks.push(chunk);
        });
        res.on("error", reject);
        res.on("end", () => {
          if (res.statusCode < 200 || res.statusCode >= 300) return reject(new Error("Outline request failed."));
          try {
            const raw = Buffer.concat(chunks).toString("utf8");
            resolve(raw ? JSON.parse(raw) : null);
          } catch { reject(new Error("Invalid Outline response.")); }
        });
      });
      req.on("error", reject);
      req.end(body ? JSON.stringify(body) : undefined);
    });
  } finally { agent?.destroy(); }
}
