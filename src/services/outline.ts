// Outline Server management API client that runs in the browser.
//
// Outline's management API allows cross-origin requests from any website (CORS "*"), so the
// dashboard can talk to it directly. One difference from the old Node backend: a browser cannot
// pin the server's self-signed certificate fingerprint. Instead, each browser must trust the
// certificate once (open  <apiUrl>/server  in a tab and accept the warning).

export const GB = 1024 ** 3;
const CACHE_MS = 15_000;
const TIMEOUT_MS = 15_000;

export class OutlineError extends Error {
  status?: number;
  unreachable: boolean;
  /** Origin of the server (no management secret), for the "trust certificate" helper. */
  trustUrl?: string;
  constructor(message: string, opts: { status?: number; unreachable?: boolean; trustUrl?: string } = {}) {
    super(message);
    this.name = "OutlineError";
    this.status = opts.status;
    this.unreachable = Boolean(opts.unreachable);
    this.trustUrl = opts.trustUrl;
  }
}

export interface KeyUsage {
  name: string | null;
  usedBytes: number;
  limitBytes: number | null;
}
export type KeyUsageMap = Record<string, KeyUsage>;

export interface ConnectionInfo {
  peakDevices: number | null;
  peakDevicesAt: string | null;
  lastSeen: string | null;
  tunnelSeconds: number | null;
}
export type ConnectionMap = Record<string, ConnectionInfo>;

export interface ServerInfo {
  name?: string;
  serverId?: string;
  version?: string;
  createdAt: string | null;
}

export function hostOf(apiUrl: string): string {
  try {
    const u = new URL(apiUrl);
    return `${u.protocol}//${u.host}`;
  } catch {
    return "";
  }
}

export function isValidApiUrl(url: string): boolean {
  return /^https:\/\/[^/\s]+\/\S+/.test(url.trim());
}

export function cleanApiUrl(url: string): string {
  return url.trim().replace(/\/+$/, "");
}

export const toGB = (bytes: number): number => Math.round((bytes / GB) * 100) / 100;

// { used_gb, limit_gb, remaining_gb }. Values are null when unknown; limit/remaining are null for
// unlimited keys. baselineBytes = the key's usage at its last renewal, so each renewal starts at 0.
export function summarizeUsage(
  map: KeyUsageMap | undefined | null,
  outlineKeyId: string | number | null | undefined,
  baselineBytes: number | null | undefined = 0
) {
  const u = outlineKeyId != null ? map?.[String(outlineKeyId)] : null;
  if (!u) return { used_gb: null, limit_gb: null, remaining_gb: null };
  const base = Number(baselineBytes) || 0;
  const used = Math.max(0, u.usedBytes - base);
  const limit = u.limitBytes == null ? null : Math.max(0, u.limitBytes - base);
  return {
    used_gb: toGB(used) as number | null,
    limit_gb: (limit == null ? null : toGB(limit)) as number | null,
    remaining_gb: (limit == null ? null : Math.max(0, toGB(limit - used))) as number | null,
  };
}

export interface OutlineClient {
  getServerInfo(): Promise<ServerInfo>;
  createKey(name: string): Promise<{ id: string; accessUrl: string }>;
  renameKey(keyId: string, name: string): Promise<void>;
  setDataLimit(keyId: string, bytes: number): Promise<void>;
  removeDataLimit(keyId: string): Promise<void>;
  deleteKey(keyId: string): Promise<void>;
  getUsageBytes(keyId: string, opts?: { fresh?: boolean }): Promise<number>;
  getTotalUsageBytes(): Promise<number>;
  getKeyUsageMap(): Promise<KeyUsageMap>;
  getConnectionMap(days?: number): Promise<ConnectionMap>;
}

const clients = new Map<string, OutlineClient>();

// One client per server (cached by URL so the 15 s response cache is shared between pages).
export function getOutlineClient(apiUrl: string): OutlineClient {
  const url = cleanApiUrl(apiUrl);
  let c = clients.get(url);
  if (!c) {
    c = makeClient(url);
    clients.set(url, c);
  }
  return c;
}

