import type { Request, Response } from "express";
import type { SubmitResponseRequestDto } from "../../../application/dtos/response-dto.js";
import type { GetPublicSurvey } from "../../../application/use-cases/get-public-survey.js";
import type { SubmitResponse } from "../../../application/use-cases/submit-response.js";
import { validated } from "../middleware/validate.js";
import type { PublicSurveyParams } from "../schemas/public-survey-schemas.js";

export class PublicSurveyController {
  constructor(
    private readonly getSurvey: GetPublicSurvey,
    private readonly submitResponse: SubmitResponse,
  ) {}

  get = async (_req: Request, res: Response) => {
    const { params } = validated<{ params: PublicSurveyParams }>(res);
    res.json(await this.getSurvey.execute(params.publicId));
  };

  submit = async (_req: Request, res: Response) => {
    const { params, body } = validated<{ params: PublicSurveyParams; body: SubmitResponseRequestDto }>(res);
    await this.submitResponse.execute(params.publicId, body);
    res.status(201).end();
  };
}
