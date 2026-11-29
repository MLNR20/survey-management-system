import type { SurveySummary, UpdateSurvey as UpdateSurveyInput } from "../../domain/entities/survey.js";
import { NotFoundError } from "../../domain/errors.js";
import type { SurveyRepository } from "../../domain/repositories/survey-repository.js";

export class UpdateSurvey {
  constructor(private readonly surveys: SurveyRepository) {}

  async execute(id: number, input: UpdateSurveyInput): Promise<SurveySummary> {
    if (!(await this.surveys.findById(id))) throw new NotFoundError(`Survey ${id} not found`);
    return this.surveys.update(id, input);
  }
}
