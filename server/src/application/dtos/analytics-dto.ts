import type { QuestionCategory } from "../../domain/entities/survey.js";

export interface AnswerBreakdownDto {
  value: string;
  count: number;
  /** Share of the question's answerCount, 0 to 100, unrounded. */
  percentage: number;
}

export interface QuestionBreakdownDto {
  id: number;
  surveyId: number;
  surveyTitle: string;
  title: string;
  category: QuestionCategory;
  required: boolean;
  isActive: boolean;
  answerCount: number;
  /**
   * One entry per possible answer, including those nobody gave: "1" to "5", "Yes" and "No", or
   * the question's choices. Empty for DESCRIPTION questions.
   */
  breakdown: AnswerBreakdownDto[];
  /** Answers matching no entry of `breakdown`, e.g. a choice that was since edited. */
  unmatchedCount: number;
  /** Mean rating of a LIKERT_SCALE question; null for other categories and without ratings. */
  average: number | null;
}

export interface CategoryBreakdownDto {
  category: QuestionCategory;
  questionCount: number;
  answerCount: number;
}

export interface QuestionAnalyticsDto {
  questionCount: number;
  answerCount: number;
  /** Every category, including those without questions. */
  categories: CategoryBreakdownDto[];
  questions: QuestionBreakdownDto[];
}
