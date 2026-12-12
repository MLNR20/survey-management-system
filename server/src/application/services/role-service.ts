import type { Role, RoleInput } from "../../domain/entities/role.js";
import type { RoleRepository } from "../../domain/repositories/role-repository.js";
import { CrudServiceImpl, type CrudService } from "./crud-service.js";

export interface RoleService extends CrudService<Role, RoleInput> {
  removePermanently(id: number): Promise<void>;
}

/** The generic CRUD behaviour, where `remove` soft deletes, plus permanent deletion. */
export class RoleServiceImpl extends CrudServiceImpl<Role, RoleInput> implements RoleService {
  constructor(private readonly roles: RoleRepository) {
    super(roles, "Role");
  }

  async removePermanently(id: number): Promise<void> {
    await this.get(id);
    await this.roles.deletePermanently(id);
  }
}
