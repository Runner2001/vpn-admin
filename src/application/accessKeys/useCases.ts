import { AccessKeyDomainError } from "../../domain/accessKeys/entities.ts";
import {
  isOutlineNotFoundError,
  parseAccessKeyId,
  sortAccessKeysByIdDesc,
  validateUpdateKeyInput,
} from "../../domain/accessKeys/rules.ts";
import type {
  AccessKeyOutlinePort,
  AccessKeyRepository,
  DeleteKeyUseCase,
  EnsureUsageLinkUseCase,
  ListKeysUseCase,
  RevokeKeyUseCase,
  UpdateKeyUseCase,
} from "./ports";

export function createListKeysUseCase(repository: AccessKeyRepository): ListKeysUseCase {
  return async () => sortAccessKeysByIdDesc(await repository.listWithUsage());
}

export function createEnsureUsageLinkUseCase(
  repository: AccessKeyRepository
): EnsureUsageLinkUseCase {
  return async (keyId) => {
    const id = parseAccessKeyId(keyId, true);
    const key = await repository.findById(id);
    if (!key) throw new AccessKeyDomainError(404, "Key not found");
    if (key.revokedAt) {
      throw new AccessKeyDomainError(409, "Cannot create a usage link for a revoked key");
    }

    const publicToken = String(key.publicToken || repository.generatePublicToken());
    if (!key.publicToken) {
      await repository.savePublicToken(id, publicToken);
    }
    return { publicToken };
  };
}

export function createUpdateKeyUseCase(deps: {
  repository: AccessKeyRepository;
  outline: AccessKeyOutlinePort;
}): UpdateKeyUseCase {
  return async (keyId, data) => {
    const id = parseAccessKeyId(keyId, true);
    const key = await deps.repository.findById(id);
    if (!key) throw new AccessKeyDomainError(404, "Key not found");
    if (key.revokedAt) throw new AccessKeyDomainError(409, "Cannot edit a revoked key");

    const validated = validateUpdateKeyInput(data, key.usageBaselineBytes);
    const server = await deps.repository.findServerById(key.serverId);
    if (!server) throw new AccessKeyDomainError(409, "This key's server no longer exists");

    const outline = deps.outline.forServer(server);
    if (validated.keyName !== undefined) {
      await outline.renameKey(String(key.outlineKeyId), validated.keyName);
    }
    if (validated.outlineLimitBytes === null) {
      await outline.removeDataLimit(String(key.outlineKeyId));
    } else if (validated.outlineLimitBytes !== undefined) {
      await outline.setDataLimit(String(key.outlineKeyId), validated.outlineLimitBytes);
    }

    await deps.repository.commitUpdateWithAuditLog(id, String(key.outlineKeyId), validated.keyName);
    return { id };
  };
}

export function createDeleteKeyUseCase(deps: {
  repository: AccessKeyRepository;
  outline: AccessKeyOutlinePort;
}): DeleteKeyUseCase {
  return async (keyId) => {
    const id = parseAccessKeyId(keyId, true);
    const key = await deps.repository.findById(id);
    if (!key) throw new AccessKeyDomainError(404, "Key not found");

    if (!key.revokedAt) {
      const server = await deps.repository.findServerById(key.serverId);
      if (server) {
        try {
          await deps.outline.forServer(server).deleteKey(String(key.outlineKeyId));
        } catch (err) {
          if (!isOutlineNotFoundError(err)) throw err;
        }
      }
    }

    await deps.repository.commitDeleteWithAuditLog(key);
    return { id };
  };
}

export function createRevokeKeyUseCase(deps: {
  repository: AccessKeyRepository;
  outline: AccessKeyOutlinePort;
}): RevokeKeyUseCase {
  return async (keyId) => {
    const id = parseAccessKeyId(keyId, false);
    const key = await deps.repository.findById(id);
    if (!key) throw new AccessKeyDomainError(404, "Key not found");
    if (key.revokedAt) throw new AccessKeyDomainError(409, "Key is already revoked");

    const server = await deps.repository.findServerById(key.serverId);
    if (!server) throw new AccessKeyDomainError(409, "This key's server no longer exists");

    try {
      await deps.outline.forServer(server).deleteKey(String(key.outlineKeyId));
    } catch (err) {
      if (!isOutlineNotFoundError(err)) throw err;
    }

    await deps.repository.commitRevokeWithAuditLog(key);
    return { id, status: "Revoked" };
  };
}
