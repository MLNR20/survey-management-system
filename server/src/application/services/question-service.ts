import type { Question, QuestionInput } from "../../domain/entities/survey.js";
import { NotFoundError } from "../../domain/errors.js";
import type { QuestionRepository } from "../../domain/repositories/question-repository.js";
import type { SurveyRepository } from "../../domain/repositories/survey-repository.js";
import { toQuestionDto, type QuestionDto, type QuestionRequestDto } from "../dtos/question-dto.js";
import { CrudServiceImpl, type CrudService } from "./crud-service.js";

export type QuestionService = CrudService<QuestionDto, QuestionRequestDto>;

/** Adds question-specific rules on top of the generic CRUD behaviour, and answers with DTOs. */
export class QuestionServiceImpl implements QuestionService {
  private readonly crud: CrudServiceImpl<Question, QuestionInput>;

  constructor(
    private readonly questions: QuestionRepository,
    private readonly surveys: SurveyRepository,
  ) {
    this.crud = new CrudServiceImpl(questions, "Question");
  }

  async list(): Promise<QuestionDto[]> {
    return (await this.crud.list()).map(toQuestionDto);
  }

  async get(id: number): Promise<QuestionDto> {
    return toQuestionDto(await this.crud.get(id));
  }

  async create(request: QuestionRequestDto): Promise<QuestionDto> {
    await this.assertSurveyExists(request.surveyId);
    return toQuestionDto(await this.crud.create(request));
  }

  async update(id: number, request: QuestionRequestDto): Promise<QuestionDto> {
    await this.crud.get(id);
    await this.assertSurveyExists(request.surveyId);
    return toQuestionDto(await this.questions.update(id, request));
  }

  remove(id: number): Promise<void> {
    return this.crud.remove(id);
  }

  private async assertSurveyExists(surveyId: number): Promise<void> {
    if (!(await this.surveys.findById(surveyId))) {
      throw new NotFoundError(`Survey ${surveyId} not found`);
    }
  }
}
