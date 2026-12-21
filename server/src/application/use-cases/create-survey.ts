import type { SurveyRepository } from "../../domain/repositories/survey-repository.js";
import { toSurveyDto, type CreateSurveyRequestDto, type SurveyDto } from "../dtos/survey-dto.js";

export class CreateSurvey {
  constructor(private readonly surveys: SurveyRepository) {}

  async execute(request: CreateSurveyRequestDto): Promise<SurveyDto> {
    return toSurveyDto(await this.surveys.create(request));
  }
}
