import { Router, type RequestHandler } from "express";
import type { AuthController } from "../controllers/auth-controller.js";
import type { RateLimiters } from "../middleware/rate-limit.js";

export function authRoutes(
  controller: AuthController,
  authenticate: RequestHandler,
  rateLimiters: RateLimiters,
): Router {
  const router = Router();
  router.post("/register", rateLimiters.register, controller.register);
  router.post("/login", rateLimiters.login, controller.login);
  router.post("/refresh", controller.refresh);
  router.post("/logout", controller.logout);
  router.get("/me", authenticate, controller.me);
  return router;
}
