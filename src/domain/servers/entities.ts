export interface CreateServerInput {
  name: string;
  apiUrl: string;
  purchasedGB: number | null;
  resetDay: number | null;
}

export interface ValidatedCreateServerData {
  name: string;
  apiUrl: string;
  purchasedGB: number | null;
  resetDay: number | null;
}

export interface UpdateServerInput {
  name?: string;
  purchasedGB?: number | null;
  resetDay?: number | null;
  active?: boolean;
  apiUrl?: string;
}

export interface ServerPatch {
  name?: string;
  purchasedGB?: number | null;
  resetDay?: number | null;
  active?: boolean;
  apiUrl?: string;
}

export interface CreatedServerResult {
  id: number;
  name: string;
  host: string;
  active: true;
}

export interface ServerMonitoringRow {
  active: boolean;
  status: string | null;
  activeKeys: number;
  usedGB: number | null;
  remainingGB: number | null;
}

export interface ServerMonitoringSummary<T extends ServerMonitoringRow = ServerMonitoringRow> {
  serversOnline: string;
  activeKeys: string;
  dataUsed: string;
  dataRemaining: string;
  vpnService: string;
  lastChecked: string;
  unreachableServers: T[];
}

export interface SettingsSummary {
  outlineServer: { configured: boolean };
  adminAccount: { email: string };
}

/**
 * Pure domain error carrying an HTTP-like status code for boundary translation.
 */
export class ServerDomainError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ServerDomainError";
    this.status = status;
  }
}
