import type { Survey, SurveySummary } from "../../domain/entities/survey.js";
import { toQuestionDto, type QuestionDto, type QuestionRequestDto } from "./question-dto.js";

/** A question sent along with a new survey: the server assigns its survey and position. */
export type CreateSurveyQuestionDto = Omit<QuestionRequestDto, "surveyId" | "position">;

/** Payload for replacing a survey's own fields (questions are managed separately). */
export interface UpdateSurveyRequestDto {
  title: string;
  subheader: string | null;
  isActive: boolean;
}

export interface CreateSurveyRequestDto extends UpdateSurveyRequestDto {
  questions: CreateSurveyQuestionDto[];
}

interface SurveyFieldsDto extends UpdateSurveyRequestDto {
  id: number;
  publicId: string;
  createdAt: Date;
  updatedAt: Date;
}

/** One survey with its questions, as returned by get and create. */
export interface SurveyDto extends SurveyFieldsDto {
  questions: QuestionDto[];
}

/** A survey with totals in place of its questions, as returned by list and update. */
export interface SurveySummaryDto extends SurveyFieldsDto {
  questionCount: number;
  responseCount: number;
}

export interface AverageResponsesDto {
  surveyCount: number;
  responseCount: number;
  /** responseCount / surveyCount, unrounded; 0 while there are no surveys. */
  average: number;
}

const toSurveyFields = (survey: Survey | SurveySummary): SurveyFieldsDto => ({
  id: survey.id,
  publicId: survey.publicId,
  title: survey.title,
  subheader: survey.subheader,
  isActive: survey.isActive,
  createdAt: survey.createdAt,
  updatedAt: survey.updatedAt,
});

export const toSurveyDto = (survey: Survey): SurveyDto => ({
  ...toSurveyFields(survey),
  questions: survey.questions.map(toQuestionDto),
});

export const toSurveySummaryDto = (survey: SurveySummary): SurveySummaryDto => ({
  ...toSurveyFields(survey),
  questionCount: survey.questionCount,
  responseCount: survey.responseCount,
});
