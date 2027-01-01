import type { AccessKeyRepository } from "../../application/accessKeys/ports";

export function createFirestoreAccessKeyRepository(
  deps: AccessKeyRepository
): AccessKeyRepository {
  return deps;
}
