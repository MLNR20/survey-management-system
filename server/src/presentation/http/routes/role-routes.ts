import type { Router } from "express";
import type { RoleController } from "../controllers/role-controller.js";
import { validate } from "../middleware/validate.js";
import { idParamSchema } from "../schemas/common-schemas.js";
import { roleBodySchema } from "../schemas/role-schemas.js";
import { crudRoutes } from "./crud-routes.js";

/** The CRUD routes (DELETE /:id soft deletes) plus DELETE /:id/permanent. */
export function roleRoutes(controller: RoleController): Router {
  const router = crudRoutes(controller, roleBodySchema);
  router.delete("/:id/permanent", validate({ params: idParamSchema }), controller.removePermanently);
  return router;
}
