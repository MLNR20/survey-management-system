import { NotFoundError } from "../../domain/errors.js";
import type { ResponseRepository } from "../../domain/repositories/response-repository.js";
import type { SurveyRepository } from "../../domain/repositories/survey-repository.js";
import type { SurveyExportDto } from "../dtos/export-dto.js";

export class ExportSurveyResponses {
  constructor(
    private readonly surveys: SurveyRepository,
    private readonly responses: ResponseRepository,
  ) {}

  /** Deleted questions are left out, as everywhere else. */
  async execute(surveyId: number): Promise<SurveyExportDto> {
    const survey = await this.surveys.findById(surveyId);
    if (!survey) throw new NotFoundError(`Survey ${surveyId} not found`);

    const responses = await this.responses.listBySurvey(surveyId);
    return {
      columns: ["Response ID", "Submitted at", ...survey.questions.map((question) => question.title)],
      rows: responses.map((response) => {
        const answers = new Map(response.answers.map((answer) => [answer.questionId, answer.value]));
        return [
          String(response.id),
          response.submittedAt.toISOString(),
          ...survey.questions.map((question) => answers.get(question.id) ?? ""),
        ];
      }),
    };
  }
}