function makeClient(baseUrl: string): OutlineClient {
  const host = hostOf(baseUrl);
  const cache = new Map<string, { at: number; value: Promise<unknown> }>();

  async function request<T = unknown>(method: string, path: string, body?: unknown): Promise<T> {
    let res: Response;
    try {
      res = await fetch(baseUrl + path, {
        method,
        headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (e) {
      const timedOut = e instanceof DOMException && e.name === "TimeoutError";
      throw new OutlineError(
        timedOut
          ? `Outline server ${host} did not answer in time. Check that the server is running and its management port is open.`
          : `Could not reach the Outline server ${host}. If this is the first time you use this browser, ` +
            `open the server once, accept the certificate warning, then try again. ` +
            `Otherwise check that the server is running and its management port is open.`,
        { unreachable: true, trustUrl: `${host}/` }
      );
    }

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new OutlineError(`Outline ${method} ${path.split("?")[0]} failed: ${res.status} ${text}`.trim(), {
        status: res.status,
      });
    }
    if (res.status === 204) return null as T;
    const text = await res.text();
    if (!text) return null as T;
    try {
      return JSON.parse(text) as T;
    } catch {
      return text as T;
    }
  }

  // Short cache so list pages do not hammer the Outline server. Stores the promise, so two
  // callers asking at the same moment share one request.
  function cached<T>(name: string, fn: () => Promise<T>, ttl = CACHE_MS): Promise<T> {
    const hit = cache.get(name);
    if (hit && Date.now() - hit.at < ttl) return hit.value as Promise<T>;
    const value = fn();
    cache.set(name, { at: Date.now(), value });
    value.catch(() => cache.delete(name));
    return value;
  }
  const invalidate = () => cache.clear();

  /* ---------- server ---------- */

  function getServerInfo(): Promise<ServerInfo> {
    return cached("info", async () => {
      const info = await request<{
        name?: string;
        serverId?: string;
        version?: string;
        createdTimestampMs?: number;
      }>("GET", "/server");
      return {
        name: info?.name,
        serverId: info?.serverId,
        version: info?.version,
        createdAt: info?.createdTimestampMs ? new Date(Number(info.createdTimestampMs)).toISOString() : null,
      };
    });
  }

  /* ---------- keys ---------- */

  async function createKey(name: string) {
    const key = await request<{ id: string; accessUrl: string }>("POST", "/access-keys");
    if (name) await request("PUT", `/access-keys/${key.id}/name`, { name });
    invalidate();
    return { id: String(key.id), accessUrl: key.accessUrl };
  }

  async function renameKey(keyId: string, name: string) {
    await request("PUT", `/access-keys/${keyId}/name`, { name });
    invalidate();
  }

  async function setDataLimit(keyId: string, bytes: number) {
    await request("PUT", `/access-keys/${keyId}/data-limit`, { limit: { bytes } });
    invalidate();
  }

  async function removeDataLimit(keyId: string) {
    await request("DELETE", `/access-keys/${keyId}/data-limit`);
    invalidate();
  }

  async function deleteKey(keyId: string) {
    await request("DELETE", `/access-keys/${keyId}`);
    invalidate();
  }

  /* ---------- usage ---------- */

  async function getMetrics(fresh = false): Promise<Record<string, number>> {
    const load = async () => {
      const m = await request<{ bytesTransferredByUserId?: Record<string, number> }>("GET", "/metrics/transfer");
      return m?.bytesTransferredByUserId || {};
    };
    return fresh ? load() : cached("metrics", load);
  }

  async function getUsageBytes(keyId: string, opts: { fresh?: boolean } = {}) {
    const m = await getMetrics(opts.fresh);
    return Number(m[keyId] || 0);
  }

  async function getTotalUsageBytes() {
    const m = await getMetrics();
    return Object.values(m).reduce((sum, v) => sum + Number(v || 0), 0);
  }

  // { [outlineKeyId]: { name, usedBytes, limitBytes|null } }
  function getKeyUsageMap(): Promise<KeyUsageMap> {
    return cached("usageMap", async () => {
      const [keysRes, used] = await Promise.all([
        request<{ accessKeys?: { id: string | number; name?: string; dataLimit?: { bytes?: number } }[] }>(
          "GET",
          "/access-keys"
        ),
        getMetrics(),
      ]);
      const map: KeyUsageMap = {};
      for (const k of keysRes?.accessKeys || []) {
        map[String(k.id)] = {
          name: k.name || null,
          usedBytes: Number(used[k.id] || 0),
          limitBytes: k.dataLimit?.bytes != null ? Number(k.dataLimit.bytes) : null,
        };
      }
      return map;
    });
  }

  // EXPERIMENTAL Outline endpoint (GET /experimental/server/metrics). It can change or disappear
  // between Outline versions, so callers must treat a failure as "device info unavailable".
  // The `since` parameter format is not documented, so we try the plausible formats in turn and
  // remember the first one this server accepts. Only a 400 moves on to the next format.
  const SINCE_FORMATS: { name: string; make: (d: number) => string }[] = [
    { name: "30d-style duration", make: (d) => `${d}d` },
    { name: "hours", make: (d) => `${d * 24}h` },
    { name: "seconds", make: (d) => `${d * 86400}s` },
    { name: "ISO-8601 duration", make: (d) => `P${d}D` },
    { name: "unix seconds", make: (d) => String(Math.floor(Date.now() / 1000) - d * 86400) },
    { name: "unix milliseconds", make: (d) => String(Date.now() - d * 86400000) },
  ];
  let sinceFormat: number | null = null;
  let connectionFailure: { at: number; error: unknown } | null = null;

  async function fetchServerMetrics(days: number) {
    const order = SINCE_FORMATS.map((_, i) => i);
    if (sinceFormat != null) order.unshift(...order.splice(sinceFormat, 1));

    const tried: string[] = [];
    for (const i of order) {
      const value = SINCE_FORMATS[i].make(days);
      try {
        const m = await request<{
          accessKeys?: {
            accessKeyId: string | number;
            connection?: { peakDeviceCount?: { data?: number; timestamp?: number }; lastTrafficSeen?: number };
            tunnelTime?: { seconds?: number };
          }[];
        }>("GET", `/experimental/server/metrics?since=${encodeURIComponent(value)}`);
        sinceFormat = i;
        return m;
      } catch (e) {
        if (!(e instanceof OutlineError) || e.status !== 400) throw e; // 404 (old server), network errors: stop
        tried.push(`${SINCE_FORMATS[i].name} "${value}" -> ${e.message}`);
      }
    }
    throw new OutlineError(`Outline rejected every "since" format for device metrics:\n  ${tried.join("\n  ")}`);
  }

  async function getConnectionMap(days = 30): Promise<ConnectionMap> {
    if (connectionFailure && Date.now() - connectionFailure.at < 30_000) throw connectionFailure.error;
    try {
      return await cached(
        `connections:${days}`,
        async () => {
          const m = await fetchServerMetrics(days);
          const iso = (t: unknown) => {
            const n = Number(t);
            if (!Number.isFinite(n) || n <= 0) return null;
            return new Date(n > 1e12 ? n : n * 1000).toISOString();
          };
          const map: ConnectionMap = {};
          for (const k of m?.accessKeys || []) {
            const dev = k.connection?.peakDeviceCount;
            map[String(k.accessKeyId)] = {
              peakDevices: dev && dev.data != null ? Number(dev.data) : null,
              peakDevicesAt: iso(dev && dev.timestamp),
              lastSeen: iso(k.connection?.lastTrafficSeen),
              tunnelSeconds: k.tunnelTime?.seconds != null ? Number(k.tunnelTime.seconds) : null,
            };
          }
          return map;
        },
        60_000
      );
    } catch (e) {
      connectionFailure = { at: Date.now(), error: e };
      throw e;
    }
  }

  return {
    getServerInfo,
    createKey,
    renameKey,
    setDataLimit,
    removeDataLimit,
    deleteKey,
    getUsageBytes,
    getTotalUsageBytes,
    getKeyUsageMap,
    getConnectionMap,
  };
}
