import type { Request, Response } from "express";
import type { AnalyticsService } from "../../../application/services/analytics-service.js";

export class AnalyticsController {
  constructor(private readonly service: AnalyticsService) {}

  questions = async (_req: Request, res: Response) => {
    res.json(await this.service.questionBreakdown());
  };
}
