import { Router } from "express";
import type { CountController } from "../controllers/count-controller.js";
import { validate } from "../middleware/validate.js";
import { countParamSchema } from "../schemas/count-schemas.js";

/** GET /:model -> { count } */
export function countRoutes(controller: CountController): Router {
  const router = Router();
  router.get("/:model", validate({ params: countParamSchema }), controller.count);
  return router;
}
