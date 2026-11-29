import type { Request, Response } from "express";
import type { CreateSurvey } from "../../../application/use-cases/create-survey.js";
import type { DeleteSurvey } from "../../../application/use-cases/delete-survey.js";
import type { GetSurvey } from "../../../application/use-cases/get-survey.js";
import type { ListSurveys } from "../../../application/use-cases/list-surveys.js";
import type { UpdateSurvey } from "../../../application/use-cases/update-survey.js";
import { idParamSchema } from "../schemas/common-schemas.js";
import { createSurveySchema, updateSurveySchema } from "../schemas/survey-schemas.js";

export class SurveyController {
  constructor(
    private readonly listSurveys: ListSurveys,
    private readonly getSurvey: GetSurvey,
    private readonly createSurvey: CreateSurvey,
    private readonly updateSurvey: UpdateSurvey,
    private readonly deleteSurvey: DeleteSurvey,
  ) {}

  list = async (_req: Request, res: Response) => {
    res.json(await this.listSurveys.execute());
  };

  get = async (req: Request, res: Response) => {
    const { id } = idParamSchema.parse(req.params);
    res.json(await this.getSurvey.execute(id));
  };

  create = async (req: Request, res: Response) => {
    const input = createSurveySchema.parse(req.body);
    res.status(201).json(await this.createSurvey.execute(input));
  };

  update = async (req: Request, res: Response) => {
    const { id } = idParamSchema.parse(req.params);
    const input = updateSurveySchema.parse(req.body);
    res.json(await this.updateSurvey.execute(id, input));
  };

  remove = async (req: Request, res: Response) => {
    const { id } = idParamSchema.parse(req.params);
    await this.deleteSurvey.execute(id);
    res.status(204).end();
  };
}
