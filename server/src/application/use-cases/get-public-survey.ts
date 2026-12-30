import type { SurveyRepository } from "../../domain/repositories/survey-repository.js";
import { toPublicSurveyDto, type PublicSurveyDto } from "../dtos/response-dto.js";
import { findOpenSurvey } from "./find-open-survey.js";

export class GetPublicSurvey {
  constructor(private readonly surveys: SurveyRepository) {}

  async execute(publicId: string): Promise<PublicSurveyDto> {
    return toPublicSurveyDto(await findOpenSurvey(this.surveys, publicId));
  }
}
