import type { Role, RoleInput } from "../../domain/entities/role.js";
import { ConflictError } from "../../domain/errors.js";
import type { RoleRepository } from "../../domain/repositories/role-repository.js";
import type { PrismaClient } from "../../../generated/prisma/client.js";
import { PrismaCrudRepository, type PrismaCrudDelegate } from "./prisma-crud-repository.js";

/** Turns a clash on the unique role name (P2002) into a ConflictError. */
const uniqueName = async <T>(write: Promise<T>): Promise<T> => {
  try {
    return await write;
  } catch (err) {
    if (typeof err === "object" && err !== null && "code" in err && err.code === "P2002") {
      throw new ConflictError("A role with this name already exists");
    }
    throw err;
  }
};

/** Adapts `db.role` so that `delete` only sets `isDeleted`, hiding the row from later calls. */
const roleDelegate = (db: PrismaClient): PrismaCrudDelegate<Role, RoleInput, RoleInput> => ({
  create: (args) => uniqueName(db.role.create(args)),
  findUnique: ({ where }) => db.role.findUnique({ where: { ...where, isDeleted: false } }),
  findMany: (args) => db.role.findMany({ ...args, where: { isDeleted: false } }),
  update: ({ where, data }) => uniqueName(db.role.update({ where: { ...where, isDeleted: false }, data })),
  delete: ({ where }) =>
    db.role.update({ where: { ...where, isDeleted: false }, data: { isDeleted: true } }),
});

export class PrismaRoleRepository extends PrismaCrudRepository<Role, RoleInput> implements RoleRepository {
  constructor(private readonly db: PrismaClient) {
    super(roleDelegate(db));
  }

  async deletePermanently(id: number): Promise<void> {
    await this.db.role.delete({ where: { id, isDeleted: false } });
  }
}
