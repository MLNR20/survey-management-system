import cors from "cors";
import express from "express";
import type { RequestHandler } from "express";
import type { AuthController } from "./controllers/auth-controller.js";
import type { CrudHandlers } from "./controllers/crud-controller.js";
import type { SurveyController } from "./controllers/survey-controller.js";
import { errorHandler } from "./middleware/error-handler.js";
import { authRoutes } from "./routes/auth-routes.js";
import { crudRoutes } from "./routes/crud-routes.js";
import { surveyRoutes } from "./routes/survey-routes.js";

export interface AppDependencies {
  clientOrigin: string;
  surveyController: SurveyController;
  customerController: CrudHandlers;
  questionController: CrudHandlers;
  authController: AuthController;
  /** Guards a route/router behind a valid bearer access token. */
  authenticate: RequestHandler;
  checkDatabase: () => Promise<void>;
}

export function createApp(deps: AppDependencies) {
  const app = express();

  app.use(cors({ origin: deps.clientOrigin }));
  app.use(express.json());

  app.get("/api/health", async (_req, res) => {
    try {
      await deps.checkDatabase();
      res.json({ status: "ok", database: "connected" });
    } catch (err) {
      console.error(err);
      res.status(503).json({ status: "error", database: "unreachable" });
    }
  });

  app.use("/api/auth", authRoutes(deps.authController, deps.authenticate));
  app.use("/api/surveys", surveyRoutes(deps.surveyController));
  app.use("/api/customers", crudRoutes(deps.customerController));
  app.use("/api/questions", crudRoutes(deps.questionController));

  app.use(errorHandler);
  return app;
}
