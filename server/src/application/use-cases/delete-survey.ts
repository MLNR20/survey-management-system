import { NotFoundError } from "../../domain/errors.js";
import type { SurveyRepository } from "../../domain/repositories/survey-repository.js";

export class DeleteSurvey {
  constructor(private readonly surveys: SurveyRepository) {}

  async execute(id: number): Promise<void> {
    if (!(await this.surveys.findById(id))) throw new NotFoundError(`Survey ${id} not found`);
    await this.surveys.delete(id);
  }
}
