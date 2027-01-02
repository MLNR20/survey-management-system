import type { Request, Response } from "express";
import type { SubmitResponseRequestDto } from "../../../application/dtos/response-dto.js";
import type { GetPublicSurvey } from "../../../application/use-cases/get-public-survey.js";
import type { NotifyNewResponse } from "../../../application/use-cases/notify-new-response.js";
import type { SubmitResponse } from "../../../application/use-cases/submit-response.js";
import { validated } from "../middleware/validate.js";
import type { PublicSurveyParams } from "../schemas/public-survey-schemas.js";

export class PublicSurveyController {
  constructor(
    private readonly getSurvey: GetPublicSurvey,
    private readonly submitResponse: SubmitResponse,
    private readonly notifyNewResponse: NotifyNewResponse,
  ) {}

  get = async (_req: Request, res: Response) => {
    const { params } = validated<{ params: PublicSurveyParams }>(res);
    res.json(await this.getSurvey.execute(params.publicId));
  };

  submit = async (_req: Request, res: Response) => {
    const { params, body } = validated<{ params: PublicSurveyParams; body: SubmitResponseRequestDto }>(res);
    const surveyTitle = await this.submitResponse.execute(params.publicId, body);
    res.status(201).end();
    // After answering, so a slow or broken mail server never affects the person answering.
    this.notifyNewResponse.execute(surveyTitle).catch((err: unknown) => {
      console.error("Could not send the new response email", err);
    });
  };
}
