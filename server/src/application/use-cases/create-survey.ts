import type { NewSurvey, Survey } from "../../domain/entities/survey.js";
import type { SurveyRepository } from "../../domain/repositories/survey-repository.js";

export class CreateSurvey {
  constructor(private readonly surveys: SurveyRepository) {}

  execute(input: NewSurvey): Promise<Survey> {
    return this.surveys.create(input);
  }
}
