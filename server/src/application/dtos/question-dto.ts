import type { Question, QuestionCategory } from "../../domain/entities/survey.js";

/** Payload for creating or replacing a question of an existing survey. */
export interface QuestionRequestDto {
  surveyId: number;
  title: string;
  category: QuestionCategory;
  /** Empty unless the category is MULTIPLE_CHOICE. */
  options: string[];
  required: boolean;
  position: number;
}

export interface QuestionDto extends QuestionRequestDto {
  id: number;
  isActive: boolean;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/** Copies field by field, so a column added to the model is not exposed by accident. */
export const toQuestionDto = (question: Question): QuestionDto => ({
  id: question.id,
  surveyId: question.surveyId,
  title: question.title,
  category: question.category,
  options: question.options,
  required: question.required,
  position: question.position,
  isActive: question.isActive,
  isDeleted: question.isDeleted,
  createdAt: question.createdAt,
  updatedAt: question.updatedAt,
});
