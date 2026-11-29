import { Router } from "express";
import type { CrudHandlers } from "../controllers/crud-controller.js";

/** Mounts list/get/create/update/delete for any CrudHandlers implementation. */
export function crudRoutes(controller: CrudHandlers): Router {
  const router = Router();
  router.get("/", controller.list);
  router.get("/:id", controller.get);
  router.post("/", controller.create);
  router.put("/:id", controller.update);
  router.delete("/:id", controller.remove);
  return router;
}
