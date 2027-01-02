import { Router } from "express";
import type { SurveyController } from "../controllers/survey-controller.js";
import { validate } from "../middleware/validate.js";
import { idParamSchema } from "../schemas/common-schemas.js";
import { createSurveySchema, updateSurveySchema } from "../schemas/survey-schemas.js";

export function surveyRoutes(controller: SurveyController): Router {
  const router = Router();
  const idParam = validate({ params: idParamSchema });

  router.get("/", controller.list);
  // Before "/:id", which would otherwise read the path as an id.
  router.get("/average-responses", controller.averageResponses);
  router.get("/:id", idParam, controller.get);
  router.get("/:id/export", idParam, controller.export);
  router.post("/", validate({ body: createSurveySchema }), controller.create);
  router.put("/:id", validate({ params: idParamSchema, body: updateSurveySchema }), controller.update);
  router.delete("/:id", idParam, controller.remove);
  return router;
}
