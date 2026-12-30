import cors from "cors";
import express from "express";
import type { RequestHandler } from "express";
import type { AnalyticsController } from "./controllers/analytics-controller.js";
import type { AuthController } from "./controllers/auth-controller.js";
import type { CountController } from "./controllers/count-controller.js";
import type { CrudHandlers } from "./controllers/crud-controller.js";
import type { PageController } from "./controllers/page-controller.js";
import type { PublicSurveyController } from "./controllers/public-survey-controller.js";
import type { RoleController } from "./controllers/role-controller.js";
import type { SurveyController } from "./controllers/survey-controller.js";
import { errorHandler } from "./middleware/error-handler.js";
import { createRateLimiters } from "./middleware/rate-limit.js";
import { validatePersonNames } from "./middleware/validate-person-names.js";
import { analyticsRoutes } from "./routes/analytics-routes.js";
import { authRoutes } from "./routes/auth-routes.js";
import { countRoutes } from "./routes/count-routes.js";
import { crudRoutes } from "./routes/crud-routes.js";
import { pageRoutes } from "./routes/page-routes.js";
import { publicSurveyRoutes } from "./routes/public-survey-routes.js";
import { roleRoutes } from "./routes/role-routes.js";
import { surveyRoutes } from "./routes/survey-routes.js";
import { customerBodySchema } from "./schemas/customer-schemas.js";
import { questionBodySchema } from "./schemas/question-schemas.js";

export interface AppDependencies {
  clientOrigin: string;
  /** Number of reverse proxies in front of the server; 0 when clients connect directly. */
  trustProxyHops: number;
  surveyController: SurveyController;
  publicSurveyController: PublicSurveyController;
  customerController: CrudHandlers;
  questionController: CrudHandlers;
  roleController: RoleController;
  countController: CountController;
  pageController: PageController;
  analyticsController: AnalyticsController;
  authController: AuthController;
  /** Guards a route/router behind a valid bearer access token. */
  authenticate: RequestHandler;
  /** Records requests that change something. */
  auditRequests: RequestHandler;
  checkDatabase: () => Promise<void>;
}

export function createApp(deps: AppDependencies) {
  const app = express();
  const rateLimiters = createRateLimiters();

  // Makes `req.ip` the real client address behind a proxy, without trusting spoofed headers otherwise.
  app.set("trust proxy", deps.trustProxyHops);

  app.use(cors({ origin: deps.clientOrigin }));

  // Registered before the rate limiter so uptime checks are never throttled.
  app.get("/api/health", async (_req, res) => {
    try {
      await deps.checkDatabase();
      res.json({ status: "ok", database: "connected" });
    } catch (err) {
      console.error(err);
      res.status(503).json({ status: "error", database: "unreachable" });
    }
  });

  // Limit before parsing, so rejected requests cost as little as possible.
  app.use("/api", rateLimiters.api);
  // Ahead of parsing, so that requests with a body that cannot be read are recorded too.
  app.use("/api", deps.auditRequests);
  app.use(express.json());

  app.use("/api/auth", authRoutes(deps.authController, deps.authenticate, rateLimiters));
  app.use("/api/public/surveys", publicSurveyRoutes(deps.publicSurveyController, rateLimiters.submitResponse));
  // Everything mounted below needs a signed-in user, so a new route is protected by default.
  app.use("/api", deps.authenticate);
  app.use("/api/surveys", surveyRoutes(deps.surveyController));
  app.use("/api/customers", crudRoutes(deps.customerController, customerBodySchema, validatePersonNames));
  app.use("/api/questions", crudRoutes(deps.questionController, questionBodySchema));
  app.use("/api/roles", roleRoutes(deps.roleController));
  app.use("/api/counts", countRoutes(deps.countController));
  app.use("/api/pages", pageRoutes(deps.pageController));
  app.use("/api/analytics", analyticsRoutes(deps.analyticsController));

  app.use(errorHandler);
  return app;
}
