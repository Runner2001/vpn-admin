import {
  ServerDomainError,
  type ServerMonitoringRow,
} from "../../domain/servers/entities.ts";
import {
  buildServerMonitoringSummary,
  serverHostOf,
  validateCreateServerInput,
  validateUpdateServerInput,
} from "../../domain/servers/rules.ts";
import type {
  CreateServerUseCase,
  GetServerMonitoringUseCase,
  GetServersUseCase,
  GetSettingsUseCase,
  ServerConnectivityPort,
  ServerRepository,
  UpdateServerUseCase,
} from "./ports";

export function createGetServersUseCase<TServer extends ServerMonitoringRow>(
  repository: ServerRepository<TServer>
): GetServersUseCase<TServer> {
  return (stats = true) => repository.loadServers(stats);
}

export function createCreateServerUseCase<TServer extends ServerMonitoringRow>(deps: {
  repository: ServerRepository<TServer>;
  connectivity: ServerConnectivityPort;
}): CreateServerUseCase {
  return async (data) => {
    const validated = validateCreateServerInput(data);

    try {
      await deps.connectivity.verify(validated.apiUrl);
    } catch (e) {
      throw new ServerDomainError(
        400,
        `Could not connect to that Outline server: ${e instanceof Error ? e.message : e}`
      );
    }

    const id = await deps.repository.create(validated);
    return { id, name: validated.name, host: serverHostOf(validated.apiUrl), active: true };
  };
}

export function createUpdateServerUseCase<TServer extends ServerMonitoringRow>(deps: {
  repository: ServerRepository<TServer>;
  connectivity: ServerConnectivityPort;
}): UpdateServerUseCase {
  return async (id, data) => {
    if (!(await deps.repository.existsById(id))) {
      throw new ServerDomainError(404, "Server not found");
    }

    const { patch, candidateApiUrl } = validateUpdateServerInput(data);
    if (candidateApiUrl) {
      try {
        await deps.connectivity.verify(candidateApiUrl);
      } catch (e) {
        throw new ServerDomainError(
          400,
          `Could not connect with those details: ${e instanceof Error ? e.message : e}`
        );
      }
      patch.apiUrl = candidateApiUrl;
    }

    if (!Object.keys(patch).length) {
      throw new ServerDomainError(400, "Nothing to update");
    }

    await deps.repository.update(id, patch);
    return { id };
  };
}

export function createGetServerMonitoringUseCase<TServer extends ServerMonitoringRow>(
  repository: ServerRepository<TServer>,
  formatTime: () => string = () => new Date().toLocaleTimeString()
): GetServerMonitoringUseCase<TServer> {
  return async () => {
    const servers = await repository.loadServers(true);
    return buildServerMonitoringSummary(servers, formatTime());
  };
}

export function createGetSettingsUseCase<TServer extends ServerMonitoringRow>(
  repository: ServerRepository<TServer>
): GetSettingsUseCase {
  return async () => ({
    outlineServer: { configured: await repository.hasActiveServer() },
    adminAccount: { email: repository.getCurrentAdminEmail() },
  });
}
