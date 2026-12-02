import { Router } from "express";
import type { ZodType } from "zod";
import type { CrudHandlers } from "../controllers/crud-controller.js";
import { validate } from "../middleware/validate.js";
import { idParamSchema } from "../schemas/common-schemas.js";

/** Mounts list/get/create/update/delete for any CrudHandlers implementation, validating bodies with `bodySchema`. */
export function crudRoutes(controller: CrudHandlers, bodySchema: ZodType): Router {
  const router = Router();
  const idParam = validate({ params: idParamSchema });

  router.get("/", controller.list);
  router.get("/:id", idParam, controller.get);
  router.post("/", validate({ body: bodySchema }), controller.create);
  router.put("/:id", validate({ params: idParamSchema, body: bodySchema }), controller.update);
  router.delete("/:id", idParam, controller.remove);
  return router;
}
