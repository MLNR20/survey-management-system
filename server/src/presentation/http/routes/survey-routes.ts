import { Router } from "express";
import type { SurveyController } from "../controllers/survey-controller.js";

export function surveyRoutes(controller: SurveyController): Router {
  const router = Router();
  router.get("/", controller.list);
  router.get("/:id", controller.get);
  router.post("/", controller.create);
  router.put("/:id", controller.update);
  router.delete("/:id", controller.remove);
  return router;
}
