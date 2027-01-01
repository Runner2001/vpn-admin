import type {
  CreateServerInput,
  CreatedServerResult,
  ServerMonitoringRow,
  ServerMonitoringSummary,
  ServerPatch,
  SettingsSummary,
  UpdateServerInput,
  ValidatedCreateServerData,
} from "../../domain/servers/entities";

export interface ServerConnectivityPort {
  verify(apiUrl: string): Promise<void>;
}

export interface ServerRepository<TServer extends ServerMonitoringRow = ServerMonitoringRow> {
  loadServers(stats: boolean): Promise<TServer[]>;
  existsById(id: number): Promise<boolean>;
  create(data: ValidatedCreateServerData): Promise<number>;
  update(id: number, patch: ServerPatch): Promise<void>;
  hasActiveServer(): Promise<boolean>;
  getCurrentAdminEmail(): string;
}

export type GetServersUseCase<TServer> = (stats?: boolean) => Promise<TServer[]>;
export type CreateServerUseCase = (data: CreateServerInput) => Promise<CreatedServerResult>;
export type UpdateServerUseCase = (id: number, data: UpdateServerInput) => Promise<{ id: number }>;
export type GetServerMonitoringUseCase<TServer extends ServerMonitoringRow> = () => Promise<
  ServerMonitoringSummary<TServer>
>;
export type GetSettingsUseCase = () => Promise<SettingsSummary>;
