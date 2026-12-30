import type { Question, Survey } from "../../domain/entities/survey.js";

/** What someone answering a survey is shown: nothing about who made it or how it is run. */
export interface PublicSurveyDto {
  title: string;
  subheader: string | null;
  questions: Pick<Question, "id" | "title" | "category" | "options" | "required">[];
}

export interface SubmitResponseRequestDto {
  answers: { questionId: number; value: string }[];
}

export const toPublicSurveyDto = (survey: Survey): PublicSurveyDto => ({
  title: survey.title,
  subheader: survey.subheader,
  questions: survey.questions.map(({ id, title, category, options, required }) => ({
    id,
    title,
    category,
    options,
    required,
  })),
});
