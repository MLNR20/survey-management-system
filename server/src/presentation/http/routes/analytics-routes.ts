import { Router } from "express";
import type { AnalyticsController } from "../controllers/analytics-controller.js";

/** GET /questions -> the answer breakdown of every question */
export function analyticsRoutes(controller: AnalyticsController): Router {
  const router = Router();
  router.get("/questions", controller.questions);
  return router;
}
