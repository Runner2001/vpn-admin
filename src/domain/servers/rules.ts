import {
  ServerDomainError,
  type CreateServerInput,
  type ServerMonitoringRow,
  type ServerMonitoringSummary,
  type ServerPatch,
  type UpdateServerInput,
  type ValidatedCreateServerData,
} from "./entities.ts";

export function cleanServerApiUrl(url: string): string {
  return url.trim().replace(/\/+$/, "");
}

export function isValidServerApiUrl(url: string): boolean {
  return /^https:\/\/[^/\s]+\/\S+/.test(url.trim());
}

export function serverHostOf(apiUrl: string): string {
  try {
    const u = new URL(apiUrl);
    return `${u.protocol}//${u.host}`;
  } catch {
    return "";
  }
}

/**
 * Parses an optional numeric field: `null` = blank, `NaN` = invalid, else number.
 */
export function parseOptionalServerNumber(
  value: unknown,
  opts: { min: number; max?: number; integer?: boolean }
): number | null {
  if (value === undefined || value === null || value === "") return null;
  const n = Number(value);
  if (
    !Number.isFinite(n) ||
    n < opts.min ||
    (opts.max != null && n > opts.max) ||
    (opts.integer && !Number.isInteger(n))
  ) {
    return Number.NaN;
  }
  return n;
}

export function validateCreateServerInput(data: CreateServerInput): ValidatedCreateServerData {
  const name = String(data?.name || "").trim();
  const apiUrl = cleanServerApiUrl(String(data?.apiUrl || ""));
  if (!name) throw new ServerDomainError(400, "Server name is required");
  if (!isValidServerApiUrl(apiUrl)) {
    throw new ServerDomainError(400, "Management API URL must look like https://IP:PORT/SECRET");
  }
  const purchasedGB = parseOptionalServerNumber(data.purchasedGB, { min: 0 });
  const resetDay = parseOptionalServerNumber(data.resetDay, { min: 1, max: 31, integer: true });
  if (Number.isNaN(purchasedGB)) {
    throw new ServerDomainError(400, "Purchased data must be a number of GB (0 or more)");
  }
  if (Number.isNaN(resetDay)) {
    throw new ServerDomainError(400, "Reset day must be a whole number from 1 to 31");
  }
  return { name, apiUrl, purchasedGB, resetDay };
}

/**
 * Validates non-URL fields and returns the patch + normalized candidate URL (if provided).
 */
export function validateUpdateServerInput(data: UpdateServerInput): {
  patch: ServerPatch;
  candidateApiUrl: string | null;
} {
  const patch: ServerPatch = {};
  if (data.name !== undefined) {
    const n = String(data.name).trim();
    if (!n) throw new ServerDomainError(400, "Server name cannot be empty");
    patch.name = n;
  }
  if (data.purchasedGB !== undefined) {
    const gb = parseOptionalServerNumber(data.purchasedGB, { min: 0 });
    if (Number.isNaN(gb)) {
      throw new ServerDomainError(400, "Purchased data must be a number of GB (0 or more)");
    }
    patch.purchasedGB = gb;
  }
  if (data.resetDay !== undefined) {
    const d = parseOptionalServerNumber(data.resetDay, { min: 1, max: 31, integer: true });
    if (Number.isNaN(d)) {
      throw new ServerDomainError(400, "Reset day must be a whole number from 1 to 31");
    }
    patch.resetDay = d;
  }
  if (data.active !== undefined) patch.active = Boolean(data.active);

  const candidateApiUrl =
    data.apiUrl && data.apiUrl.trim() ? cleanServerApiUrl(data.apiUrl) : null;
  if (candidateApiUrl && !isValidServerApiUrl(candidateApiUrl)) {
    throw new ServerDomainError(400, "Management API URL must look like https://IP:PORT/SECRET");
  }

  return { patch, candidateApiUrl };
}

export function buildServerMonitoringSummary<T extends ServerMonitoringRow>(
  servers: readonly T[],
  lastCheckedLabel: string
): ServerMonitoringSummary<T> {
  const active = servers.filter((s) => s.active);
  const online = active.filter((s) => s.status === "Online").length;
  const used = active.reduce((sum, s) => sum + (s.usedGB ?? 0), 0);
  const known = active.filter((s) => s.remainingGB != null);
  const remaining = known.reduce((sum, s) => sum + (s.remainingGB ?? 0), 0);

  return {
    serversOnline: `${online} / ${active.length}`,
    activeKeys: String(active.reduce((sum, s) => sum + s.activeKeys, 0)),
    dataUsed: active.some((s) => s.usedGB != null) ? `${Math.round(used * 100) / 100} GB` : "—",
    dataRemaining: known.length ? `${Math.round(remaining * 100) / 100} GB` : "—",
    vpnService:
      active.length === 0
        ? "No server added"
        : online === active.length
          ? "All servers online"
          : online === 0
            ? "Servers unreachable"
            : "Partly online",
    lastChecked: lastCheckedLabel,
    unreachableServers: active.filter((s) => s.status === "Unreachable"),
  };
}
