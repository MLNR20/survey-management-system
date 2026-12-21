import type { CountRepository } from "../../domain/repositories/count-repository.js";
import type { AverageResponsesDto } from "../dtos/survey-dto.js";


/** Surveys without responses count towards the average too. */
export class GetAverageResponsesPerSurvey {
  constructor(
    private readonly surveys: CountRepository,
    private readonly responses: CountRepository,
  ) {}

  async execute(): Promise<AverageResponsesDto> {
    const [surveyCount, responseCount] = await Promise.all([
      this.surveys.count(),
      this.responses.count(),
    ]);
    const average = surveyCount === 0 ? 0 : responseCount / surveyCount;
    return { surveyCount, responseCount, average };
  }
}
