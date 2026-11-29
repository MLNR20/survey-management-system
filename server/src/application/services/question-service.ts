import type { Question, QuestionInput } from "../../domain/entities/survey.js";
import { NotFoundError } from "../../domain/errors.js";
import type { QuestionRepository } from "../../domain/repositories/question-repository.js";
import type { SurveyRepository } from "../../domain/repositories/survey-repository.js";
import { CrudServiceImpl, type CrudService } from "./crud-service.js";

export type QuestionService = CrudService<Question, QuestionInput>;

/** Adds question-specific rules on top of the generic CRUD behaviour. */
export class QuestionServiceImpl extends CrudServiceImpl<Question, QuestionInput> implements QuestionService {
  constructor(
    questions: QuestionRepository,
    private readonly surveys: SurveyRepository,
  ) {
    super(questions, "Question");
  }

  override async create(input: QuestionInput): Promise<Question> {
    await this.assertSurveyExists(input.surveyId);
    return super.create(input);
  }

  override async update(id: number, input: QuestionInput): Promise<Question> {
    await this.get(id);
    await this.assertSurveyExists(input.surveyId);
    return this.repository.update(id, input);
  }

  private async assertSurveyExists(surveyId: number): Promise<void> {
    if (!(await this.surveys.findById(surveyId))) {
      throw new NotFoundError(`Survey ${surveyId} not found`);
    }
  }
}
