import type { NewUser, User } from "../../domain/entities/user.js";
import { ConflictError } from "../../domain/errors.js";
import type { UserRepository } from "../../domain/repositories/user-repository.js";
import type { PrismaClient } from "../../../generated/prisma/client.js";
import { PrismaFindRepository } from "./prisma-crud-repository.js";

export class PrismaUserRepository
  extends PrismaFindRepository<User, NewUser>
  implements UserRepository
{
  constructor(private readonly db: PrismaClient) {
    super(db.user);
  }

  findByEmail(email: string): Promise<User | null> {
    return this.db.user.findUnique({ where: { email } });
  }

  async listActiveEmails(): Promise<string[]> {
    const users = await this.db.user.findMany({ where: { isActive: true }, select: { email: true } });
    return users.map((user) => user.email);
  }

  override async create(data: NewUser): Promise<User> {
    try {
      return await super.create(data);
    } catch (err) {
      // P2002 = unique constraint violation (a concurrent signup won the race)
      if (typeof err === "object" && err !== null && "code" in err && err.code === "P2002") {
        throw new ConflictError("Email is already registered");
      }
      throw err;
    }
  }
}
