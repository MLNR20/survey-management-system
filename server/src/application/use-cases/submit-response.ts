import type { NewAnswer } from "../../domain/entities/response.js";
import type { Question } from "../../domain/entities/survey.js";
import { ValidationError } from "../../domain/errors.js";
import type { ResponseRepository } from "../../domain/repositories/response-repository.js";
import type { SurveyRepository } from "../../domain/repositories/survey-repository.js";
import type { SubmitResponseRequestDto } from "../dtos/response-dto.js";
import { findOpenSurvey } from "./find-open-survey.js";

const RATINGS = ["1", "2", "3", "4", "5"];
const YES_NO = ["Yes", "No"];

/** Whether the value is one the question can be answered with, as analytics reads it. */
function isValid({ category, options }: Question, value: string): boolean {
  switch (category) {
    case "LIKERT_SCALE":
      return RATINGS.includes(value);
    case "YES_NO":
      return YES_NO.includes(value);
    case "MULTIPLE_CHOICE":
      return options.includes(value);
    case "DESCRIPTION":
      return true;
  }
}

/** The answers worth storing; blank ones count as not answered. */
function checkAnswers(questions: Question[], answers: NewAnswer[]): NewAnswer[] {
  const byId = new Map(questions.map((question) => [question.id, question]));
  const accepted = new Map<number, string>();

  for (const { questionId, value } of answers) {
    const question = byId.get(questionId);
    if (!question) {
      throw new ValidationError("The survey has changed. Reload the page and answer again.");
    }
    if (!value) continue;
    if (accepted.has(questionId)) throw new ValidationError(`"${question.title}" was answered twice`);
    if (!isValid(question, value)) throw new ValidationError(`Choose a valid answer for "${question.title}"`);
    accepted.set(questionId, value);
  }

  const missing = questions.find((question) => question.required && !accepted.has(question.id));
  if (missing) throw new ValidationError(`"${missing.title}" is required`);
  if (accepted.size === 0) throw new ValidationError("Answer at least one question");

  return [...accepted].map(([questionId, value]) => ({ questionId, value }));
}

export class SubmitResponse {
  constructor(
    private readonly surveys: SurveyRepository,
    private readonly responses: ResponseRepository,
  ) {}

  /** Resolves to the title of the survey that was answered. */
  async execute(publicId: string, { answers }: SubmitResponseRequestDto): Promise<string> {
    const survey = await findOpenSurvey(this.surveys, publicId);
    await this.responses.create({
      surveyId: survey.id,
      answers: checkAnswers(survey.questions, answers),
    });
    return survey.title;
  }
}
