import type { CountRepository } from "../../domain/repositories/count-repository.js";

export interface AverageResponsesPerSurvey {
  surveyCount: number;
  responseCount: number;
  /** responseCount / surveyCount, unrounded; 0 while there are no surveys. */
  average: number;
}

/** Surveys without responses count towards the average too. */
export class GetAverageResponsesPerSurvey {
  constructor(
    private readonly surveys: CountRepository,
    private readonly responses: CountRepository,
  ) {}

  async execute(): Promise<AverageResponsesPerSurvey> {
    const [surveyCount, responseCount] = await Promise.all([
      this.surveys.count(),
      this.responses.count(),
    ]);
    const average = surveyCount === 0 ? 0 : responseCount / surveyCount;
    return { surveyCount, responseCount, average };
  }
}
