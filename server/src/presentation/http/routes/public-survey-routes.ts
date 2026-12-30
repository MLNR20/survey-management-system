import { Router, type RequestHandler } from "express";
import type { PublicSurveyController } from "../controllers/public-survey-controller.js";
import { validate } from "../middleware/validate.js";
import { publicSurveyParamSchema, submitResponseSchema } from "../schemas/public-survey-schemas.js";

/** What an answer link needs, open to anyone holding it. */
export function publicSurveyRoutes(controller: PublicSurveyController, submitLimit: RequestHandler): Router {
  const router = Router();
  router.get("/:publicId", validate({ params: publicSurveyParamSchema }), controller.get);
  router.post(
    "/:publicId/responses",
    submitLimit,
    validate({ params: publicSurveyParamSchema, body: submitResponseSchema }),
    controller.submit,
  );
  return router;
}
