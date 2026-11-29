import type { NewRefreshToken, RefreshToken } from "../entities/user.js";
import type { CreateRepository } from "./crud-repository.js";

export interface RefreshTokenRepository extends CreateRepository<RefreshToken, NewRefreshToken> {
  findByHash(tokenHash: string): Promise<RefreshToken | null>;
  /**
   * Atomically revokes a token that is still active.
   * Returns false when it was already revoked (e.g. a concurrent or replayed request).
   */
  revokeIfActive(id: number, replacedBy?: string): Promise<boolean>;
  revokeAllForUser(userId: number): Promise<void>;
}
