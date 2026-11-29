import type { Survey } from "../../domain/entities/survey.js";
import { NotFoundError } from "../../domain/errors.js";
import type { SurveyRepository } from "../../domain/repositories/survey-repository.js";

export class GetSurvey {
  constructor(private readonly surveys: SurveyRepository) {}

  async execute(id: number): Promise<Survey> {
    const survey = await this.surveys.findById(id);
    if (!survey) throw new NotFoundError(`Survey ${id} not found`);
    return survey;
  }
}
