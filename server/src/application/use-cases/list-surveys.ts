import type { SurveySummary } from "../../domain/entities/survey.js";
import type { SurveyRepository } from "../../domain/repositories/survey-repository.js";

export class ListSurveys {
  constructor(private readonly surveys: SurveyRepository) {}

  execute(): Promise<SurveySummary[]> {
    return this.surveys.findAll();
  }
}
