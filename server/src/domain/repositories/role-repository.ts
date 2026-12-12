import type { Role, RoleInput } from "../entities/role.js";
import type { CrudRepository } from "./crud-repository.js";

/**
 * `delete` is a soft delete: the role is kept, but it is no longer returned.
 * `deletePermanently` removes the row.
 */
export interface RoleRepository extends CrudRepository<Role, RoleInput> {
  deletePermanently(id: number): Promise<void>;
}
