import { Router } from "express";
import type { PageController } from "../controllers/page-controller.js";
import { validate } from "../middleware/validate.js";
import { pageParamSchema, pageQuerySchema } from "../schemas/page-schemas.js";

/** GET /:model?page&pageSize&search&sort&order -> { items, page, pageSize, total, totalPages } */
export function pageRoutes(controller: PageController): Router {
  const router = Router();
  router.get("/:model", validate({ params: pageParamSchema, query: pageQuerySchema }), controller.page);
  return router;
}
