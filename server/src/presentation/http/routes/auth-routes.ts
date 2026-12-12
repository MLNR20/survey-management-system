import { Router, type RequestHandler } from "express";
import type { AuthController } from "../controllers/auth-controller.js";
import type { RateLimiters } from "../middleware/rate-limit.js";
import { validatePersonNames } from "../middleware/validate-person-names.js";
import { validate } from "../middleware/validate.js";
import { loginSchema, refreshTokenSchema, registerSchema } from "../schemas/auth-schemas.js";

export function authRoutes(
  controller: AuthController,
  authenticate: RequestHandler,
  rateLimiters: RateLimiters,
): Router {
  const router = Router();
  router.post(
    "/register",
    rateLimiters.register,
    validatePersonNames,
    validate({ body: registerSchema }),
    controller.register,
  );
  router.post("/login", rateLimiters.login, validate({ body: loginSchema }), controller.login);
  router.post("/refresh", validate({ body: refreshTokenSchema }), controller.refresh);
  router.post("/logout", validate({ body: refreshTokenSchema }), controller.logout);
  router.get("/me", authenticate, controller.me);
  return router;
}
