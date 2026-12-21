import type { SurveyRepository } from "../../domain/repositories/survey-repository.js";
import { toSurveySummaryDto, type SurveySummaryDto } from "../dtos/survey-dto.js";

export class ListSurveys {
  constructor(private readonly surveys: SurveyRepository) {}

  async execute(): Promise<SurveySummaryDto[]> {
    return (await this.surveys.findAll()).map(toSurveySummaryDto);
  }
}
