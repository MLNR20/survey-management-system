import { NotFoundError } from "../../domain/errors.js";
import type { SurveyRepository } from "../../domain/repositories/survey-repository.js";
import {
  toSurveySummaryDto,
  type SurveySummaryDto,
  type UpdateSurveyRequestDto,
} from "../dtos/survey-dto.js";

export class UpdateSurvey {
  constructor(private readonly surveys: SurveyRepository) {}

  async execute(id: number, request: UpdateSurveyRequestDto): Promise<SurveySummaryDto> {
    if (!(await this.surveys.findById(id))) throw new NotFoundError(`Survey ${id} not found`);
    return toSurveySummaryDto(await this.surveys.update(id, request));
  }
}
