import type {
  AccessKeyListItem,
  AccessKeyRecord,
  AccessKeyServer,
  UpdateKeyInput,
} from "../../domain/accessKeys/entities";

export interface AccessKeyOutlineClient {
  renameKey(outlineKeyId: string, name: string): Promise<void>;
  removeDataLimit(outlineKeyId: string): Promise<void>;
  setDataLimit(outlineKeyId: string, bytes: number): Promise<void>;
  deleteKey(outlineKeyId: string): Promise<void>;
}

export interface AccessKeyOutlinePort {
  forServer(server: AccessKeyServer): AccessKeyOutlineClient;
}

export interface AccessKeyRepository {
  listWithUsage(): Promise<AccessKeyListItem[]>;
  findById(keyId: number): Promise<AccessKeyRecord | null>;
  findServerById(serverId: number): Promise<AccessKeyServer | null>;
  savePublicToken(keyId: number, token: string): Promise<void>;
  generatePublicToken(): string;
  commitUpdateWithAuditLog(keyId: number, outlineKeyId: string, keyName?: string): Promise<void>;
  commitDeleteWithAuditLog(key: AccessKeyRecord): Promise<void>;
  commitRevokeWithAuditLog(key: AccessKeyRecord): Promise<void>;
}

export type ListKeysUseCase = () => Promise<AccessKeyListItem[]>;
export type EnsureUsageLinkUseCase = (keyId: string | number) => Promise<{ publicToken: string }>;
export type UpdateKeyUseCase = (
  keyId: string | number,
  data: UpdateKeyInput
) => Promise<{ id: number }>;
export type DeleteKeyUseCase = (keyId: string | number) => Promise<{ id: number }>;
export type RevokeKeyUseCase = (
  keyId: string | number
) => Promise<{ id: number; status: "Revoked" }>;
