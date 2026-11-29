import type { NewRefreshToken, RefreshToken } from "../../domain/entities/user.js";
import type { RefreshTokenRepository } from "../../domain/repositories/refresh-token-repository.js";
import type { PrismaClient } from "../../../generated/prisma/client.js";
import { PrismaCreateRepository } from "./prisma-crud-repository.js";

export class PrismaRefreshTokenRepository
  extends PrismaCreateRepository<RefreshToken, NewRefreshToken>
  implements RefreshTokenRepository
{
  constructor(private readonly db: PrismaClient) {
    super(db.refreshToken);
  }

  findByHash(tokenHash: string): Promise<RefreshToken | null> {
    return this.db.refreshToken.findUnique({ where: { tokenHash } });
  }

  async revokeIfActive(id: number, replacedBy?: string): Promise<boolean> {
    const { count } = await this.db.refreshToken.updateMany({
      where: { id, revokedAt: null },
      data: { revokedAt: new Date(), replacedBy: replacedBy ?? null },
    });
    return count === 1;
  }

  async revokeAllForUser(userId: number): Promise<void> {
    await this.db.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}
