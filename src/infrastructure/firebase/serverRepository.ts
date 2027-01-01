import type { ServerRepository } from "../../application/servers/ports";
import type { ServerMonitoringRow } from "../../domain/servers/entities";

export function createFirestoreServerRepository<TServer extends ServerMonitoringRow>(
  deps: ServerRepository<TServer>
): ServerRepository<TServer> {
  return deps;
}
