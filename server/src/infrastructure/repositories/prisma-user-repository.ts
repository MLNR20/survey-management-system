import type { NewUser, User } from "../../domain/entities/user.js";
import { ConflictError } from "../../domain/errors.js";
import type { UserRepository } from "../../domain/repositories/user-repository.js";
import type { PrismaClient } from "../../../generated/prisma/client.js";

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly db: PrismaClient) {}

  findById(id: number): Promise<User | null> {
    return this.db.user.findUnique({ where: { id } });
  }

  findByEmail(email: string): Promise<User | null> {
    return this.db.user.findUnique({ where: { email } });
  }

  async create(data: NewUser): Promise<User> {
    try {
      return await this.db.user.create({ data });
    } catch (err) {
      // P2002 = unique constraint violation (a concurrent signup won the race)
      if (typeof err === "object" && err !== null && "code" in err && err.code === "P2002") {
        throw new ConflictError("Email is already registered");
      }
      throw err;
    }
  }
}
