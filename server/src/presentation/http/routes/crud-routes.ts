import { Router, type RequestHandler } from "express";
import type { ZodType } from "zod";
import type { CrudHandlers } from "../controllers/crud-controller.js";
import { validate } from "../middleware/validate.js";
import { idParamSchema } from "../schemas/common-schemas.js";

/**
 * Mounts list/get/create/update/delete for any CrudHandlers implementation, validating bodies with
 * `bodySchema`. `bodyChecks` run before it on create and update.
 */
export function crudRoutes(
  controller: CrudHandlers,
  bodySchema: ZodType,
  ...bodyChecks: RequestHandler[]
): Router {
  const router = Router();
  const idParam = validate({ params: idParamSchema });

  router.get("/", controller.list);
  router.get("/:id", idParam, controller.get);
  router.post("/", ...bodyChecks, validate({ body: bodySchema }), controller.create);
  router.put("/:id", ...bodyChecks, validate({ params: idParamSchema, body: bodySchema }), controller.update);
  router.delete("/:id", idParam, controller.remove);
  return router;
}
