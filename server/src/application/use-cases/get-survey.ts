import { NotFoundError } from "../../domain/errors.js";
import type { SurveyRepository } from "../../domain/repositories/survey-repository.js";
import { toSurveyDto, type SurveyDto } from "../dtos/survey-dto.js";

export class GetSurvey {
  constructor(private readonly surveys: SurveyRepository) {}

  async execute(id: number): Promise<SurveyDto> {
    const survey = await this.surveys.findById(id);
    if (!survey) throw new NotFoundError(`Survey ${id} not found`);
    return toSurveyDto(survey);
  }
}
