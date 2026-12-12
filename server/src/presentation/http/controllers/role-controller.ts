import type { Request, Response } from "express";
import type { RoleService } from "../../../application/services/role-service.js";
import type { Role, RoleInput } from "../../../domain/entities/role.js";
import { validated } from "../middleware/validate.js";
import type { IdParams } from "../schemas/common-schemas.js";
import { CrudController } from "./crud-controller.js";

export class RoleController extends CrudController<Role, RoleInput> {
  constructor(private readonly roles: RoleService) {
    super(roles);
  }

  removePermanently = async (_req: Request, res: Response) => {
    const { params } = validated<{ params: IdParams }>(res);
    await this.roles.removePermanently(params.id);
    res.status(204).end();
  };
}
