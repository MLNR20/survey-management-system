import type { Request, Response } from "express";
import type {
  CreateSurveyRequestDto,
  UpdateSurveyRequestDto,
} from "../../../application/dtos/survey-dto.js";
import type { CreateSurvey } from "../../../application/use-cases/create-survey.js";
import type { DeleteSurvey } from "../../../application/use-cases/delete-survey.js";
import type { GetAverageResponsesPerSurvey } from "../../../application/use-cases/get-average-responses-per-survey.js";
import type { GetSurvey } from "../../../application/use-cases/get-survey.js";
import type { ListSurveys } from "../../../application/use-cases/list-surveys.js";
import type { UpdateSurvey } from "../../../application/use-cases/update-survey.js";
import { validated } from "../middleware/validate.js";
import type { IdParams } from "../schemas/common-schemas.js";

/** Handlers rely on the `validate` middleware in the routes; they never parse the raw request. */
export class SurveyController {
  constructor(
    private readonly listSurveys: ListSurveys,
    private readonly getSurvey: GetSurvey,
    private readonly createSurvey: CreateSurvey,
    private readonly updateSurvey: UpdateSurvey,
    private readonly deleteSurvey: DeleteSurvey,
    private readonly getAverageResponses: GetAverageResponsesPerSurvey,
  ) {}

  list = async (_req: Request, res: Response) => {
    res.json(await this.listSurveys.execute());
  };

  averageResponses = async (_req: Request, res: Response) => {
    res.json(await this.getAverageResponses.execute());
  };

  get = async (_req: Request, res: Response) => {
    const { params } = validated<{ params: IdParams }>(res);
    res.json(await this.getSurvey.execute(params.id));
  };

  create = async (_req: Request, res: Response) => {
    const { body } = validated<{ body: CreateSurveyRequestDto }>(res);
    res.status(201).json(await this.createSurvey.execute(body));
  };

  update = async (_req: Request, res: Response) => {
    const { params, body } = validated<{ params: IdParams; body: UpdateSurveyRequestDto }>(res);
    res.json(await this.updateSurvey.execute(params.id, body));
  };

  remove = async (_req: Request, res: Response) => {
    const { params } = validated<{ params: IdParams }>(res);
    await this.deleteSurvey.execute(params.id);
    res.status(204).end();
  };
}
